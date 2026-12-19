'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Movement } from '@/types';

const MAX_MOVEMENT_AMOUNT = 100000;

function toBusinessDateInput(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Guayaquil',
  }).format(parsed);
}

interface EditMovementModalProps {
  movement: Movement;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

export function EditMovementModal({
  movement,
  onClose,
  onSaved,
}: EditMovementModalProps) {
  const [type, setType] = useState<Movement['type']>(movement.type);
  const [amount, setAmount] = useState<string>(String(movement.amount));
  const [effectiveDate, setEffectiveDate] = useState<string>(
    toBusinessDateInput(movement.effectiveDate),
  );
  const [description, setDescription] = useState<string>(movement.description ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > MAX_MOVEMENT_AMOUNT) {
      setError(`El monto debe ser mayor a 0 y menor o igual a $${MAX_MOVEMENT_AMOUNT.toLocaleString('es-ES')}.`);
      return;
    }

    if (!effectiveDate) {
      setError('Selecciona una fecha válida.');
      return;
    }

    setSaving(true);
    try {
      const payload: {
        type: Movement['type'];
        amount: number;
        effectiveDate: string;
        description?: string;
      } = {
        type,
        amount: Math.round(parsedAmount * 100) / 100,
        effectiveDate,
      };

      const trimmedDescription = description.trim();
      if (trimmedDescription.length > 0 || movement.description) {
        payload.description = trimmedDescription;
      }

      await api.patch(`/movements/${movement.id}`, payload);
      await onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo actualizar el movimiento.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-movement-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 border-b border-slate-200">
          <h3 id="edit-movement-title" className="text-lg font-bold text-slate-800">
            Editar movimiento
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar modal"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="edit-type" className="block text-sm font-medium text-slate-700 mb-1.5">
              Tipo
            </label>
            <select
              id="edit-type"
              value={type}
              onChange={(e) => setType(e.target.value as Movement['type'])}
              disabled={saving}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="INCOME">Corte/Servicio (Ingreso)</option>
              <option value="ADVANCE">Adelanto Personal</option>
              <option value="LOCAL_EXPENSE">Gasto del Local</option>
              <option value="POCKET_LOAN">Dinero de Bolsillo</option>
            </select>
          </div>

          <div>
            <label htmlFor="edit-amount" className="block text-sm font-medium text-slate-700 mb-1.5">
              Monto
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-medium">
                $
              </span>
              <input
                id="edit-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max={MAX_MOVEMENT_AMOUNT}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={saving}
                required
                className="w-full min-h-[44px] pl-8 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-date" className="block text-sm font-medium text-slate-700 mb-1.5">
              Fecha
            </label>
            <input
              id="edit-date"
              type="date"
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
              disabled={saving}
              required
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label htmlFor="edit-description" className="block text-sm font-medium text-slate-700 mb-1.5">
              Descripción (opcional)
            </label>
            <input
              id="edit-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={saving}
              placeholder="Ej: Corte degradado"
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="w-full sm:flex-1 min-h-[44px] px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
