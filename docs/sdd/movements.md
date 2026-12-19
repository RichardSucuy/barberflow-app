# SDD — Módulo de Movimientos (`/movements`)

- **Archivos**: `src/app/movements/page.tsx`, `src/app/movements/components/MovementForm.tsx`, `src/app/movements/components/MovementList.tsx`, `src/app/movements/components/EditMovementModal.tsx`, `src/app/movements/components/MovementStats.tsx`
- **Última actualización**: `2026-12-19`

---

## 1. Propósito
Permite al usuario autenticado gestionar los movimientos del periodo `OPEN` actual (`INCOME`, `ADVANCE`, `LOCAL_EXPENSE`, `POCKET_LOAN`): visualizar estadísticas rápidas, crear nuevos registros, editar registros existentes y eliminarlos lógicamente (*soft delete*).

## 2. Flujo de Carga y Creación
- **Diseño y navegación**: comparte `DashboardHeader` + `MobileBottomNav` (`pb-20 md:pb-8`), paleta clara carbón/ámbar y badges semánticos suaves (`INCOME` emerald, `LOCAL_EXPENSE` rose, `ADVANCE` amber, `POCKET_LOAN` slate).
- **Densidad móvil y legibilidad**:
  - `MovementForm`: agrupa `Monto` y `Fecha` en `grid-cols-2 gap-3` con inputs/selects en `text-base` (16px, evita zoom automático en iOS).
  - `MovementList`: lista blanca unificada estilo app bancaria en móvil (`< md`, filas compactas de 2 líneas con acciones táctiles `min-h-[44px]`), tabla limpia en desktop (`md:`) y paginación cliente de 10 en 10 (`Anterior` / `Página X de Y` / `Siguiente`) con reset a página 1 al agregar o eliminar movimientos.
- **Carga**: `MovementsPage` consume `GET /movements/current-period` al autenticarse y expone `fetchMovements` para refrescar la lista y tarjetas de resumen tras cualquier mutación (y ante el evento `barberflow:movements-updated`).
- **Creación (`POST /movements`)**: `MovementForm` inicializa la fecha en zona horaria `America/Guayaquil` (`YYYY-MM-DD`), envía `{ type, amount, effectiveDate, description? }` y recarga la lista al confirmar.

## 3. Flujo de Edición (`PATCH /movements/:id`)
- Cada tarjeta en `MovementList` ofrece un botón táctil **Editar** (`min-h-[44px]`).
- Abre `EditMovementModal` (modal ligero estilo *bottom sheet* en móvil / centrado en desktop, sin `framer-motion`), prellenado con `type`, `amount`, `effectiveDate` (`YYYY-MM-DD` en `America/Guayaquil`) y `description`.
- Valida en cliente `0 < amount <= 100000` y fecha obligatoria; deshabilita controles mientras guarda (`saving`).
- Envía únicamente campos editables a `PATCH /movements/:id`; ante `200`, recarga el periodo actual y cierra el modal; ante `400`/`404`, muestra el mensaje de `ApiError` en pantalla sin cerrar ni romper la vista.

## 4. Flujo de Eliminación Lógica (`DELETE /movements/:id`)
- Cada tarjeta ofrece un botón táctil **Eliminar** (`min-h-[44px]`).
- Exige confirmación inline explícita (`"¿Eliminar este movimiento?"` con botones **Cancelar** y **Sí, eliminar**, ambos `min-h-[44px]`).
- Deshabilita acciones mientras procesa (`deletingId`); ante `200`, recarga el periodo actual; ante `400`/`404` (ej. periodo ya cerrado o movimiento ya eliminado), muestra un banner de error descartable en pantalla.
