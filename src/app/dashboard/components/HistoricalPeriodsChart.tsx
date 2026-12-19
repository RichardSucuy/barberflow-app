'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ClosedPeriod } from '@/types';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface HistoricalPeriodsChartProps {
  periods: ClosedPeriod[] | { data?: ClosedPeriod[] } | null | undefined;
  loading?: boolean;
}

type SeriesKey = 'myPayment' | 'owner' | 'total';

const SERIES_CONFIG: ReadonlyArray<{
  key: SeriesKey;
  dataKey: string;
  label: string;
  color: string;
  gradientId: string;
  activeClass: string;
}> = [
  {
    key: 'myPayment',
    dataKey: 'Mi pago',
    label: 'Mi pago',
    color: '#d97706',
    gradientId: 'bf-grad-mypayment',
    activeClass: 'bg-amber-600 text-white border-amber-600',
  },
  {
    key: 'owner',
    dataKey: 'Dueño',
    label: 'Dueño',
    color: '#111827',
    gradientId: 'bf-grad-owner',
    activeClass: 'bg-slate-900 text-white border-slate-900',
  },
  {
    key: 'total',
    dataKey: 'Total',
    label: 'Total',
    color: '#059669',
    gradientId: 'bf-grad-total',
    activeClass: 'bg-emerald-600 text-white border-emerald-600',
  },
];

const emptySubscribe = () => () => {};

export function HistoricalPeriodsChart({
  periods,
  loading,
}: HistoricalPeriodsChartProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
    myPayment: true,
    owner: true,
    total: false,
  });

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const toggleSeries = (key: SeriesKey) => {
    setVisibleSeries((prev) => {
      const activeCount = Object.values(prev).filter(Boolean).length;
      if (prev[key] && activeCount <= 1) {
        return prev;
      }
      return { ...prev, [key]: !prev[key] };
    });
  };

  const safePeriods: ClosedPeriod[] = Array.isArray(periods)
    ? periods
    : periods?.data || [];

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="h-64 bg-slate-100 rounded" />
        </div>
      </div>
    );
  }

  if (safePeriods.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-slate-100 rounded-lg">
            <svg
              className="w-6 h-6 text-slate-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Historial de Periodos
          </h3>
        </div>
        <div className="text-center py-12 text-slate-600">
          <p className="font-medium">No hay periodos cerrados aún.</p>
        </div>
      </div>
    );
  }

  const recentPeriods = safePeriods.slice(0, 5);

  // Orden cronológico de izquierda a derecha (más antiguo -> más reciente)
  const chartData = [...recentPeriods]
    .sort(
      (a, b) => new Date(a.closedAt).getTime() - new Date(b.closedAt).getTime(),
    )
    .map((period) => ({
      name: new Date(period.closedAt).toLocaleDateString('es-EC', {
        month: 'short',
        day: 'numeric',
      }),
      'Mi pago': period.netPayment ?? period.workerShare ?? 0,
      Dueño: period.ownerShare || 0,
      Total: period.totalIncome || 0,
    }));

  const activeSeriesCount = Object.values(visibleSeries).filter(Boolean).length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-6 mb-6 sm:mb-8">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-slate-100 rounded-lg shrink-0">
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 text-slate-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              Historial de Periodos
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Últimos {recentPeriods.length} periodos cerrados
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-label={isExpanded ? 'Colapsar historial' : 'Expandir historial'}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center hover:bg-slate-100 rounded-lg transition-colors shrink-0"
        >
          <svg
            className={`w-5 h-5 text-slate-700 transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>
      </div>

      {isExpanded && (
        <>
          <div className="mb-7">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-4">
              <h4 className="text-sm font-semibold text-slate-900">
                Evolución de Cierres
              </h4>

              {/* 3 filtros tipo píldora (min-h-[44px]) */}
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filtrar series de la gráfica"
              >
                {SERIES_CONFIG.map((series) => {
                  const isActive = visibleSeries[series.key];
                  const isLockedLast = isActive && activeSeriesCount <= 1;
                  return (
                    <button
                      key={series.key}
                      type="button"
                      onClick={() => toggleSeries(series.key)}
                      aria-pressed={isActive}
                      disabled={isLockedLast}
                      className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-colors ${
                        isActive
                          ? series.activeClass
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      } ${isLockedLast ? 'cursor-default' : ''}`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: isActive ? '#ffffff' : series.color,
                        }}
                      />
                      <span>{series.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-[240px] sm:h-[280px] w-full">
              {isClient && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      {SERIES_CONFIG.map((series) => (
                        <linearGradient
                          key={series.gradientId}
                          id={series.gradientId}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor={series.color}
                            stopOpacity={0.22}
                          />
                          <stop
                            offset="95%"
                            stopColor={series.color}
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(val) => formatCurrency(val, true)}
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                      width={52}
                    />
                    <Tooltip
                      formatter={(
                        value:
                          | number
                          | string
                          | ReadonlyArray<number | string>
                          | undefined,
                      ) =>
                        formatCurrency(
                          Number(Array.isArray(value) ? value[0] : (value ?? 0)),
                        )
                      }
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0',
                        backgroundColor: '#ffffff',
                        color: '#0f172a',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      }}
                    />
                    {SERIES_CONFIG.map(
                      (series) =>
                        visibleSeries[series.key] && (
                          <Area
                            key={series.key}
                            type="monotone"
                            dataKey={series.dataKey}
                            stroke={series.color}
                            strokeWidth={2.5}
                            fill={`url(#${series.gradientId})`}
                            dot={{ r: 4, fill: series.color, strokeWidth: 2, stroke: '#ffffff' }}
                            activeDot={{ r: 6, fill: series.color, strokeWidth: 2, stroke: '#ffffff' }}
                          />
                        ),
                    )}
                  </AreaChart>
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
                <Link
                  key={p.id}
                  href={`/period-detail/${p.id}`}
                  className="block bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:border-amber-300 transition-colors"
                >
                  <div className="flex justify-between border-b border-slate-100 pb-2 mb-3">
                    <span className="text-sm font-bold text-slate-900">
                      {new Date(p.closedAt).toLocaleDateString('es-EC')}
                    </span>
                    <span className="text-emerald-700 font-bold tabular-nums">
                      ${(p.totalIncome || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
                    <div className="bg-slate-100 text-slate-900 p-2 rounded tabular-nums">
                      T: ${(p.workerShare || 0).toFixed(2)}
                    </div>
                    <div className="bg-amber-50 text-amber-800 p-2 rounded tabular-nums">
                      D: ${(p.ownerShare || 0).toFixed(2)}
                    </div>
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
                    <th className="text-center py-3 px-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentPeriods.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {new Date(p.closedAt).toLocaleDateString('es-EC')}
                      </td>
                      <td className="py-3 px-4 text-right text-emerald-700 font-semibold tabular-nums">
                        ${(p.totalIncome || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-900 tabular-nums">
                        ${(p.workerShare || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right text-amber-700 tabular-nums">
                        ${(p.ownerShare || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-800 tabular-nums">
                        ${(p.netPayment || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Link
                          href={`/period-detail/${p.id}`}
                          className="text-amber-700 hover:underline font-semibold"
                        >
                          Ver
                        </Link>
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
