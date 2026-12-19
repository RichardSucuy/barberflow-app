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
- Al grabar, ofrece el combo táctil (`min-h-[44px]`) **Cancelar (✕)** (`cancelRecording()`, que detiene el micrófono y descarta los chunks sin consumir cuota ni llamar a `/assistant/transcribe`) y **Enviar** (`stopRecording()`, que detiene y envía el `Blob` en `FormData` a `POST /assistant/transcribe` vía `api.postFormData`).

## 3. Flujo Conversacional y Confirmación en 2 Pasos (`useAssistant.ts` + `ProposalCard.tsx`)
- Estados: `idle | recording | transcribing | interpreting | confirming`.
- Al recibir `{ text }` de `/assistant/transcribe`, invoca automáticamente `POST /assistant/interpret`.
- Operaciones soportadas:
  - `propose_movements`: despliega `ProposalCard` (tarjeta apilada editable para 1..10 ítems: `type`, `amount` con `inputMode="decimal"` y validación inline `0 < amount <= 100000` con máx. 2 decimales, `description`, `effectiveDate` en `YYYY-MM-DD` con tope `max` = mañana en `America/Guayaquil` y validación inline si es posterior, y opción de quitar ítems).
  - `summary`: renderiza el `message` determinista del servidor y una tarjeta compacta de 6 cuadros (`grid-cols-2`, 320px-safe) con `totalIncome`, `totalAdvance`, `totalLocalExpense`, `totalPocketLoan`, `cashInBox` y `netPayment`.
  - `question`: muestra la pregunta/aclaración en el chat.
- **Cuotas y degradación limpia**:
  - Al abrir `AssistantWidget`, consulta `GET /assistant/quota` una sola vez y sincroniza el contador con el objeto `quota` devuelto en `/assistant/transcribe` y `/assistant/interpret`.
  - Muestra el indicador compacto en el encabezado (`🎤 X/15 · 💬 Y/50`).
  - Si `audioRemaining === 0`: deshabilita suavemente el botón de micrófono con el aviso `"Sin notas de voz por hoy — puedes seguir escribiendo."`.
  - Si `textRemaining === 0`: deshabilita el envío de texto con aviso claro de límite diario.
- **Guía rápida local (0 llamadas a API, 0 cuota)**:
  - Botón discreto `¿Cómo usarlo?` / `Ocultar` en el encabezado que abre/cierra una tarjeta 100% local con 3 ejemplos concretos y la nota `"Nada se guarda hasta que pulses Confirmar."`.
- **Posicionamiento móvil**: launcher fijado en `bottom-20 right-4 md:bottom-6 md:right-6` para no superponerse con `MobileBottomNav`.
- **Globo silencioso de descubrimiento (única vez)**: tooltip carbón/ámbar 100% silencioso (`"Nuevo: dicta tus movimientos por voz"`) anclado sobre el launcher cuando el drawer está cerrado y el usuario está autenticado. Persistido en `localStorage` bajo `barberflow:voice-tip-dismissed` usando `useSyncExternalStore` (compatible con SSR/hidratación React 19); se descarta definitivamente al pulsar `✕` o al abrir el drawer por primera vez.
- **Feedback ligero y legibilidad**: durante `transcribing`/`interpreting` muestra una burbuja CSS pura `"Analizando tu consulta..."` con auto-scroll suave. Las burbujas del chat usan `text-[15px] leading-relaxed`, el composer y los inputs de `ProposalCard` usan `text-base` (16px, evitando zoom automático en iOS) y `ProposalCard` agrupa `Monto` y `Fecha` en `grid-cols-2 gap-2`.
- **Confirmar (`POST /assistant/proposals/:id/confirm`)**: envía los movimientos editados, marca la propuesta como guardada y dispara `window.dispatchEvent(new CustomEvent('barberflow:movements-updated'))`.
- **Cancelar (`POST /assistant/proposals/:id/cancel`)**: cancela la propuesta activa sin insertar movimientos.
- **Errores**: muestra avisos claros en pantalla ante `429` (cuota/rate limit), `400` (propuesta expirada o validación), `502` y `503`.

## 4. Recarga Interna Sin Refrescar Página
- `src/app/dashboard/page.tsx` y `src/app/movements/page.tsx` escuchan `barberflow:movements-updated` (con `removeEventListener` en cleanup) para recargar el periodo actual en segundo plano tras confirmar una propuesta.
