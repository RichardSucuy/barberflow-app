'use client';

import { useRouter } from 'next/navigation';
import { Period } from '@/types';

interface QuickActionsGridProps {
  period: Period | null;
}

export function QuickActionsGrid({ period }: QuickActionsGridProps) {
  const router = useRouter();

  return (
    <section className="mb-5 sm:mb-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Registrar Movimientos — acción primaria carbón/ámbar */}
        <button
          type="button"
          onClick={() => router.push('/movements')}
          className="min-h-[64px] bg-slate-900 hover:bg-slate-800 text-white rounded-xl p-3.5 sm:p-5 text-left shadow-xs transition-colors flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="p-2 bg-amber-500/20 text-amber-400 rounded-lg shrink-0">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </span>
            <svg
              className="w-4 h-4 text-slate-400 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
              Registrar Movimientos
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 line-clamp-1">
              Cortes, gastos y adelantos
            </p>
          </div>
        </button>

        {/* Cerrar Periodo */}
        <button
          type="button"
          onClick={() => router.push('/close-period')}
          disabled={period?.status === 'CLOSED' || !period}
          className="min-h-[64px] bg-white hover:bg-amber-50/50 border border-slate-200 hover:border-amber-300 text-slate-900 rounded-xl p-3.5 sm:p-5 text-left shadow-xs transition-colors flex flex-col justify-between gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-slate-200"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="p-2 bg-emerald-50 text-emerald-700 rounded-lg shrink-0">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </span>
            <svg
              className="w-4 h-4 text-slate-400 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
              Cerrar Periodo
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 line-clamp-1">
              Calcular cierre 50/50
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
