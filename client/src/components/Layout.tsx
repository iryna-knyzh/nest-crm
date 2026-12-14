import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const links = [
  { to: '/', label: 'Огляд', end: true },
  { to: '/clients', label: 'Клієнти' },
  { to: '/deals', label: 'Угоди' },
  { to: '/tasks', label: 'Задачі' },
];

export function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
          <span className="hidden items-center gap-2 font-semibold sm:flex">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-sm text-white">C</span>
            <span className="hidden sm:inline">Nest CRM</span>
          </span>
          <nav className="flex gap-1 overflow-x-auto">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-1.5 text-sm whitespace-nowrap sm:px-3 transition ${isActive ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-right leading-tight md:block">
              <span className="block font-medium">{user?.name}</span>
              <span className="block text-xs text-muted">{user?.role === 'ADMIN' ? 'Адміністратор' : 'Менеджер'}</span>
            </span>
            <button onClick={logout} className="btn-ghost px-2.5 py-1.5">Вийти</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
