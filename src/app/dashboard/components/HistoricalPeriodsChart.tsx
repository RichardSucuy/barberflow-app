'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ClosedPeriod } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface HistoricalPeriodsChartProps {
  periods: ClosedPeriod[] | { data?: ClosedPeriod[] } | null | undefined;
  loading?: boolean;
}

const emptySubscribe = () => () => {};

export function HistoricalPeriodsChart({ periods, loading }: HistoricalPeriodsChartProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  // --- NORMALIZACIÓN DE DATOS (Seguridad) ---
  const safePeriods: ClosedPeriod[] = Array.isArray(periods) 
    ? periods 
    : (periods?.data || []);

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3"></div>
          <div className="h-64 bg-slate-100 rounded"></div>
        </div>
      </div>
    );
  }

  if (safePeriods.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-slate-100 rounded-lg">
            <svg className="w-6 h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-800">Historial de Periodos</h3>
        </div>
        <div className="text-center py-12 text-slate-400">
          <p className="font-medium">No hay periodos cerrados aún.</p>
        </div>
      </div>
    );
  }

  const recentPeriods = safePeriods.slice(0, 5);

  // Preparamos datos del gráfico (Clonamos para no afectar el orden de la tabla)
  const chartData = [...recentPeriods].reverse().map(period => ({
    name: new Date(period.closedAt).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
    Trabajador: period.workerShare || 0,
    Dueño: period.ownerShare || 0,
  }));

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 mb-6 sm:mb-8">
      
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-100 rounded-lg flex-shrink-0">
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Historial de Periodos</h3>
            <p className="text-xs sm:text-sm text-slate-600">Últimos {recentPeriods.length} periodos cerrados</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-label={isExpanded ? 'Colapsar historial' : 'Expandir historial'}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center hover:bg-slate-100 rounded-lg transition-colors"
        >
          <svg className={`w-5 h-5 text-slate-600 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {isExpanded && (
        <>
          <div className="mb-8">
            <h4 className="text-sm font-semibold text-slate-900 mb-4 text-center sm:text-left">División de Ganancias</h4>
            <div className="h-[250px] sm:h-[300px] w-full">
              {isClient && (
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis 
                    dataKey="name" 
                    tick={{fontSize: 12, fill: '#475569'}} 
                    axisLine={false}
                    tickLine={false}
                    />
                    <YAxis 
                    tickFormatter={(val) => formatCurrency(val, true)} 
                    tick={{fontSize: 12, fill: '#475569'}} 
                    axisLine={false}
                    tickLine={false}
                    />
                    <Tooltip 
                    formatter={(value: number | string | ReadonlyArray<number | string> | undefined) =>
                      formatCurrency(Number(Array.isArray(value) ? value[0] : (value ?? 0)))
                    } 
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#0f172a', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ color: '#0f172a' }} />
                    <Bar dataKey="Trabajador" fill="#111827" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Dueño" fill="#d97706" radius={[4, 4, 0, 0]} />
                </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Últimos 5 periodos cerrados
              </h4>
              <Link
                href="/periods"
                className="min-h-[44px] inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-amber-700 hover:bg-amber-50 transition-colors shrink-0"
              >
                <span>Ver historial completo</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            
            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {recentPeriods.map((p) => (
                <Link key={p.id} href={`/period-detail/${p.id}`} className="block bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:border-amber-300 transition-colors">
                  <div className="flex justify-between border-b border-slate-100 pb-2 mb-3">
                    <span className="text-sm font-bold text-slate-900">{new Date(p.closedAt).toLocaleDateString('es-EC')}</span>
                    <span className="text-emerald-700 font-bold tabular-nums">${(p.totalIncome || 0).toFixed(2)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
                    <div className="bg-slate-100 text-slate-900 p-2 rounded tabular-nums">T: ${(p.workerShare || 0).toFixed(2)}</div>
                    <div className="bg-amber-50 text-amber-800 p-2 rounded tabular-nums">D: ${(p.ownerShare || 0).toFixed(2)}</div>
                  </div>
                  <div className="mt-2.5 bg-emerald-50 border border-emerald-200 p-2 rounded text-center text-emerald-800 font-bold tabular-nums">
                    Neto: ${(p.netPayment || 0).toFixed(2)}
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-slate-900">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-slate-600 uppercase text-[11px] tracking-wider">
                    <th className="text-left py-3 px-4">Fecha</th>
                    <th className="text-right py-3 px-4">Ingresos</th>
                    <th className="text-right py-3 px-4">Trabajador</th>
                    <th className="text-right py-3 px-4">Dueño</th>
                    <th className="text-right py-3 px-4">Neto</th>
                    <th className="text-center py-3 px-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentPeriods.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-900">{new Date(p.closedAt).toLocaleDateString('es-EC')}</td>
                      <td className="py-3 px-4 text-right text-emerald-700 font-semibold tabular-nums">${(p.totalIncome || 0).toFixed(2)}</td>
                      <td className="py-3 px-4 text-right text-slate-900 tabular-nums">${(p.workerShare || 0).toFixed(2)}</td>
                      <td className="py-3 px-4 text-right text-amber-700 tabular-nums">${(p.ownerShare || 0).toFixed(2)}</td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-800 tabular-nums">${(p.netPayment || 0).toFixed(2)}</td>
                      <td className="py-3 px-4 text-center">
                        <Link href={`/period-detail/${p.id}`} className="text-amber-700 hover:underline font-semibold">Ver</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}