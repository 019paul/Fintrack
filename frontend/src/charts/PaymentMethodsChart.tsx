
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

interface PaymentMethod {
  payment_method: string
  successful_transactions: number
}

function PaymentMethodsChart() {
  const [data, setData] = useState<PaymentMethod[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/analytics/payment-methods')
        setData(response.data)
      } catch (err) {
        console.error('Payment methods error:', err)
        setError('Unable to load payment methods data.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h3 className="text-base font-bold text-slate-900 sm:text-lg">
        Payment Methods Analysis
      </h3>

      <p className="mt-1 text-xs text-slate-500 sm:text-sm">
        Successful transactions by payment channel
      </p>

      {loading && (
        <p className="py-16 text-center text-sm text-slate-500">
          Loading payment methods...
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
            <BarChart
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
                dataKey="payment_method"
                tick={{ fontSize: 10 }}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={55}
              />

              <YAxis
                tick={{ fontSize: 11 }}
                width={45}
              />

              <Tooltip />

              <Bar
                dataKey="successful_transactions"
                name="Successful Transactions"
                fill="#2563eb"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <p className="py-16 text-center text-sm text-slate-500">
          No payment methods data available.
        </p>
      )}
    </div>
  )
}

export default PaymentMethodsChart
