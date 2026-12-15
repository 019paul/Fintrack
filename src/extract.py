
import pandas as pd
from pathlib import Path


# Locate the project directory
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Locate the generated CSV file
RAW_FILE = PROJECT_ROOT / "data" / "raw" / "transactions.csv"


def extract_transactions():
    """Read transaction records and return the number extracted."""

    if not RAW_FILE.exists():
        raise FileNotFoundError(
            f"Transaction file not found: {RAW_FILE}"
        )

    transactions = pd.read_csv(RAW_FILE)

    print("TRANSACTION DATA PREVIEW")
    print("=" * 40)

    print(transactions.head())

    print("\nDATASET INFORMATION")
    print("=" * 40)

    print("Dataset shape:", transactions.shape)

    print("\nMissing values:")
    print(transactions.isnull().sum())

    print(
        "\nDuplicate transaction IDs:",
        transactions["transaction_id"].duplicated().sum()
    )

    print("\nTransaction status distribution:")
    print(transactions["status"].value_counts())

    # Return the number of raw records extracted
    return len(transactions)


if __name__ == "__main__":
    extract_transactions()
