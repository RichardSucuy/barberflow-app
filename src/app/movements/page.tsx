'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Movement } from '@/types';
import { DashboardHeader } from '../dashboard/components/DashboardHeader';
import { MovementStatsCards } from './components/MovementStats';
import { MovementForm } from './components/MovementForm';
import { MovementList } from './components/MovementList';

export default function MovementsPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const router = useRouter();

  const fetchMovements = useCallback(async () => {
    try {
      const data = await api.get('/movements/current-period');
      setLoadError(null);
      setMovements(data);
    } catch (error) {
      console.error('Error al obtener movimientos:', error);
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Error al cargar los movimientos del periodo actual.',
      );
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }
    if (!user) return;

    let cancelled = false;
    void (async () => {
      try {
        const data = await api.get('/movements/current-period');
        if (!cancelled) {
          setLoadError(null);
          setMovements(data);
        }
      } catch (error) {
        console.error('Error al obtener movimientos:', error);
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Error al cargar los movimientos del periodo actual.',
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    const handleMovementsUpdated = () => {
      void fetchMovements();
    };
    window.addEventListener('barberflow:movements-updated', handleMovementsUpdated);
    return () => {
      window.removeEventListener('barberflow:movements-updated', handleMovementsUpdated);
    };
  }, [user, fetchMovements]);

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">
        <p className="text-sm font-medium">Cargando...</p>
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
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Movimientos
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Registra, edita y elimina tus operaciones del periodo actual
          </p>
        </div>

        {loadError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {loadError}
          </div>
        )}

        <MovementStatsCards movements={movements} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          <div className="min-w-0">
            <MovementForm onMovementCreated={fetchMovements} />
          </div>
          <div className="min-w-0">
            <MovementList
              movements={movements}
              onMovementChanged={fetchMovements}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
