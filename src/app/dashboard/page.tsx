'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Period } from '@/types';

export default function DashboardPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState<Period | null>(null);
  const [loading, setLoading] = useState(true);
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
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchPeriod();
    }
  }, [user, authLoading, router]);

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">BarberFlow</h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Cerrar Sesión
            </button>
          </div>
          <p className="text-gray-600">Bienvenido, {user?.name}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Periodo Actual</h2>
          {period ? (
            <div>
              <p className="text-sm text-gray-600">Estado: <span className="font-medium">{period.status}</span></p>
              <p className="text-sm text-gray-600">Inicio: {new Date(period.createdAt).toLocaleDateString()}</p>
            </div>
          ) : (
            <p className="text-gray-500">No hay periodo activo</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => router.push('/movements')}
            className="bg-blue-600 text-white p-6 rounded-lg hover:bg-blue-700 font-semibold text-lg"
          >
            Registrar Movimientos
          </button>
          
          <button
            onClick={() => router.push('/close-period')}
            disabled={period?.status === 'CLOSED'}
            className="bg-green-600 text-white p-6 rounded-lg hover:bg-green-700 font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cerrar Periodo
          </button>
        </div>
      </div>
    </div>
  );
}