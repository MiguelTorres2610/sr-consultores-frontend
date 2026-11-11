# AGENTS.md — sr-consultores-frontend

> Instrucciones para sesiones futuras. Mantener actualizado al cambiar el frontend.

## 1. Repositorio y estado
- Repo: `MiguelTorres2610/sr-consultores-frontend` (`C:\dev\SRPROJECT\sr-consultores-frontend`)
- **Nota:** remoto es otro usuario (`MiguelTorres2610`), no `Kevin8775` como el backend.
- `main` local: **limpia pero 1 commit atrás** de `origin/main`.
- Working tree: sin cambios sin commitear.

## 2. Ramas remotas y contenido
| Rama | Contenido | Estado |
|---|---|---|
| `origin/main` | Actualización pendiente (1 commit detrás del local) | No descargada |
| `origin/feat/permissions` | RBAC, flujo por aula, versionado entregables (+8.6k/−1k, 40 archivos) | No descargada |
| `origin/feat/roles-and-permissions` | Sistema auth por roles + filtrado sidebar (2 commits; avanzada `0b5b7b2..de82a63`) | No descargada |

**Descargar sin commit ni push:** `git fetch --prune && git checkout origin/<rama> -- .`

## 3. Stack y herramientas
- React 19 + TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`, sin `tailwind.config` ni PostCSS)
- React Router 7, Framer Motion, Recharts
- pnpm (`pnpm-lock.yaml`), Node 22 + pnpm 10.34.3 (`.mise.toml`)
- ESM (`"type": "module"`)
- Ejecuta dentro de Figma Make; dev server en `$PORT` (default **8443**, strictPort). **No iniciar manualmente dentro de Figma Make.**
- Alias `@` → `src` (vite.config.ts + tsconfig)
- Formatter: **oxfmt** (`pnpm format`), no prettier.
- No hay scripts de lint ni test; typecheck: `npx tsc --noEmit` (tsconfig tiene `noEmit: true`).

## 4. Estructura del proyecto
```
src/
├── App.tsx                 # Router principal (BrowserRouter)
├── main.tsx                # Entrypoint React; BrowserRouter + App
├── index.css               # CSS global (Tailwind v4 @import primero)
├── theme/                  # tokens.ts, useTheme.ts, ThemeToggle.tsx (dark/light)
├── data/                   # Datos estáticos landing
├── features/
│   ├── landing/            # Secciones landing (About, Hero, MissionVision, Projects, Services, Team, Header)
│   ├── contact/            # Formulario contacto
│   └── system/             # Sistema de gestión de proyectos
│       ├── SystemApp.tsx
│       ├── components/     # layout (Sidebar, Header), ui (Badge, Button, Modal, ProgressBar, TimeBar, WizardModal, Avatar, AccessPanel, RestrictedNotice)
│       ├── pages/          # Login, Dashboard, Projects, Tasks, ProjectDetail, Calendar, Reports, SimplePages, MeetingDetail
│       ├── data/           # mockData.ts (datos simulados: users, projects, tasks, reports, bitacoras, etc.)
│       ├── context/        # AuthContext, DataContext
│       ├── security/       # accessControl, permissions, useAccess
│       └── services/       # api, authService, localStorageService, repository
└── vite-env.d.ts
```

## 5. Convenciones
- UI en español.
- Conventional Commits (`feat`, `fix`, `style`, `refactor`, `docs`, `chore`, `test`).
- GitHub Flow: `main` → `feature/`, `fix/`, `hotfix/`.
- Componentes: default export.
- JSX: doble comilla para strings con apóstrofes; tags cerrados y braces balanceados.
- CSS `@import` primero en `src/index.css`, luego `@font-face` y `font-family`.

## 6. Reglas de sesión
- **No hacer commit ni push** a menos que se pida explícitamente.
- `pnpm dev` / `pnpm build` / `pnpm format` (oxfmt).
- `npx tsc --noEmit` para typecheck.
- Descargar actualizaciones: `git fetch --prune` + `git checkout origin/<rama> -- .`.

## 7. Pendientes de desarrollo (desde TASKFLOWS §6)
- Bitácoras firmadas, aprobación de informes, versionado, descargas de documentos.
- Edición de usuarios, creación/edición de roles, "Guardar" de Configuración.
- Reuniones y visitas sin estados posteriores (realizada/cancelada).
- `emails.sender` / `emails.recipient` texto libre.
- Permisos reales solo en rama `feat/roles-and-permissions`.

## 8. Duplicidad con backend
Los commits `0b5b7b2`, `de82a63`, `fcbb97b`, `212ec9a`, `6b67690` aparecen en **ambos repos**. Decidir versión canónica antes de documentar.
