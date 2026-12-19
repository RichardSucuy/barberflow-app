'use client';

import { ClosedPeriod } from '@/types';

type PeriodSummaryRecord = Partial<ClosedPeriod> & {
  total_income?: number;
  total_advance?: number;
  total_local_expense?: number;
  total_pocket_loan?: number;
  worker_share?: number;
  owner_share?: number;
  net_payment?: number;
  created_at?: string;
  closed_at?: string;
};

interface PeriodSummaryProps {
  period: PeriodSummaryRecord;
}

export function PeriodSummary({ period }: PeriodSummaryProps) {
  const data = {
    totalIncome: period.totalIncome ?? period.total_income ?? 0,
    totalAdvance: period.totalAdvance ?? period.total_advance ?? 0,
    totalLocalExpense: period.totalLocalExpense ?? period.total_local_expense ?? 0,
    totalPocketLoan: period.totalPocketLoan ?? period.total_pocket_loan ?? 0,
    workerShare: period.workerShare ?? period.worker_share ?? 0,
    ownerShare: period.ownerShare ?? period.owner_share ?? 0,
    netPayment: period.netPayment ?? period.net_payment ?? 0,
    createdAt: period.createdAt || period.created_at,
    closedAt: period.closedAt || period.closed_at,
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-6 mb-5 sm:mb-6">
      <div className="mb-4 sm:mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
          Resumen del Periodo
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          {data.createdAt && data.closedAt
            ? `Del ${new Date(data.createdAt).toLocaleDateString('es-EC')} al ${new Date(data.closedAt).toLocaleDateString('es-EC')}`
            : 'Periodo cerrado'}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 mb-4">
        <div className="bg-emerald-50 rounded-lg p-3 sm:p-4 border border-emerald-200 min-w-0">
          <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wide mb-1 truncate">
            Ingresos
          </p>
          <p className="text-lg sm:text-2xl font-bold text-emerald-800 tabular-nums truncate">
            ${Number(data.totalIncome).toFixed(2)}
          </p>
        </div>

        <div className="bg-amber-50 rounded-lg p-3 sm:p-4 border border-amber-200 min-w-0">
          <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wide mb-1 truncate">
            Adelantos
          </p>
          <p className="text-lg sm:text-2xl font-bold text-amber-800 tabular-nums truncate">
            ${Number(data.totalAdvance).toFixed(2)}
          </p>
        </div>

        <div className="bg-rose-50 rounded-lg p-3 sm:p-4 border border-rose-200 min-w-0">
          <p className="text-[11px] font-semibold text-rose-700 uppercase tracking-wide mb-1 truncate">
            Gastos local
          </p>
          <p className="text-lg sm:text-2xl font-bold text-rose-800 tabular-nums truncate">
            ${Number(data.totalLocalExpense).toFixed(2)}
          </p>
        </div>

        <div className="bg-slate-100 rounded-lg p-3 sm:p-4 border border-slate-200 min-w-0">
          <p className="text-[11px] font-semibold text-slate-700 uppercase tracking-wide mb-1 truncate">
            Préstamos
          </p>
          <p className="text-lg sm:text-2xl font-bold text-slate-900 tabular-nums truncate">
            ${Number(data.totalPocketLoan).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 mb-4">
        <div className="bg-slate-50 rounded-lg p-3 sm:p-4 border border-slate-200 min-w-0">
          <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1 truncate">
            Trabajador (50%)
          </p>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums truncate">
            ${Number(data.workerShare).toFixed(2)}
          </p>
        </div>

        <div className="bg-amber-50 rounded-lg p-3 sm:p-4 border border-amber-200 min-w-0">
          <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wide mb-1 truncate">
            Dueño (50%)
          </p>
          <p className="text-xl sm:text-2xl font-bold text-amber-800 tabular-nums truncate">
            ${Number(data.ownerShare).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl p-5 text-center text-white">
        <p className="text-amber-400 text-xs font-semibold uppercase tracking-wide mb-1.5">
          Pago Neto al Trabajador
        </p>
        <p className="text-3xl sm:text-4xl font-black tabular-nums">
          ${Number(data.netPayment).toFixed(2)}
        </p>
      </div>
    </div>
  );
}
