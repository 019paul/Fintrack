
import psycopg

from config.config import DB_CONFIG


def create_pipeline_run(pipeline_name):
    """Create a new pipeline execution record."""

    query = """
        INSERT INTO monitoring.pipeline_runs (
            pipeline_name,
            status,
            started_at
        )
        VALUES (%s, 'running', CURRENT_TIMESTAMP)
        RETURNING run_id;
    """

    with psycopg.connect(**DB_CONFIG) as connection:
        with connection.cursor() as cursor:
            cursor.execute(query, (pipeline_name,))
            run_id = cursor.fetchone()[0]

    return run_id


def complete_pipeline_run(
    run_id,
    raw_records,
    cleaned_records,
    processed_records,
    duration_seconds
):
    """Mark a pipeline execution as successful."""

    query = """
        UPDATE monitoring.pipeline_runs
        SET
            status = 'success',
            completed_at = CURRENT_TIMESTAMP,
            duration_seconds = %s,
            raw_records = %s,
            cleaned_records = %s,
            processed_records = %s
        WHERE run_id = %s;
    """

    with psycopg.connect(**DB_CONFIG) as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                query,
                (
                    duration_seconds,
                    raw_records,
                    cleaned_records,
                    processed_records,
                    run_id
                )
            )


def fail_pipeline_run(run_id, error_message, duration_seconds):
    """Record a failed pipeline execution."""

    query = """
        UPDATE monitoring.pipeline_runs
        SET
            status = 'failed',
            completed_at = CURRENT_TIMESTAMP,
            duration_seconds = %s,
            error_message = %s
        WHERE run_id = %s;
    """

    with psycopg.connect(**DB_CONFIG) as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                query,
                (
                    duration_seconds,
                    str(error_message)[:5000],
                    run_id
                )
            )
