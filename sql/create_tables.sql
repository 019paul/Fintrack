
-- Create the three data schemas
CREATE SCHEMA IF NOT EXISTS raw;
CREATE SCHEMA IF NOT EXISTS staging;
CREATE SCHEMA IF NOT EXISTS analytics;


-- Create the raw transactions table
CREATE TABLE IF NOT EXISTS raw.transactions (

    -- Automatically generated record identifier
    raw_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    -- Original transaction information
    transaction_id TEXT,
    customer_id TEXT,
    transaction_date TEXT,
    amount TEXT,
    currency TEXT,
    transaction_type TEXT,
    payment_method TEXT,
    status TEXT,
    sender_account TEXT,
    receiver_account TEXT,

    -- Data ingestion information
    source_file TEXT,
    loaded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
-- Create the staging transactions table
CREATE TABLE IF NOT EXISTS staging.transactions (

    transaction_id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    transaction_date TIMESTAMP NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    transaction_type TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    status TEXT NOT NULL,
    sender_account TEXT,
    receiver_account TEXT
);