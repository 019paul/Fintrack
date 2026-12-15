
import sys
import uuid
from pathlib import Path
from getpass import getpass

import psycopg2
from werkzeug.security import generate_password_hash

# Make the project root available for imports
PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from config.config import DB_CONFIG


def create_first_admin():
    print("\n" + "=" * 50)
    print("FINTRACK - FIRST ADMINISTRATOR SETUP")
    print("=" * 50)

    full_name = input("\nEnter administrator's full name: ").strip()
    email = input("Enter administrator's email: ").strip().lower()

    if not full_name:
        print("Error: Full name is required.")
        return

    if "@" not in email or "." not in email.split("@")[-1]:
        print("Error: Please enter a valid email address.")
        return

    password = getpass("Create a password (minimum 12 characters): ")
    confirm_password = getpass("Confirm your password: ")

    if len(password) < 12:
        print("Error: Password must contain at least 12 characters.")
        return

    if password != confirm_password:
        print("Error: Passwords do not match.")
        return

    password_hash = generate_password_hash(password)
    admin_id = str(uuid.uuid4())

    connection = None

    try:
        connection = psycopg2.connect(**DB_CONFIG)

        with connection:
            with connection.cursor() as cursor:

                # Prevent another account being created simultaneously
                cursor.execute("""
                    LOCK TABLE public.users
                    IN ACCESS EXCLUSIVE MODE;
                """)

                # Only allow this script to create the first account
                cursor.execute("""
                    SELECT COUNT(*)
                    FROM public.users;
                """)

                existing_users = cursor.fetchone()[0]

                if existing_users != 0:
                    raise ValueError(
                        "An account already exists. "
                        "First administrator setup is no longer available."
                    )

                # Prevent transaction records changing during assignment
                cursor.execute("""
                    LOCK TABLE staging.transactions
                    IN SHARE ROW EXCLUSIVE MODE;
                """)

                cursor.execute("""
                    SELECT
                        COUNT(*),
                        COUNT(*) FILTER (WHERE user_id IS NULL)
                    FROM staging.transactions;
                """)

                total_transactions, unassigned_transactions = (
                    cursor.fetchone()
                )

                if total_transactions == 0:
                    raise ValueError(
                        "No transactions were found. "
                        "Administrator creation cancelled."
                    )

                if total_transactions != unassigned_transactions:
                    raise ValueError(
                        "Some transactions already have an owner. "
                        "No changes were made."
                    )

                # Create the first administrator
                cursor.execute("""
                    INSERT INTO public.users (
                        id,
                        full_name,
                        email,
                        password_hash,
                        role
                    )
                    VALUES (%s, %s, %s, %s, %s)
                    RETURNING id;
                """, (
                    admin_id,
                    full_name,
                    email,
                    password_hash,
                    "admin"
                ))

                created_admin_id = cursor.fetchone()[0]

                # Assign all existing transactions to the administrator
                cursor.execute("""
                    UPDATE staging.transactions
                    SET user_id = %s
                    WHERE user_id IS NULL;
                """, (created_admin_id,))

                assigned_transactions = cursor.rowcount

                if assigned_transactions != total_transactions:
                    raise ValueError(
                        "Transaction assignment count did not match. "
                        "All changes have been cancelled."
                    )

                print("\nAdministrator account created.")
                print("Role: ADMIN")
                print("Transactions assigned:", assigned_transactions)

        print("\n" + "=" * 50)
        print("ADMINISTRATOR SETUP COMPLETED SUCCESSFULLY")
        print("=" * 50)

    except (psycopg2.Error, ValueError) as error:
        if connection is not None:
            connection.rollback()

        print("\nADMINISTRATOR SETUP FAILED")
        print("Reason:", error)
        print("No partial database changes were saved.")

    finally:
        if connection is not None:
            connection.close()


if __name__ == "__main__":
    create_first_admin()
