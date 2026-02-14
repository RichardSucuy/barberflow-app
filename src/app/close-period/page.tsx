'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Period, ClosePeriodResponse } from '@/types';

export default function ClosePeriodPage() {
  const { user, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState<Period | null>(null);
  const [result, setResult] = useState<ClosePeriodResponse | null>(null);
  const [loading, setLoading] = useState(false);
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

    const confirm = window.confirm('¿Estás seguro de cerrar este periodo? Esta acción no se puede deshacer.');
    if (!confirm) return;

    setLoading(true);

    try {
      const response: ClosePeriodResponse = await api.post(`/periods/${period.id}/close`);
      setResult(response);
    } catch (error) {
      console.error('Error al cerrar periodo:', error);
      alert('Error al cerrar periodo');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.push('/dashboard')}
          className="mb-4 text-blue-600 hover:underline"
        >
          ← Volver al Dashboard
        </button>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold mb-6">Cerrar Periodo</h1>

          {!result ? (
            <>
              {period?.status === 'CLOSED' ? (
                <p className="text-gray-600">El periodo actual ya está cerrado.</p>
              ) : (
                <>
                  <p className="text-gray-600 mb-4">
                    Esto calculará todos los totales y cerrará el periodo actual.
                  </p>
                  <button
                    onClick={handleClose}
                    disabled={loading}
                    className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 disabled:opacity-50 font-semibold"
                  >
                    {loading ? 'Cerrando...' : 'Cerrar Periodo'}
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-green-600 mb-4">
                ✓ Periodo Cerrado
              </h2>

              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-700">Total Ingresos:</span>
                  <span className="font-semibold">${result.totalIncome.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Total Adelantos:</span>
                  <span className="font-semibold text-red-600">-${result.totalAdvance.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Gastos del Local:</span>
                  <span className="font-semibold text-red-600">-${result.totalLocalExpense.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Dinero de Bolsillo:</span>
                  <span className="font-semibold text-green-600">+${result.totalPocketLoan.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t-2 border-gray-300 pt-4 mt-4">
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Parte del Trabajador (50%):</span>
                  <span className="font-bold text-blue-600">${result.workerShare.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Parte del Dueño (50%):</span>
                  <span className="font-bold text-blue-600">${result.ownerShare.toFixed(2)}</span>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg mt-4">
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Dinero en Caja:</span>
                  <span className="font-bold">${result.cashInBox.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Dueño toma de caja:</span>
                  <span className="font-bold">${result.ownerTakesFromCash.toFixed(2)}</span>
                </div>
              </div>

              <div className="bg-green-100 border-2 border-green-500 p-6 rounded-lg mt-6">
                <p className="text-center text-gray-700 mb-2">Pago neto al trabajador:</p>
                <p className="text-center text-4xl font-bold text-green-700">
                  ${result.netPayment.toFixed(2)}
                </p>
              </div>

              <button
                onClick={() => router.push('/dashboard')}
                className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 font-semibold mt-6"
              >
                Volver al Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}