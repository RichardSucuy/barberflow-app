'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Period } from '@/types';

export default function DashboardPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState<Period | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    const fetchPeriod = async () => {
      try {
        const currentPeriod = await api.get('/periods/current');
        setPeriod(currentPeriod);
      } catch (error) {
        console.error('Error al obtener periodo:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchPeriod();
    }
  }, [user, authLoading, router]);

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-blue-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-slate-600 font-medium">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      
      {/* Header / Navbar - MEJORADO RESPONSIVE */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo */}
            <Link href="/dashboard" className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-800">
                Barber<span className="text-blue-600">Flow</span>
              </h1>
            </Link>

            {/* User menu - MEJORADO */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Info de usuario - Oculto en móvil */}
              <div className="text-right hidden md:block">
                <p className="text-sm font-medium text-slate-700">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              
              {/* Botón logout */}
              <button
                onClick={handleLogout}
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Welcome Section */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">
            Bienvenido, {user?.name?.split(' ')[0]}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">Panel de control de tu barbería</p>
        </div>

        {/* Period Status Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-800">Periodo Actual</h3>
                <p className="text-xs sm:text-sm text-slate-500">Estado del periodo de trabajo</p>
              </div>
            </div>

            {period && (
              <span className={`
                px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide
                self-start sm:self-auto
                ${period.status === 'OPEN' 
                  ? 'bg-emerald-100 text-emerald-700' 
                  : 'bg-slate-100 text-slate-700'
                }
              `}>
                {period.status === 'OPEN' ? 'Activo' : 'Cerrado'}
              </span>
            )}
          </div>

          {period ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-4">
              <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Estado</p>
                <p className="text-base sm:text-lg font-semibold text-slate-800">
                  {period.status === 'OPEN' ? 'Abierto' : 'Cerrado'}
                </p>
              </div>
              <div className="p-3 sm:p-4 bg-slate-50 rounded-lg">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Fecha de inicio</p>
                <p className="text-base sm:text-lg font-semibold text-slate-800">
                  {new Date(period.createdAt).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm sm:text-base text-slate-500 font-medium">No hay periodo activo</p>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">Inicia uno para comenzar a trabajar</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mb-6 sm:mb-8">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-4">Acciones rápidas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            
            {/* Registrar Movimientos */}
            <button
              onClick={() => router.push('/movements')}
              className="
                group relative overflow-hidden
                bg-white hover:bg-blue-50
                border-2 border-slate-200 hover:border-blue-300
                rounded-xl p-4 sm:p-6 
                transition-all duration-200
                text-left
                shadow-sm hover:shadow-md
              "
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors flex-shrink-0">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm sm:text-base font-semibold text-slate-800 mb-1">Registrar Movimientos</h4>
                  <p className="text-xs sm:text-sm text-slate-500">Agregar servicios y ventas del día</p>
                </div>
                <svg className="w-5 h-5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>

            {/* Cerrar Periodo */}
            <button
              onClick={() => router.push('/close-period')}
              disabled={period?.status === 'CLOSED' || !period}
              className="
                group relative overflow-hidden
                bg-white hover:bg-green-50
                border-2 border-slate-200 hover:border-green-300
                rounded-xl p-4 sm:p-6 
                transition-all duration-200
                text-left
                shadow-sm hover:shadow-md
                disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-slate-200
              "
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors flex-shrink-0">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm sm:text-base font-semibold text-slate-800 mb-1">Cerrar Periodo</h4>
                  <p className="text-xs sm:text-sm text-slate-500">Finalizar y calcular totales</p>
                </div>
                <svg className="w-5 h-5 text-slate-400 group-hover:text-green-600 group-hover:translate-x-1 transition-all flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          </div>
        </div>

        {/* Placeholder para estadísticas futuras */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-slate-100 rounded-lg flex-shrink-0">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-slate-800">Estadísticas</h3>
              <p className="text-xs sm:text-sm text-slate-500">Resumen de actividad</p>
            </div>
          </div>

          <div className="text-center py-8 sm:py-12">
            <svg className="w-12 h-12 sm:w-16 sm:h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
            <p className="text-sm sm:text-base text-slate-400 font-medium">Próximamente</p>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">Gráficos y reportes estarán disponibles aquí</p>
          </div>
        </div>

      </main>
    </div>
  );
}