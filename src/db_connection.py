
import os
import psycopg2

from dotenv import load_dotenv

# Load database settings from the root .env file
load_dotenv()


def create_connection():
    try:
        required_settings = [
            "DB_HOST",
            "DB_NAME",
            "DB_USER",
            "DB_PASSWORD"
        ]

        missing_settings = [
            setting for setting in required_settings
            if not os.getenv(setting)
        ]

        if missing_settings:
            raise ValueError(
                f"Missing database settings: {', '.join(missing_settings)}"
            )

        connection = psycopg2.connect(
            host=os.getenv("DB_HOST"),
            database=os.getenv("DB_NAME"),
            user=os.getenv("DB_USER"),
            password=os.getenv("DB_PASSWORD"),
            port=os.getenv("DB_PORT", "5432")
        )

        print("Successfully connected to FinTrack PostgreSQL!")

        return connection

    except (psycopg2.Error, ValueError) as error:
        print("Database connection failed:", error)
        return None


def get_transactions():
    connection = create_connection()

    if connection is None:
        return

    try:
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                transaction_id,
                customer_id,
                amount,
                status
            FROM staging.transactions
            LIMIT 10;
        """)

        records = cursor.fetchall()

        print("\nFINTRACK TRANSACTION DATA")
        print("=" * 50)

        for record in records:
            print(record)

        cursor.close()

    except psycopg2.Error as error:
        print("Query failed:", error)

    finally:
        connection.close()
        print("\nDatabase connection closed.")


if __name__ == "__main__":
    get_transactions()
