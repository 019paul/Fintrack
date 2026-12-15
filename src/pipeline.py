
import time

from src.extract import extract_transactions
from src.transform import transform_transactions
from src.load import load_transactions

from src.pipeline_monitor import (
    create_pipeline_run,
    complete_pipeline_run,
    fail_pipeline_run
)


def run_pipeline():
    """Run the complete FinTrack pipeline with execution monitoring."""

    pipeline_name = "FinTrack ETL Pipeline"

    print("\n" + "=" * 50)
    print("FINTRACK DATA PIPELINE STARTED")
    print("=" * 50)

    started = time.perf_counter()
    run_id = None

    raw_records = 0
    cleaned_records = 0
    processed_records = 0

    try:
        # Create pipeline monitoring record
        run_id = create_pipeline_run(pipeline_name)

        print(f"\nPIPELINE RUN ID: {run_id}")

        # STEP 1: EXTRACT
        print("\nSTEP 1: EXTRACTING DATA")

        raw_records = extract_transactions()

        print("Raw records extracted:", raw_records)

        # STEP 2: TRANSFORM
        print("\nSTEP 2: TRANSFORMING DATA")

        cleaned_records = transform_transactions()

        print("Cleaned records:", cleaned_records)

        # STEP 3: LOAD
        print("\nSTEP 3: LOADING DATA INTO POSTGRESQL")

        processed_records = load_transactions()

        print("Records processed:", processed_records)

        # Calculate execution duration
        duration = round(time.perf_counter() - started, 3)

        # Save successful execution
        complete_pipeline_run(
            run_id=run_id,
            raw_records=raw_records,
            cleaned_records=cleaned_records,
            processed_records=processed_records,
            duration_seconds=duration
        )

        print("\n" + "=" * 50)
        print("FINTRACK PIPELINE COMPLETED SUCCESSFULLY")
        print("=" * 50)

        print("Raw records:", raw_records)
        print("Cleaned records:", cleaned_records)
        print("Processed records:", processed_records)
        print("Execution duration:", duration, "seconds")
        print("Pipeline status: SUCCESS")

    except Exception as error:

        duration = round(time.perf_counter() - started, 3)

        print("\nPIPELINE FAILED")
        print("Error:", error)

        # Record pipeline failure if monitoring record exists
        if run_id is not None:
            try:
                fail_pipeline_run(
                    run_id=run_id,
                    error_message=str(error),
                    duration_seconds=duration
                )
            except Exception:
                print("WARNING: Could not save pipeline failure details.")

        raise


if __name__ == "__main__":
    run_pipeline()
