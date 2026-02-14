'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Movement } from '@/types';

type MovementType = 'INCOME' | 'ADVANCE' | 'LOCAL_EXPENSE' | 'POCKET_LOAN';

export default function MovementsPage() {
  const { user, loading: authLoading } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [type, setType] = useState<MovementType>('INCOME');
  const [amount, setAmount] = useState('');
  const [effectiveDate, setEffectiveDate] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    setEffectiveDate(today);

    const fetchMovements = async () => {
      try {
        const data = await api.get('/movements');
        setMovements(data);
      } catch (error) {
        console.error('Error al obtener movimientos:', error);
      }
    };

    if (user) {
      fetchMovements();
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/movements', {
        type,
        amount: parseFloat(amount),
        effectiveDate: new Date(effectiveDate).toISOString(),
        description: description || undefined,
      });

      const data = await api.get('/movements');
      setMovements(data);
      setAmount('');
      setDescription('');
    } catch (error) {
      console.error('Error al crear movimiento:', error);
      alert('Error al crear movimiento');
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

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-2xl font-bold mb-6">Registrar Movimiento</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as MovementType)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="INCOME">Corte/Servicio</option>
                <option value="ADVANCE">Adelanto Personal</option>
                <option value="LOCAL_EXPENSE">Gasto del Local</option>
                <option value="POCKET_LOAN">Dinero de Bolsillo</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Monto ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha
              </label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción (opcional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar Movimiento'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Historial</h2>
          <div className="space-y-3">
            {movements.length === 0 ? (
              <p className="text-gray-500">No hay movimientos registrados</p>
            ) : (
              movements.map((mov) => (
                <div key={mov.id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{mov.type}</p>
                      <p className="text-sm text-gray-600">{mov.description}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(mov.effectiveDate).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-lg font-semibold">${mov.amount}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}