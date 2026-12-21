'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { MAX_RECORDING_SECONDS } from './hooks/useVoiceDictation';
import { useAssistant } from './hooks/useAssistant';
import { ProposalCard } from './ProposalCard';

const VOICE_TIP_STORAGE_KEY = 'barberflow:voice-tip-dismissed';
const voiceTipListeners = new Set<() => void>();

function subscribeVoiceTip(callback: () => void) {
  voiceTipListeners.add(callback);
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', callback);
  }
  return () => {
    voiceTipListeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', callback);
    }
  };
}

function getVoiceTipDismissedSnapshot(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(VOICE_TIP_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

function getVoiceTipDismissedServerSnapshot(): boolean {
  return true;
}

function dismissVoiceTipPermanently(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(VOICE_TIP_STORAGE_KEY, '1');
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }
  voiceTipListeners.forEach((listener) => listener());
}

export function AssistantWidget() {
  const { user, loading: authLoading } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const {
    messages,
    activeProposal,
    quota,
    loadQuotaOnce,
    status,
    error,
    clearError,
    sendText,
    confirmProposal,
    cancelProposal,
    voice,
  } = useAssistant();

  const isAnalyzing = status === 'transcribing' || status === 'interpreting';
  const audioExhausted = quota !== null && quota.audioRemaining <= 0;
  const textExhausted = quota !== null && quota.textRemaining <= 0;
  const isVoiceTipDismissed = useSyncExternalStore(
    subscribeVoiceTip,
    getVoiceTipDismissedSnapshot,
    getVoiceTipDismissedServerSnapshot,
  );

  const handleOpenDrawer = () => {
    dismissVoiceTipPermanently();
    setIsOpen(true);
  };

  useEffect(() => {
    if (isOpen && user) {
      void loadQuotaOnce();
    }
  }, [isOpen, user, loadQuotaOnce]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, activeProposal, isAnalyzing, error]);

  const isPublicRoute = pathname === '/' || pathname.startsWith('/auth');

  if (authLoading || !user || isPublicRoute) {
    return null;
  }

  const isBusy =
    status === 'transcribing' ||
    status === 'interpreting' ||
    status === 'confirming';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isBusy || voice.isRecording || textExhausted) return;
    const textToSend = inputText;
    setInputText('');
    await sendText(textToSend);
  };

  const handleMicToggle = async () => {
    if (voice.isRecording) {
      voice.stopRecording();
    } else if (!isBusy && !audioExhausted) {
      clearError();
      await voice.startRecording();
    }
  };

  return (
    <>
      {!isOpen && !isVoiceTipDismissed && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(8.75rem+env(safe-area-inset-bottom))] right-4 md:bottom-20 md:right-6 z-40 max-w-[calc(100vw-2rem)] sm:max-w-xs"
        >
          <div className="flex items-center gap-2 rounded-xl bg-slate-900 text-white border border-amber-500/60 shadow-lg pl-3 pr-1 py-1.5">
            <span
              className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"
              aria-hidden="true"
            />
            <svg
              className="w-4 h-4 text-amber-400 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
            <span className="text-xs font-medium leading-snug break-words min-w-0">
              Nuevo: dicta tus movimientos por voz
            </span>
            <button
              type="button"
              onClick={dismissVoiceTipPermanently}
              aria-label="Descartar aviso de voz"
              className="min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {!isOpen && (
        <button
          type="button"
          onClick={handleOpenDrawer}
          aria-label="Abrir asistente de caja"
          className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 md:bottom-6 md:right-6 z-40 min-h-[44px] min-w-[44px] px-4 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white border border-amber-500/40 shadow-lg flex items-center gap-2 text-sm font-semibold transition-colors"
        >
          <svg
            className="w-5 h-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
            />
          </svg>
          <span className="hidden sm:inline">Asistente</span>
        </button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-end sm:justify-end bg-slate-900/40 sm:bg-transparent sm:pointer-events-none"
          role="dialog"
          aria-modal="true"
          aria-label="Asistente de BarberFlow"
        >
          <div className="pointer-events-auto w-full sm:w-[420px] sm:m-4 bg-white border border-slate-200 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[88vh] sm:max-h-[620px] overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-slate-800 truncate">
                    Asistente BarberFlow
                  </h2>
                  <p className="text-xs text-slate-500 truncate">
                    {status === 'recording'
                      ? 'Escuchando...'
                      : isAnalyzing
                        ? 'Analizando tu consulta...'
                        : status === 'confirming'
                          ? 'Guardando cambios...'
                          : quota
                            ? `🎤 ${quota.audioRemaining}/${quota.audioLimit} · 💬 ${quota.textRemaining}/${quota.textLimit}`
                            : 'Voz o texto · Confirmación en 2 pasos'}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowGuide((prev) => !prev)}
                    aria-expanded={showGuide}
                    className="min-h-[44px] px-2.5 rounded-lg text-xs font-semibold text-amber-700 hover:bg-amber-50 transition-colors"
                  >
                    {showGuide ? 'Ocultar' : '¿Cómo usarlo?'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Cerrar asistente"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {showGuide && (
                <div className="mt-2.5 rounded-xl border border-blue-200 bg-white p-3 text-xs text-slate-700 space-y-2">
                  <p className="font-semibold text-slate-800">Ejemplos rápidos:</p>
                  <ul className="space-y-1 text-slate-600 list-disc list-inside">
                    <li>&ldquo;Corte de 15 dólares&rdquo;</li>
                    <li>&ldquo;Gasté 4 en cuchillas&rdquo;</li>
                    <li>&ldquo;¿Cuánto llevo en caja?&rdquo;</li>
                  </ul>
                  <p className="pt-1 border-t border-slate-100 text-[11px] font-medium text-blue-700">
                    Nada se guarda hasta que pulses Confirmar.
                  </p>
                </div>
              )}
            </div>

            {/* Body / Conversación */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-white">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed break-words ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.summary && (
                    <div className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white rounded-lg p-2 border border-slate-200 min-w-0">
                        <p className="text-[11px] text-slate-600 truncate">Ingresos</p>
                        <p className="font-bold text-emerald-700 tabular-nums truncate">
                          ${msg.summary.totalIncome.toFixed(2)}
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-slate-200 min-w-0">
                        <p className="text-[11px] text-slate-600 truncate">Adelantos</p>
                        <p className="font-bold text-amber-700 tabular-nums truncate">
                          ${msg.summary.totalAdvance.toFixed(2)}
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-slate-200 min-w-0">
                        <p className="text-[11px] text-slate-600 truncate">Gastos local</p>
                        <p className="font-bold text-rose-700 tabular-nums truncate">
                          ${msg.summary.totalLocalExpense.toFixed(2)}
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-slate-200 min-w-0">
                        <p className="text-[11px] text-slate-600 truncate">Préstamos</p>
                        <p className="font-bold text-slate-700 tabular-nums truncate">
                          ${msg.summary.totalPocketLoan.toFixed(2)}
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-slate-200 min-w-0">
                        <p className="text-[11px] text-slate-600 truncate">En caja</p>
                        <p className="font-bold text-slate-900 tabular-nums truncate">
                          ${msg.summary.cashInBox.toFixed(2)}
                        </p>
                      </div>
                      <div className="bg-slate-900 rounded-lg p-2 border border-slate-800 min-w-0">
                        <p className="text-[11px] text-amber-400 truncate">Pago neto</p>
                        <p className="font-bold text-white tabular-nums truncate">
                          ${msg.summary.netPayment.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isAnalyzing && (
                <div className="flex items-start" role="status" aria-live="polite">
                  <div className="max-w-[90%] rounded-2xl rounded-bl-sm bg-slate-100 px-3.5 py-2.5 text-[15px] leading-relaxed text-slate-600 inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse [animation-delay:150ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse [animation-delay:300ms]" />
                    </span>
                    <span>Analizando tu consulta...</span>
                  </div>
                </div>
              )}

              {activeProposal && (
                <ProposalCard
                  key={activeProposal.proposalId}
                  proposal={activeProposal}
                  disabled={status === 'confirming'}
                  onConfirm={confirmProposal}
                  onCancel={cancelProposal}
                />
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-start justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs sm:text-sm text-red-700"
                >
                  <span className="break-words">{error}</span>
                  <button
                    type="button"
                    onClick={clearError}
                    aria-label="Cerrar error"
                    className="shrink-0 font-semibold px-1 text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Banner de grabación 35s-45s con combo Cancelar / Enviar */}
            {voice.isRecording && (
              <div
                className={`px-3.5 py-2.5 text-xs font-medium border-t space-y-2 ${
                  voice.isNearLimit
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {voice.isNearLimit
                      ? `Quedan pocos segundos (${voice.elapsedSeconds}s / ${MAX_RECORDING_SECONDS}s)`
                      : `Grabando audio... ${voice.elapsedSeconds}s / ${MAX_RECORDING_SECONDS}s`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={voice.cancelRecording}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <span aria-hidden="true">✕</span>
                    <span>Cancelar</span>
                  </button>
                  <button
                    type="button"
                    onClick={voice.stopRecording}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Enviar</span>
                  </button>
                </div>
              </div>
            )}

            {/* Avisos inline de degradación por cuota agotada */}
            {(audioExhausted || textExhausted) && (
              <div className="px-3.5 py-2 text-xs font-medium bg-amber-50 border-t border-amber-200 text-amber-800 space-y-1">
                {audioExhausted && (
                  <p>Sin notas de voz por hoy — puedes seguir escribiendo.</p>
                )}
                {textExhausted && (
                  <p>
                    Alcanzaste el límite diario de mensajes de texto. Intenta nuevamente mañana.
                  </p>
                )}
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-3 border-t border-slate-200 bg-slate-50 flex items-center gap-2"
            >
              <button
                type="button"
                onClick={handleMicToggle}
                disabled={isBusy || audioExhausted}
                aria-label={
                  voice.isRecording ? 'Detener grabación' : 'Dictar por voz'
                }
                className={`min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-lg border transition-colors disabled:opacity-50 ${
                  voice.isRecording
                    ? 'bg-red-600 border-red-600 text-white hover:bg-red-700'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {voice.isRecording ? (
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                    />
                  </svg>
                )}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={isBusy || voice.isRecording || textExhausted}
                maxLength={1200}
                placeholder={
                  textExhausted
                    ? 'Límite diario de texto alcanzado'
                    : 'Ej: Corte de 15 dólares...'
                }
                className="min-w-0 flex-1 min-h-[44px] px-3 py-2 text-base bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={
                  isBusy ||
                  voice.isRecording ||
                  textExhausted ||
                  !inputText.trim()
                }
                aria-label="Enviar mensaje"
                className="min-h-[44px] min-w-[44px] shrink-0 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-50 transition-colors"
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
