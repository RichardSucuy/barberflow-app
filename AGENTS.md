# BarberFlow App — Agent Harness & Frontend Engineering Contract

Este archivo define las reglas obligatorias que todo agente debe seguir al trabajar en `barberflow-app`.

## 1. Diseño Mobile-First Real
- Toda vista, modal, formulario y tarjeta debe diseñarse *mobile-first* desde **320px** hasta desktop, garantizando **cero desbordes horizontales** (`min-w-0`, `break-words`, layouts responsivos).
- Todos los controles interactivos (botones, enlaces de acción, inputs, cierres de modal) deben ofrecer objetivos táctiles cómodos para el pulgar de al menos **`min-h-[44px]`**.

## 2. Rendimiento para Teléfonos Gama Baja (2020)
- **Prohibido** añadir animaciones pesadas de `framer-motion` o escenas de `three` / `@react-three/*` en flujos operativos (`/dashboard`, `/movements`, `/close-period`, `/periods`, `/period-detail` y el futuro Agente IA).
- En flujos operativos usar únicamente transiciones ligeras de Tailwind CSS y estado React simple.

## 3. Consumo HTTP Centralizado (`src/lib/api.ts`)
- Todo consumo HTTP hacia `barberflow-api` debe pasar por `src/lib/api.ts` (nunca usar `fetch` disperso sin inyección de `Authorization: Bearer <token>` ni manejo estandarizado de `ApiError`).
- Cualquier extensión (por ejemplo subida `multipart/form-data`) debe incorporarse como método tipado dentro de `src/lib/api.ts`.

## 4. Documentación Viva (`docs/sdd/`)
- Cuando cambien contratos HTTP, rutas, flujos de autenticación o componentes clave, actualizar en la misma sesión el SDD correspondiente en `docs/sdd/` (`00-index.md`, `api-client-and-auth.md`, `movements.md` o el SDD del módulo afectado) y `README.md` si cambia el setup o comandos.

## 5. Validación Obligatoria Antes de Entregar
- Antes de cerrar cualquier cambio en código, ejecutar y confirmar sin errores:
  1. `npm run lint` (**0 errores**)
  2. `npm run build` (**compilación TypeScript + Next.js sin errores**)

## 6. Regla de Git y Commits (OBLIGATORIA)
- **NUNCA** ejecutar `git commit` ni `git push` automáticamente, salvo instrucción explícita del usuario en ese turno.
- Al finalizar cualquier tarea con cambios en el repositorio, entregar siempre una sección `### Commit sugerido` en formato **Conventional Commits** (`<type>(<scope>): <resumen imperativo>`).
- Nunca versionar `.env.local` ni secretos; mantener `.env.example` sincronizado con variables `NEXT_PUBLIC_*`.
