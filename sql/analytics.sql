
-- ==========================================
-- FINTRACK: TRANSACTION ANALYTICS
-- ==========================================


-- 1. Total number of transactions
SELECT
    COUNT(*) AS total_transactions
FROM staging.transactions;


-- 2. Transaction count by status
SELECT
    status,
    COUNT(*) AS total_transactions
FROM staging.transactions
GROUP BY status
ORDER BY total_transactions DESC;


-- 3. Total successful transaction value
SELECT
    SUM(amount) AS total_successful_value
FROM staging.transactions
WHERE status = 'successful';


-- 4. Average transaction amount
SELECT
    ROUND(AVG(amount), 2) AS average_transaction_amount
FROM staging.transactions;


-- 5. Transaction performance by payment method
SELECT
    payment_method,
    COUNT(*) AS total_transactions,
    COUNT(*) FILTER (
        WHERE status = 'successful'
    ) AS successful_transactions,
    ROUND(
        COUNT(*) FILTER (
            WHERE status = 'successful'
        ) * 100.0 / COUNT(*),
        2
    ) AS success_rate
FROM staging.transactions
GROUP BY payment_method
ORDER BY success_rate DESC;



-- 6. Daily transaction analytics
SELECT
    DATE(transaction_date) AS transaction_day,
    COUNT(*) AS total_transactions,
    SUM(amount) AS total_transaction_value,
    COUNT(*) FILTER (
        WHERE status = 'successful'
    ) AS successful_transactions
FROM staging.transactions
GROUP BY DATE(transaction_date)
ORDER BY transaction_day;


-- 7. Monthly transaction analytics
SELECT
    DATE_TRUNC('month', transaction_date)::DATE AS transaction_month,

    COUNT(*) AS total_transactions,

    COUNT(*) FILTER (
        WHERE status = 'successful'
    ) AS successful_transactions,

    COUNT(*) FILTER (
        WHERE status = 'failed'
    ) AS failed_transactions,

    ROUND(SUM(amount), 2) AS total_transaction_value,

    ROUND(
        SUM(amount) FILTER (
            WHERE status = 'successful'
        ),
        2
    ) AS successful_transaction_value

FROM staging.transactions

GROUP BY DATE_TRUNC('month', transaction_date)

ORDER BY transaction_month;
