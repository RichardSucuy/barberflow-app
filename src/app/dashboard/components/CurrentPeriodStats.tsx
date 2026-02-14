'use client';

import { MovementStats } from '@/types';

interface CurrentPeriodStatsProps {
  stats: MovementStats | null;
  loading?: boolean;
}

export function CurrentPeriodStats({ stats, loading }: CurrentPeriodStatsProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6 sm:mb-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-24 bg-slate-100 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="mb-6 sm:mb-8">
      <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-4">Estadísticas del Periodo Actual</h3>
      
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        
        {/* Total Ingresos */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Ingresos</p>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-emerald-600">
            ${stats.totalIncome.toFixed(2)}
          </p>
        </div>

        {/* Total Adelantos */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Adelantos</p>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-orange-600">
            ${stats.totalAdvances.toFixed(2)}
          </p>
        </div>

        {/* Total Gastos */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Gastos</p>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-red-600">
            ${stats.totalExpenses.toFixed(2)}
          </p>
        </div>

        {/* Total Préstamos */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Préstamos</p>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-purple-600">
            ${stats.totalLoans.toFixed(2)}
          </p>
        </div>

        {/* Balance Neto */}
        <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md p-4">
          <p className="text-xs font-medium text-blue-100 uppercase tracking-wide mb-2">Balance Neto</p>
          <p className={`text-xl sm:text-2xl font-bold ${stats.netBalance >= 0 ? 'text-white' : 'text-red-100'}`}>
            ${stats.netBalance.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}