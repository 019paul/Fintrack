# FinTrack
## Transaction Intelligence & Analytics Platform

**Project Type:** Full-Stack Data Engineering & Analytics  
**Developer:** Olufunsho Paul  
**Repository:** https://github.com/019paul/Fintrack

---

## 1. Project Overview

FinTrack is a full-stack transaction analytics platform designed to transform raw financial transaction records into structured, accessible, and actionable business insights.

The system combines a Python-based ETL pipeline, PostgreSQL database, Flask REST API, and interactive React dashboard to support transaction processing, monitoring, and analysis.

It provides a centralized platform for monitoring transaction performance, examining payment methods, analysing customer activity, and tracking data pipeline executions.

## 2. Problem Statement

Financial transaction data can be difficult to manage and analyse when records are scattered across different sources or stored in inconsistent formats.

Without a structured data pipeline and centralized analytics platform, businesses may struggle to:

- Organize and standardize transaction records.
- Monitor transaction success and failure rates.
- Identify trends in transaction activity.
- Compare payment method performance.
- Access reliable information for operational decisions.
- Monitor the reliability of data processing workflows.

FinTrack was developed to address these challenges through an integrated data engineering and analytics solution.

## 3. Project Objectives

The main objectives were to:

1. Build an automated ETL pipeline for transaction data.
2. Design a structured PostgreSQL database.
3. Develop REST API endpoints for data access and analytics.
4. Implement user registration, authentication, and role-based access.
5. Build an interactive dashboard for transaction intelligence.
6. Monitor pipeline executions and processing performance.

## 4. System Architecture

FinTrack follows a layered architecture that separates data ingestion, transformation, storage, application services, and presentation.

### Data Engineering Layer
Python handles data extraction, transformation, validation, and loading.

### Database Layer
PostgreSQL stores raw, staging, and analytical data in separate schemas.

### Backend Layer
Flask exposes REST API endpoints for authentication, transactions, dashboard summaries, analytics, and pipeline monitoring.

### Frontend Layer
React and TypeScript provide an interactive interface for users to explore transaction information and analytical results.

### Architecture Flow

```text
       Transaction Data
              |
              v
       Python ETL Pipeline
              |
       +------+------+
       |             |
    Extract       Transform
       |             |
       +------+------+
              |
              v
         PostgreSQL
              |
       +------+------+
       |             |
      Raw          Staging
                     |
                     v
                 Analytics
                     |
                     v
                Flask REST API
                     |
                     v
              React Dashboard
                     |
                     v
                  Users
```

## 5. Technology Stack

| Category | Technologies |
|---|---|
| Programming | Python |
| Data Processing | Pandas, NumPy |
| Database | PostgreSQL |
| Backend | Flask, REST API |
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Data Visualization | Recharts |
| API Communication | Axios |
| Authentication | Session-based authentication |
| Version Control | Git and GitHub |

## 6. Data Engineering Implementation

A major component of FinTrack is its Python ETL pipeline.

The pipeline follows three major stages:

**Extraction**

The extraction stage retrieves transaction records from the source dataset.

**Transformation**

The transformation stage processes raw records, converts data into appropriate formats, and prepares structured transaction information for storage.

**Loading**

The loading stage writes processed records into the PostgreSQL database.

The pipeline is organized into separate Python modules to improve maintainability and separation of responsibilities.

Key modules include:

- `extract.py`
- `transform.py`
- `load.py`
- `pipeline.py`
- `pipeline_monitor.py`
- `db_connection.py`

## 7. Database Design

PostgreSQL provides the central storage layer.

The database uses separate schemas to organize different stages of the data workflow:

- `raw`: Stores incoming transaction records.
- `staging`: Stores structured and transformed transaction records.
- `analytics`: Supports analytical queries and reporting.
- `monitoring`: Supports pipeline execution monitoring.

The staging transaction records include fields such as transaction ID, customer ID, transaction date, amount, payment method, and transaction status.

## 8. Backend Development

The Flask backend provides the application with structured REST API endpoints.

Key capabilities include:

- User registration and login.
- Authentication session management.
- Dashboard summary retrieval.
- Transaction search and filtering.
- Transaction pagination.
- Customer analytics.
- Payment method analysis.
- Monthly transaction analysis.
- Pipeline monitoring.

The API separates data retrieval and application logic from the frontend interface.

## 9. Frontend Development

The frontend was developed using React and TypeScript.

The dashboard includes the following sections:

- **Overview:** Displays key transaction performance indicators.
- **Transactions:** Supports transaction search, filtering, and pagination.
- **Analytics:** Presents transaction trends and performance visualizations.
- **Customers:** Provides customer performance analysis.
- **Payment Methods:** Compares activity across payment channels.
- **Pipeline Monitoring:** Displays ETL execution summaries and pipeline history.

The application also includes responsive navigation to support smaller screens.

## 10. Authentication and Access Control

FinTrack includes user registration and login functionality.

Authentication is handled through the Flask backend, with session management and role-based access to protected functionality.

Administrative access is used to control access to pipeline monitoring capabilities.

## 11. Pipeline Monitoring

The project includes pipeline monitoring functionality to track ETL execution.

The monitoring layer records information such as:

- Pipeline name.
- Raw records processed.
- Cleaned records.
- Processed records.
- Failed runs.
- Execution duration.

This makes it possible to examine pipeline execution history and assess processing performance.

## 12. Results and Validation

The project was developed and tested locally.

The implementation includes:

- A working Python ETL workflow.
- PostgreSQL data storage.
- A functioning Flask REST API.
- User registration and authentication.
- An interactive transaction analytics dashboard.
- Transaction search, filtering, and pagination.
- Customer and payment method analytics.
- Pipeline execution monitoring.
- Responsive frontend navigation.

During an earlier pipeline validation run, 10,000 generated transaction records were processed through the pipeline, with 10,000 records reported at each of the raw, cleaned, and processed stages and zero failed runs.

The frontend was also validated using ESLint and a production build.

## 13. Skills Demonstrated

This project demonstrates practical experience in:

- Python programming.
- Data engineering.
- ETL pipeline development.
- Data cleaning and transformation.
- PostgreSQL database design.
- SQL querying.
- REST API development.
- Flask backend development.
- React and TypeScript.
- Data visualization.
- Authentication and access control.
- Git and GitHub.
- Full-stack application development.

## 14. Future Improvements

Potential future improvements include:

- Deploying the platform to a cloud environment.
- Integrating live financial transaction data sources.
- Implementing automated pipeline scheduling.
- Adding advanced anomaly detection.
- Expanding analytical reporting.
- Introducing more comprehensive automated testing.

## 15. Conclusion

FinTrack demonstrates the integration of data engineering, database management, backend development, and frontend analytics into one functional application.

The project reflects my ability to work across the data lifecycle, from raw data extraction and transformation to database storage, API development, and interactive business intelligence.

**GitHub Repository:** https://github.com/019paul/Fintrack
