'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Movement, ClosedPeriod } from '@/types';
import { DashboardHeader } from '../../dashboard/components/DashboardHeader';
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
        const foundPeriod = await api.get(`/periods/${periodId}`);

        if (!foundPeriod) {
          setError('Periodo no encontrado');
          return;
        }

        setPeriod(foundPeriod);

        const movementsData = await api.get(`/movements/period/${periodId}`);
        setMovements(movementsData);
      } catch (err) {
        console.error('Error al obtener datos del periodo:', err);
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
            Cargando detalle del periodo...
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
        <div className="mb-4">
          <Link
            href="/periods"
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span>Volver al historial</span>
          </Link>
        </div>

        {error || !period ? (
          <div className="bg-white rounded-xl border border-rose-200 p-8 sm:p-10 text-center">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">
              Periodo no encontrado
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              {error || 'No se pudo cargar la información del periodo'}
            </p>
            <Link
              href="/periods"
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition-colors"
            >
              Ir al historial
            </Link>
          </div>
        ) : (
          <>
            <PeriodSummary period={period} />
            <PeriodMovementsList movements={movements} />
          </>
        )}
      </main>
    </div>
  );
}
