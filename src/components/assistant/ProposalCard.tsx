'use client';

import { useState } from 'react';
import { Movement } from '@/types';
import {
  ActiveProposal,
  ConfirmedMovementInput,
  EditableMovementItem,
} from './types';

const MAX_MOVEMENT_AMOUNT = 100000;
const AMOUNT_REGEX = /^\d+(\.\d{1,2})?$/;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function getTomorrowBusinessDateIso(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Guayaquil',
  }).format(tomorrow);
}

interface ProposalCardProps {
  proposal: ActiveProposal;
  disabled: boolean;
  onConfirm: (
    proposalId: string,
    movements: ConfirmedMovementInput[],
  ) => Promise<void>;
  onCancel: (proposalId: string) => Promise<void>;
}

function validateAmountField(raw: string): string | null {
  const normalized = raw.trim().replace(',', '.');
  if (!normalized) {
    return 'Ingresa un monto.';
  }
  if (!AMOUNT_REGEX.test(normalized)) {
    return 'Usa un número positivo con máximo 2 decimales.';
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) {
    return 'El monto debe ser mayor a 0.';
  }
  if (value > MAX_MOVEMENT_AMOUNT) {
    return `El monto máximo permitido es $${MAX_MOVEMENT_AMOUNT.toLocaleString('es-ES')}.`;
  }
  return null;
}

export function ProposalCard({
  proposal,
  disabled,
  onConfirm,
  onCancel,
}: ProposalCardProps) {
  const [items, setItems] = useState<EditableMovementItem[]>(proposal.movements);
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});
  const maxDateIso = getTomorrowBusinessDateIso();

  const updateItem = (
    key: string,
    patch: Partial<Omit<EditableMovementItem, 'key'>>,
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
    if (patch.amount !== undefined || patch.effectiveDate !== undefined) {
      setItemErrors((prev) => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const removeItem = (key: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((item) => item.key !== key));
    setItemErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleConfirm = async () => {
    const errors: Record<string, string> = {};
    const payload: ConfirmedMovementInput[] = [];

    for (const item of items) {
      const amountErr = validateAmountField(item.amount);
      if (amountErr) {
        errors[item.key] = amountErr;
        continue;
      }
      if (!DATE_ONLY_REGEX.test(item.effectiveDate)) {
        errors[item.key] = 'Selecciona una fecha válida (YYYY-MM-DD).';
        continue;
      }
      if (item.effectiveDate > maxDateIso) {
        errors[item.key] = 'La fecha no puede ser posterior a mañana.';
        continue;
      }

      const parsedAmount = Number(item.amount.trim().replace(',', '.'));
      const trimmedDesc = item.description.trim();

      payload.push({
        type: item.type,
        amount: Math.round(parsedAmount * 100) / 100,
        effectiveDate: item.effectiveDate,
        ...(trimmedDesc ? { description: trimmedDesc } : {}),
      });
    }

    if (Object.keys(errors).length > 0) {
      setItemErrors(errors);
      return;
    }

    setItemErrors({});
    await onConfirm(proposal.proposalId, payload);
  };

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
          Propuesta editable ({items.length})
        </p>
        <span className="text-[11px] text-blue-700">
          Pendiente de confirmación
        </span>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const fieldError = itemErrors[item.key];
          return (
            <div
              key={item.key}
              className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600">
                  Movimiento #{idx + 1}
                </span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    disabled={disabled}
                    className="min-h-[44px] px-2.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                  >
                    Quitar
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tipo
                  </label>
                  <select
                    value={item.type}
                    onChange={(e) =>
                      updateItem(item.key, {
                        type: e.target.value as Movement['type'],
                      })
                    }
                    disabled={disabled}
                    className="w-full min-h-[44px] px-3 py-2 text-base bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
                  >
                    <option value="INCOME">Corte/Servicio (Ingreso)</option>
                    <option value="ADVANCE">Adelanto Personal</option>
                    <option value="LOCAL_EXPENSE">Gasto del Local</option>
                    <option value="POCKET_LOAN">Dinero de Bolsillo</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="min-w-0">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Monto ($)
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={item.amount}
                      onChange={(e) =>
                        updateItem(item.key, { amount: e.target.value })
                      }
                      disabled={disabled}
                      placeholder="0.00"
                      className={`w-full min-h-[44px] px-2.5 py-2 text-base bg-slate-50 border rounded-lg text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none ${
                        fieldError ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                      }`}
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Fecha
                    </label>
                    <input
                      type="date"
                      max={maxDateIso}
                      value={item.effectiveDate}
                      onChange={(e) =>
                        updateItem(item.key, { effectiveDate: e.target.value })
                      }
                      disabled={disabled}
                      className="w-full min-h-[44px] px-2 py-2 text-base bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Descripción
                  </label>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) =>
                      updateItem(item.key, { description: e.target.value })
                    }
                    disabled={disabled}
                    placeholder="Opcional"
                    className="w-full min-h-[44px] px-3 py-2 text-base bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>
              </div>

              {fieldError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {fieldError}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
        <button
          type="button"
          onClick={() => onCancel(proposal.proposalId)}
          disabled={disabled}
          className="w-full sm:flex-1 min-h-[44px] px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={disabled}
          className="w-full sm:flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50"
        >
          {disabled ? 'Guardando...' : 'Confirmar'}
        </button>
      </div>
    </div>
  );
}
