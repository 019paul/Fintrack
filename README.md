# FinTrack – Financial Transactions Data Pipeline

## Project Overview

FinTrack is a data engineering project that simulates a Nigerian fintech transaction processing environment.

The project is designed to build an end-to-end data pipeline that extracts, cleans, transforms, and loads financial transaction data into a PostgreSQL database for analysis and reporting.

The dataset will be synthetically generated, with no real customer or banking information.

## Project Objectives

- Generate and process synthetic financial transaction data.
- Build an automated ETL (Extract, Transform, Load) pipeline using Python.
- Apply data cleaning and validation techniques.
- Store structured transaction data in PostgreSQL.
- Organize data into raw, staging, and analytics layers.
- Perform SQL-based financial analysis.
- Develop a foundation for future workflow orchestration and reporting.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Pipeline development |
| Pandas | Data manipulation and cleaning |
| NumPy | Numerical operations |
| PostgreSQL | Relational database |
| SQL | Data transformation and analysis |
| Psycopg | Python–PostgreSQL connectivity |
| Git and GitHub | Version control |

## Transaction Categories

The simulated transaction dataset will include:

- Bank transfers
- Deposits
- Withdrawals
- Airtime purchases
- Bill payments
- Merchant payments

Transaction statuses will include successful, failed, pending, and reversed transactions.

## Project Architecture

```text
CSV Transaction Data
        |
        v
Python Extraction
        |
        v
Data Cleaning and Transformation
        |
        v
PostgreSQL Database
        |
        v
Raw → Staging → Analytics
        |
        v
SQL Analysis and Reporting
```

## Project Structure

```text
FinTrack/
├── data/
│   ├── raw/
│   └── processed/
├── src/
│   ├── extract.py
│   ├── transform.py
│   ├── load.py
│   └── pipeline.py
├── sql/
│   ├── create_tables.sql
│   ├── staging.sql
│   └── analytics.sql
├── logs/
├── tests/
├── config/
│   └── config.py
├── requirements.txt
├── .env
├── .gitignore
└── README.md
```

## Project Status

**Currently in development.**

The development process begins with the Python environment, project structure, and database configuration. Data generation, pipeline implementation, SQL analysis, testing, and automation will follow.

## Future Improvements

- Automated transaction data generation.
- Pipeline logging and error handling.
- Data quality monitoring.
- Workflow orchestration with Apache Airflow.
- Containerization with Docker.
- Financial transaction dashboards using Power BI.

## Disclaimer

FinTrack is an educational data engineering project. All transaction records will be synthetic and must not be interpreted as actual financial records.