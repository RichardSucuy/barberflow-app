# BarberFlow App

Frontend en **Next.js 16 (App Router) + React 19 + Tailwind CSS 4** para la gestión de caja de barberías conectado a `barberflow-api`.

## Requisitos

- Node.js 20+
- Backend `barberflow-api` ejecutándose (por defecto en `http://localhost:3001`)

## Configuración Local

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Crea `.env.local` a partir de [.env.example](.env.example):
   ```env
   NEXT_PUBLIC_API_URL="http://localhost:3001"
   NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
   ```
3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Scripts

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Levanta Next.js en modo desarrollo (`http://localhost:3000`). |
| `npm run lint` | Ejecuta ESLint sobre el proyecto (debe pasar con 0 errores). |
| `npm run build` | Compila TypeScript y genera el build de producción de Next.js 16. |
| `npm run start` | Sirve el build de producción generado. |

## Documentación Técnica (SDD)

- **Índice de arquitectura, rutas y SDDs**: [docs/sdd/00-index.md](docs/sdd/00-index.md)
- **Cliente HTTP y autenticación**: [docs/sdd/api-client-and-auth.md](docs/sdd/api-client-and-auth.md)
- **Movimientos (CRUD periodo OPEN)**: [docs/sdd/movements.md](docs/sdd/movements.md)
- **Harness y reglas de ingeniería**: [AGENTS.md](AGENTS.md)
