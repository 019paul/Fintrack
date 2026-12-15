
function Header() {
  return (
    <header className="w-full border-b border-slate-200 bg-white px-5 py-5 pl-20 sm:px-6 sm:py-6 sm:pl-20 md:pl-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            FinTrack
          </h1>

          <p className="mt-1 text-xs text-slate-500 sm:mt-2 sm:text-sm">
            Transaction Analytics Dashboard
          </p>
        </div>

        <div className="hidden text-xs text-slate-400 sm:block">
          Transaction Intelligence System
        </div>
      </div>
    </header>
  )
}

export default Header
