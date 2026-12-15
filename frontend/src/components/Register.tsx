
import { useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import api from '../services/api'

interface RegisterProps {
  onNavigateToLogin: () => void
  onRegistrationSuccess: () => void
}

interface RegisterResponse {
  message?: string
}

interface RegisterErrorResponse {
  error?: string
}

function Register({
  onNavigateToLogin,
  onRegistrationSuccess,
}: RegisterProps) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (password.length < 12) {
      setError('Password must contain at least 12 characters.')
      return
    }

    if (password.length > 1024) {
      setError('Password is too long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!fullName.trim()) {
      setError('Please enter your full name.')
      return
    }

    setLoading(true)

    try {
      const response = await api.post<RegisterResponse>('/auth/register', {
        full_name: fullName.trim(),
        email: email.trim(),
        password,
      })

      setSuccess(
        response.data.message ||
          'Account created successfully. Please log in.',
      )

      setFullName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')

      window.setTimeout(() => {
        onRegistrationSuccess()
      }, 1500)
    } catch (err: unknown) {
      const message = isAxiosError<RegisterErrorResponse>(err)
        ? err.response?.data?.error
        : undefined

      setError(
        message || 'Unable to create your account. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            FinTrack
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Transaction Intelligence System
          </p>

          <h2 className="mt-8 text-xl font-semibold text-slate-800">
            Create Your Account
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Register to manage and analyse your transactions.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label
              htmlFor="register-name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>

            <input
              id="register-name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              maxLength={150}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>

            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              maxLength={255}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimum 12 characters"
              autoComplete="new-password"
              minLength={12}
              maxLength={1024}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Confirm Password
            </label>

            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm your password"
              autoComplete="new-password"
              minLength={12}
              maxLength={1024}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
            >
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onNavigateToLogin}
            className="font-semibold text-blue-600 hover:text-blue-800"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  )
}

export default Register
