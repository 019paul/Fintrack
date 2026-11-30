
import csv
import random
from datetime import datetime, timedelta
from pathlib import Path


# Make the generated data reproducible
random.seed(42)


# Project directories
PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_FILE = PROJECT_ROOT / "data" / "raw" / "transactions.csv"


# Transaction categories
TRANSACTION_TYPES = [
    "bank_transfer",
    "deposit",
    "withdrawal",
    "airtime",
    "bill_payment",
    "merchant_payment"
]

PAYMENT_METHODS = [
    "mobile_app",
    "ussd",
    "web",
    "pos",
    "agent"
]

STATUSES = [
    "successful",
    "failed",
    "pending",
    "reversed"
]


def generate_transaction(transaction_number):
    """Generate one fictional fintech transaction."""

    transaction_date = datetime.now() - timedelta(
        days=random.randint(0, 365),
        hours=random.randint(0, 23),
        minutes=random.randint(0, 59)
    )

    transaction_type = random.choice(TRANSACTION_TYPES)

    return {
        "transaction_id": f"FT{transaction_number:08d}",
        "customer_id": f"CUST{random.randint(1000, 1999)}",
        "transaction_date": transaction_date.strftime(
            "%Y-%m-%d %H:%M:%S"
        ),
        "amount": round(random.uniform(100, 500000), 2),
        "currency": "NGN",
        "transaction_type": transaction_type,
        "payment_method": random.choice(PAYMENT_METHODS),
        "status": random.choices(
            STATUSES,
            weights=[80, 10, 5, 5],
            k=1
        )[0],
        "sender_account": f"ACC{random.randint(100000, 999999)}",
        "receiver_account": f"ACC{random.randint(100000, 999999)}"
    }


def generate_dataset(number_of_transactions=10000):
    """Generate transactions and save them to a CSV file."""

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    fieldnames = [
        "transaction_id",
        "customer_id",
        "transaction_date",
        "amount",
        "currency",
        "transaction_type",
        "payment_method",
        "status",
        "sender_account",
        "receiver_account"
    ]

    with open(
        OUTPUT_FILE,
        mode="w",
        newline="",
        encoding="utf-8"
    ) as csv_file:

        writer = csv.DictWriter(
            csv_file,
            fieldnames=fieldnames
        )

        writer.writeheader()

        for number in range(1, number_of_transactions + 1):
            transaction = generate_transaction(number)
            writer.writerow(transaction)

    print(f"Successfully generated {number_of_transactions:,} transactions.")
    print(f"File saved to: {OUTPUT_FILE}")


if __name__ == "__main__":
    generate_dataset()
