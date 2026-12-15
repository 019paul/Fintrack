
import { isAxiosError } from 'axios'
import { lazy, Suspense, useEffect, useState } from 'react'
import api from './services/api'

import Sidebar from './components/sidebar'
import Header from './components/Header'
import Login from './components/Login'
import Register from './components/Register'

// Load dashboard components only when needed.
const TransactionsTable = lazy(() => import('./components/TransactionsTable'))
const CustomerAnalytics = lazy(() => import('./components/CustomerAnalytics'))
const PipelineMonitoring = lazy(() => import('./components/PipelineMonitoring'))

const TransactionStatusChart = lazy(
  () => import('./charts/TransactionStatusChart'),
)
const MonthlyTransactionChart = lazy(
  () => import('./charts/MonthlyTransactionChart'),
)
const PaymentMethodsChart = lazy(
  () => import('./charts/PaymentMethodsChart'),
)
const CustomerPerformanceChart = lazy(
  () => import('./charts/CustomerPerformanceChart'),
)

// ============================================================
// TYPES
// ============================================================

interface User {
  id: string
  full_name: string
  email: string
  role: string
}

interface DashboardSummary {
  total_transactions: number
  total_transaction_value: number
  successful_transaction_value: number
  success_rate: number
}

type AuthPage = 'login' | 'register'

