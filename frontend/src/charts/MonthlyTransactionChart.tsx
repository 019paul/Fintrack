
import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import api from '../services/api'

interface MonthlyTransaction {
  month: string
  total_transactions: number
  successful_transactions: number
  failed_transactions: number
  total_transaction_value: number
  successful_transaction_value: number
}

function MonthlyTransactionChart() {
  const [data, setData] = useState<MonthlyTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/analytics/monthly-transactions')
        setData(response.data)
      } catch (err) {
        console.error('Monthly transaction error:', err)
        setError('Unable to load monthly transaction data.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h3 className="text-base font-bold text-slate-900 sm:text-lg">
        Monthly Transaction Trends
      </h3>

      <p className="mt-1 text-xs text-slate-500 sm:text-sm">
        Successful and failed transactions by month
      </p>

      {loading && (
        <p className="py-16 text-center text-sm text-slate-500">
          Loading monthly data...
        </p>
      )}

      {error && (
        <p className="py-16 text-center text-sm text-red-500">
          {error}
        </p>
      )}

      {!loading && !error && data.length > 0 && (
        <div className="mt-4 h-64 w-full min-w-0 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 10,
                left: -15,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 11 }}
                tickMargin={8}
                minTickGap={15}
              />

              <YAxis
                tick={{ fontSize: 11 }}
                width={45}
              />

              <Tooltip />

              <Legend
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
              />

              <Line
                type="monotone"
                dataKey="successful_transactions"
                name="Successful"
                stroke="#16a34a"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5 }}
              />

              <Line
                type="monotone"
                dataKey="failed_transactions"
                name="Failed"
                stroke="#ef4444"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <p className="py-16 text-center text-sm text-slate-500">
          No monthly transaction data available.
        </p>
      )}
    </div>
  )
}

export default MonthlyTransactionChart
