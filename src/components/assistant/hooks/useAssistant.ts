'use client';

import { useCallback, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import {
  ActiveProposal,
  AssistantChatMessage,
  AssistantQuotaStatus,
  AssistantQuotaSummary,
  AssistantStatus,
  CancelProposalResponse,
  ConfirmedMovementInput,
  ConfirmProposalResponse,
  InterpretResponse,
} from '../types';
import { useVoiceDictation } from './useVoiceDictation';

function formatAssistantError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.status === 429) {
      return (
        err.message ||
        'Has excedido el límite de uso del asistente. Intenta nuevamente más tarde.'
      );
    }
    if (err.status === 400) {
      return err.message || 'Los datos enviados no son válidos o la propuesta expiró.';
    }
    if (err.status === 502) {
      return 'El asistente devolvió una respuesta inesperada. Intenta reformular tu pedido.';
    }
    if (err.status === 503) {
      return 'El servicio de IA no está disponible temporalmente. Intenta en unos momentos.';
    }
    return err.message || fallback;
  }
  return fallback;
}

function makeMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useAssistant() {
  const [messages, setMessages] = useState<AssistantChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hola, soy tu asistente de caja. Puedes dictar o escribir movimientos (ej. "Corte de 15 dólares") o preguntar "¿Cómo va la caja?".',
    },
  ]);
  const [activeProposal, setActiveProposal] = useState<ActiveProposal | null>(null);
  const [quota, setQuota] = useState<AssistantQuotaSummary | null>(null);
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedQuotaRef = useRef(false);

  const loadQuotaOnce = useCallback(async () => {
    if (hasLoadedQuotaRef.current) return;
    hasLoadedQuotaRef.current = true;
    try {
      const res = await api.get<AssistantQuotaStatus>('/assistant/quota');
      setQuota({
        audioRemaining: res.audioRemaining,
        audioLimit: res.audioLimit,
        textRemaining: res.textRemaining,
        textLimit: res.textLimit,
      });
    } catch {
      // Permitir reintento si falló temporalmente
      hasLoadedQuotaRef.current = false;
    }
  }, []);

  const appendMessage = useCallback(
    (msg: Omit<AssistantChatMessage, 'id'>) => {
      setMessages((prev) => [...prev, { ...msg, id: makeMessageId() }]);
    },
    [],
  );

  const sendText = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;

      setError(null);
      appendMessage({ role: 'user', text });
      setIsInterpreting(true);

      try {
        const res = await api.post<InterpretResponse>('/assistant/interpret', {
          text,
        });

        if (res.quota) {
          setQuota(res.quota);
        }

        if (res.operation === 'propose_movements') {
          setActiveProposal({
            proposalId: res.proposalId,
            expiresAt: res.expiresAt,
            message: res.message,
            movements: res.movements.map((item, idx) => ({
              key: `${res.proposalId}-${idx}`,
              type: item.type,
              amount: item.amount !== null ? String(item.amount) : '',
              description: item.description ?? '',
              effectiveDate: item.effectiveDate,
            })),
          });
          appendMessage({ role: 'assistant', text: res.message });
        } else if (res.operation === 'summary') {
          appendMessage({
            role: 'assistant',
            text: res.message,
            summary: res.summary,
          });
        } else {
          appendMessage({ role: 'assistant', text: res.message });
        }
      } catch (err) {
        setError(
          formatAssistantError(
            err,
            'No se pudo interpretar el mensaje. Verifica tu conexión.',
          ),
        );
      } finally {
        setIsInterpreting(false);
      }
    },
    [appendMessage],
  );

  const voice = useVoiceDictation({
    onTranscribed: async (text: string, updatedQuota?: AssistantQuotaSummary) => {
      if (updatedQuota) {
        setQuota(updatedQuota);
      }
      await sendText(text);
    },
    onError: (msg: string) => {
      setError(msg);
    },
  });

  const confirmProposal = useCallback(
    async (proposalId: string, editedMovements: ConfirmedMovementInput[]) => {
      setError(null);
      setIsConfirming(true);

      try {
        const res = await api.post<ConfirmProposalResponse>(
          `/assistant/proposals/${proposalId}/confirm`,
          { movements: editedMovements },
        );

        setActiveProposal(null);
        appendMessage({
          role: 'assistant',
          text: `Listo: se guardaron ${res.movements.length} movimiento(s) en la caja abierta.`,
        });

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('barberflow:movements-updated'));
        }
      } catch (err) {
        setError(
          formatAssistantError(
            err,
            'No se pudo confirmar la propuesta. Intenta nuevamente.',
          ),
        );
      } finally {
        setIsConfirming(false);
      }
    },
    [appendMessage],
  );

  const cancelProposal = useCallback(
    async (proposalId: string) => {
      setError(null);
      setIsConfirming(true);

      try {
        await api.post<CancelProposalResponse>(
          `/assistant/proposals/${proposalId}/cancel`,
        );
        setActiveProposal(null);
        appendMessage({
          role: 'assistant',
          text: 'Propuesta cancelada. No se guardó ningún movimiento.',
        });
      } catch (err) {
        setError(
          formatAssistantError(
            err,
            'No se pudo cancelar la propuesta.',
          ),
        );
      } finally {
        setIsConfirming(false);
      }
    },
    [appendMessage],
  );

  const status: AssistantStatus = voice.isRecording
    ? 'recording'
    : voice.isTranscribing
      ? 'transcribing'
      : isInterpreting
        ? 'interpreting'
        : isConfirming
          ? 'confirming'
          : 'idle';

  return {
    messages,
    activeProposal,
    quota,
    loadQuotaOnce,
    status,
    error,
    clearError: () => setError(null),
    sendText,
    confirmProposal,
    cancelProposal,
    voice,
  };
}