// ============================================================
// MAIN APPLICATION
// ============================================================

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authPage, setAuthPage] = useState<AuthPage>('login')
  const [checkingSession, setCheckingSession] = useState(true)
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] = useState('Overview')

  // ==========================================================
  // CHECK EXISTING LOGIN SESSION
  // ==========================================================

  useEffect(() => {
    let cancelled = false

    const checkSession = async () => {
      try {
        const response = await api.get<{ user: User }>('/auth/me')

        if (!cancelled) {
          setUser(response.data.user)
        }
      } catch (err: unknown) {
        if (isAxiosError(err) && err.response?.status !== 401) {
          console.error('Session verification failed:', err)
        } else if (!isAxiosError(err)) {
          console.error('Session verification failed:', err)
        }

        if (!cancelled) {
          setUser(null)
        }
      } finally {
        if (!cancelled) {
          setCheckingSession(false)
        }
      }
    }

    void checkSession()

    return () => {
      cancelled = true
    }
  }, [])

  // ==========================================================
  // FETCH USER DASHBOARD SUMMARY
  // ==========================================================

  useEffect(() => {
    if (!user) {
      return
    }

    let cancelled = false

    const fetchSummary = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await api.get<DashboardSummary>(
          '/dashboard/summary',
        )

        if (!cancelled) {
          setSummary(response.data)
        }
      } catch (err: unknown) {
        console.error('Dashboard API error:', err)

        if (!cancelled) {
          setError(
            'Unable to load dashboard data. Check that the Flask API is running.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchSummary()

    return () => {
      cancelled = true
    }
  }, [user])

  // ==========================================================
  // HANDLE SUCCESSFUL LOGIN
  // ==========================================================

  const handleLoginSuccess = (loggedInUser: User) => {
    setSummary(null)
    setError('')
    setUser(loggedInUser)
    setActiveSection('Overview')
  }

  // ==========================================================
  // HANDLE LOGOUT
  // ==========================================================

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (err: unknown) {
      console.error('Logout request failed:', err)
    } finally {
      setUser(null)
      setSummary(null)
      setLoading(false)
      setError('')
      setActiveSection('Overview')
      setAuthPage('login')
    }
  }

  // ==========================================================
  // FORMAT CURRENCY
  // ==========================================================

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 2,
    }).format(amount)

  // ==========================================================
  // DASHBOARD SUMMARY CARDS
  // ==========================================================

  const cards = summary
    ? [
        {
          title: 'Total Transactions',
          value: summary.total_transactions.toLocaleString(),
          description: 'All recorded transactions',
        },
        {
          title: 'Total Transaction Value',
          value: formatCurrency(summary.total_transaction_value),
          description: 'Overall transaction volume',
        },
        {
          title: 'Successful Transaction Value',
          value: formatCurrency(summary.successful_transaction_value),
          description: 'Value of successful transactions',
        },
        {
          title: 'Transaction Success Rate',
          value: `${summary.success_rate}%`,
          description: 'Successful transaction percentage',
        },
      ]
    : []

  // ==========================================================
  // RENDER DASHBOARD PAGES
  // ==========================================================

  const renderPage = () => {
    switch (activeSection) {
      case 'Overview':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Transaction Analytics Overview
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Monitor your transaction performance and financial activities.
              </p>
            </div>

            {loading && (
              <div className="rounded-xl bg-white p-6 text-slate-500">
                Loading dashboard data...
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
                {error}
              </div>
            )}

            {summary && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                  <div
                    key={card.title}
                    className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                  >
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>

                    <h3 className="mt-4 break-words text-2xl font-bold text-slate-900">
                      {card.value}
                    </h3>

                    <p className="mt-3 text-xs text-slate-400">
                      {card.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <div className="xl:col-span-2">
                <MonthlyTransactionChart />
              </div>

              <TransactionStatusChart />
              <PaymentMethodsChart />
            </div>
          </div>
        )

      case 'Transactions':
        return (
          <div>
            <h2 className="mb-2 text-2xl font-bold text-slate-900">
              Transaction Management
            </h2>

            <p className="mb-8 text-sm text-slate-500">
              Search, filter and monitor individual transactions.
            </p>

            <TransactionsTable />
          </div>
        )

      case 'Analytics':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Transaction Analytics
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Explore transaction trends and business performance.
              </p>
            </div>

            <MonthlyTransactionChart />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <TransactionStatusChart />
              <PaymentMethodsChart />
            </div>

            <CustomerPerformanceChart />
          </div>
        )

      case 'Customers':
        return (
          <div>
            <h2 className="mb-2 text-2xl font-bold text-slate-900">
              Customer Analytics
            </h2>

            <p className="mb-8 text-sm text-slate-500">
              Analyze customer activity, transaction values and success rates.
            </p>

            <CustomerAnalytics />
          </div>
        )

      case 'Payment Methods':
        return (
          <div>
            <h2 className="mb-2 text-2xl font-bold text-slate-900">
              Payment Methods Analysis
            </h2>

            <p className="mb-8 text-sm text-slate-500">
              Compare transaction activity across payment channels.
            </p>

            <PaymentMethodsChart />
          </div>
        )

      case 'Pipeline Monitoring':
        if (user?.role.toLowerCase() !== 'admin') {
          return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
              You do not have permission to access pipeline monitoring.
            </div>
          )
        }

        return <PipelineMonitoring />

      case 'Settings':
        return (
          <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900">
              Settings
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Manage your FinTrack dashboard configuration.
            </p>

            <div className="mt-6 rounded-lg bg-slate-50 p-5">
              <p className="font-semibold text-slate-800">
                FinTrack Platform
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Transaction Analytics and ETL Monitoring System.
              </p>
            </div>
          </div>
        )

      default:
        return <p className="text-slate-600">Page not found.</p>
    }
  }

  // ==========================================================
  // CHECKING EXISTING SESSION
  // ==========================================================

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            FinTrack
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Checking your session...
          </p>
        </div>
      </div>
    )
  }

  // ==========================================================
  // SHOW LOGIN OR REGISTRATION PAGE
  // ==========================================================

  if (!user) {
    if (authPage === 'register') {
      return (
        <Register
          onNavigateToLogin={() => setAuthPage('login')}
          onRegistrationSuccess={() => setAuthPage('login')}
        />
      )
    }

    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        onNavigateToRegister={() => setAuthPage('register')}
      />
    )
  }

  // ==========================================================
  // AUTHENTICATED DASHBOARD
  // ==========================================================

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
      />

      <div className="min-w-0 flex-1">
        <Header />

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4 md:px-8">
          <div>
            <p className="font-semibold text-slate-800">
              Welcome, {user.full_name}
            </p>

            <p className="text-sm text-slate-500">
              {user.email}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">
              {user.role}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>

        <main className="p-6 md:p-8">
          <Suspense
            fallback={
              <div className="rounded-xl bg-white p-6 text-slate-500">
                Loading page...
              </div>
            }
          >
            {renderPage()}
          </Suspense>
        </main>
      </div>
    </div>
  )
}

export default App
