'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Movement } from '@/types';
import { EditMovementModal } from './EditMovementModal';

const ITEMS_PER_PAGE = 10;

const TYPE_CONFIG: Record<
  Movement['type'],
  { label: string; icon: string; amountText: string; badge: string }
> = {
  INCOME: {
    label: 'Ingreso',
    icon: '+',
    amountText: 'text-emerald-700',
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  ADVANCE: {
    label: 'Adelanto',
    icon: '-',
    amountText: 'text-amber-700',
    badge: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  LOCAL_EXPENSE: {
    label: 'Gasto Local',
    icon: '-',
    amountText: 'text-rose-700',
    badge: 'bg-rose-50 text-rose-700 border border-rose-200',
  },
  POCKET_LOAN: {
    label: 'Préstamo',
    icon: '+',
    amountText: 'text-slate-700',
    badge: 'bg-slate-100 text-slate-700 border border-slate-200',
  },
};

function formatShortBusinessDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('es-EC', {
    timeZone: 'America/Guayaquil',
    day: '2-digit',
    month: 'short',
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
  const [pagination, setPagination] = useState<{ page: number; count: number }>({
    page: 1,
    count: movements.length,
  });

  // Reset automático a página 1 cuando cambia la cantidad de movimientos (alta/baja) sin useEffect
  const totalPages = Math.max(1, Math.ceil(movements.length / ITEMS_PER_PAGE));
  const rawPage = pagination.count === movements.length ? pagination.page : 1;
  const currentPage = Math.min(rawPage, totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedMovements = movements.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const setPage = (nextPage: number) => {
    setPagination({
      page: Math.min(Math.max(1, nextPage), totalPages),
      count: movements.length,
    });
  };

  const handleConfirmDelete = async (movementId: string) => {
    setActionError(null);
    setDeletingId(movementId);

    try {
      await api.delete(`/movements/${movementId}`);
      setConfirmDeleteId(null);
      setPagination({ page: 1, count: Math.max(0, movements.length - 1) });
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
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h3 className="text-base sm:text-lg font-bold text-slate-900">
          Historial
        </h3>
        <span className="shrink-0 px-2.5 py-1 bg-white border border-slate-200 text-slate-700 rounded-full text-xs font-semibold">
          {movements.length} registros
        </span>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          <span className="break-words">{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Cerrar error"
            className="shrink-0 text-rose-500 hover:text-rose-700 font-semibold px-1"
          >
            ✕
          </button>
        </div>
      )}

      {movements.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
          Aún no hay movimientos registrados en el periodo actual.
        </div>
      ) : (
        <>
          {/* Móvil (< md): lista compacta estilo app bancaria de 2 líneas */}
          <div className="md:hidden bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 shadow-xs overflow-hidden">
            {paginatedMovements.map((mov) => {
              const cfg = TYPE_CONFIG[mov.type];
              const isConfirming = confirmDeleteId === mov.id;
              const isDeleting = deletingId === mov.id;

              return (
                <div key={mov.id} className="px-3.5 py-3">
                  {/* Línea 1: Descripción + Monto */}
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-base font-medium text-slate-900 truncate min-w-0">
                      {mov.description || cfg.label}
                    </p>
                    <p
                      className={`shrink-0 text-base font-bold tabular-nums ${cfg.amountText}`}
                    >
                      {cfg.icon}${mov.amount.toFixed(2)}
                    </p>
                  </div>

                  {/* Línea 2: Badge + fecha corta + acciones táctiles compactas */}
                  {!isConfirming ? (
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${cfg.badge}`}
                        >
                          {cfg.label}
                        </span>
                        <span className="text-xs text-slate-500 truncate">
                          {formatShortBusinessDate(mov.effectiveDate)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 -mr-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setActionError(null);
                            setConfirmDeleteId(null);
                            setEditingMovement(mov);
                          }}
                          disabled={deletingId !== null}
                          aria-label={`Editar ${mov.description || cfg.label}`}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-50"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActionError(null);
                            setConfirmDeleteId(mov.id);
                          }}
                          disabled={deletingId !== null}
                          aria-label={`Eliminar ${mov.description || cfg.label}`}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-rose-600 hover:text-rose-800 hover:bg-rose-50 disabled:opacity-50"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2.5 rounded-lg border border-rose-200 bg-rose-50 p-2.5">
                      <p className="text-xs font-semibold text-rose-800 mb-2">
                        ¿Eliminar este movimiento?
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={isDeleting}
                          className="flex-1 min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(mov.id)}
                          disabled={isDeleting}
                          className="flex-1 min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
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

          {/* Desktop (md:): tabla limpia con alto contraste */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-slate-900">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-200 text-slate-600 uppercase text-[11px] tracking-wider">
                    <th className="text-left py-3 px-4 font-semibold">Fecha</th>
                    <th className="text-left py-3 px-4 font-semibold">Tipo</th>
                    <th className="text-left py-3 px-4 font-semibold">Descripción</th>
                    <th className="text-right py-3 px-4 font-semibold">Monto</th>
                    <th className="text-right py-3 px-4 font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedMovements.map((mov) => {
                    const cfg = TYPE_CONFIG[mov.type];
                    const isConfirming = confirmDeleteId === mov.id;
                    const isDeleting = deletingId === mov.id;

                    return (
                      <tr key={mov.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                          {formatShortBusinessDate(mov.effectiveDate)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-xs font-semibold ${cfg.badge}`}
                          >
                            {cfg.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-900 font-medium max-w-[220px] truncate">
                          {mov.description || '—'}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-bold tabular-nums whitespace-nowrap ${cfg.amountText}`}
                        >
                          {cfg.icon}${mov.amount.toFixed(2)}
                        </td>
                        <td className="py-2 px-4 text-right whitespace-nowrap">
                          {!isConfirming ? (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setActionError(null);
                                  setConfirmDeleteId(null);
                                  setEditingMovement(mov);
                                }}
                                disabled={deletingId !== null}
                                className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-50"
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
                                className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 disabled:opacity-50"
                              >
                                Eliminar
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={isDeleting}
                                className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(mov.id)}
                                disabled={isDeleting}
                                className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
                              >
                                {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Paginación cliente de 10 en 10 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 p-2.5 shadow-xs">
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              <span className="text-xs sm:text-sm font-semibold text-slate-700 text-center">
                Página {currentPage} de {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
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
