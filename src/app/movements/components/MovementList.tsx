import { Movement } from '@/types';

const TYPE_CONFIG: any = {
  INCOME: { label: 'Ingreso', icon: '↑', text: 'text-emerald-700', bg: 'bg-emerald-100', border: 'border-emerald-500' },
  ADVANCE: { label: 'Adelanto', icon: '↓', text: 'text-orange-700', bg: 'bg-orange-100', border: 'border-orange-500' },
  LOCAL_EXPENSE: { label: 'Gasto Local', icon: '↓', text: 'text-red-700', bg: 'bg-red-100', border: 'border-red-500' },
  POCKET_LOAN: { label: 'Préstamo', icon: '↓', text: 'text-purple-700', bg: 'bg-purple-100', border: 'border-purple-500' },
};

export function MovementList({ movements }: { movements: Movement[] }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-slate-800">Historial</h3>
        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold">
          {movements.length} registros
        </span>
      </div>

      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
        {movements.map((mov) => {
          const cfg = TYPE_CONFIG[mov.type];
          return (
            <div key={mov.id} className={`border-l-4 ${cfg.border} bg-slate-50 rounded-r-lg p-4 hover:bg-slate-100 transition-colors`}>
              <div className="flex justify-between items-start">
                <div>
                  <span className={`px-2 py-0.5 ${cfg.bg} ${cfg.text} rounded text-xs font-semibold mb-1 inline-block`}>
                    {cfg.label}
                  </span>
                  {mov.description && <p className="text-sm text-slate-700">{mov.description}</p>}
                  <p className="text-xs text-slate-500">{new Date(mov.effectiveDate).toLocaleDateString()}</p>
                </div>
                <p className={`text-lg font-bold ${cfg.text}`}>{cfg.icon} ${mov.amount.toFixed(2)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}