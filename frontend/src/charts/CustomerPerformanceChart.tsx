
import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import api from '../services/api'

interface CustomerPerformance {
  customer_id: string
  success_rate: number
  successful_transaction_value: number
  successful_transactions: number
  total_transaction_value: number
  total_transactions: number
}

function CustomerPerformanceChart() {
  const [data, setData] = useState<CustomerPerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/analytics/customer-performance')
        setData(response.data)
      } catch (err) {
        console.error('Customer performance error:', err)
        setError('Unable to load customer performance data.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h3 className="text-base font-bold text-slate-900 sm:text-lg">
        Top Customer Performance
      </h3>

      <p className="mt-1 text-xs text-slate-500 sm:text-sm">
        Successful transaction value by customer
      </p>

      {loading && (
        <p className="py-16 text-center text-sm text-slate-500">
          Loading customer data...
        </p>
      )}

      {error && (
        <p className="py-16 text-center text-sm text-red-500">
          {error}
        </p>
      )}

      {!loading && !error && data.length === 0 && (
        <p className="py-16 text-center text-sm text-slate-500">
          No customer performance data available.
        </p>
      )}

      {!loading && !error && data.length > 0 && (
        <div className="mt-4 h-80 w-full min-w-0 sm:h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{
                top: 5,
                right: 15,
                left: 5,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                type="number"
                tick={{ fontSize: 10 }}
              />

              <YAxis
                type="category"
                dataKey="customer_id"
                width={75}
                tick={{ fontSize: 10 }}
              />

              <Tooltip
                formatter={(value) =>
                  `₦${Number(value).toLocaleString('en-NG', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`
                }
              />

              <Bar
                dataKey="successful_transaction_value"
                name="Successful Transaction Value"
                fill="#2563eb"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default CustomerPerformanceChart
