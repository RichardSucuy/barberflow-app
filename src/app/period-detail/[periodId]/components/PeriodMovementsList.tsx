'use client';

import { useState } from 'react';
import { Movement } from '@/types';

interface PeriodMovementsListProps {
  movements: Movement[];
}

type FilterType = 'ALL' | 'INCOME' | 'ADVANCE' | 'LOCAL_EXPENSE' | 'POCKET_LOAN';

const TYPE_CONFIG: Record<
  Movement['type'],
  { label: string; badge: string; amountText: string }
> = {
  INCOME: {
    label: 'Ingreso',
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    amountText: 'text-emerald-700',
  },
  ADVANCE: {
    label: 'Adelanto',
    badge: 'bg-amber-50 text-amber-700 border border-amber-200',
    amountText: 'text-amber-700',
  },
  LOCAL_EXPENSE: {
    label: 'Gasto Local',
    badge: 'bg-rose-50 text-rose-700 border border-rose-200',
    amountText: 'text-rose-700',
  },
  POCKET_LOAN: {
    label: 'Préstamo',
    badge: 'bg-slate-100 text-slate-700 border border-slate-200',
    amountText: 'text-slate-700',
  },
};

export function PeriodMovementsList({ movements = [] }: PeriodMovementsListProps) {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const safeMovements = Array.isArray(movements) ? movements : [];

  const filteredMovements =
    filter === 'ALL'
      ? safeMovements
      : safeMovements.filter((m) => m.type === filter);

  const filters: Array<{ value: FilterType; label: string; count: number }> = [
    { value: 'ALL', label: 'Todos', count: safeMovements.length },
    {
      value: 'INCOME',
      label: 'Ingresos',
      count: safeMovements.filter((m) => m.type === 'INCOME').length,
    },
    {
      value: 'ADVANCE',
      label: 'Adelantos',
      count: safeMovements.filter((m) => m.type === 'ADVANCE').length,
    },
    {
      value: 'LOCAL_EXPENSE',
      label: 'Gastos',
      count: safeMovements.filter((m) => m.type === 'LOCAL_EXPENSE').length,
    },
    {
      value: 'POCKET_LOAN',
      label: 'Préstamos',
      count: safeMovements.filter((m) => m.type === 'POCKET_LOAN').length,
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-6">
      <div className="mb-4">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          Movimientos del Periodo
        </h2>
        <p className="text-xs sm:text-sm text-slate-600">
          {filteredMovements.length} registros
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              filter === f.value
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {filteredMovements.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
          <p className="text-sm text-slate-600 font-medium">
            No hay movimientos de este tipo
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredMovements.map((mov) => {
            const config = TYPE_CONFIG[mov.type] || TYPE_CONFIG.INCOME;
            return (
              <div
                key={mov.id}
                className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 sm:p-4"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <span
                      className={`px-2 py-0.5 ${config.badge} rounded-md text-xs font-semibold inline-block mb-1.5`}
                    >
                      {config.label}
                    </span>
                    {mov.description && (
                      <p className="text-sm text-slate-900 break-words mb-0.5">
                        {mov.description}
                      </p>
                    )}
                    <p className="text-xs text-slate-600">
                      {new Date(mov.effectiveDate).toLocaleDateString('es-EC', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <p
                    className={`shrink-0 text-base sm:text-lg font-bold tabular-nums ${config.amountText}`}
                  >
                    ${mov.amount.toFixed(2)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
