'use client';

import { Period } from '@/types';

interface PeriodStatusCardProps {
  period: Period | null;
}

export function PeriodStatusCard({ period }: PeriodStatusCardProps) {
  return (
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
  );
}