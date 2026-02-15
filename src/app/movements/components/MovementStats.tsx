import { Movement } from '@/types';

export function MovementStatsCards({ movements }: { movements: Movement[] }) {
  const stats = {
    income: movements.filter(m => m.type === 'INCOME').reduce((s, m) => s + m.amount, 0),
    advances: movements.filter(m => m.type === 'ADVANCE').reduce((s, m) => s + m.amount, 0),
    expenses: movements.filter(m => m.type === 'LOCAL_EXPENSE').reduce((s, m) => s + m.amount, 0),
    loans: movements.filter(m => m.type === 'POCKET_LOAN').reduce((s, m) => s + m.amount, 0),
  };

  const netBalance = stats.income - stats.advances - stats.expenses - stats.loans;

  const cards = [
    { label: 'Ingresos', val: stats.income, color: 'text-emerald-600', dot: 'bg-emerald-500' },
    { label: 'Adelantos', val: stats.advances, color: 'text-orange-600', dot: 'bg-orange-500' },
    { label: 'Gastos', val: stats.expenses, color: 'text-red-600', dot: 'bg-red-500' },
    { label: 'Préstamos', val: stats.loans, color: 'text-purple-600', dot: 'bg-purple-500' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
      {cards.map((c) => (
        <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${c.dot}`} />
            <p className="text-xs font-medium text-slate-500 uppercase">{c.label}</p>
          </div>
          <p className={`text-2xl font-bold ${c.color}`}>${c.val.toFixed(2)}</p>
        </div>
      ))}
      <div className="col-span-2 lg:col-span-1 bg-blue-600 rounded-xl p-4 shadow-md">
        <p className="text-xs font-medium text-blue-100 uppercase mb-2">Balance Neto</p>
        <p className="text-2xl font-bold text-white">${netBalance.toFixed(2)}</p>
      </div>
    </div>
  );
}