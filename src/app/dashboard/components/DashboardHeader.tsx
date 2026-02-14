'use client';

import Link from 'next/link';

interface DashboardHeaderProps {
  userName?: string;
  userEmail?: string;
  onLogout: () => void;
}

export function DashboardHeader({ userName, userEmail, onLogout }: DashboardHeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-800">
              Barber<span className="text-blue-600">Flow</span>
            </h1>
          </Link>

          {/* User menu */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Info de usuario - Oculto en móvil */}
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium text-slate-700">{userName}</p>
              <p className="text-xs text-slate-500">{userEmail}</p>
            </div>
            
            {/* Botón logout */}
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