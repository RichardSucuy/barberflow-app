'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { ClosedPeriod } from '@/types';
import { DashboardHeader } from '../dashboard/components/DashboardHeader';
// Importa el componente (ajusta la ruta si es necesario)
import { Pagination } from '@/components/pagination'; 

export default function PeriodsPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const [periods, setPeriods] = useState<ClosedPeriod[]>([]); 
  // Al recibir los datos de la API, asegúrate de guardar solo el array:
  // setPeriods(response.data)
  
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // --- ESTADO PARA PAGINACIÓN ---
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10; // Puedes cambiar este número a tu gusto

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    // En tu componente de Next.js
    const fetchPeriods = async () => {
    setLoading(true);
    try {
        // La URL ahora incluye página y límite
        const response = await api.get(`/periods/closed?page=${currentPage}&limit=${itemsPerPage}`);
        
        // response ahora es { data: [...], total: 100 }
        setPeriods(response.data); 
        setTotalItems(response.total); 
    } catch (error) {
        console.error(error);
    } finally {
        setLoading(false);
    }
    };

    if (user) {
      fetchPeriods();
    }
  }, [user, authLoading, router]);



  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-blue-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-slate-600 font-medium">Cargando historial...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      
      <DashboardHeader 
        userName={user?.name}
        userEmail={user?.email}
        onLogout={handleLogout}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 md:pb-8">
        
        <div className="mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">
            Historial Completo
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Todos tus periodos cerrados ({periods.length} total)
          </p>
        </div>

        {periods.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
            <svg className="w-16 h-16 text-slate-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="text-slate-400 font-medium mb-2">No hay periodos cerrados</p>
            <p className="text-sm text-slate-400 mb-6">Cierra tu primer periodo para verlo aquí</p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
            >
              Ir al Dashboard
            </Link>
          </div>
        ) : (
          <>
            {/* Cards en móvil - Ahora usa currentPeriods */}
            <div className="md:hidden space-y-4">
              {periods.map((period) => (
                <Link 
                  key={period.id}
                  href={`/period-detail/${period.id}`}
                  className="block bg-white rounded-xl p-4 border-2 border-slate-200 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all"
                >
                  <div className="flex justify-between items-start mb-3 pb-3 border-b border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Fecha de cierre</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {new Date(period.closedAt).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 mb-1">Ingresos</p>
                      <p className="text-base font-bold text-emerald-600">
                        ${period.totalIncome.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-blue-50 rounded-lg p-2 border border-blue-100">
                      <p className="text-xs text-blue-600 font-medium mb-1">Trabajador</p>
                      <p className="text-base font-bold text-blue-700">
                        ${period.workerShare.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-2 border border-purple-100">
                      <p className="text-xs text-purple-600 font-medium mb-1">Dueño</p>
                      <p className="text-base font-bold text-purple-700">
                        ${period.ownerShare.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="bg-green-50 rounded-lg p-2 border border-green-200 mb-2">
                    <p className="text-xs text-green-600 font-medium mb-1">Pago Neto</p>
                    <p className="text-lg font-black text-green-700">
                      ${period.netPayment.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-blue-600 font-semibold text-sm">
                    Ver detalle
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>

            {/* Tabla en desktop - Ahora usa currentPeriods */}
            <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr className="border-b-2 border-slate-200">
                      <th className="text-left py-4 px-4 font-semibold text-slate-700">Fecha Cierre</th>
                      <th className="text-right py-4 px-4 font-semibold text-slate-700">Ingresos</th>
                      <th className="text-right py-4 px-4 font-semibold text-slate-700">Trabajador</th>
                      <th className="text-right py-4 px-4 font-semibold text-slate-700">Dueño</th>
                      <th className="text-right py-4 px-4 font-semibold text-slate-700">Pago Neto</th>
                      <th className="text-center py-4 px-4 font-semibold text-slate-700">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {periods.map((period) => (
                      <tr key={period.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="py-4 px-4 text-slate-700 font-medium">
                          {new Date(period.closedAt).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="py-4 px-4 text-right font-semibold text-emerald-600">
                          ${period.totalIncome.toFixed(2)}
                        </td>
                        <td className="py-4 px-4 text-right font-semibold text-blue-600">
                          ${period.workerShare.toFixed(2)}
                        </td>
                        <td className="py-4 px-4 text-right font-semibold text-purple-600">
                          ${period.ownerShare.toFixed(2)}
                        </td>
                        <td className="py-4 px-4 text-right font-bold text-green-700">
                          ${period.netPayment.toFixed(2)}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <Link
                            href={`/period-detail/${period.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors"
                          >
                            Ver detalle
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* --- COMPONENTE DE PAGINACIÓN --- */}
            <Pagination 
              currentPage={currentPage}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll arriba al cambiar
              }}
            />
          </>
        )}

      </main>
    </div>
  );
}