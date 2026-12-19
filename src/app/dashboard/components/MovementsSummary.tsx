'use client';

import { useState } from 'react';
import { Movement } from '@/types';

interface MovementsSummaryProps {
  movements: Movement[];
  loading?: boolean;
}

export function MovementsSummary({ movements, loading }: MovementsSummaryProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const getTypeConfig = (type: string) => {
    const configs = {
      INCOME: {
        label: 'Ingreso',
        bgClass: 'bg-emerald-100',
        textClass: 'text-emerald-700',
        borderClass: 'border-emerald-500',
      },
      ADVANCE: {
        label: 'Adelanto',
        bgClass: 'bg-orange-100',
        textClass: 'text-orange-700',
        borderClass: 'border-orange-500',
      },
      LOCAL_EXPENSE: {
        label: 'Gasto',
        bgClass: 'bg-red-100',
        textClass: 'text-red-700',
        borderClass: 'border-red-500',
      },
      POCKET_LOAN: {
        label: 'Préstamo',
        bgClass: 'bg-purple-100',
        textClass: 'text-purple-700',
        borderClass: 'border-purple-500',
      },
    };
    return configs[type as keyof typeof configs] || configs.INCOME;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-slate-100 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const recentMovements = movements.slice(0, 5);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
      
      {/* Header con botón collapse */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-100 rounded-lg flex-shrink-0">
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Últimos Movimientos</h3>
            <p className="text-xs sm:text-sm text-slate-600">Actividad reciente</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold">
            {movements.length} total
          </span>
          
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center hover:bg-slate-100 rounded-lg transition-colors"
            aria-label={isExpanded ? 'Colapsar' : 'Expandir'}
          >
            <svg 
              className={`w-5 h-5 text-slate-600 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Contenido colapsable */}
      {isExpanded && (
        <>
          {recentMovements.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-slate-400 font-medium">No hay movimientos registrados</p>
              <p className="text-sm text-slate-400 mt-1">Comienza agregando uno</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentMovements.map((mov) => {
                const config = getTypeConfig(mov.type);
                return (
                  <div 
                    key={mov.id} 
                    className={`
                      border-l-4 ${config.borderClass} 
                      bg-slate-50 rounded-r-lg p-4
                      hover:bg-slate-100 transition-colors
                    `}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 ${config.bgClass} ${config.textClass} rounded text-xs font-semibold`}>
                            {config.label}
                          </span>
                        </div>
                        {mov.description && (
                          <p className="text-sm text-slate-700 mb-1">{mov.description}</p>
                        )}
                        <p className="text-xs text-slate-500">
                          {new Date(mov.effectiveDate).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={`text-lg font-bold ${config.textClass}`}>
                          ${mov.amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}