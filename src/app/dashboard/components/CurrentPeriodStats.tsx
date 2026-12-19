'use client';

import { MovementStats } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface CurrentPeriodStatsProps {
  stats: MovementStats | null;
  loading?: boolean;
}

export function CurrentPeriodStats({ stats, loading }: CurrentPeriodStatsProps) {
  if (loading) {
    return <p className="text-sm text-slate-600">Cargando estadísticas...</p>;
  }

  if (!stats) return null;

  const threshold = 99999;

  return (
    <section className="mb-5 sm:mb-6">
      <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-3">
        Caja del Periodo Actual
      </h3>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
        {[
          {
            label: 'Ingresos',
            val: stats.totalIncome,
            color: 'text-emerald-700',
            dot: 'bg-emerald-500',
          },
          {
            label: 'Adelantos',
            val: stats.totalAdvances,
            color: 'text-amber-700',
            dot: 'bg-amber-500',
          },
          {
            label: 'Gastos',
            val: stats.totalExpenses,
            color: 'text-red-700',
            dot: 'bg-red-500',
          },
          {
            label: 'Préstamos',
            val: stats.totalLoans,
            color: 'text-purple-700',
            dot: 'bg-purple-500',
          },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-xl border border-slate-200 shadow-xs p-3 sm:p-4 min-w-0"
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className={`w-2 h-2 rounded-full shrink-0 ${item.dot}`} />
              <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide truncate">
                {item.label}
              </p>
            </div>
            <p
              className={`text-base sm:text-xl font-bold tabular-nums truncate ${item.color}`}
            >
              {formatCurrency(item.val, item.val > threshold)}
            </p>
          </div>
        ))}

        {/* Balance Neto — destacado carbón/ámbar */}
        <div className="col-span-2 lg:col-span-1 bg-slate-900 rounded-xl border border-slate-800 shadow-xs p-3.5 sm:p-4 min-w-0 flex items-center justify-between lg:block">
          <p className="text-[11px] font-semibold text-amber-400 uppercase tracking-wide lg:mb-1.5">
            Balance Neto
          </p>
          <p className="text-lg sm:text-2xl font-extrabold text-white tabular-nums truncate">
            {formatCurrency(
              stats.netBalance,
              Math.abs(stats.netBalance) > threshold,
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
