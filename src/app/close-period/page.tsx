'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Period, ClosePeriodResponse } from '@/types';

export default function ClosePeriodPage() {
  const { user, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState<Period | null>(null);
  const [result, setResult] = useState<ClosePeriodResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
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
      }
    };

    if (user) {
      fetchPeriod();
    }
  }, [user, authLoading, router]);

  const handleClose = async () => {
    if (!period) return;

    setLoading(true);

    try {
      const response: ClosePeriodResponse = await api.post(`/periods/${period.id}/close`);
      setResult(response);
      setShowConfirm(false);
    } catch (error) {
      console.error('Error al cerrar periodo:', error);
      alert('Error al cerrar periodo');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-blue-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-slate-600 font-medium">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link 
              href="/dashboard"
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group"
            >
              <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="font-medium">Volver al Dashboard</span>
            </Link>
            
            <h1 className="text-lg sm:text-xl font-black text-slate-800">
              Barber<span className="text-blue-600">Flow</span>
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 md:pb-8">
        
        {/* Título */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">Cerrar Periodo</h2>
          <p className="text-sm sm:text-base text-slate-600">Calcula y finaliza el periodo actual</p>
        </div>

        {!result ? (
          <>
            {/* Estado del periodo */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">Periodo Actual</h3>
                  <p className="text-sm text-slate-500">
                    {period ? `Iniciado el ${new Date(period.createdAt).toLocaleDateString('es-ES')}` : 'Sin periodo activo'}
                  </p>
                </div>
              </div>

              {period?.status === 'CLOSED' ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-center">
                  <svg className="w-16 h-16 text-slate-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <p className="text-slate-600 font-medium">El periodo actual ya está cerrado</p>
                  <p className="text-sm text-slate-500 mt-1">No hay acciones disponibles</p>
                </div>
              ) : (
                <>
                  {/* Info del cierre */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex gap-3">
                      <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="text-sm text-blue-800">
                        <p className="font-semibold mb-1">¿Qué hace el cierre de periodo?</p>
                        <ul className="space-y-1 text-blue-700">
                          <li>• Calcula todos los ingresos y gastos</li>
                          <li>• Divide ganancias: 50% trabajador, 50% dueño</li>
                          <li>• Determina el pago neto al trabajador</li>
                          <li>• Registra el dinero en caja para el negocio</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Botón de cierre */}
                  {!showConfirm ? (
                    <button
                      onClick={() => setShowConfirm(true)}
                      className="
                        w-full py-3 
                        bg-green-600
                        hover:bg-green-700
                        text-white font-semibold
                        rounded-lg 
                        transition-all duration-200
                        shadow-md hover:shadow-lg
                        flex items-center justify-center gap-2
                      "
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Cerrar Periodo
                    </button>
                  ) : (
                    <div className="bg-amber-50 border-2 border-amber-300 rounded-lg p-6">
                      <div className="flex gap-3 mb-4">
                        <svg className="w-6 h-6 text-amber-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div>
                          <p className="font-semibold text-amber-900 mb-1">¿Estás seguro?</p>
                          <p className="text-sm text-amber-800">Esta acción no se puede deshacer. Se calcularán y guardarán todos los totales del periodo.</p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => setShowConfirm(false)}
                          className="
                            flex-1 py-2.5 
                            bg-white border-2 border-slate-300
                            hover:bg-slate-50
                            text-slate-700 font-medium
                            rounded-lg 
                            transition-all duration-200
                          "
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleClose}
                          disabled={loading}
                          className="
                            flex-1 py-2.5 
                            bg-green-600
                            hover:bg-green-700
                            text-white font-semibold
                            rounded-lg 
                            transition-all duration-200
                            disabled:opacity-50 disabled:cursor-not-allowed
                            flex items-center justify-center gap-2
                          "
                        >
                          {loading ? (
                            <>
                              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                              Cerrando...
                            </>
                          ) : (
                            'Confirmar Cierre'
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        ) : (
          /* Resultado del cierre */
          <div className="space-y-6">
            
            {/* Header de éxito */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl shadow-lg p-6 text-white text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold mb-2">Periodo Cerrado Exitosamente</h2>
              <p className="text-green-100">Todos los cálculos han sido completados</p>
            </div>

            {/* Detalles de ingresos y egresos */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Resumen de Movimientos</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    <span className="text-slate-700 font-medium">Total Ingresos</span>
                  </div>
                  <span className="font-bold text-emerald-700">+${result.totalIncome.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-slate-700 font-medium">Total Adelantos</span>
                  </div>
                  <span className="font-bold text-red-700">-${result.totalAdvance.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-slate-700 font-medium">Gastos del Local</span>
                  </div>
                  <span className="font-bold text-red-700">-${result.totalLocalExpense.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-slate-700 font-medium">Dinero de Bolsillo</span>
                  </div>
                  <span className="font-bold text-blue-700">+${result.totalPocketLoan.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* División 50/50 */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">División de Ganancias</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                  <p className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-2">Trabajador (50%)</p>
                  <p className="text-2xl font-bold text-blue-700">${result.workerShare.toFixed(2)}</p>
                </div>

                <div className="p-4 bg-purple-50 border-2 border-purple-200 rounded-lg">
                  <p className="text-xs font-medium text-purple-600 uppercase tracking-wide mb-2">Dueño (50%)</p>
                  <p className="text-2xl font-bold text-purple-700">${result.ownerShare.toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* Gestión de caja */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Gestión de Caja</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
                  <span className="text-slate-700 font-medium">Dinero en Caja</span>
                  <span className="text-xl font-bold text-slate-800">${result.cashInBox.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg">
                  <span className="text-slate-700 font-medium">Dueño toma de caja</span>
                  <span className="text-xl font-bold text-purple-700">${result.ownerTakesFromCash.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Pago neto - DESTACADO */}
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg p-8 text-center">
              <p className="text-green-100 text-sm font-semibold uppercase tracking-wide mb-3">Pago Neto al Trabajador</p>
              <p className="text-5xl sm:text-6xl font-black text-white mb-2">
                ${result.netPayment.toFixed(2)}
              </p>
              <p className="text-green-100 text-sm">
                Este es el monto final a pagar
              </p>
            </div>

            {/* Botón volver */}
            <button
              onClick={() => router.push('/dashboard')}
              className="
                w-full py-3 
                bg-blue-600
                hover:bg-blue-700
                text-white font-semibold
                rounded-lg 
                transition-all duration-200
                shadow-md hover:shadow-lg
                flex items-center justify-center gap-2
              "
            >
              Volver al Dashboard
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        )}

      </main>
    </div>
  );
}