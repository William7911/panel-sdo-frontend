# Panel SDO — Frontend Web (Next.js 16)

Interfaz administrativa en TypeScript, React 19, Next.js 16 (App Router + Turbopack) y Tailwind CSS v4, conectada al backend NestJS mediante proxy en `/api/*` para mantener la cookie `httpOnly` en el mismo origen.

## Requisitos

- Node.js 20+
- Backend NestJS corriendo en `http://localhost:3001` (o URL configurada en `API_URL`)

## Instalación y ejecución

```bash
npm install
```

### Desarrollo (puerto 3000)
```bash
npm run dev
```

### Producción
```bash
npm run build
npm run start
```

Copia `.env.example` a `.env.local` si el backend está en otra URL (`API_URL=https://tu-backend.com`).

## Rutas y funcionalidades

- `/login` — Inicio de sesión con cuentas demo y enlace a registro.
- `/registro` — Registro de nuevos usuarios con validación y redirección automática al panel.
- `/dashboard` *(protegida)* — Resumen ejecutivo con KPIs, gráficas propias (`AreaChart`, `DonutChart`, `BarList`) y actividad reciente.
- `/clientes` *(protegida)* — Interfaz CRUD completa de **Clientes** (crear, listar, buscar, filtrar, paginar, editar y eliminar).
- `/usuarios` *(protegida, rol `admin`)* — Gestión de usuarios, roles y activación.
- `/perfil` *(protegida)* — Edición de perfil y cambio de contraseña.
- `/ajustes` *(protegida)* — Preferencias locales y tema (`Claro`, `Oscuro`, `Sistema`).

La protección de rutas privadas se aplica en dos capas: en el edge/servidor mediante [proxy.ts](./proxy.ts) (verificando la cookie `sdo_token`) y en el cliente mediante `AuthProvider`.

## Calidad y verificación

```bash
npm run lint        # ESLint
npx tsc --noEmit    # Verificación de tipos TypeScript
npm run build       # Build de producción
```
