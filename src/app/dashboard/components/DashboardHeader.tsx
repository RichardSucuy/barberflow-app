'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface DashboardHeaderProps {
  userName?: string;
  userEmail?: string;
  onLogout: () => void;
}

export function DashboardHeader({ userName, userEmail, onLogout }: DashboardHeaderProps) {
  const pathname = usePathname();

  // Lógica: Si hay nombre, lo limpia y toma las primeras 2 palabras.
  // Ejemplo: "Richard Antonio Sucuy" -> "Richard Antonio"
  const formattedName = userName 
    ? userName.trim().split(/\s+/).slice(0, 2).join(' ') 
    : 'Usuario'; 

  return (
    <header className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo y navegación */}
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-800">
                Barber<span className="text-blue-600">Flow</span>
              </h1>
            </Link>

            {/* Links de navegación */}
            <nav className="hidden md:flex items-center gap-1">
              <Link
                href="/dashboard"
                className={`
                  px-3 py-2 text-sm font-medium rounded-lg transition-colors
                  ${pathname === '/dashboard'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }
                `}
              >
                Dashboard
              </Link>
              <Link
                href="/periods"
                className={`
                  px-3 py-2 text-sm font-medium rounded-lg transition-colors
                  ${pathname === '/periods'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }
                `}
              >
                Historial
              </Link>
            </nav>
          </div>

          {/* User menu */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="text-right hidden md:block">
              {/* ✅ Aquí aparece el nombre formateado */}
              <p className="text-sm font-medium text-slate-700">{formattedName}</p>
              <p className="text-xs text-slate-500">{userEmail}</p>
            </div>
            
            <button
              onClick={onLogout}
              className="
                flex items-center gap-2 
                px-3 py-2 sm:px-4 sm:py-2
                text-sm font-medium text-slate-700
                hover:text-red-600 hover:bg-red-50
                rounded-lg transition-colors duration-200
              "
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}