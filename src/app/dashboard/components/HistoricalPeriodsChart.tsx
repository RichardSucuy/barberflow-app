'use client';

import { useState } from 'react';
import { ClosedPeriod } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface HistoricalPeriodsChartProps {
  periods: ClosedPeriod[];
  loading?: boolean;
}

export function HistoricalPeriodsChart({ periods, loading }: HistoricalPeriodsChartProps) {
  const [isExpanded, setIsExpanded] = useState(true);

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

  if (!periods || periods.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-100 rounded-lg flex-shrink-0">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-800">Historial de Periodos</h3>
          </div>
        </div>
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-slate-400 font-medium">No hay periodos cerrados</p>
          <p className="text-sm text-slate-400 mt-1">Cierra tu primer periodo para ver estadísticas</p>
        </div>
      </div>
    );
  }

  const chartData = periods.slice(0, 5).reverse().map(period => ({
    name: new Date(period.closedAt).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
    Trabajador: period.workerShare,
    Dueño: period.ownerShare,
  }));

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 mb-6 sm:mb-8">
      
      {/* Header con botón collapse */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-100 rounded-lg flex-shrink-0">
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-800">Historial de Periodos</h3>
            <p className="text-xs sm:text-sm text-slate-500">Últimos {periods.length} periodos cerrados</p>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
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

      {/* Contenido colapsable */}
      {isExpanded && (
        <>
          {/* Gráfico */}
          <div className="mb-8">
            <h4 className="text-sm font-semibold text-slate-700 mb-4">División de Ganancias</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                  formatter={(value: number | undefined) => value !== undefined ? `$${value.toFixed(2)}` : '$0.00'}
                />
                <Legend />
                <Bar dataKey="Trabajador" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="Dueño" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Detalle de Periodos */}
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-4">Detalle de Periodos</h4>
            
            {/* Cards en móvil - CON RECUADROS MÁS MARCADOS */}
            <div className="md:hidden space-y-4">
              {periods.map((period) => (
                <div 
                  key={period.id} 
                  className="bg-gradient-to-br from-slate-50 to-white rounded-xl p-4 border-2 border-slate-200 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start mb-3 pb-3 border-b border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Fecha de cierre</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {new Date(period.closedAt).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 mb-1">Ingresos Totales</p>
                      <p className="text-base font-bold text-emerald-600">
                        ${period.totalIncome.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                      <p className="text-xs text-blue-600 font-medium mb-1">Trabajador (50%)</p>
                      <p className="text-lg font-bold text-blue-700">
                        ${period.workerShare.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                      <p className="text-xs text-purple-600 font-medium mb-1">Dueño (50%)</p>
                      <p className="text-lg font-bold text-purple-700">
                        ${period.ownerShare.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                    <p className="text-xs text-green-600 font-medium mb-1">💰 Pago Neto al Trabajador</p>
                    <p className="text-xl font-black text-green-700">
                      ${period.netPayment.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabla en desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-300">
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Fecha Cierre</th>
                    <th className="text-right py-3 px-4 font-semibold text-slate-700">Ingresos</th>
                    <th className="text-right py-3 px-4 font-semibold text-slate-700">Trabajador</th>
                    <th className="text-right py-3 px-4 font-semibold text-slate-700">Dueño</th>
                    <th className="text-right py-3 px-4 font-semibold text-slate-700">Pago Neto</th>
                  </tr>
                </thead>
                <tbody>
                  {periods.map((period) => (
                    <tr key={period.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {new Date(period.closedAt).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-emerald-600">
                        ${period.totalIncome.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-blue-600">
                        ${period.workerShare.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-purple-600">
                        ${period.ownerShare.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-green-700">
                        ${period.netPayment.toFixed(2)}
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