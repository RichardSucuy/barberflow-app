import { Movement } from '@/types';

export function MovementStatsCards({ movements }: { movements: Movement[] }) {
  const stats = {
    income: movements
      .filter((m) => m.type === 'INCOME')
      .reduce((s, m) => s + m.amount, 0),
    advances: movements
      .filter((m) => m.type === 'ADVANCE')
      .reduce((s, m) => s + m.amount, 0),
    expenses: movements
      .filter((m) => m.type === 'LOCAL_EXPENSE')
      .reduce((s, m) => s + m.amount, 0),
    loans: movements
      .filter((m) => m.type === 'POCKET_LOAN')
      .reduce((s, m) => s + m.amount, 0),
  };

  const netBalance =
    stats.income - stats.advances - stats.expenses - stats.loans;

  const cards = [
    {
      label: 'Ingresos',
      val: stats.income,
      color: 'text-emerald-700',
      dot: 'bg-emerald-500',
    },
    {
      label: 'Adelantos',
      val: stats.advances,
      color: 'text-amber-700',
      dot: 'bg-amber-500',
    },
    {
      label: 'Gastos',
      val: stats.expenses,
      color: 'text-rose-700',
      dot: 'bg-rose-500',
    },
    {
      label: 'Préstamos',
      val: stats.loans,
      color: 'text-slate-700',
      dot: 'bg-slate-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5 mb-5 sm:mb-6">
      {cards.map((c) => (
        <div
          key={c.label}
          className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 shadow-xs min-w-0"
        >
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className={`w-2 h-2 rounded-full shrink-0 ${c.dot}`} />
            <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide truncate">
              {c.label}
            </p>
          </div>
          <p
            className={`text-base sm:text-xl font-bold tabular-nums truncate ${c.color}`}
          >
            ${c.val.toFixed(2)}
          </p>
        </div>
      ))}
      <div className="col-span-2 lg:col-span-1 bg-slate-900 rounded-xl border border-slate-800 p-3.5 sm:p-4 shadow-xs min-w-0 flex items-center justify-between lg:block">
        <p className="text-[11px] font-semibold text-amber-400 uppercase tracking-wide lg:mb-1.5">
          Balance Neto
        </p>
        <p className="text-lg sm:text-2xl font-extrabold text-white tabular-nums truncate">
          ${netBalance.toFixed(2)}
        </p>
      </div>
    </div>
  );
}
