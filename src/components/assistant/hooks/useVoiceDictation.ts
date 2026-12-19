'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { AssistantQuotaSummary, TranscribeResponse } from '../types';

export const MAX_RECORDING_SECONDS = 45;
export const WARNING_RECORDING_SECONDS = 35;
export const MAX_AUDIO_BYTES = 4_000_000;
const CHUNK_TIMESLICE_MS = 500;

const MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
] as const;

function pickSupportedMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') {
    return null;
  }
  for (const candidate of MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported(candidate)) {
      return candidate;
    }
  }
  return null;
}

interface UseVoiceDictationOptions {
  onTranscribed: (
    text: string,
    quota?: AssistantQuotaSummary,
  ) => void | Promise<void>;
  onError: (message: string) => void;
}

export function useVoiceDictation({
  onTranscribed,
  onError,
}: UseVoiceDictationOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const totalBytesRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoStopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortedRef = useRef<boolean>(false);
  const selectedMimeRef = useRef<string>('audio/webm');

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (autoStopTimeoutRef.current) {
      clearTimeout(autoStopTimeoutRef.current);
      autoStopTimeoutRef.current = null;
    }
  }, []);

  const releaseStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      abortedRef.current = true;
      clearTimers();
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignorar si ya estaba detenido
        }
      }
      releaseStream();
    };
  }, [clearTimers, releaseStream]);

  const stopRecording = useCallback(() => {
    clearTimers();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    setIsRecording(false);
  }, [clearTimers]);

  const cancelRecording = useCallback(() => {
    abortedRef.current = true;
    clearTimers();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        // Ignorar si ya estaba detenido
      }
    }
    releaseStream();
    chunksRef.current = [];
    totalBytesRef.current = 0;
    setElapsedSeconds(0);
    setIsRecording(false);
  }, [clearTimers, releaseStream]);

  const startRecording = useCallback(async () => {
    if (isRecording || isTranscribing) return;

    if (typeof window === 'undefined' || !window.isSecureContext) {
      onError(
        'El dictado por voz requiere HTTPS o localhost (contexto seguro).',
      );
      return;
    }

    if (
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function' ||
      typeof MediaRecorder === 'undefined'
    ) {
      onError('Tu navegador no soporta grabación de audio.');
      return;
    }

    const mimeType = pickSupportedMimeType();
    if (!mimeType) {
      onError(
        'Tu navegador no soporta los formatos de audio requeridos (WebM o MP4).',
      );
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        onError(
          'Permiso de micrófono denegado. Habilítalo en tu navegador para dictar.',
        );
      } else if (err instanceof DOMException && err.name === 'NotFoundError') {
        onError('No se encontró ningún micrófono disponible.');
      } else {
        onError('No se pudo acceder al micrófono.');
      }
      return;
    }

    abortedRef.current = false;
    chunksRef.current = [];
    totalBytesRef.current = 0;
    selectedMimeRef.current = mimeType;
    streamRef.current = stream;

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch {
      releaseStream();
      onError('No se pudo inicializar la grabación de audio.');
      return;
    }

    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event: BlobEvent) => {
      if (!event.data || event.data.size === 0) return;
      totalBytesRef.current += event.data.size;
      if (totalBytesRef.current > MAX_AUDIO_BYTES) {
        abortedRef.current = true;
        onError('El audio superó el límite máximo de 4 MB.');
        stopRecording();
        return;
      }
      chunksRef.current.push(event.data);
    };

    recorder.onstop = async () => {
      clearTimers();
      releaseStream();
      setIsRecording(false);
      setElapsedSeconds(0);

      if (abortedRef.current) {
        chunksRef.current = [];
        return;
      }

      const baseMime = selectedMimeRef.current.split(';')[0] || 'audio/webm';
      const blob = new Blob(chunksRef.current, { type: baseMime });
      chunksRef.current = [];

      if (blob.size < 16) {
        onError('La grabación fue demasiado corta. Intenta nuevamente.');
        return;
      }

      if (blob.size > MAX_AUDIO_BYTES) {
        onError('El audio superó el límite máximo de 4 MB.');
        return;
      }

      const extension = baseMime.includes('mp4') ? 'mp4' : 'webm';
      const formData = new FormData();
      formData.append('file', blob, `dictado.${extension}`);

      setIsTranscribing(true);
      try {
        const res = await api.postFormData<TranscribeResponse>(
          '/assistant/transcribe',
          formData,
        );
        if (res?.text?.trim()) {
          await onTranscribed(res.text.trim(), res.quota);
        } else {
          onError('No se pudo reconocer texto en el audio.');
        }
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 429) {
            onError(
              err.message ||
                'Has alcanzado el límite de transcripciones. Intenta más tarde.',
            );
          } else if (err.status === 502 || err.status === 503) {
            onError(
              'El servicio de transcripción no está disponible temporalmente. Intenta en unos segundos.',
            );
          } else {
            onError(err.message);
          }
        } else {
          onError('Error de conexión al transcribir el audio.');
        }
      } finally {
        setIsTranscribing(false);
      }
    };

    setElapsedSeconds(0);
    setIsRecording(true);
    recorder.start(CHUNK_TIMESLICE_MS);

    const startedAt = Date.now();
    timerRef.current = setInterval(() => {
      const secs = Math.min(
        MAX_RECORDING_SECONDS,
        Math.floor((Date.now() - startedAt) / 1000),
      );
      setElapsedSeconds(secs);
    }, 500);

    autoStopTimeoutRef.current = setTimeout(() => {
      stopRecording();
    }, MAX_RECORDING_SECONDS * 1000);
  }, [
    clearTimers,
    isRecording,
    isTranscribing,
    onError,
    onTranscribed,
    releaseStream,
    stopRecording,
  ]);

  return {
    isRecording,
    isTranscribing,
    elapsedSeconds,
    isNearLimit: elapsedSeconds >= WARNING_RECORDING_SECONDS,
    startRecording,
    stopRecording,
    cancelRecording,
  };
}
