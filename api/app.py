import os
import uuid
from functools import wraps

import psycopg2
from dotenv import load_dotenv
from flask import Flask, jsonify, request, session, g
from flask_cors import CORS
from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from src.db_connection import create_connection


# ============================================================
# APPLICATION CONFIGURATION
# ============================================================

load_dotenv()

app = Flask(__name__)

secret_key = os.getenv("FLASK_SECRET_KEY")

if not secret_key:
    raise RuntimeError(
        "FLASK_SECRET_KEY is missing from the .env file."
    )

app.config["SECRET_KEY"] = secret_key
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = (
    os.getenv("APP_ENV", "development").lower() == "production"
)
app.config["PERMANENT_SESSION_LIFETIME"] = 60 * 60 * 8

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

CORS(
    app,
    origins=ALLOWED_ORIGINS,
    supports_credentials=True
)


# ============================================================
# DATABASE HELPER
# ============================================================

def get_database_connection():
    connection = create_connection()

    if connection is None:
        raise RuntimeError("Unable to connect to the database.")

    return connection


# ============================================================
# REQUEST SECURITY AND AUTHENTICATION
# ============================================================

PUBLIC_ENDPOINTS = {
    "home",
    "health_check",
    "register",
    "login",
    "logout",
    "current_user"
}


@app.before_request
def protect_requests():

    # Check the origin of browser requests that modify data.
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:

        origin = request.headers.get("Origin")

        if origin and origin not in ALLOWED_ORIGINS:
            return jsonify({
                "error": "Request origin is not allowed."
            }), 403

    # Public endpoints do not require authentication.
    if request.endpoint in PUBLIC_ENDPOINTS:
        return None

    # Other API endpoints require a valid session.
    if request.path.startswith("/api/"):

        user_id = session.get("user_id")

        if not user_id:
            return jsonify({
                "error": "Authentication required."
            }), 401

        connection = None

        try:
            connection = get_database_connection()
            cursor = connection.cursor()

            cursor.execute("""
                SELECT id, full_name, email, role
                FROM public.users
                WHERE id = %s;
            """, (user_id,))

            record = cursor.fetchone()
            cursor.close()

            if not record:
                session.clear()

                return jsonify({
                    "error": "Your session is invalid. Please log in again."
                }), 401

            g.current_user = {
                "id": str(record[0]),
                "full_name": record[1],
                "email": record[2],
                "role": record[3]
            }

        except Exception:
            app.logger.exception("Authentication verification failed")

            return jsonify({
                "error": "Unable to verify your session."
            }), 500

        finally:
            if connection is not None:
                connection.close()

        # Pipeline monitoring is administrator-only.
        if request.path.startswith("/api/pipeline/"):

            if g.current_user["role"] != "admin":
                return jsonify({
                    "error": "Administrator access required."
                }), 403

    return None


# ============================================================
# ADMINISTRATOR ROLE CHECK
# ============================================================

def admin_required(function):

    @wraps(function)
    def decorated_function(*args, **kwargs):

        if g.current_user["role"] != "admin":
            return jsonify({
                "error": "Administrator access required."
            }), 403

        return function(*args, **kwargs)

    return decorated_function


# ============================================================
# API HOMEPAGE
# ============================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "message": "Welcome to the FinTrack API",
        "status": "running"
    })


# ============================================================
# API HEALTH CHECK
# ============================================================

@app.route("/api/health", methods=["GET"])
def health_check():

    return jsonify({
        "status": "healthy",
        "application": "FinTrack API"
    })


# ============================================================
# USER REGISTRATION
# ============================================================

