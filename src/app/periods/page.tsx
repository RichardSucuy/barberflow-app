'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { ClosedPeriod } from '@/types';
import { DashboardHeader } from '../dashboard/components/DashboardHeader';

const ITEMS_PER_PAGE = 5;

export default function PeriodsPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const [periods, setPeriods] = useState<ClosedPeriod[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    const fetchPeriods = async () => {
      setLoading(true);
      try {
        const response = await api.get('/periods/closed?page=1&limit=100');
        const list: ClosedPeriod[] = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];
        setPeriods(list);
      } catch (error) {
        console.error('Error al cargar periodos cerrados:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchPeriods();
    }
  }, [user, authLoading, router]);

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  const totalPages = Math.max(1, Math.ceil(periods.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedPeriods = periods.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const goToPage = (nextPage: number) => {
    setCurrentPage(Math.min(Math.max(1, nextPage), totalPages));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-9 w-9 text-amber-600" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <p className="text-sm text-slate-600 font-medium">
            Cargando historial...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <DashboardHeader
        userName={user?.name}
        userEmail={user?.email}
        onLogout={handleLogout}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-20 md:py-8">
        <div className="mb-5 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">
            Historial Completo
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Todos tus periodos cerrados ({periods.length} en total)
          </p>
        </div>

        {periods.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-10 text-center">
            <p className="text-slate-800 font-semibold mb-1">
              No hay periodos cerrados
            </p>
            <p className="text-sm text-slate-600 mb-5">
              Cierra tu primer periodo para verlo aquí
            </p>
            <Link
              href="/dashboard"
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition-colors"
            >
              Ir al Inicio
            </Link>
          </div>
        ) : (
          <>
            {/* Cards móvil (320px-safe) */}
            <div className="md:hidden space-y-3">
              {paginatedPeriods.map((period) => (
                <Link
                  key={period.id}
                  href={`/period-detail/${period.id}`}
                  className="block bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:border-amber-300 transition-colors"
                >
                  <div className="flex justify-between items-start gap-2 mb-3 pb-2.5 border-b border-slate-100">
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-500">Fecha de cierre</p>
                      <p className="text-sm font-bold text-slate-900">
                        {new Date(period.closedAt).toLocaleDateString('es-EC', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[11px] text-slate-500">Ingresos</p>
                      <p className="text-base font-bold text-emerald-700 tabular-nums">
                        ${period.totalIncome.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mb-2.5">
                    <div className="bg-slate-100 rounded-lg p-2.5 border border-slate-200">
                      <p className="text-[11px] text-slate-600 font-medium">Trabajador</p>
                      <p className="text-sm font-bold text-slate-900 tabular-nums">
                        ${period.workerShare.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-amber-50 rounded-lg p-2.5 border border-amber-200">
                      <p className="text-[11px] text-amber-700 font-medium">Dueño</p>
                      <p className="text-sm font-bold text-amber-800 tabular-nums">
                        ${period.ownerShare.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="bg-emerald-50 rounded-lg p-2.5 border border-emerald-200 mb-2 flex items-center justify-between">
                    <span className="text-xs text-emerald-700 font-semibold">
                      Pago Neto
                    </span>
                    <span className="text-base font-black text-emerald-800 tabular-nums">
                      ${period.netPayment.toFixed(2)}
                    </span>
                  </div>

                  <div className="text-center text-amber-700 font-semibold text-xs pt-1">
                    Ver detalle →
                  </div>
                </Link>
              ))}
            </div>

            {/* Tabla desktop */}
            <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-slate-900">
                  <thead className="bg-slate-50">
                    <tr className="border-b-2 border-slate-200 text-slate-600 uppercase text-[11px] tracking-wider">
                      <th className="text-left py-3.5 px-4 font-semibold">Fecha Cierre</th>
                      <th className="text-right py-3.5 px-4 font-semibold">Ingresos</th>
                      <th className="text-right py-3.5 px-4 font-semibold">Trabajador</th>
                      <th className="text-right py-3.5 px-4 font-semibold">Dueño</th>
                      <th className="text-right py-3.5 px-4 font-semibold">Pago Neto</th>
                      <th className="text-center py-3.5 px-4 font-semibold">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedPeriods.map((period) => (
                      <tr
                        key={period.id}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="py-3.5 px-4 text-slate-900 font-medium">
                          {new Date(period.closedAt).toLocaleDateString('es-EC', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-emerald-700 tabular-nums">
                          ${period.totalIncome.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-slate-900 tabular-nums">
                          ${period.workerShare.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-amber-700 tabular-nums">
                          ${period.ownerShare.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-emerald-800 tabular-nums">
                          ${period.netPayment.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <Link
                            href={`/period-detail/${period.id}`}
                            className="min-h-[44px] inline-flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
                          >
                            Ver detalle
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Paginación táctil de 5 en 5 */}
            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 p-3 shadow-xs">
                <button
                  type="button"
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage <= 1}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Anterior
                </button>
                <span className="text-xs sm:text-sm font-semibold text-slate-700 text-center">
                  Página {safePage} de {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage >= totalPages}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
