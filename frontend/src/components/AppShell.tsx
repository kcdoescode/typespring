import { Link, Outlet } from 'react-router'

export function AppShell() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#1f0104]">
      <header className="border-b border-[#b9bdc7] bg-[#f8f9fa]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-[#1f0104] no-underline hover:opacity-80"
          >
            <span
              className="inline-block h-3 w-3 rounded-xs bg-[#ea940c]"
              aria-hidden="true"
            />
            <span className="font-mono text-base font-semibold tracking-tight">
              TypeSpring
            </span>
          </Link>
          <span className="rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 text-xs font-medium text-[#1f0104]">
            Java &amp; Spring Boot
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  )
}
