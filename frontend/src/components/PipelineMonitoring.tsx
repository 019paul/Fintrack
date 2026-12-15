
import { useCallback, useEffect, useState } from 'react'
import api from '../services/api'

interface PipelineRun {
  run_id: number
  pipeline_name: string
  status: string
  started_at: string | null
  completed_at: string | null
  duration_seconds: number | null
  raw_records: number
  cleaned_records: number
  processed_records: number
  error_message: string | null
}

interface PipelineSummary {
  total_runs: number
  successful_runs: number
  failed_runs: number
  running_runs: number
  average_duration_seconds: number
  latest_run: PipelineRun | null
}

interface PipelineHistory {
  runs: PipelineRun[]
  total_runs: number
  page: number
  per_page: number
  total_pages: number
}

function PipelineMonitoring() {
  const [summary, setSummary] = useState<PipelineSummary | null>(null)
  const [history, setHistory] = useState<PipelineHistory | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch data without setting loading synchronously at effect startup.
  const fetchPipelineData = useCallback(async () => {
    try {
      const [summaryResponse, historyResponse] = await Promise.all([
        api.get<PipelineSummary>('/pipeline/summary'),
        api.get<PipelineHistory>('/pipeline/runs', {
          params: { page, per_page: 10 },
        }),
      ])

      setSummary(summaryResponse.data)
      setHistory(historyResponse.data)
      setError('')
    } catch (err: unknown) {
      console.error('Pipeline monitoring API error:', err)

      setError(
        'Unable to load pipeline monitoring data. Check that the Flask API is running.',
      )
    } finally {
      setLoading(false)
    }
  }, [page])

  // Initial loading and page changes.
  useEffect(() => {
    let cancelled = false

    const loadData = async () => {
      try {
        const [summaryResponse, historyResponse] = await Promise.all([
          api.get<PipelineSummary>('/pipeline/summary'),
          api.get<PipelineHistory>('/pipeline/runs', {
            params: { page, per_page: 10 },
          }),
        ])

        if (!cancelled) {
          setSummary(summaryResponse.data)
          setHistory(historyResponse.data)
          setError('')
        }
      } catch (err: unknown) {
        console.error('Pipeline monitoring API error:', err)

        if (!cancelled) {
          setError(
            'Unable to load pipeline monitoring data. Check that the Flask API is running.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadData()

    return () => {
      cancelled = true
    }
  }, [page])

  // Manual refresh.
  const handleRefresh = () => {
    setLoading(true)
    setError('')
    void fetchPipelineData()
  }

  const formatDate = (date: string | null) => {
    if (!date) return 'Not completed'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Invalid date'
    }

    return parsedDate.toLocaleString('en-NG', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const formatDuration = (duration: number | null) => {
    if (duration === null) return '—'
    return `${duration.toFixed(3)} sec`
  }

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'success':
        return 'bg-emerald-100 text-emerald-700'
      case 'failed':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-amber-100 text-amber-700'
    }
  }

  const metricCards = [
    {
      title: 'Total Pipeline Runs',
      value: summary?.total_runs ?? 0,
      description: 'All recorded executions',
      color: 'text-blue-600',
    },
    {
      title: 'Successful Runs',
      value: summary?.successful_runs ?? 0,
      description: 'Completed successfully',
      color: 'text-emerald-600',
    },
    {
      title: 'Failed Runs',
      value: summary?.failed_runs ?? 0,
      description: 'Executions with errors',
      color: 'text-red-600',
    },
    {
      title: 'Average Duration',
      value: `${(summary?.average_duration_seconds ?? 0).toFixed(3)} sec`,
      description: 'Average execution time',
      color: 'text-violet-600',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Pipeline Monitoring
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Monitor ETL pipeline executions, performance and processing history.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {loading && !summary && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">
          Loading pipeline monitoring data...
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">
              {card.title}
            </p>

            <h3 className={`mt-4 break-words text-3xl font-bold ${card.color}`}>
              {card.value}
            </h3>

            <p className="mt-3 text-xs text-slate-400">
              {card.description}
            </p>
          </div>
        ))}
      </div>

      {/* Latest execution */}
      {summary?.latest_run && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Latest Pipeline Execution
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Run #{summary.latest_run.run_id}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-xs font-bold uppercase ${getStatusClass(summary.latest_run.status)}`}
            >
              {summary.latest_run.status}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500">Pipeline Name</p>
              <p className="mt-2 font-semibold text-slate-800">
                {summary.latest_run.pipeline_name}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Started At</p>
              <p className="mt-2 text-sm font-medium text-slate-800">
                {formatDate(summary.latest_run.started_at)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Completed At</p>
              <p className="mt-2 text-sm font-medium text-slate-800">
                {formatDate(summary.latest_run.completed_at)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Duration</p>
              <p className="mt-2 font-semibold text-slate-800">
                {formatDuration(summary.latest_run.duration_seconds)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Raw Records</p>
              <p className="mt-2 text-xl font-bold text-slate-900">
                {summary.latest_run.raw_records.toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Cleaned Records</p>
              <p className="mt-2 text-xl font-bold text-slate-900">
                {summary.latest_run.cleaned_records.toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Processed Records</p>
              <p className="mt-2 text-xl font-bold text-slate-900">
                {summary.latest_run.processed_records.toLocaleString()}
              </p>
            </div>
          </div>

          {summary.latest_run.error_message && (
            <div className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {summary.latest_run.error_message}
            </div>
          )}
        </section>
      )}

      {/* Pipeline history */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-900">
            Pipeline Execution History
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            A record of previous ETL pipeline executions.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Run ID</th>
                <th className="px-6 py-4">Pipeline</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Raw Records</th>
                <th className="px-6 py-4">Cleaned</th>
                <th className="px-6 py-4">Processed</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Started At</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {history?.runs.map((run) => (
                <tr key={run.run_id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold text-slate-800">
                    #{run.run_id}
                  </td>

                  <td className="px-6 py-4 text-slate-700">
                    {run.pipeline_name}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${getStatusClass(run.status)}`}
                    >
                      {run.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {run.raw_records.toLocaleString()}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {run.cleaned_records.toLocaleString()}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {run.processed_records.toLocaleString()}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {formatDuration(run.duration_seconds)}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {formatDate(run.started_at)}
                  </td>
                </tr>
              ))}

              {history && history.runs.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No pipeline executions have been recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Total executions: {history?.total_runs ?? 0}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => {
                setLoading(true)
                setPage((current) => current - 1)
              }}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-600">
              Page {history?.page ?? 1} of {history?.total_pages ?? 1}
            </span>

            <button
              type="button"
              disabled={
                page >= (history?.total_pages ?? 1) || loading
              }
              onClick={() => {
                setLoading(true)
                setPage((current) => current + 1)
              }}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default PipelineMonitoring
