'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Period, Movement, ClosedPeriod, MovementStats } from '@/types';
import { DashboardHeader } from './components/DashboardHeader';
import { BrandMark } from '@/components/BrandMark';
import { QuickActionsGrid } from './components/QuickActionsGrid';
import { CurrentPeriodStats } from './components/CurrentPeriodStats';
import { HistoricalPeriodsChart } from './components/HistoricalPeriodsChart';
import { MovementsSummary } from './components/MovementsSummary';

export default function DashboardPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState<Period | null>(null);
  const [allMovements, setAllMovements] = useState<Movement[]>([]);
  const [closedPeriods, setClosedPeriods] = useState<ClosedPeriod[]>([]);
  const [stats, setStats] = useState<MovementStats | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const calculateStats = (movs: Movement[]): MovementStats => {
    const income = movs
      .filter((m) => m.type === 'INCOME')
      .reduce((sum, m) => sum + m.amount, 0);

    const advances = movs
      .filter((m) => m.type === 'ADVANCE')
      .reduce((sum, m) => sum + m.amount, 0);

    const expenses = movs
      .filter((m) => m.type === 'LOCAL_EXPENSE')
      .reduce((sum, m) => sum + m.amount, 0);

    const loans = movs
      .filter((m) => m.type === 'POCKET_LOAN')
      .reduce((sum, m) => sum + m.amount, 0);

    return {
      totalIncome: income,
      totalAdvances: advances,
      totalExpenses: expenses,
      totalLoans: loans,
      netBalance: income - advances - expenses - loans,
      movementCount: movs.length,
    };
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    const fetchData = async () => {
      try {
        const currentPeriod = await api.get('/periods/current');
        setPeriod(currentPeriod);

        const movementsData = await api.get('/movements/current-period');
        setStats(calculateStats(movementsData));

        const allMovementsData = await api.get('/movements');
        setAllMovements(allMovementsData);

        const closedPeriodsData = await api.get('/periods/closed?limit=10');
        setClosedPeriods(closedPeriodsData);
      } catch (error) {
        console.error('Error al obtener datos:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }

    const handleMovementsUpdated = () => {
      if (user) {
        void fetchData();
      }
    };

    window.addEventListener('barberflow:movements-updated', handleMovementsUpdated);
    return () => {
      window.removeEventListener('barberflow:movements-updated', handleMovementsUpdated);
    };
  }, [user, authLoading, router]);

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 px-4">
        <div className="w-full max-w-xs bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col items-center gap-4 text-center">
          <BrandMark size="md" />
          <svg className="animate-spin h-8 w-8 text-amber-600" viewBox="0 0 24 24" aria-hidden="true">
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
          <p className="text-sm text-slate-600 font-medium">Cargando tu caja...</p>
        </div>
      </div>
    );
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Usuario';
  const periodDateLabel = period
    ? new Date(period.createdAt).toLocaleDateString('es-EC', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <DashboardHeader
        userName={user?.name}
        userEmail={user?.email}
        onLogout={handleLogout}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-20 md:py-8">
        {/* Cabecera operativa compacta (saludo + estado del periodo + fecha) */}
        <section className="mb-4 sm:mb-6 bg-white rounded-xl border border-slate-200 px-4 py-3 sm:px-5 sm:py-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-bold text-slate-900 truncate">
                Hola, {firstName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                {periodDateLabel
                  ? `Periodo iniciado el ${periodDateLabel}`
                  : 'Sin periodo activo'}
              </p>
            </div>

            {period && (
              <span
                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  period.status === 'OPEN'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    period.status === 'OPEN' ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                />
                {period.status === 'OPEN' ? 'Abierto' : 'Cerrado'}
              </span>
            )}
          </div>
        </section>

        {/* Acciones rápidas visibles en el primer pantallazo móvil */}
        <QuickActionsGrid period={period} />

        {/* Estadísticas compactas del periodo OPEN */}
        <CurrentPeriodStats stats={stats} loading={false} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
          <div className="lg:col-span-2 min-w-0">
            <HistoricalPeriodsChart
              periods={closedPeriods || []}
              loading={loading}
            />
          </div>

          <div className="lg:col-span-1 min-w-0">
            <MovementsSummary movements={allMovements} loading={false} />
          </div>
        </div>
      </main>
    </div>
  );
}
