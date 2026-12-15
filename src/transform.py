
import pandas as pd
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent.parent

RAW_FILE = PROJECT_ROOT / "data" / "raw" / "transactions.csv"

PROCESSED_FILE = PROJECT_ROOT / "data" / "processed" / "transactions_cleaned.csv"


def transform_transactions():
    """Clean and transform raw transaction data."""

    # 1. Check and load the raw CSV file
    if not RAW_FILE.exists():
        raise FileNotFoundError(f"File not found: {RAW_FILE}")

    transactions = pd.read_csv(RAW_FILE)

    print("RAW DATA LOADED")
    print("Original shape:", transactions.shape)

    # 2. Convert columns into correct data types
    transactions["transaction_date"] = pd.to_datetime(
        transactions["transaction_date"], errors="coerce"
    )

    transactions["amount"] = pd.to_numeric(
        transactions["amount"], errors="coerce"
    )

    # 3. Standardize text columns
    text_columns = [
        "currency",
        "transaction_type",
        "payment_method",
        "status"
    ]

    for column in text_columns:
        transactions[column] = transactions[column].str.strip().str.lower()

    # 4. Remove duplicate transaction IDs
    transactions = transactions.drop_duplicates(
        subset=["transaction_id"]
    )

    # 5. Remove records with missing critical values
    transactions = transactions.dropna(
        subset=[
            "transaction_id",
            "customer_id",
            "transaction_date",
            "amount",
            "status"
        ]
    )

    # 6. Remove invalid transaction amounts
    transactions = transactions[transactions["amount"] > 0]

    # 7. Save the cleaned dataset
    PROCESSED_FILE.parent.mkdir(parents=True, exist_ok=True)

    transactions.to_csv(PROCESSED_FILE, index=False)

    # 8. Display transformation results
    print("\nTRANSFORMATION COMPLETED")
    print("Cleaned dataset shape:", transactions.shape)
    print("Missing values:", transactions.isnull().sum().sum())
    print(
        "Duplicate transaction IDs:",
        transactions["transaction_id"].duplicated().sum()
    )
    print("Saved to:", PROCESSED_FILE)

    # Return the number of cleaned records
    return len(transactions)


if __name__ == "__main__":
    transform_transactions()
