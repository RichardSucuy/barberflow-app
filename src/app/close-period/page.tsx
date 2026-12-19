'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Period, ClosePeriodResponse } from '@/types';
import { DashboardHeader } from '../dashboard/components/DashboardHeader';

export default function ClosePeriodPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState<Period | null>(null);
  const [result, setResult] = useState<ClosePeriodResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    const fetchPeriod = async () => {
      try {
        const currentPeriod = await api.get('/periods/current');
        setPeriod(currentPeriod);
      } catch (error) {
        console.error('Error al obtener periodo:', error);
        setErrorMessage('No se pudo cargar el periodo actual.');
      }
    };

    if (user) {
      fetchPeriod();
    }
  }, [user, authLoading, router]);

  const handleClose = async () => {
    if (!period) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      const response: ClosePeriodResponse = await api.post(
        `/periods/${period.id}/close`,
      );
      setResult(response);
      setShowConfirm(false);
    } catch (error) {
      console.error('Error al cerrar periodo:', error);
      setErrorMessage(
        error instanceof Error ? error.message : 'Error al cerrar periodo.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  if (authLoading) {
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
          <p className="text-sm text-slate-600 font-medium">Cargando...</p>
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-20 md:py-8">
        <div className="mb-5 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">
            Cerrar Periodo
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Calcula y finaliza el periodo actual con liquidación 50/50
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {errorMessage}
          </div>
        )}

        {!result ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Periodo Actual
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  {period
                    ? `Iniciado el ${new Date(period.createdAt).toLocaleDateString('es-EC')}`
                    : 'Sin periodo activo'}
                </p>
              </div>
              {period && (
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    period.status === 'OPEN'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {period.status === 'OPEN' ? 'Abierto' : 'Cerrado'}
                </span>
              )}
            </div>

            {period?.status === 'CLOSED' ? (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-center">
                <p className="text-slate-800 font-semibold">
                  El periodo actual ya está cerrado
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  No hay acciones pendientes
                </p>
              </div>
            ) : (
              <>
                <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-4 mb-5">
                  <p className="text-sm font-semibold text-slate-900 mb-1.5">
                    ¿Qué hace el cierre de periodo?
                  </p>
                  <ul className="space-y-1 text-xs sm:text-sm text-slate-700">
                    <li>• Suma todos los ingresos, gastos, adelantos y préstamos activos</li>
                    <li>• Divide ganancias: 50% trabajador, 50% dueño</li>
                    <li>• Calcula el pago neto al trabajador y el efectivo en caja</li>
                  </ul>
                </div>

                {!showConfirm ? (
                  <button
                    type="button"
                    onClick={() => setShowConfirm(true)}
                    disabled={!period}
                    className="w-full min-h-[44px] py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
                  >
                    Cerrar Periodo
                  </button>
                ) : (
                  <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 sm:p-5">
                    <p className="font-bold text-slate-900 mb-1">
                      ¿Confirmar cierre del periodo?
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 mb-4">
                      Esta acción no se puede deshacer. Se guardarán los totales definitivos del periodo.
                    </p>

                    <div className="flex flex-col-reverse sm:flex-row gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowConfirm(false)}
                        disabled={loading}
                        className="w-full sm:flex-1 min-h-[44px] py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded-lg transition-colors disabled:opacity-50"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        className="w-full sm:flex-1 min-h-[44px] py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
                      >
                        {loading ? 'Cerrando...' : 'Confirmar Cierre'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 sm:p-6 text-white text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-2">
                Periodo cerrado
              </span>
              <h3 className="text-xl sm:text-2xl font-bold mb-1">
                Cierre completado con éxito
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Todos los totales quedaron guardados en el historial
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-6">
              <h3 className="text-base font-bold text-slate-900 mb-3">
                Resumen de Movimientos
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                  <p className="text-xs font-medium text-emerald-700">Ingresos</p>
                  <p className="text-base sm:text-lg font-bold text-emerald-800 tabular-nums">
                    +${result.totalIncome.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <p className="text-xs font-medium text-amber-700">Adelantos</p>
                  <p className="text-base sm:text-lg font-bold text-amber-800 tabular-nums">
                    -${result.totalAdvance.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
                  <p className="text-xs font-medium text-rose-700">Gastos local</p>
                  <p className="text-base sm:text-lg font-bold text-rose-800 tabular-nums">
                    -${result.totalLocalExpense.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-100 border border-slate-200">
                  <p className="text-xs font-medium text-slate-700">Préstamos</p>
                  <p className="text-base sm:text-lg font-bold text-slate-900 tabular-nums">
                    +${result.totalPocketLoan.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-6">
              <h3 className="text-base font-bold text-slate-900 mb-3">
                División 50/50 y Caja
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs font-medium text-slate-600">Trabajador (50%)</p>
                  <p className="text-lg font-bold text-slate-900 tabular-nums">
                    ${result.workerShare.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <p className="text-xs font-medium text-amber-700">Dueño (50%)</p>
                  <p className="text-lg font-bold text-amber-800 tabular-nums">
                    ${result.ownerShare.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs font-medium text-slate-600">Dinero en caja</p>
                  <p className="text-lg font-bold text-slate-900 tabular-nums">
                    ${result.cashInBox.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs font-medium text-slate-600">Dueño toma de caja</p>
                  <p className="text-lg font-bold text-slate-900 tabular-nums">
                    ${result.ownerTakesFromCash.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-xl p-6 text-center text-white">
              <p className="text-amber-400 text-xs font-semibold uppercase tracking-wide mb-1.5">
                Pago Neto al Trabajador
              </p>
              <p className="text-4xl sm:text-5xl font-black tabular-nums">
                ${result.netPayment.toFixed(2)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="w-full min-h-[44px] py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition-colors"
            >
              Volver al Inicio
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
