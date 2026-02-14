'use client';

import { useRouter } from 'next/navigation';
import { Period } from '@/types';

interface QuickActionsGridProps {
  period: Period | null;
}

export function QuickActionsGrid({ period }: QuickActionsGridProps) {
  const router = useRouter();

  return (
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
  );
}