'use client';

import { useEffect, useState } from 'react';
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
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const fetchMovements = async () => {
    try {
      const data = await api.get('/movements/current-period');
      setMovements(data);
    } catch (error) {
      console.error('Error al obtener movimientos:', error);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }
    if (user) fetchMovements();
  }, [user, authLoading, router]);

  if (authLoading) return <p>Cargando...</p>; // Puedes mantener tu spinner original aquí

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
            <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Volver</span>
          </Link>
          <h1 className="text-xl font-black text-slate-800">Barber<span className="text-blue-600">Flow</span></h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-slate-800">Movimientos</h2>
          <p className="text-slate-600">Registra y visualiza tus operaciones</p>
        </div>

        <MovementStatsCards movements={movements} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <MovementForm onMovementCreated={fetchMovements} />
          <MovementList movements={movements} />
        </div>
      </main>
    </div>
  );
}