import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '../../lib/cn';

const navItems = [
  { to: '/', label: 'Журнал работ', end: true },
  { to: '/work-types', label: 'Виды работ', end: true },
];

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100 lg:flex-row">
      <aside className="flex shrink-0 flex-col border-b border-slate-200 bg-slate-900 text-slate-300 lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">СтройЖурнал</p>
            <p className="text-xs text-slate-400">Учёт работ на объекте</p>
          </div>
        </div>
        <nav className="flex gap-1 px-3 pb-4 lg:flex-col">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/60 hover:text-white',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
