
from src.extract import extract_transactions
from src.transform import transform_transactions
from src.load import load_transactions


def run_pipeline():
    """Run the complete FinTrack data pipeline."""

    print("\n" + "=" * 50)
    print("FINTRACK DATA PIPELINE STARTED")
    print("=" * 50)

    try:
        print("\nSTEP 1: EXTRACTING DATA")
        extract_transactions()

        print("\nSTEP 2: TRANSFORMING DATA")
        transform_transactions()

        print("\nSTEP 3: LOADING DATA INTO POSTGRESQL")
        load_transactions()

        print("\n" + "=" * 50)
        print("FINTRACK PIPELINE COMPLETED SUCCESSFULLY")
        print("=" * 50)

    except Exception as error:
        print("\nPIPELINE FAILED")
        print("Error:", error)
        raise


if __name__ == "__main__":
    run_pipeline()
