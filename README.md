# SR Consultores — Website

Sitio web institucional de SR Consultores con sistema integral de gestión de proyectos.

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Framer Motion
- React Router DOM
- Recharts

## Estructura del proyecto

```
src/
├── theme/              # Tokens de colores, hook de tema, toggle
├── components/         # Componentes reutilizables (animaciones, layout)
├── features/
│   ├── landing/        # Secciones de la landing page
│   ├── contact/        # Formulario de contacto
│   └── system/         # Sistema de gestión de proyectos
│       ├── components/ # Sidebar, Header, UI components
│       ├── pages/      # Login, Dashboard, Projects, Tasks, etc.
│       ├── data/       # Mock data
│       └── SystemApp.tsx
├── data/               # Datos estáticos de la landing
└── App.tsx             # Router principal
```

## Iniciar en desarrollo

```bash
pnpm install
pnpm dev
```

Abrir http://localhost:8443

## Build de producción

```bash
pnpm build
```

Los archivos se generan en `dist/`.

---

## Convención de commits

Este proyecto usa [Conventional Commits](https://www.conventionalcommits.org/).

### Formato

```
tipo(descripción): mensaje corto
```

### Tipos disponibles

| Tipo | Uso |
|------|-----|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de bug |
| `style` | Cambios de estilo/CSS sin cambio de lógica |
| `refactor` | Reorganizar código sin agregar funcionalidad |
| `docs` | Documentación |
| `chore` | Tareas de mantenimiento (config, dependencias) |
| `test` | Agregar o modificar tests |

### Ejemplos

```
feat: agregar modo oscuro/claro en navbar
fix: logo invisible en modo claro sobre hero
refactor: separar App.tsx en componentes feature-based
style: ajustar colores del footer
chore: actualizar .gitignore
```

---

## Ramas

Este proyecto usa **GitHub Flow** (simple, sin ramas de release):

```
main          ← Producción, siempre funcional
  ├── feature/nombre-del-feature
  ├── fix/nombre-del-fix
  └── hotfix/nombre-del-fix-urgente
```

### Flujo de trabajo

1. Crear rama desde `main`
   ```bash
   git checkout -b feature/nombre-del-feature
   ```
2. Hacer cambios y commitear con convención
3. Push a la rama
   ```bash
   git push origin feature/nombre-del-feature
   ```
4. Crear Pull Request en GitHub
5. Merge a `main` después de revisión