@app.route("/api/auth/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    full_name = str(data.get("full_name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")

    if not full_name or not email or not isinstance(password, str):
        return jsonify({
            "error": "Full name, email and password are required."
        }), 400

    if len(full_name) > 150:
        return jsonify({
            "error": "Full name must not exceed 150 characters."
        }), 400

    if len(email) > 255 or "@" not in email:
        return jsonify({
            "error": "Please enter a valid email address."
        }), 400

    if len(password) < 12:
        return jsonify({
            "error": "Password must contain at least 12 characters."
        }), 400

    if len(password) > 1024:
        return jsonify({
            "error": "Password is too long."
        }), 400

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        # Registration is enabled only after an administrator
        # has been created.
        cursor.execute("""
            SELECT EXISTS (
                SELECT 1
                FROM public.users
                WHERE role = 'admin'
            );
        """)

        admin_exists = cursor.fetchone()[0]

        if not admin_exists:
            cursor.close()

            return jsonify({
                "error": "Administrator setup is required first."
            }), 503

        # Convert UUID to string before passing it to psycopg2.
        user_id = str(uuid.uuid4())

        password_hash = generate_password_hash(password)

        cursor.execute("""
            INSERT INTO public.users (
                id,
                full_name,
                email,
                password_hash,
                role
            )
            VALUES (%s, %s, %s, %s, 'user')
            RETURNING id;
        """, (
            user_id,
            full_name,
            email,
            password_hash
        ))

        cursor.fetchone()
        connection.commit()
        cursor.close()

        return jsonify({
            "message": "Account created successfully. Please log in."
        }), 201

    except psycopg2.IntegrityError:
        if connection:
            connection.rollback()

        return jsonify({
            "error": "An account with this email already exists."
        }), 409

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("User registration failed")

        return jsonify({
            "error": "Unable to create your account."
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# USER LOGIN
# ============================================================

@app.route("/api/auth/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")

    if not email or not isinstance(password, str):
        return jsonify({
            "error": "Email and password are required."
        }), 400

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                id,
                full_name,
                email,
                password_hash,
                role
            FROM public.users
            WHERE email = %s;
        """, (email,))

        user = cursor.fetchone()
        cursor.close()

        if not user or not check_password_hash(
            user[3], password
        ):
            return jsonify({
                "error": "Invalid email or password."
            }), 401

        # Create a fresh session after successful login.
        session.clear()
        session["user_id"] = str(user[0])
        session.permanent = True

        return jsonify({
            "message": "Login successful.",
            "user": {
                "id": str(user[0]),
                "full_name": user[1],
                "email": user[2],
                "role": user[4]
            }
        })

    except Exception:
        app.logger.exception("Login failed")

        return jsonify({
            "error": "Unable to process login."
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# CURRENT AUTHENTICATED USER
# ============================================================

@app.route("/api/auth/me", methods=["GET"])
def current_user():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "error": "Not authenticated."
        }), 401

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT id, full_name, email, role
            FROM public.users
            WHERE id = %s;
        """, (user_id,))

        user = cursor.fetchone()
        cursor.close()

        if not user:
            session.clear()

            return jsonify({
                "error": "Session is invalid."
            }), 401

        return jsonify({
            "user": {
                "id": str(user[0]),
                "full_name": user[1],
                "email": user[2],
                "role": user[3]
            }
        })

    except Exception:
        app.logger.exception("Current user lookup failed")

        return jsonify({
            "error": "Unable to retrieve user information."
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# USER LOGOUT
# ============================================================

@app.route("/api/auth/logout", methods=["POST"])
def logout():

    session.clear()

    return jsonify({
        "message": "Logged out successfully."
    })


# ============================================================
# DASHBOARD SUMMARY
# ============================================================

@app.route("/api/dashboard/summary", methods=["GET"])
def dashboard_summary():

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                COUNT(*) AS total_transactions,

                COALESCE(SUM(amount), 0)
                    AS total_transaction_value,

                COALESCE(
                    SUM(
                        CASE
                            WHEN status = 'successful'
                            THEN amount
                            ELSE 0
                        END
                    ), 0
                ) AS successful_transaction_value,

                COALESCE(
                    ROUND(
                        COUNT(*) FILTER (
                            WHERE status = 'successful'
                        ) * 100.0 / NULLIF(COUNT(*), 0),
                        2
                    ), 0
                ) AS success_rate

            FROM staging.transactions
            WHERE user_id = %s;
        """, (g.current_user["id"],))

        result = cursor.fetchone()
        cursor.close()

        return jsonify({
            "total_transactions": result[0],
            "total_transaction_value": float(result[1]),
            "successful_transaction_value": float(result[2]),
            "success_rate": float(result[3])
        })

    except Exception:
        app.logger.exception("Dashboard summary query failed")

        return jsonify({
            "error": "Unable to retrieve dashboard summary"
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# TRANSACTION STATUS ANALYTICS
# ============================================================

@app.route("/api/analytics/transaction-status", methods=["GET"])
def transaction_status():

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                status,
                COUNT(*) AS transaction_count,
                COALESCE(SUM(amount), 0) AS total_amount

            FROM staging.transactions

            WHERE user_id = %s

            GROUP BY status
            ORDER BY transaction_count DESC;
        """, (g.current_user["id"],))

        records = cursor.fetchall()
        cursor.close()

        results = [
            {
                "status": record[0],
                "transaction_count": record[1],
                "total_amount": float(record[2])
            }
            for record in records
        ]

        return jsonify(results)

    except Exception:
        app.logger.exception("Transaction status query failed")

        return jsonify({
            "error": "Unable to retrieve transaction status"
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# MONTHLY TRANSACTION ANALYTICS
# ============================================================

@app.route("/api/analytics/monthly-transactions", methods=["GET"])
def monthly_transactions():

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                DATE_TRUNC('month', transaction_date)::date
                    AS transaction_month,

                COUNT(*) AS total_transactions,

                COUNT(*) FILTER (
                    WHERE status = 'successful'
                ) AS successful_transactions,

                COUNT(*) FILTER (
                    WHERE status = 'failed'
                ) AS failed_transactions,

                COALESCE(SUM(amount), 0)
                    AS total_transaction_value,

                COALESCE(
                    SUM(amount) FILTER (
                        WHERE status = 'successful'
                    ), 0
                ) AS successful_transaction_value

            FROM staging.transactions

            WHERE user_id = %s

            GROUP BY DATE_TRUNC('month', transaction_date)

            ORDER BY transaction_month;
        """, (g.current_user["id"],))

        records = cursor.fetchall()
        cursor.close()

        results = []

        for record in records:
            results.append({
                "month": record[0].strftime("%Y-%m"),
                "total_transactions": record[1],
                "successful_transactions": record[2],
                "failed_transactions": record[3],
                "total_transaction_value": float(record[4]),
                "successful_transaction_value": float(record[5])
            })

        return jsonify(results)

    except Exception:
        app.logger.exception("Monthly analytics query failed")

        return jsonify({
            "error": "Unable to retrieve monthly analytics"
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# PAYMENT METHOD ANALYTICS
# ============================================================

@app.route("/api/analytics/payment-methods", methods=["GET"])
def payment_methods():

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                payment_method,
                COUNT(*) AS transaction_count,
                COALESCE(SUM(amount), 0) AS total_amount,

                COUNT(*) FILTER (
                    WHERE status = 'successful'
                ) AS successful_transactions

            FROM staging.transactions

            WHERE user_id = %s

            GROUP BY payment_method
            ORDER BY transaction_count DESC;
        """, (g.current_user["id"],))

        records = cursor.fetchall()
        cursor.close()

        results = []

        for record in records:
            results.append({
                "payment_method": record[0],
                "transaction_count": record[1],
                "total_amount": float(record[2]),
                "successful_transactions": record[3]
            })

        return jsonify(results)

    except Exception:
        app.logger.exception("Payment method query failed")

        return jsonify({
            "error": "Unable to retrieve payment method analytics"
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# CUSTOMER PERFORMANCE ANALYTICS
# ============================================================

@app.route("/api/analytics/customer-performance", methods=["GET"])
def customer_performance():

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                customer_id,

                COUNT(*) AS total_transactions,

                COUNT(*) FILTER (
                    WHERE status = 'successful'
                ) AS successful_transactions,

                COALESCE(SUM(amount), 0)
                    AS total_transaction_value,

                COALESCE(
                    SUM(amount) FILTER (
                        WHERE status = 'successful'
                    ), 0
                ) AS successful_transaction_value,

                COALESCE(
                    ROUND(
                        COUNT(*) FILTER (
                            WHERE status = 'successful'
                        ) * 100.0 / NULLIF(COUNT(*), 0),
                        2
                    ), 0
                ) AS success_rate

            FROM staging.transactions

            WHERE user_id = %s

            GROUP BY customer_id

            ORDER BY successful_transaction_value DESC

            LIMIT 10;
        """, (g.current_user["id"],))

        records = cursor.fetchall()
        cursor.close()

        results = []

        for record in records:
            results.append({
                "customer_id": record[0],
                "total_transactions": record[1],
                "successful_transactions": record[2],
                "total_transaction_value": float(record[3]),
                "successful_transaction_value": float(record[4]),
                "success_rate": float(record[5])
            })

        return jsonify(results)

    except Exception:
        app.logger.exception("Customer performance query failed")

        return jsonify({
            "error": "Unable to retrieve customer performance"
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# TRANSACTIONS TABLE WITH SEARCH AND FILTERS
# ============================================================

@app.route("/api/transactions", methods=["GET"])
def get_transactions():

    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "").strip().lower()
    payment_method = request.args.get(
        "payment_method", ""
    ).strip().lower()

    page = max(page, 1)
    per_page = min(max(per_page, 1), 100)

    offset = (page - 1) * per_page

    # Ownership is always the first condition.
    conditions = ["user_id = %s"]
    params = [g.current_user["id"]]

    if search:
        conditions.append(
            "(transaction_id ILIKE %s OR customer_id ILIKE %s)"
        )
        params.extend([f"%{search}%", f"%{search}%"])

    if status:
        conditions.append("LOWER(status) = %s")
        params.append(status)

    if payment_method:
        conditions.append("LOWER(payment_method) = %s")
        params.append(payment_method)

    where_clause = "WHERE " + " AND ".join(conditions)

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        count_query = f"""
            SELECT COUNT(*)
            FROM staging.transactions
            {where_clause};
        """

        cursor.execute(count_query, tuple(params))
        total_transactions = cursor.fetchone()[0]

        data_query = f"""
            SELECT
                transaction_id,
                customer_id,
                transaction_date,
                amount,
                payment_method,
                status

            FROM staging.transactions

            {where_clause}

            ORDER BY transaction_date DESC, transaction_id

            LIMIT %s OFFSET %s;
        """

        cursor.execute(
            data_query,
            tuple(params) + (per_page, offset)
        )

        records = cursor.fetchall()
        cursor.close()

        transactions = [
            {
                "transaction_id": row[0],
                "customer_id": row[1],
                "transaction_date": (
                    row[2].isoformat() if row[2] else None
                ),
                "amount": float(row[3]) if row[3] is not None else 0,
                "payment_method": row[4],
                "status": row[5]
            }
            for row in records
        ]

        total_pages = (
            (total_transactions + per_page - 1) // per_page
        )

        return jsonify({
            "transactions": transactions,
            "total_transactions": total_transactions,
            "page": page,
            "per_page": per_page,
            "total_pages": total_pages,
            "search": search,
            "status": status,
            "payment_method": payment_method
        })

    except Exception:
        app.logger.exception("Transactions query failed")

        return jsonify({
            "error": "Unable to retrieve transactions"
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# CUSTOMER ANALYTICS WITH SEARCH AND PAGINATION
# ============================================================

@app.route("/api/analytics/customers", methods=["GET"])
def get_customer_analytics():

    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)
    search = request.args.get("search", "").strip()

    page = max(page, 1)
    per_page = min(max(per_page, 1), 100)

    offset = (page - 1) * per_page

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        # Count customers belonging to this user only.
        if search:
            cursor.execute("""
                SELECT COUNT(DISTINCT customer_id)
                FROM staging.transactions
                WHERE user_id = %s
                  AND customer_id ILIKE %s;
            """, (
                g.current_user["id"],
                f"%{search}%"
            ))
        else:
            cursor.execute("""
                SELECT COUNT(DISTINCT customer_id)
                FROM staging.transactions
                WHERE user_id = %s;
            """, (g.current_user["id"],))

        total_customers = cursor.fetchone()[0]

        query = """
            SELECT
                customer_id,

                COUNT(*) AS total_transactions,

                COUNT(*) FILTER (
                    WHERE LOWER(status) = 'successful'
                ) AS successful_transactions,

                COALESCE(SUM(amount), 0)
                    AS total_transaction_value,

                COALESCE(
                    SUM(amount) FILTER (
                        WHERE LOWER(status) = 'successful'
                    ), 0
                ) AS successful_transaction_value,

                COALESCE(
                    ROUND(
                        100.0 * COUNT(*) FILTER (
                            WHERE LOWER(status) = 'successful'
                        ) / NULLIF(COUNT(*), 0),
                        2
                    ), 0
                ) AS success_rate

            FROM staging.transactions

            WHERE user_id = %s
        """

        params = [g.current_user["id"]]

        if search:
            query += " AND customer_id ILIKE %s"
            params.append(f"%{search}%")

        query += """
            GROUP BY customer_id

            ORDER BY successful_transaction_value DESC

            LIMIT %s OFFSET %s;
        """

        params.extend([per_page, offset])

        cursor.execute(query, tuple(params))
        records = cursor.fetchall()
        cursor.close()

        customers = [
            {
                "customer_id": row[0],
                "total_transactions": row[1],
                "successful_transactions": row[2],
                "total_transaction_value": float(row[3]),
                "successful_transaction_value": float(row[4]),
                "success_rate": float(row[5])
            }
            for row in records
        ]

        total_pages = (
            (total_customers + per_page - 1) // per_page
        )

        return jsonify({
            "total_customers": total_customers,
            "page": page,
            "per_page": per_page,
            "total_pages": total_pages,
            "customers": customers
        })

    except Exception:
        app.logger.exception("Customer analytics query failed")

        return jsonify({
            "error": "Unable to retrieve customer analytics"
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# PIPELINE MONITORING SUMMARY - ADMIN ONLY
# ============================================================

@app.route("/api/pipeline/summary", methods=["GET"])
@admin_required
def pipeline_summary():

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                COUNT(*) AS total_runs,

                COUNT(*) FILTER (
                    WHERE status = 'success'
                ) AS successful_runs,

                COUNT(*) FILTER (
                    WHERE status = 'failed'
                ) AS failed_runs,

                COUNT(*) FILTER (
                    WHERE status = 'running'
                ) AS running_runs,

                COALESCE(
                    ROUND(AVG(duration_seconds), 3),
                    0
                ) AS average_duration_seconds

            FROM monitoring.pipeline_runs;
        """)

        summary_record = cursor.fetchone()

        cursor.execute("""
            SELECT
                run_id,
                pipeline_name,
                status,
                started_at,
                completed_at,
                duration_seconds,
                raw_records,
                cleaned_records,
                processed_records,
                error_message

            FROM monitoring.pipeline_runs

            ORDER BY started_at DESC, run_id DESC

            LIMIT 1;
        """)

        latest_record = cursor.fetchone()

        latest_run = None

        if latest_record:
            latest_run = {
                "run_id": latest_record[0],
                "pipeline_name": latest_record[1],
                "status": latest_record[2],
                "started_at": (
                    latest_record[3].isoformat()
                    if latest_record[3] else None
                ),
                "completed_at": (
                    latest_record[4].isoformat()
                    if latest_record[4] else None
                ),
                "duration_seconds": (
                    float(latest_record[5])
                    if latest_record[5] is not None else None
                ),
                "raw_records": latest_record[6],
                "cleaned_records": latest_record[7],
                "processed_records": latest_record[8],
                "error_message": latest_record[9]
            }

        cursor.close()

        return jsonify({
            "total_runs": summary_record[0],
            "successful_runs": summary_record[1],
            "failed_runs": summary_record[2],
            "running_runs": summary_record[3],
            "average_duration_seconds": float(summary_record[4]),
            "latest_run": latest_run
        })

    except Exception:
        app.logger.exception("Pipeline summary query failed")

        return jsonify({
            "error": "Unable to retrieve pipeline summary"
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# PIPELINE EXECUTION HISTORY - ADMIN ONLY
# ============================================================

@app.route("/api/pipeline/runs", methods=["GET"])
@admin_required
def get_pipeline_runs():

    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)

    page = max(page, 1)
    per_page = min(max(per_page, 1), 100)

    offset = (page - 1) * per_page

    connection = None

    try:
        connection = get_database_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT COUNT(*)
            FROM monitoring.pipeline_runs;
        """)

        total_runs = cursor.fetchone()[0]

        cursor.execute("""
            SELECT
                run_id,
                pipeline_name,
                status,
                started_at,
                completed_at,
                duration_seconds,
                raw_records,
                cleaned_records,
                processed_records,
                error_message

            FROM monitoring.pipeline_runs

            ORDER BY started_at DESC, run_id DESC

            LIMIT %s OFFSET %s;
        """, (per_page, offset))

        records = cursor.fetchall()

        runs = []

        for record in records:
            runs.append({
                "run_id": record[0],
                "pipeline_name": record[1],
                "status": record[2],
                "started_at": (
                    record[3].isoformat()
                    if record[3] else None
                ),
                "completed_at": (
                    record[4].isoformat()
                    if record[4] else None
                ),
                "duration_seconds": (
                    float(record[5])
                    if record[5] is not None else None
                ),
                "raw_records": record[6],
                "cleaned_records": record[7],
                "processed_records": record[8],
                "error_message": record[9]
            })

        total_pages = (
            (total_runs + per_page - 1) // per_page
        )

        cursor.close()

        return jsonify({
            "runs": runs,
            "total_runs": total_runs,
            "page": page,
            "per_page": per_page,
            "total_pages": total_pages
        })

    except Exception:
        app.logger.exception("Pipeline history query failed")

        return jsonify({
            "error": "Unable to retrieve pipeline execution history"
        }), 500

    finally:
        if connection:
            connection.close()


# ============================================================
# START FLASK DEVELOPMENT SERVER
# ============================================================

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        debug=True,
        port=5000
    )