'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Movement } from '@/types';
import { EditMovementModal } from './EditMovementModal';

const TYPE_CONFIG: Record<
  Movement['type'],
  { label: string; icon: string; amountText: string; badge: string }
> = {
  INCOME: {
    label: 'Ingreso',
    icon: '↑',
    amountText: 'text-emerald-700',
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  ADVANCE: {
    label: 'Adelanto',
    icon: '↓',
    amountText: 'text-amber-700',
    badge: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  LOCAL_EXPENSE: {
    label: 'Gasto Local',
    icon: '↓',
    amountText: 'text-rose-700',
    badge: 'bg-rose-50 text-rose-700 border border-rose-200',
  },
  POCKET_LOAN: {
    label: 'Préstamo',
    icon: '↓',
    amountText: 'text-slate-700',
    badge: 'bg-slate-100 text-slate-700 border border-slate-200',
  },
};

function formatBusinessDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('es-EC', {
    timeZone: 'America/Guayaquil',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsed);
}

interface MovementListProps {
  movements: Movement[];
  onMovementChanged: () => Promise<void> | void;
}

export function MovementList({
  movements,
  onMovementChanged,
}: MovementListProps) {
  const [editingMovement, setEditingMovement] = useState<Movement | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleConfirmDelete = async (movementId: string) => {
    setActionError(null);
    setDeletingId(movementId);

    try {
      await api.delete(`/movements/${movementId}`);
      setConfirmDeleteId(null);
      await onMovementChanged();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar el movimiento.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
        <h3 className="text-lg sm:text-xl font-semibold text-slate-800">Historial</h3>
        <span className="shrink-0 px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold">
          {movements.length} registros
        </span>
      </div>

      {actionError && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          <span className="break-words">{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Cerrar error"
            className="shrink-0 text-red-500 hover:text-red-700 font-semibold px-1"
          >
            ✕
          </button>
        </div>
      )}

      {movements.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
          Aún no hay movimientos registrados en el periodo actual.
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-0.5 sm:pr-2">
          {movements.map((mov) => {
            const cfg = TYPE_CONFIG[mov.type];
            const isConfirming = confirmDeleteId === mov.id;
            const isDeleting = deletingId === mov.id;

            return (
              <div
                key={mov.id}
                className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 sm:p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span
                      className={`px-2 py-0.5 ${cfg.badge} rounded-md text-xs font-semibold mb-1.5 inline-block`}
                    >
                      {cfg.label}
                    </span>
                    {mov.description && (
                      <p className="text-sm text-slate-900 break-words">
                        {mov.description}
                      </p>
                    )}
                    <p className="text-xs text-slate-600 mt-0.5">
                      {formatBusinessDate(mov.effectiveDate)}
                    </p>
                  </div>

                  <p
                    className={`shrink-0 text-base sm:text-lg font-bold tabular-nums ${cfg.amountText}`}
                  >
                    {cfg.icon} ${mov.amount.toFixed(2)}
                  </p>
                </div>

                {!isConfirming ? (
                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActionError(null);
                        setConfirmDeleteId(null);
                        setEditingMovement(mov);
                      }}
                      disabled={deletingId !== null}
                      className="min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-50"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActionError(null);
                        setConfirmDeleteId(mov.id);
                      }}
                      disabled={deletingId !== null}
                      className="min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-50"
                    >
                      Eliminar
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 pt-2.5 border-t border-red-200 bg-red-50/70 -mx-3.5 -mb-3.5 sm:-mx-4 sm:-mb-4 px-3.5 py-3 sm:px-4 rounded-br-lg">
                    <p className="text-xs sm:text-sm font-medium text-red-800 mb-2.5">
                      ¿Eliminar este movimiento?
                    </p>
                    <div className="flex flex-col-reverse sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={isDeleting}
                        className="w-full sm:flex-1 min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(mov.id)}
                        disabled={isDeleting}
                        className="w-full sm:flex-1 min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
                      >
                        {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {editingMovement && (
        <EditMovementModal
          movement={editingMovement}
          onClose={() => setEditingMovement(null)}
          onSaved={onMovementChanged}
        />
      )}
    </div>
  );
}
