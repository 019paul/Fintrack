
import pandas as pd
from pathlib import Path


# Locate the project directory
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Locate the generated CSV file
RAW_FILE = PROJECT_ROOT / "data" / "raw" / "transactions.csv"


def extract_transactions():
    """Read transaction records from the source CSV file."""

    if not RAW_FILE.exists():
        raise FileNotFoundError(
            f"Transaction file not found: {RAW_FILE}"
        )

    transactions = pd.read_csv(RAW_FILE)

    print("TRANSACTION DATA PREVIEW")
    print("=" * 40)

    # Display the first five transactions
    print(transactions.head())

    print("\nDATASET INFORMATION")
    print("=" * 40)

    # Display the number of rows and columns
    print("Dataset shape:", transactions.shape)

    # Check for missing values
    print("\nMissing values:")
    print(transactions.isnull().sum())

    # Check for duplicate transaction IDs
    print(
        "\nDuplicate transaction IDs:",
        transactions["transaction_id"].duplicated().sum()
    )

    # Display transaction status distribution
    print("\nTransaction status distribution:")
    print(transactions["status"].value_counts())


if __name__ == "__main__":
    extract_transactions()
