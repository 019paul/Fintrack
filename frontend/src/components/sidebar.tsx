
import { useState } from 'react'

const navigation = [
  'Overview',
  'Transactions',
  'Analytics',
  'Customers',
  'Payment Methods',
  'Pipeline Monitoring',
]

interface SidebarProps {
  activeSection: string
  onNavigate: (section: string) => void
}

function Sidebar({ activeSection, onNavigate }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleNavigate = (section: string) => {
    onNavigate(section)
    setMobileOpen(false)
  }

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-slate-950 p-3 text-white shadow-lg md:hidden"
        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex min-h-screen w-64 shrink-0 flex-col bg-slate-950 px-5 py-7 text-white transition-transform duration-300 md:sticky md:top-0 md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-10">
          <h1 className="text-2xl font-bold">FinTrack</h1>
          <p className="mt-2 text-xs text-slate-400">
            Transaction Intelligence
          </p>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Main Menu
        </p>

        <nav className="flex-1 space-y-2">
          {navigation.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleNavigate(item)}
              className={`block w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                activeSection === item
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="border-t border-slate-800 pt-5">
          <button
            type="button"
            onClick={() => handleNavigate('Settings')}
            className={`block w-full rounded-lg px-4 py-3 text-left text-sm transition ${
              activeSection === 'Settings'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            Settings
          </button>

          <div className="mt-6 rounded-lg bg-slate-900 p-3">
            <p className="text-sm font-medium">FinTrack Platform</p>
            <p className="mt-1 text-xs text-slate-400">
              Data Analytics System
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
