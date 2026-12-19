'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface DashboardHeaderProps {
  userName?: string;
  userEmail?: string;
  onLogout: () => void;
}

const DESKTOP_LINKS = [
  { href: '/dashboard', label: 'Inicio' },
  { href: '/movements', label: 'Movimientos' },
  { href: '/close-period', label: 'Cierre' },
  { href: '/periods', label: 'Historial' },
] as const;

export function DashboardHeader({
  userName,
  userEmail,
  onLogout,
}: DashboardHeaderProps) {
  const pathname = usePathname();

  const formattedName = userName
    ? userName.trim().split(/\s+/).slice(0, 2).join(' ')
    : 'Usuario';

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16 gap-3">
          {/* Logo y navegación desktop */}
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/dashboard" className="flex items-center gap-1.5 shrink-0">
              <span className="text-lg sm:text-xl font-black tracking-tight text-slate-900">
                Barber<span className="text-amber-600">Flow</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {DESKTOP_LINKS.map((link) => {
                const active =
                  pathname === link.href ||
                  (link.href === '/periods' &&
                    pathname.startsWith('/period-detail'));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`min-h-[44px] inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      active
                        ? 'bg-amber-50 text-amber-800 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Usuario (desktop) y botón compacto de cierre de sesión */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold text-slate-900 leading-tight">
                {formattedName}
              </p>
              <p className="text-xs text-slate-500 leading-tight">{userEmail}</p>
            </div>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Cerrar sesión"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-50 hover:text-red-700 hover:bg-red-50 border border-slate-200 rounded-lg transition-colors"
            >
              <svg
                className="w-4 h-4 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>Salir</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
