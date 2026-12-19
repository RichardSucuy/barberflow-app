'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

type MovementType = 'INCOME' | 'ADVANCE' | 'LOCAL_EXPENSE' | 'POCKET_LOAN';

export function MovementForm({ onMovementCreated }: { onMovementCreated: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    type: 'INCOME' as MovementType,
    amount: '',
    effectiveDate: new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Guayaquil',
    }).format(new Date()),
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount) return;

    setError(null);
    setLoading(true);
    try {
      await api.post('/movements', {
        ...formData,
        amount: parseFloat(formData.amount),
        description: formData.description || undefined,
      });
      setFormData((prev) => ({ ...prev, amount: '', description: '' }));
      onMovementCreated();
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : 'Error al crear movimiento.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5">
      <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-3.5">
        Registrar Movimiento
      </h3>

      {error && (
        <div
          role="alert"
          className="mb-3.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Tipo */}
        <div>
          <label
            htmlFor="mov-type"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Tipo
          </label>
          <select
            id="mov-type"
            value={formData.type}
            onChange={(e) =>
              setFormData({ ...formData, type: e.target.value as MovementType })
            }
            className="w-full min-h-[44px] px-3 py-2 text-base bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
          >
            <option value="INCOME">Corte/Servicio (Ingreso)</option>
            <option value="ADVANCE">Adelanto Personal</option>
            <option value="LOCAL_EXPENSE">Gasto del Local</option>
            <option value="POCKET_LOAN">Dinero de Bolsillo</option>
          </select>
        </div>

        {/* Monto y Fecha lado a lado */}
        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <label
              htmlFor="mov-amount"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Monto ($)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-base font-medium">
                $
              </span>
              <input
                id="mov-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max="100000"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                className="w-full min-h-[44px] pl-7 pr-2.5 py-2 text-base bg-slate-50 border border-slate-300 rounded-lg text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="mov-date"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Fecha
            </label>
            <input
              id="mov-date"
              type="date"
              value={formData.effectiveDate}
              onChange={(e) =>
                setFormData({ ...formData, effectiveDate: e.target.value })
              }
              className="w-full min-h-[44px] px-2.5 py-2 text-base bg-slate-50 border border-slate-300 rounded-lg text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
              required
            />
          </div>
        </div>

        {/* Descripción */}
        <div>
          <label
            htmlFor="mov-desc"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Descripción (opcional)
          </label>
          <input
            id="mov-desc"
            type="text"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className="w-full min-h-[44px] px-3 py-2 text-base bg-slate-50 border border-slate-300 rounded-lg text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
            placeholder="Ej: Corte degradado"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[44px] py-2.5 text-base bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? 'Guardando...' : 'Guardar Movimiento'}
        </button>
      </form>
    </div>
  );
}
