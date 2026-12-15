
import { useEffect, useState } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import api from '../services/api'

interface TransactionStatus {
  status: string
  transaction_count: number
  total_amount: number
}

const COLORS = [
  '#16a34a',
  '#ef4444',
  '#f59e0b',
  '#64748b',
]

function TransactionStatusChart() {
  const [data, setData] = useState<TransactionStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/analytics/transaction-status')
        setData(response.data)
      } catch (err) {
        console.error('Transaction status error:', err)
        setError('Unable to load transaction status.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h3 className="text-base font-bold text-slate-900 sm:text-lg">
        Transaction Status
      </h3>

      <p className="mt-1 text-xs text-slate-500 sm:text-sm">
        Breakdown of transaction outcomes
      </p>

      {loading && (
        <p className="py-16 text-center text-sm text-slate-500">
          Loading chart...
        </p>
      )}

      {error && (
        <p className="py-16 text-center text-sm text-red-500">
          {error}
        </p>
      )}

      {!loading && !error && data.length === 0 && (
        <p className="py-16 text-center text-sm text-slate-500">
          No transaction data available.
        </p>
      )}

      {!loading && !error && data.length > 0 && (
        <div className="mt-4 h-64 w-full min-w-0 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="transaction_count"
                nameKey="status"
                cx="50%"
                cy="45%"
                outerRadius="65%"
                label={false}
                paddingAngle={2}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.status}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip />

              <Legend
                verticalAlign="bottom"
                align="center"
                wrapperStyle={{
                  fontSize: '12px',
                  paddingTop: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default TransactionStatusChart
