'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Movement } from '@/types';
import { MovementStatsCards } from './components/MovementStats';
import { MovementForm } from './components/MovementForm';
import { MovementList } from './components/MovementList';

export default function MovementsPage() {
  const { user, loading: authLoading } = useAuth();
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

  if (authLoading) return <p className="p-6 text-slate-600">Cargando...</p>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="min-h-[44px] inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group"
          >
            <svg
              className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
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
            <span className="font-medium">Volver</span>
          </Link>
          <h1 className="text-xl font-black text-slate-800">
            Barber<span className="text-blue-600">Flow</span>
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 pb-20 md:pb-8">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Movimientos
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Registra, edita y elimina tus operaciones del periodo actual
          </p>
        </div>

        {loadError && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {loadError}
          </div>
        )}

        <MovementStatsCards movements={movements} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          <MovementForm onMovementCreated={fetchMovements} />
          <MovementList
            movements={movements}
            onMovementChanged={fetchMovements}
          />
        </div>
      </main>
    </div>
  );
}
