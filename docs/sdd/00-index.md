# Índice SDD y Arquitectura Frontend — BarberFlow App

## 1. Stack Tecnológico
- **Framework**: Next.js `16.1.6` (App Router en `src/app/`)
- **UI / React**: React `19.2.3`, TypeScript `^5`, Tailwind CSS `^4` (`@tailwindcss/postcss`)
- **Gráficos y Auth**: `recharts` (dashboard histórico), `@react-oauth/google` (Google Sign-In)
- **Landing pública**: `framer-motion`, `three`, `@react-three/fiber`, `@react-three/drei` *(restringido estrictamente a la landing `/`, prohibido en flujos operativos)*
- **Estado**: React Context (`src/context/AuthContext.tsx`) para sesión + estado local (`useState` / `useEffect`) por página.

## 2. Mapa de Rutas

| Ruta | Acceso | Archivo principal | Responsabilidad |
| :--- | :--- | :--- | :--- |
| `/` | Pública | `src/app/page.tsx` | Landing comercial de BarberFlow |
| `/auth/login` | Pública | `src/app/auth/login/page.tsx` | Inicio de sesión local y Google OAuth |
| `/auth/register` | Pública | `src/app/auth/register/page.tsx` | Registro local y Google OAuth |
| `/dashboard` | Privada | `src/app/dashboard/page.tsx` | Resumen del periodo actual, acciones rápidas, gráfica `AreaChart` con filtros píldora (`Mi pago`, `Dueño`, `Total`) y últimos 5 periodos cerrados |
| `/movements` | Privada | `src/app/movements/page.tsx` | CRUD de movimientos del periodo `OPEN` (crear, listar, editar, soft-delete) |
| `/close-period` | Privada | `src/app/close-period/page.tsx` | Confirmación y cierre del periodo `OPEN` con liquidación 50/50 |
| `/periods` | Privada | `src/app/periods/page.tsx` | Historial paginado de periodos cerrados |
| `/period-detail/[periodId]` | Privada | `src/app/period-detail/[periodId]/page.tsx` | Detalle financiero y movimientos de un periodo específico |

*(Layout global en `src/app/layout.tsx`: fuerza `color-scheme: light` vía `globals.css` con paleta clara carbón `#111827` + ámbar `#d97706`, marca compartida `BrandMark`, envuelve la app con `GoogleOAuthProvider`, `AuthProvider`, `MobileBottomNav` y `AssistantWidget` [ambos bloqueados en `/` y `/auth/*` vía `usePathname()`]; cada página privada redirige a `/auth/login` si `!user`.)*

## 3. Documentos SDD Activos
- [api-client-and-auth.md](api-client-and-auth.md): cliente HTTP (`src/lib/api.ts`), manejo de `ApiError`, `AuthContext`, JWT en `localStorage` y Google OAuth.
- [movements.md](movements.md): flujo operativo de `/movements` (`POST`, `PATCH`, `DELETE` con confirmación inline y `EditMovementModal`).
- [assistant.md](assistant.md): interfaz del Agente Conversacional v1 (`AssistantWidget`, dictado por voz `useVoiceDictation`, tarjeta editable `ProposalCard`, confirmación en 2 pasos y evento `barberflow:movements-updated`).

## 4. Configuración PWA Standalone (iOS y Android)
- **Manifiesto nativo**: `src/app/manifest.ts` (`/manifest.webmanifest`) con `display: 'standalone'`, `orientation: 'portrait'`, `start_url: '/dashboard'`, `background_color` y `theme_color: '#f8fafc'`.
- **Íconos opacos**: `public/icons/icon-192.png` (`192x192`), `public/icons/icon-512.png` (`512x512`, `any` y `maskable`) y `public/icons/apple-touch-icon.png` (`180x180`), generados como PNG RGB 100% opacos (`#111827` + emblema `#d97706` con ~22% de margen interno seguro).
- **Metadatos y Safe Areas**: `appleWebApp` (`capable: true`, `statusBarStyle: 'default'`), `viewportFit: 'cover'` en `src/app/layout.tsx`, y protección con `env(safe-area-inset-top)` en `DashboardHeader` y `env(safe-area-inset-bottom)` en `MobileBottomNav` y `AssistantWidget` (launcher, globo y composer).
- **Decisión arquitectónica (sin Service Worker offline)**: intencionalmente no se usa `next-pwa` ni Workbox/caché offline porque las operaciones financieras de caja (`CashMovement` / `Period`) requieren siempre estado real del servidor sin riesgo de desincronización o datos financieros obsoletos en caché.

## 5. Convención de Ramas y Commits
- **Ramas**: `feat/<alcance>`, `fix/<alcance>`, `chore/<alcance>` (ej. `chore/frontend-sdd-and-lint`, `feat/assistant-ui`).
- **Commits**: Conventional Commits (`<type>(<scope>): <resumen>`), siempre revisados manualmente por el desarrollador (ver [AGENTS.md](../../AGENTS.md)).
