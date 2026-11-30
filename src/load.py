
import pandas as pd
import psycopg

from config.config import DB_CONFIG
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent.parent

PROCESSED_FILE = (
    PROJECT_ROOT / "data" / "processed" / "transactions_cleaned.csv"
)


def load_transactions():

    # Check whether the cleaned CSV exists
    if not PROCESSED_FILE.exists():
        raise FileNotFoundError(
            f"Cleaned file not found: {PROCESSED_FILE}"
        )

    # Read the cleaned CSV
    transactions = pd.read_csv(PROCESSED_FILE)

    # Convert Pandas missing values into Python None
    transactions = transactions.astype(object).where(
        pd.notna(transactions), None
    )

    # Prepare the SQL insert command
    insert_query = """
        INSERT INTO staging.transactions (
            transaction_id,
            customer_id,
            transaction_date,
            amount,
            currency,
            transaction_type,
            payment_method,
            status,
            sender_account,
            receiver_account
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        ON CONFLICT (transaction_id) DO NOTHING;
    """

    # Connect to PostgreSQL and insert the records
    with psycopg.connect(**DB_CONFIG) as connection:

        with connection.cursor() as cursor:

            for row in transactions.itertuples(index=False, name=None):
                cursor.execute(insert_query, row)

        connection.commit()

    print("DATA LOADING COMPLETED")
    print("Records processed:", len(transactions))


if __name__ == "__main__":
    load_transactions()
