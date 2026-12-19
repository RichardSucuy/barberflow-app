# SDD — Cliente HTTP y Autenticación

- **Archivos**: `src/lib/api.ts`, `src/lib/auth.ts`, `src/context/AuthContext.tsx`, `src/app/layout.tsx`, `src/app/auth/login/page.tsx`, `src/app/auth/register/page.tsx`
- **Última actualización**: `2026-12-19`

---

## 1. Cliente HTTP (`src/lib/api.ts`)
- **URL base**: `process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'`.
- **Métodos expuestos**:
  - `api.get(url)`
  - `api.post(url, data?)`
  - `api.patch(url, data?)`
  - `api.delete(url)`
  - `api.postFormData<T>(url, formData)` *(inyecta `Authorization: Bearer ${token}` sin forzar `Content-Type` para que el navegador genere el boundary `multipart/form-data`)*
- **Headers**: envía `Content-Type: application/json` e inyecta automáticamente `Authorization: Bearer ${token}` leyendo `localStorage.getItem('token')` en cliente.
- **Manejo de errores (`ApiError`)**:
  - Cuando `!response.ok`, extrae el mensaje real del backend NestJS (`body.message` como `string` o `string[]` unido por `". "`, o texto plano, con fallback `"Error HTTP (<status>)"`) y lanza `new ApiError(message, response.status)`.
- **Respuestas vacías**: maneja `204 No Content` y respuestas con cuerpo vacío devolviendo `null` sin fallar en `JSON.parse`.

## 2. Almacenamiento de JWT (`src/lib/auth.ts`)
- `saveToken(token)` / `getToken()` / `removeToken()` / `isAuthenticated()` operan sobre `localStorage` bajo la clave `'token'` (protegidos con `typeof window !== 'undefined'`).

## 3. Contexto de Sesión (`src/context/AuthContext.tsx`)
- Expone `{ user, login, logout, loading }` vía `useAuth()`.
- Al montar (`useEffect`): si existe token en `localStorage`, consulta `GET /auth/me`; si falla (token expirado/inválido), limpia el token con `removeToken()`.
- `login(token)`: guarda el JWT en `localStorage` y carga el perfil desde `GET /auth/me`.
- `logout()`: elimina el token y limpia `user` a `null`.

## 4. Flujos de Autenticación y Transiciones
- **Local**: `POST /auth/login` y `POST /auth/register` + login automático con validación inline en español y paleta clara carbón/ámbar (`BrandMark` compartido con `DashboardHeader`).
- **Google OAuth**: `GoogleOAuthProvider` en `src/app/layout.tsx` (usa `NEXT_PUBLIC_GOOGLE_CLIENT_ID`). `GoogleLogin` en `/auth/login` y `/auth/register` recibe `CredentialResponse` y envía `{ idToken: credentialResponse.credential }` a `POST /auth/google`.
- **Cero congelamientos ni pantallas en blanco**:
  - Tanto el submit manual como `handleGoogleSuccess` activan inmediatamente un estado visual de carga (`"Iniciando sesión..."` / `"Creando tu cuenta..."` / `"Verificando tu cuenta de Google..."`).
  - Al tener éxito, la transición (`"Entrando a BarberFlow..."`) permanece activa mientras se ejecuta `router.replace('/dashboard')` (nunca se apaga en `finally` antes de redirigir; solo se limpia en `catch` ante error). Si un usuario ya autenticado visita `/auth/*`, redirige directamente mostrando el mismo estado de transición.
- **Bloqueo de widgets en rutas públicas**: `AssistantWidget` y `MobileBottomNav` comprueban `usePathname()` y nunca se renderizan en `/` ni en `/auth/*`, incluso cuando `user !== null` durante la redirección post-login.
