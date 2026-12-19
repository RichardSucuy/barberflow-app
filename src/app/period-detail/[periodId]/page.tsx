'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Movement, ClosedPeriod } from '@/types';
import { PeriodDetailHeader } from './components/PeriodDetailHeader';
import { PeriodSummary } from './components/PeriodSummary';
import { PeriodMovementsList } from './components/PeriodMovementsList';

export default function PeriodDetailPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState<ClosedPeriod | null>(null);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();
  const params = useParams();
  const periodId = params.periodId as string;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    const fetchPeriodData = async () => {
      try {
        setLoading(true);
        
        // ✅ MEJORA: Llamamos directamente al periodo por su ID
        // Esto evita errores de paginación y es mucho más rápido.
        const foundPeriod = await api.get(`/periods/${periodId}`);

        if (!foundPeriod) {
          setError('Periodo no encontrado');
          return;
        }

        setPeriod(foundPeriod);

        // Traer movimientos del periodo específico
        const movementsData = await api.get(`/movements/period/${periodId}`);
        setMovements(movementsData);
      } catch (error) {
        console.error('Error al obtener datos del periodo:', error);
        setError('Error al cargar el detalle del periodo');
      } finally {
        setLoading(false);
      }
    };

    if (user && periodId) {
      fetchPeriodData();
    }
  }, [user, authLoading, router, periodId]);

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  // --- LOS RENDERIZADOS (JSX) SE MANTIENEN IDÉNTICOS ---

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-blue-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-slate-600 font-medium">Cargando detalle del periodo...</p>
        </div>
      </div>
    );
  }

  if (error || !period) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
        <PeriodDetailHeader 
          userName={user?.name}
          userEmail={user?.email}
          onLogout={handleLogout}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-xl border border-red-200 p-12 text-center">
            <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Periodo no encontrado</h2>
            <p className="text-slate-600 mb-6">{error || 'No se pudo cargar la información del periodo'}</p>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
            >
              Volver al Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      <PeriodDetailHeader 
        userName={user?.name}
        userEmail={user?.email}
        onLogout={handleLogout}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 md:pb-8">
        <PeriodSummary period={period} />
        <PeriodMovementsList movements={movements} />
      </main>
    </div>
  );
}