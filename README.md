# SR Consultores — Landing Page

Sitio web institucional de SR Consultores, firma especializada en ingeniería civil y sanitaria.

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Framer Motion

## Estructura del proyecto

```
src/
├── theme/          # Tokens de colores, hook de tema, toggle
├── components/     # Componentes reutilizables (animaciones, layout)
├── features/       # Secciones por funcionalidad (landing, contact)
├── data/           # Datos estáticos (servicios, proyectos)
└── App.tsx         # Ensambla todas las secciones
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
