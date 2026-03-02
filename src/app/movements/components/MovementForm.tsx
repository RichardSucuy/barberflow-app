'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

type MovementType = 'INCOME' | 'ADVANCE' | 'LOCAL_EXPENSE' | 'POCKET_LOAN';

export function MovementForm({ onMovementCreated }: { onMovementCreated: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type: 'INCOME' as MovementType,
    amount: '',
    effectiveDate: new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Guayaquil',
    }).format(new Date()),
    description: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount) return;
    
    setLoading(true);
    try {
      await api.post('/movements', {
        ...formData,
        amount: parseFloat(formData.amount),
        description: formData.description || undefined,
      });
      // Limpiar solo monto y descripción después de guardar
      setFormData(prev => ({ ...prev, amount: '', description: '' }));
      onMovementCreated();
    } catch (error) {
      console.error(error);
      alert('Error al crear movimiento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
      <h3 className="text-lg sm:text-xl font-semibold text-slate-800 mb-6">Registrar Movimiento</h3>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {/* Tipo de Movimiento */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Tipo</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({...formData, type: e.target.value as MovementType})}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="INCOME">💰 Corte/Servicio (Ingreso)</option>
            <option value="ADVANCE">📤 Adelanto Personal</option>
            <option value="LOCAL_EXPENSE">🏪 Gasto del Local</option>
            <option value="POCKET_LOAN">💸 Dinero de Bolsillo</option>
          </select>
        </div>

        {/* Monto */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Monto</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">$</span>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
              required
            />
          </div>
        </div>

        {/* Fecha */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Fecha</label>
          <input
            type="date"
            value={formData.effectiveDate}
            onChange={(e) => setFormData({...formData, effectiveDate: e.target.value})}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Descripción (opcional)</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ej: Corte cliente VIP"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50"
        >
          {loading ? 'Guardando...' : 'Guardar Movimiento'}
        </button>
      </form>
    </div>
  );
}