'use client';

import { MovementStats } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface CurrentPeriodStatsProps {
  stats: MovementStats | null;
  loading?: boolean;
}

export function CurrentPeriodStats({ stats, loading }: CurrentPeriodStatsProps) {
  if (loading) {
    // ... (Tu código de skeleton/loading se mantiene igual)
    return <p>Cargando...</p>; 
  }

  if (!stats) return null;

  // Umbral para empezar a abreviar (puedes bajarlo a 9999 si prefieres abreviar desde los mil)
  const threshold = 99999;

  return (
    <div className="mb-6 sm:mb-8">
      <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-4">Estadísticas del Periodo Actual</h3>
      
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        
        {/* Card Genérica Reutilizable internamente */}
        {[
          { label: 'Ingresos', val: stats.totalIncome, color: 'text-emerald-600', dot: 'bg-emerald-500' },
          { label: 'Adelantos', val: stats.totalAdvances, color: 'text-orange-600', dot: 'bg-orange-500' },
          { label: 'Gastos', val: stats.totalExpenses, color: 'text-red-600', dot: 'bg-red-500' },
          { label: 'Préstamos', val: stats.totalLoans, color: 'text-purple-600', dot: 'bg-purple-500' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 overflow-hidden">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2 h-2 ${item.dot} rounded-full`}></div>
              <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">{item.label}</p>
            </div>
            <p className={`text-lg sm:text-xl font-bold ${item.color} truncate`}>
              {formatCurrency(item.val, item.val > threshold)}
            </p>
          </div>
        ))}

        {/* Balance Neto (Caja Azul destacada) */}
        <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md p-4 overflow-hidden">
          <p className="text-[10px] font-medium text-blue-100 uppercase tracking-wide mb-2">Balance Neto</p>
          <p className="text-xl sm:text-2xl font-bold text-white truncate">
            {formatCurrency(stats.netBalance, Math.abs(stats.netBalance) > threshold)}
          </p>
        </div>
      </div>
    </div>
  );
}