'use client';

import { useState } from 'react';
import { Movement } from '@/types';

interface PeriodMovementsListProps {
  movements: Movement[];
}

type FilterType = 'ALL' | 'INCOME' | 'ADVANCE' | 'LOCAL_EXPENSE' | 'POCKET_LOAN';

export function PeriodMovementsList({ movements = [] }: PeriodMovementsListProps) {
  const [filter, setFilter] = useState<FilterType>('ALL');

  // Aseguramos que siempre sea un array para evitar errores de .filter o .length
  const safeMovements = Array.isArray(movements) ? movements : [];

  const getTypeConfig = (type: string) => {
    const configs = {
      INCOME: { label: 'Ingreso', bgClass: 'bg-emerald-100', textClass: 'text-emerald-700', borderClass: 'border-emerald-500' },
      ADVANCE: { label: 'Adelanto', bgClass: 'bg-orange-100', textClass: 'text-orange-700', borderClass: 'border-orange-500' },
      LOCAL_EXPENSE: { label: 'Gasto', bgClass: 'bg-red-100', textClass: 'text-red-700', borderClass: 'border-red-500' },
      POCKET_LOAN: { label: 'Préstamo', bgClass: 'bg-purple-100', textClass: 'text-purple-700', borderClass: 'border-purple-500' },
    };
    return configs[type as keyof typeof configs] || configs.INCOME;
  };

  const filteredMovements = filter === 'ALL' 
    ? safeMovements 
    : safeMovements.filter(m => m.type === filter);

  const filters = [
    { value: 'ALL', label: 'Todos', count: safeMovements.length },
    { value: 'INCOME', label: 'Ingresos', count: safeMovements.filter(m => m.type === 'INCOME').length },
    { value: 'ADVANCE', label: 'Adelantos', count: safeMovements.filter(m => m.type === 'ADVANCE').length },
    { value: 'LOCAL_EXPENSE', label: 'Gastos', count: safeMovements.filter(m => m.type === 'LOCAL_EXPENSE').length },
    { value: 'POCKET_LOAN', label: 'Préstamos', count: safeMovements.filter(m => m.type === 'POCKET_LOAN').length },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-100 rounded-lg">
            <svg className="w-6 h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Movimientos del Periodo</h2>
            <p className="text-sm text-slate-500">{filteredMovements.length} registros</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value as FilterType)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === f.value ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {filteredMovements.length === 0 ? (
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-slate-400 font-medium">No hay movimientos de este tipo</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMovements.map((mov) => {
            const config = getTypeConfig(mov.type);
            return (
              <div key={mov.id} className={`border-l-4 ${config.borderClass} bg-slate-50 rounded-r-lg p-4 hover:bg-slate-100 transition-colors`}>
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 ${config.bgClass} ${config.textClass} rounded text-xs font-semibold`}>
                        {config.label}
                      </span>
                    </div>
                    {mov.description && <p className="text-sm text-slate-700 mb-1">{mov.description}</p>}
                    <p className="text-xs text-slate-500">
                      {new Date(mov.effectiveDate).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-xl font-bold ${config.textClass}`}>${mov.amount.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}