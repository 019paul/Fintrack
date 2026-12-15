
import { useEffect, useState } from 'react'
import api from '../services/api'

interface Transaction {
  transaction_id: string
  customer_id: string
  transaction_date: string
  amount: number
  payment_method: string
  status: string
}

interface TransactionsResponse {
  transactions: Transaction[]
  total_transactions: number
  page: number
  per_page: number
  total_pages: number
}

function TransactionsTable() {
  const [data, setData] = useState<TransactionsResponse | null>(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/transactions', {
          params: {
            page,
            per_page: 10,
            search,
            status,
            payment_method: paymentMethod,
          },
        })

        setData(response.data)
      } catch (err) {
        console.error('Transactions error:', err)
        setError('Unable to load transactions. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [page, search, status, paymentMethod])

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)

  const formatDate = (date: string) =>
    new Date(date).toLocaleString('en-NG', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })

  const getStatusStyle = (transactionStatus: string) => {
    switch (transactionStatus.toLowerCase()) {
      case 'successful':
        return 'bg-green-100 text-green-700'
      case 'failed':
        return 'bg-red-100 text-red-700'
      case 'pending':
        return 'bg-amber-100 text-amber-700'
      case 'reversed':
        return 'bg-slate-200 text-slate-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
  }

  const handlePaymentMethodChange = (value: string) => {
    setPaymentMethod(value)
    setPage(1)
  }

  const clearFilters = () => {
    setSearch('')
    setStatus('')
    setPaymentMethod('')
    setPage(1)
  }

  return (
    <section className="mt-6 min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:mt-8 sm:p-6">

      {/* Section heading */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            Transaction Management
          </h2>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Search, filter and monitor individual transactions.
          </p>
        </div>

        {data && (
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            {data.total_transactions.toLocaleString()} matching transactions
          </p>
        )}
      </div>

      {/* Search and filters */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div>
          <label className="mb-2 block text-xs font-medium text-slate-700 sm:text-sm">
            Search transactions
          </label>

          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Transaction ID or Customer ID"
            className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:px-4"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-slate-700 sm:text-sm">
            Transaction Status
          </label>

          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:px-4"
          >
            <option value="">All Statuses</option>
            <option value="successful">Successful</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
            <option value="reversed">Reversed</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-slate-700 sm:text-sm">
            Payment Method
          </label>

          <select
            value={paymentMethod}
            onChange={(e) => handlePaymentMethodChange(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:px-4"
          >
            <option value="">All Payment Methods</option>
            <option value="agent">Agent</option>
            <option value="web">Web</option>
            <option value="pos">POS</option>
            <option value="mobile_app">Mobile App</option>
            <option value="ussd">USSD</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={clearFilters}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <p className="py-12 text-center text-sm text-slate-500">
          Loading transactions...
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Transactions table */}
      {!loading && !error && data && (
        <>
          <div className="w-full overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="whitespace-nowrap px-3 py-4 sm:px-4">Transaction ID</th>
                  <th className="whitespace-nowrap px-3 py-4 sm:px-4">Customer ID</th>
                  <th className="whitespace-nowrap px-3 py-4 sm:px-4">Amount</th>
                  <th className="whitespace-nowrap px-3 py-4 sm:px-4">Payment Method</th>
                  <th className="whitespace-nowrap px-3 py-4 sm:px-4">Status</th>
                  <th className="whitespace-nowrap px-3 py-4 sm:px-4">Transaction Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {data.transactions.map((transaction) => (
                  <tr
                    key={transaction.transaction_id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-3 py-4 font-medium text-slate-900 sm:px-4">
                      {transaction.transaction_id}
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-slate-600 sm:px-4">
                      {transaction.customer_id}
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 font-medium text-slate-900 sm:px-4">
                      {formatCurrency(transaction.amount)}
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 capitalize text-slate-600 sm:px-4">
                      {transaction.payment_method.replace('_', ' ')}
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 sm:px-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(transaction.status)}`}
                      >
                        {transaction.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-slate-600 sm:px-4">
                      {formatDate(transaction.transaction_date)}
                    </td>
                  </tr>
                ))}

                {data.transactions.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      No transactions match your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">

            <p className="text-xs text-slate-500 sm:text-sm">
              {data.total_transactions > 0
                ? `Page ${data.page} of ${data.total_pages}`
                : 'No pages to display'}
            </p>

            <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-3">
              <button
                type="button"
                onClick={() => setPage((current) => current - 1)}
                disabled={page <= 1 || loading}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-4 sm:py-2 sm:text-sm"
              >
                Previous
              </button>

              <span className="px-2 text-sm font-medium text-slate-700">
                {page}
              </span>

              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={!data.total_pages || page >= data.total_pages || loading}
                className="flex-1 rounded-lg bg-blue-600 px-3 py-3 text-xs font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-4 sm:py-2 sm:text-sm"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default TransactionsTable
