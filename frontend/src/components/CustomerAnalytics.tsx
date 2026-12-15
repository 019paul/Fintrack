
import { useEffect, useState } from 'react'
import api from '../services/api'

interface Customer {
  customer_id: string
  total_transactions: number
  successful_transactions: number
  total_transaction_value: number
  successful_transaction_value: number
  success_rate: number
}

interface CustomerResponse {
  total_customers: number
  page: number
  per_page: number
  total_pages: number
  customers: Customer[]
}

function CustomerAnalytics() {
  const [data, setData] = useState<CustomerResponse | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch customer analytics
  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/analytics/customers', {
          params: {
            page,
            per_page: 10,
            search,
          },
        })

        setData(response.data)
      } catch (err) {
        console.error('Customer analytics error:', err)
        setError('Unable to load customer analytics.')
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [page, search])

  // Format Nigerian currency
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)

  // Search customers
  const handleSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  return (
    <section className="mt-8 space-y-6">

      {/* Section heading */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Customer Analytics
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Analyze customer activity, transaction values and success rates.
        </p>
      </div>

      {/* Customer summary */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Unique Customers
          </p>

          <h3 className="mt-4 text-3xl font-bold text-slate-900">
            {loading
              ? '...'
              : (data?.total_customers ?? 0).toLocaleString()}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            Customers recorded in the database
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Customers on This Page
          </p>

          <h3 className="mt-4 text-3xl font-bold text-slate-900">
            {loading ? '...' : data?.customers.length ?? 0}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            Customer records currently displayed
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Customer Records Per Page
          </p>

          <h3 className="mt-4 text-3xl font-bold text-slate-900">
            10
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            Paginated customer results
          </p>
        </div>

      </div>

      {/* Customer performance table */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Customer Performance
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Customers ranked by successful transaction value.
            </p>
          </div>

          <div className="w-full sm:max-w-xs">
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search customer ID..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

        </div>

        {/* Loading */}
        {loading && (
          <p className="py-12 text-center text-slate-500">
            Loading customer analytics...
          </p>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Table */}
        {!loading && !error && data && (

          <>
            <div className="overflow-x-auto">

              <table className="w-full min-w-[950px] text-left text-sm">

                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-4">Customer ID</th>
                    <th className="px-4 py-4">Total Transactions</th>
                    <th className="px-4 py-4">Successful</th>
                    <th className="px-4 py-4">Success Rate</th>
                    <th className="px-4 py-4">Total Value</th>
                    <th className="px-4 py-4">Successful Value</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {data.customers.map((customer) => (

                    <tr
                      key={customer.customer_id}
                      className="transition hover:bg-slate-50"
                    >

                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900">
                        {customer.customer_id}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {customer.total_transactions}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {customer.successful_transactions}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                          {customer.success_rate}%
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                        {formatCurrency(customer.total_transaction_value)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-900">
                        {formatCurrency(customer.successful_transaction_value)}
                      </td>

                    </tr>

                  ))}

                  {data.customers.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        No customers found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

            {/* Pagination */}
            <div className="mt-6 flex flex-col justify-between gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center">

              <p className="text-sm text-slate-500">
                {data.total_customers > 0
                  ? `Page ${data.page} of ${data.total_pages}`
                  : 'No customer records'}
              </p>

              <div className="flex items-center gap-3">

                <button
                  onClick={() => setPage((current) => current - 1)}
                  disabled={page <= 1 || loading}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm font-medium text-slate-700">
                  {page}
                </span>

                <button
                  onClick={() => setPage((current) => current + 1)}
                  disabled={
                    !data.total_pages ||
                    page >= data.total_pages ||
                    loading
                  }
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

              </div>

            </div>
          </>
        )}

      </div>

    </section>
  )
}

export default CustomerAnalytics
