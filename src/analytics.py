
import os
import pandas as pd

from dotenv import load_dotenv
from sqlalchemy import create_engine, URL

# Load database settings from the .env file
load_dotenv()


def get_engine():
    connection_url = URL.create(
        drivername="postgresql+psycopg2",
        username=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", "5432")),
        database=os.getenv("DB_NAME")
    )

    return create_engine(connection_url)


def monthly_transaction_analysis():
    engine = get_engine()

    try:
        query = """
            SELECT *
            FROM staging.monthly_transaction_summary
            ORDER BY transaction_month;
        """

        with engine.connect() as connection:
            df = pd.read_sql_query(query, connection)

        print("\nFINTRACK MONTHLY TRANSACTION ANALYSIS")
        print("=" * 70)
        print(df.to_string(index=False))

        print("\nDATASET INFORMATION")
        print("=" * 70)
        print("Total months:", len(df))
        print("Total transactions:", df["total_transactions"].sum())

        print("Total transaction value: ₦{:,.2f}".format(
            df["total_transaction_value"].sum()
        ))

        print("Successful transaction value: ₦{:,.2f}".format(
            df["successful_transaction_value"].sum()
        ))

    finally:
        engine.dispose()
        print("\nMonthly analytics connection closed.")


def customer_performance_analysis():
    engine = get_engine()

    try:
        query = """
            SELECT *
            FROM staging.customer_performance
            ORDER BY successful_transaction_value DESC
            LIMIT 10;
        """

        with engine.connect() as connection:
            df = pd.read_sql_query(query, connection)

        print("\nTOP 10 CUSTOMER PERFORMANCE")
        print("=" * 80)
        print(df.to_string(index=False))

        print("\nCUSTOMER ANALYTICS SUMMARY")
        print("=" * 80)
        print("Customers analysed:", len(df))

        print("Average success rate: {:.2f}%".format(
            df["success_rate"].mean()
        ))

    finally:
        engine.dispose()
        print("\nCustomer analytics connection closed.")


if __name__ == "__main__":
    monthly_transaction_analysis()
    customer_performance_analysis()
