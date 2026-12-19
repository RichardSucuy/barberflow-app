'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Period, Movement, ClosedPeriod, MovementStats } from '@/types';
import { DashboardHeader } from './components/DashboardHeader';
import { WelcomeSection } from './components/WelcomeSection';
import { PeriodStatusCard } from './components/PeriodStatusCard';
import { QuickActionsGrid } from './components/QuickActionsGrid';
import { CurrentPeriodStats } from './components/CurrentPeriodStats';
import { HistoricalPeriodsChart } from './components/HistoricalPeriodsChart';
import { MovementsSummary } from './components/MovementsSummary';

export default function DashboardPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState<Period | null>(null);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [allMovements, setAllMovements] = useState<Movement[]>([]); // ✅ Historial completo
  const [closedPeriods, setClosedPeriods] = useState<ClosedPeriod[]>([]);
  const [stats, setStats] = useState<MovementStats | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const calculateStats = (movs: Movement[]): MovementStats => {
    const income = movs
      .filter(m => m.type === 'INCOME')
      .reduce((sum, m) => sum + m.amount, 0);
    
    const advances = movs
      .filter(m => m.type === 'ADVANCE')
      .reduce((sum, m) => sum + m.amount, 0);
    
    const expenses = movs
      .filter(m => m.type === 'LOCAL_EXPENSE')
      .reduce((sum, m) => sum + m.amount, 0);
    
    const loans = movs
      .filter(m => m.type === 'POCKET_LOAN')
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
        // Fetch periodo actual
        const currentPeriod = await api.get('/periods/current');
        setPeriod(currentPeriod);

        // Fetch movimientos del usuario
        // const movementsData = await api.get('/movements');
        // setMovements(movementsData);
        // setStats(calculateStats(movementsData));


        // ✅ CAMBIO: Fetch movimientos solo del periodo actual
        const movementsData = await api.get('/movements/current-period');
        setMovements(movementsData);
        setStats(calculateStats(movementsData));


        // ✅ Fetch TODOS los movimientos (para historial de últimos movimientos)
        const allMovementsData = await api.get('/movements');
        setAllMovements(allMovementsData);
        
        
        // Fetch periodos cerrados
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-blue-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-slate-600 font-medium">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      
      <DashboardHeader 
        userName={user?.name}
        userEmail={user?.email}
        onLogout={handleLogout}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        <WelcomeSection userName={user?.name} />
        
        <PeriodStatusCard period={period} />
        
        <QuickActionsGrid period={period} />

        {/* ✅ Stats del periodo actual */}
        <CurrentPeriodStats stats={stats} loading={false} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          <div className="lg:col-span-2">
            {/* ✅ Historial de periodos cerrados */}
              <HistoricalPeriodsChart 
                periods={closedPeriods || []} // 👈 El '|| []' asegura que siempre reciba un array
                loading={loading} 
              />
          </div>
          
          <div className="lg:col-span-1">
            {/* ✅ Últimos movimientos de TODOS los periodos */}
            <MovementsSummary movements={allMovements} loading={false} />
          </div>
        </div>

      </main>
    </div>
  );
}