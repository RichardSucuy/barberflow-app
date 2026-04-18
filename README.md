```txt
src/
├── app/
│   ├── auth/
│   │   ├── login/page.tsx          # Página de inicio de sesión
│   │   └── register/page.tsx       # Página de registro
│   ├── dashboard/page.tsx          # Dashboard principal
│   ├── movements/page.tsx          # Gestión de movimientos
│   ├── close-period/page.tsx       # Cierre de períodos
│   ├── page.tsx                    # Landing page (ruta principal)
│   ├── layout.tsx                  # Layout global
│   └── globals.css                 # Estilos globales
├── components/
│   └── landing/
│       ├── ParticleField.tsx       # Campo de partículas 3D (Three.js)
│       ├── LandingHero.tsx         # Hero section con logo y título
│       ├── CTAButton.tsx           # Botón Call-to-Action principal
│       ├── PlatformSection.tsx     # Iconos de plataformas
│       └── LandingFooter.tsx       # Footer del landing
├── context/
│   └── AuthContext.tsx             # Contexto de autenticación
├── lib/
│   ├── api.ts                      # Funciones para llamar backend
│   └── auth.ts                     # Manejo de JWT
└── types/
    └── index.ts                    # Tipos TypeScript
```

📋 Descripción de rutas
RutaComponenteDescripción/app/page.tsxLanding page - Primera vista con animación 3D y CTA/auth/loginauth/login/page.tsxLogin de usuarios/auth/registerauth/register/page.tsxRegistro de nuevos usuarios/dashboarddashboard/page.tsxPanel de control principal/movementsmovements/page.tsxGestión de movimientos diarios/close-periodclose-period/page.tsxCierre de períodos contables

🎨 Componentes Landing
Los componentes de la landing están modularizados en components/landing/:

ParticleField: Animación 3D de fondo con Three.js
LandingHero: Sección principal con branding
CTAButton: Botón que redirige a /auth/login
PlatformSection: Muestra iconos de plataformas disponibles
LandingFooter: Footer con estado del sistema
