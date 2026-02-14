'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Movement } from '@/types';

type MovementType = 'INCOME' | 'ADVANCE' | 'LOCAL_EXPENSE' | 'POCKET_LOAN';

interface MovementStats {
  totalIncome: number;
  totalAdvances: number;
  totalExpenses: number;
  totalLoans: number;
  netBalance: number;
  movementCount: number;
}

export default function MovementsPage() {
  const { user, loading: authLoading } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [stats, setStats] = useState<MovementStats>({
    totalIncome: 0,
    totalAdvances: 0,
    totalExpenses: 0,
    totalLoans: 0,
    netBalance: 0,
    movementCount: 0,
  });
  const [type, setType] = useState<MovementType>('INCOME');
  const [amount, setAmount] = useState('');
  const [effectiveDate, setEffectiveDate] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const calculateStats = (movs: Movement[]) => {
    const income = movs
      .filter(m => m.type === 'INCOME')
      .reduce((sum, m) => sum + m.amount, 0);
    
    const advances = movs
      .filter(m => m.type === 'ADVANCE')
      .reduce((sum, m) => sum + m.amount, 0);
    
    const expenses = movs
      .filter(m => m.type === 'LOCAL_EXPENSE')
      .reduce((sum, m) => sum + m.amount, 0);
    
    const loans = movs
      .filter(m => m.type === 'POCKET_LOAN')
      .reduce((sum, m) => sum + m.amount, 0);

    return {
      totalIncome: income,
      totalAdvances: advances,
      totalExpenses: expenses,
      totalLoans: loans,
      netBalance: income - advances - expenses - loans,
      movementCount: movs.length,
    };
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    setEffectiveDate(today);

    const fetchMovements = async () => {
      try {
        const data = await api.get('/movements');
        setMovements(data);
        setStats(calculateStats(data));
      } catch (error) {
        console.error('Error al obtener movimientos:', error);
      }
    };

    if (user) {
      fetchMovements();
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/movements', {
        type,
        amount: parseFloat(amount),
        effectiveDate: new Date(effectiveDate).toISOString(),
        description: description || undefined,
      });

      const data = await api.get('/movements');
      setMovements(data);
      setStats(calculateStats(data));
      setAmount('');
      setDescription('');
    } catch (error) {
      console.error('Error al crear movimiento:', error);
      alert('Error al crear movimiento');
    } finally {
      setLoading(false);
    }
  };

  const getTypeConfig = (type: MovementType) => {
    const configs = {
      INCOME: {
        label: 'Ingreso',
        color: 'emerald',
        icon: '↑',
        bgClass: 'bg-emerald-100',
        textClass: 'text-emerald-700',
        borderClass: 'border-emerald-500',
      },
      ADVANCE: {
        label: 'Adelanto',
        color: 'orange',
        icon: '↓',
        bgClass: 'bg-orange-100',
        textClass: 'text-orange-700',
        borderClass: 'border-orange-500',
      },
      LOCAL_EXPENSE: {
        label: 'Gasto Local',
        color: 'red',
        icon: '↓',
        bgClass: 'bg-red-100',
        textClass: 'text-red-700',
        borderClass: 'border-red-500',
      },
      POCKET_LOAN: {
        label: 'Préstamo',
        color: 'purple',
        icon: '↓',
        bgClass: 'bg-purple-100',
        textClass: 'text-purple-700',
        borderClass: 'border-purple-500',
      },
    };
    return configs[type];
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-blue-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-slate-600 font-medium">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      
      {/* Header simple */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link 
              href="/dashboard"
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group"
            >
              <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="font-medium">Volver al Dashboard</span>
            </Link>
            
            <h1 className="text-lg sm:text-xl font-black text-slate-800">
              Barber<span className="text-blue-600">Flow</span>
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Título de página */}
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">Movimientos</h2>
          <p className="text-sm sm:text-base text-slate-600">Registra y visualiza tus operaciones</p>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
          
          {/* Total Ingresos */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Ingresos</p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-emerald-600">
              ${stats.totalIncome.toFixed(2)}
            </p>
          </div>

          {/* Total Adelantos */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Adelantos</p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-orange-600">
              ${stats.totalAdvances.toFixed(2)}
            </p>
          </div>

          {/* Total Gastos */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Gastos</p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-red-600">
              ${stats.totalExpenses.toFixed(2)}
            </p>
          </div>

          {/* Total Préstamos */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Préstamos</p>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-purple-600">
              ${stats.totalLoans.toFixed(2)}
            </p>
          </div>

          {/* Balance Neto */}
          <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md p-4">
            <p className="text-xs font-medium text-blue-100 uppercase tracking-wide mb-2">Balance Neto</p>
            <p className={`text-xl sm:text-2xl font-bold ${stats.netBalance >= 0 ? 'text-white' : 'text-red-100'}`}>
              ${stats.netBalance.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          
          {/* Formulario */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
            <h3 className="text-lg sm:text-xl font-semibold text-slate-800 mb-4 sm:mb-6">Registrar Movimiento</h3>

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              
              {/* Tipo */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tipo de movimiento
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as MovementType)}
                  className="
                    w-full px-4 py-3 
                    bg-slate-50 
                    border border-slate-300 
                    rounded-lg 
                    text-slate-900
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    transition-all duration-200
                  "
                >
                  <option value="INCOME">💰 Corte/Servicio (Ingreso)</option>
                  <option value="ADVANCE">📤 Adelanto Personal</option>
                  <option value="LOCAL_EXPENSE">🏪 Gasto del Local</option>
                  <option value="POCKET_LOAN">💸 Dinero de Bolsillo</option>
                </select>
              </div>

              {/* Monto */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Monto
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="
                      w-full pl-8 pr-4 py-3 
                      bg-slate-50 
                      border border-slate-300 
                      rounded-lg 
                      text-slate-900 placeholder-slate-400
                      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                      transition-all duration-200
                    "
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              {/* Fecha */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Fecha
                </label>
                <input
                  type="date"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  className="
                    w-full px-4 py-3 
                    bg-slate-50 
                    border border-slate-300 
                    rounded-lg 
                    text-slate-900
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    transition-all duration-200
                  "
                  required
                />
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Descripción <span className="text-slate-400 font-normal">(opcional)</span>
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="
                    w-full px-4 py-3 
                    bg-slate-50 
                    border border-slate-300 
                    rounded-lg 
                    text-slate-900 placeholder-slate-400
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    transition-all duration-200
                  "
                  placeholder="Ej: Corte degradado cliente VIP"
                />
              </div>

              {/* Botón */}
              <button
                type="submit"
                disabled={loading}
                className="
                  w-full py-3 
                  bg-blue-600
                  hover:bg-blue-700
                  text-white font-semibold
                  rounded-lg 
                  transition-all duration-200
                  disabled:opacity-50 disabled:cursor-not-allowed
                  shadow-md hover:shadow-lg
                "
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Guardando...
                  </span>
                ) : (
                  'Guardar Movimiento'
                )}
              </button>
            </form>
          </div>

          {/* Historial */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h3 className="text-lg sm:text-xl font-semibold text-slate-800">Historial</h3>
              <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold">
                {stats.movementCount} registros
              </span>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {movements.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-slate-400 font-medium">No hay movimientos registrados</p>
                  <p className="text-sm text-slate-400 mt-1">Comienza agregando uno</p>
                </div>
              ) : (
                movements.map((mov) => {
                  const config = getTypeConfig(mov.type);
                  return (
                    <div 
                      key={mov.id} 
                      className={`
                        border-l-4 ${config.borderClass} 
                        bg-slate-50 rounded-r-lg p-4
                        hover:bg-slate-100 transition-colors
                      `}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 ${config.bgClass} ${config.textClass} rounded text-xs font-semibold`}>
                              {config.label}
                            </span>
                          </div>
                          {mov.description && (
                            <p className="text-sm text-slate-700 mb-1">{mov.description}</p>
                          )}
                          <p className="text-xs text-slate-500">
                            {new Date(mov.effectiveDate).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className={`text-lg font-bold ${config.textClass}`}>
                            {config.icon} ${mov.amount.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}