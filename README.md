# FinTrack – Transaction Intelligence & Analytics Platform

FinTrack is a full-stack transaction analytics platform built to demonstrate data engineering, database management, ETL pipeline development, API development, and interactive data visualization.

The platform extracts transaction records, transforms and structures the data, loads it into PostgreSQL, and presents meaningful business insights through an interactive dashboard.

## Project Overview

FinTrack provides a centralized platform for monitoring transaction activity, analyzing payment performance, tracking customers, and monitoring ETL pipeline execution.

It combines a Python-based data engineering pipeline with a Flask REST API, PostgreSQL database, and React dashboard.

## Key Features

### Data Engineering
- ETL pipeline for extracting, transforming, and loading transaction data.
- Separate raw and staging data layers in PostgreSQL.
- Structured transaction data with appropriate database data types.
- Pipeline execution monitoring.
- Record counts and execution-duration tracking.
- Error handling and pipeline failure logging.

### Transaction Analytics
- Total transaction volume and value.
- Successful transaction value and success rate.
- Transaction status analysis.
- Monthly transaction trends.
- Payment method performance.
- Customer performance analytics.

### Dashboard
- Interactive transaction analytics dashboard.
- Transaction search and filtering.
- Customer analytics.
- Payment method analysis.
- Pipeline monitoring interface.
- Responsive interface for desktop and mobile devices.

### Authentication and Access Control
- User registration and login.
- Session-based authentication.
- Password hashing.
- Role-based access to administrative functionality.

## Technology Stack

| Area | Technologies |
|---|---|
| Programming Language | Python |
| Backend | Flask, Flask-CORS |
| Database | PostgreSQL |
| Database Connectivity | psycopg2 |
| Data Processing | Pandas, NumPy |
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Data Visualization | Recharts |
| HTTP Client | Axios |
| Version Control | Git and GitHub |

## System Architecture

The application follows a layered architecture:

1. **Data Source:** Transaction records are generated or provided as input.
2. **Extraction:** The extraction module retrieves transaction records and loads them into the raw layer.
3. **Transformation:** The transformation module cleans and structures the records.
4. **Loading:** The loading module inserts processed records into the staging layer.
5. **Database:** PostgreSQL stores the transaction data and supports analytical queries.
6. **Backend API:** Flask provides endpoints for authentication, dashboard metrics, transactions, analytics, and pipeline monitoring.
7. **Frontend:** React displays the information through interactive dashboard components.

## ETL Pipeline

The pipeline is organized into three main stages:

**Extract → Transform → Load**

- Extract: Retrieves transaction data and records the raw data ingestion.
- Transform: Processes raw records into structured transaction data.
- Load: Loads the processed records into the staging database table.

Pipeline execution is monitored through a dedicated monitoring module, which records execution status, record counts, duration, and failure information.

## Database Design

FinTrack uses PostgreSQL with three data schemas:

| Schema | Purpose |
|---|---|
| `raw` | Stores incoming transaction records in their original text-based format. |
| `staging` | Stores structured and transformed transaction records. |
| `analytics` | Reserved for analytical data structures and reporting needs. |

### Main Tables

- `raw.transactions` – Stores ingested transaction records, source-file information, and ingestion timestamps.
- `staging.transactions` – Stores structured transaction records with typed fields such as timestamps and numeric transaction amounts.
- `monitoring.pipeline_runs` – Tracks ETL execution history and pipeline performance.

The SQL analytics scripts contain queries for transaction counts, transaction status, successful transaction value, average transaction amount, payment method performance, and daily and monthly transaction trends.

## API Endpoints

The Flask backend exposes REST API endpoints.

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve the current user session |
| POST | `/api/auth/logout` | Log out a user |

### Dashboard and Analytics

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard/summary` | Dashboard summary metrics |
| GET | `/api/analytics/transaction-status` | Transaction status analysis |
| GET | `/api/analytics/monthly-transactions` | Monthly transaction trends |
| GET | `/api/analytics/payment-methods` | Payment method performance |
| GET | `/api/analytics/customer-performance` | Customer performance analysis |
| GET | `/api/analytics/customers` | Customer analytics data |

### Transactions

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/transactions` | Retrieve and filter transactions |

The transactions endpoint supports pagination, search, and filtering by transaction status and payment method.

### Pipeline Monitoring

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/pipeline/summary` | Retrieve pipeline monitoring summary |
| GET | `/api/pipeline/runs` | Retrieve pipeline execution history |

### Health Check

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend API availability |

## Project Structure

```text
FinTrack/
│
├── api/
│   ├── app.py
│   └── scripts/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── charts/
│   │   ├── services/
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── scripts/
│   └── create_first_admin.py
│
├── sql/
│   ├── create_tables.sql
│   ├── staging.sql
│   └── analytics.sql
│
├── src/
│   ├── extract.py
│   ├── transform.py
│   ├── load.py
│   ├── pipeline.py
│   ├── pipeline_monitor.py
│   ├── db_connection.py
│   ├── generate_data.py
│   └── analytics.py
│
├── tests/
│   └── test_pipeline.py
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd FinTrack
```

### 2. Set Up the Python Environment

```bash
python -m venv .venv
```

Activate the virtual environment on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a guide.

Configure the following variables:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
FLASK_SECRET_KEY=your_secret_key
```

Use your own PostgreSQL credentials and a secure secret key. Never commit your actual `.env` file to GitHub.

### 4. Set Up the Database

Create a PostgreSQL database, then execute the database schema script:

```text
sql/create_tables.sql
```

Run the SQL file using PostgreSQL tools such as pgAdmin or `psql`.

The `sql/analytics.sql` file contains additional analytical queries that can be executed against the staging data.

### 5. Run the ETL Pipeline

From the project root:

```bash
python -m src.pipeline
```

### 6. Start the Backend

From the project root:

```bash
python -m api.app
```

Backend address:

```text
http://127.0.0.1:5000
```

Health check:

```text
http://127.0.0.1:5000/api/health
```

### 7. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend in your browser:

```text
http://localhost:5173
```

## Project Objectives

This project demonstrates practical experience in:

- Building ETL pipelines using Python.
- Designing relational database schemas.
- Working with PostgreSQL and SQL analytics.
- Developing REST APIs with Flask.
- Implementing authentication and access control.
- Building interactive dashboards with React and TypeScript.
- Monitoring data pipeline execution.
- Integrating backend services with frontend applications.

## Future Improvements

Potential areas for further development include:

- Automated data quality checks.
- Scheduled ETL execution.
- Cloud database integration.
- Production deployment.
- Expanded automated testing.
- Advanced data quality and pipeline observability.

## Author

Developed as a hands-on data engineering and full-stack analytics project.
Olufunsho Paul

**FinTrack – Turning Transaction Data into Actionable Insights.**


## Application Screenshots

### Dashboard Overview
The main dashboard provides a summary of transaction performance, financial activity, and monthly trends.

![FinTrack Dashboard](docs/screenshots/dashboard-overview.png)

### Transaction Management
Search, filter, and monitor individual transactions by transaction status and payment method.

![Transaction Management](docs/screenshots/transactions.png)

### Analytics
Visualize transaction trends, transaction status distribution, and payment channel performance.

![FinTrack Analytics](docs/screenshots/analytics.png)

### Payment Methods
Compare successful transaction activity across different payment channels.

![Payment Methods](docs/screenshots/payment-methods.png)

### Pipeline Monitoring
Monitor ETL executions, processing statistics, execution duration, and pipeline history.

![Pipeline Monitoring](docs/screenshots/pipeline-monitoring.png)
