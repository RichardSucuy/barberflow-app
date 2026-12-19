# SDD — Interfaz del Agente Conversacional v1

- **Archivos**:
  - `src/components/assistant/AssistantWidget.tsx`
  - `src/components/assistant/ProposalCard.tsx`
  - `src/components/assistant/hooks/useVoiceDictation.ts`
  - `src/components/assistant/hooks/useAssistant.ts`
  - `src/components/assistant/types.ts`
  - Montado en `src/app/layout.tsx` dentro de `AuthProvider` (visible únicamente cuando `user !== null`).
- **Última actualización**: `2026-12-19`

---

## 1. Propósito
Provee una burbuja flotante ligera y *mobile-first* (320px+, objetivos táctiles `min-h-[44px]`, sin `framer-motion` ni Three.js) para dictar o escribir movimientos de caja, revisarlos y editarlos en una tarjeta apilada antes de confirmar, o consultar el resumen del periodo `OPEN` actual.

## 2. Flujo de Voz (`useVoiceDictation.ts`)
- Utiliza `navigator.mediaDevices.getUserMedia({ audio: true })` y `MediaRecorder` nativo.
- Valida `window.isSecureContext` y soporte del navegador; maneja errores claros de permiso denegado (`NotAllowedError`) o ausencia de micrófono (`NotFoundError`).
- Negocia MIME en orden: `audio/webm;codecs=opus` → `audio/webm` → `audio/mp4`.
- Graba en chunks de `500 ms`, con tope de `4_000_000` bytes (4 MB), aviso visual a partir de los **35 s** y detención automática a los **45 s**.
- Al detener, libera los tracks del micrófono y envía el `Blob` en `FormData` (`file`) a `POST /assistant/transcribe` vía `api.postFormData`.

## 3. Flujo Conversacional y Confirmación en 2 Pasos (`useAssistant.ts` + `ProposalCard.tsx`)
- Estados: `idle | recording | transcribing | interpreting | confirming`.
- Al recibir `{ text }` de `/assistant/transcribe`, invoca automáticamente `POST /assistant/interpret`.
- Operaciones soportadas:
  - `propose_movements`: despliega `ProposalCard` (tarjeta apilada editable para 1..10 ítems: `type`, `amount` con `inputMode="decimal"` y validación inline `0 < amount <= 100000` con máx. 2 decimales, `description`, `effectiveDate` en `YYYY-MM-DD`, y opción de quitar ítems).
  - `summary`: renderiza el `message` determinista del servidor y una tarjeta compacta con `totalIncome`, `totalLocalExpense`, `cashInBox` y `netPayment`.
  - `question`: muestra la pregunta/aclaración en el chat.
- **Confirmar (`POST /assistant/proposals/:id/confirm`)**: envía los movimientos editados, marca la propuesta como guardada y dispara `window.dispatchEvent(new CustomEvent('barberflow:movements-updated'))`.
- **Cancelar (`POST /assistant/proposals/:id/cancel`)**: cancela la propuesta activa sin insertar movimientos.
- **Errores**: muestra avisos claros en pantalla ante `429` (cuota/rate limit), `400` (propuesta expirada o validación), `502` y `503`.

## 4. Recarga Interna Sin Refrescar Página
- `src/app/dashboard/page.tsx` y `src/app/movements/page.tsx` escuchan `barberflow:movements-updated` (con `removeEventListener` en cleanup) para recargar el periodo actual en segundo plano tras confirmar una propuesta.
