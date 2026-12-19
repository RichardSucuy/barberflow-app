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
  // ✅ Mapeo de seguridad: 
  // Algunos backends devuelven 'workerShare', otros 'worker_share', etc.
  // Aquí nos aseguramos de capturar el valor correcto.
  const data = {
    totalIncome: period.totalIncome ?? period.total_income ?? 0,
    totalAdvance: period.totalAdvance ?? period.total_advance ?? 0,
    totalLocalExpense: period.totalLocalExpense ?? period.total_local_expense ?? 0,
    totalPocketLoan: period.totalPocketLoan ?? period.total_pocket_loan ?? 0,
    workerShare: period.workerShare ?? period.worker_share ?? 0,
    ownerShare: period.ownerShare ?? period.owner_share ?? 0,
    netPayment: period.netPayment ?? period.net_payment ?? 0,
    createdAt: period.createdAt || period.created_at,
    closedAt: period.closedAt || period.closed_at
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-slate-100 rounded-lg">
          <svg className="w-6 h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Resumen del Periodo</h2>
          <p className="text-sm text-slate-500">
            {data.createdAt && data.closedAt 
              ? `Del ${new Date(data.createdAt).toLocaleDateString('es-ES')} al ${new Date(data.closedAt).toLocaleDateString('es-ES')}`
              : 'Cargando fechas...'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wide mb-1">Total Ingresos</p>
          <p className="text-2xl font-bold text-emerald-700">${Number(data.totalIncome).toFixed(2)}</p>
        </div>

        <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
          <p className="text-xs font-medium text-orange-600 uppercase tracking-wide mb-1">Adelantos</p>
          <p className="text-2xl font-bold text-orange-700">${Number(data.totalAdvance).toFixed(2)}</p>
        </div>

        <div className="bg-red-50 rounded-lg p-4 border border-red-200">
          <p className="text-xs font-medium text-red-600 uppercase tracking-wide mb-1">Gastos del Local</p>
          <p className="text-2xl font-bold text-red-700">${Number(data.totalLocalExpense).toFixed(2)}</p>
        </div>

        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <p className="text-xs font-medium text-purple-600 uppercase tracking-wide mb-1">Préstamos</p>
          <p className="text-2xl font-bold text-purple-700">${Number(data.totalPocketLoan).toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <p className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">Trabajador (50%)</p>
          <p className="text-3xl font-bold text-blue-700">${Number(data.workerShare).toFixed(2)}</p>
        </div>

        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <p className="text-xs font-medium text-purple-600 uppercase tracking-wide mb-1">Dueño (50%)</p>
          <p className="text-3xl font-bold text-purple-700">${Number(data.ownerShare).toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-center shadow-lg">
        <p className="text-green-100 text-sm font-semibold uppercase tracking-wide mb-2">
          💰 Pago Neto al Trabajador
        </p>
        <p className="text-5xl font-black text-white">
          ${Number(data.netPayment).toFixed(2)}
        </p>
      </div>
    </div>
  );
}