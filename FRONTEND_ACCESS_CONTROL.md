# Control de Acceso Basado en Roles (Frontend)

## 1. Propósito

Este prototipo implementa un sistema **RBAC 100% en el frontend** para SR Consultores, sin backend ni base de datos real. Toda la información se persiste en `localStorage` del navegador y el objetivo es demostrar visualmente cómo se comportarían los permisos y accesos en un sistema real conectado a una API REST + PostgreSQL en el futuro.

## 2. Modelo de Datos

- **Usuarios (User)**: Pueden tener uno de 3 roles (`ADMIN`, `GERENTE`, `ESPECIALISTA`).
- **Roles (Role)**: Tienen una lista de permisos representados como pares clave/valor (ej: `{ "TASK_CREATE": true, "MEETING_CREATE": false }`).
- **Proyectos (Project)**: Tienen un `manager` (responsable) y un arreglo de `members` (participantes).
- **Tareas (Task)**: Pertenecen a un proyecto y tienen un `assignee` (responsable).
- **Reuniones (Meeting)** y **Visitas (FieldVisit)**: Pertenecen a un proyecto y tienen `participants`.
- **Actas (Minute)**: Pertenecen a un proyecto y pueden estar vinculadas a una reunión (`meetingId`).
- **AccessGrant**: Representa un acceso específico concedido o revocado por un gerente a un recurso particular.
- **AppNotification**: Notificaciones mostradas en el header.

## 3. Arquitectura de Acceso Centralizado

Las reglas de acceso viven únicamente en:
- `src/features/system/security/accessControl.ts` — Funciones puras (`canAccessProjectIn`, `canManageProjectIn`, `canAccessResourceIn`, `canUpdateTaskIn`).
- `src/features/system/security/useAccess.ts` — Hook de React que expone el estado actual (`useAccess()`).
- `src/features/system/security/permissions.ts` — Catálogo único de permisos (`PERMISSIONS`).

**Reglas principales:**
- **Administrador (ADMIN)**: Acceso total a todo el sistema, gestión de usuarios, roles y configuración.
- **Gerente General (GERENTE)**: Gestiona los proyectos que lidera (manager), asigna tareas, crea reuniones/actas, y puede conceder/revocar accesos específicos.
- **Especialista (ESPECIALISTA)**: Solo ve y administra las tareas que tiene asignadas; ve las reuniones/actas de las que es participante o responsable.

## 4. Persistencia en LocalStorage

Prefijo de claves: `sr_` (ej: `sr_projects`, `sr_users`, `sr_tasks`, `sr_meetings`, `sr_minutes`, `sr_accessGrants`, `sr_notifications`).

- Al arrancar la app, `repository.ts` inicializa las colecciones desde el seed (`src/features/system/data/mockData.ts`) si no existen.
- Todos los cambios se hacen a través de `DataContext` (`saveProject`, `saveTask`, `grantAccess`, etc.) y se guardan automáticamente.
- Para restablecer la demo: Ir a **Configuración > Datos demo > Restablecer datos demo**.

## 5. Usuarios Demo (3 roles)

| ID | Nombre | Email | Password | Rol |
|----|--------|-------|----------|-----|
| u1 | Administrador Demo | administrador@srconsultores.com | admin123 | Administrador |
| u2 | Gerente Demo | gerente@srconsultores.com | gerente123 | Gerente General |
| u3 | Especialista Demo | especialista@srconsultores.com | especial123 | Especialista |

## 6. Flujo de Demostración Sugerido

1. **Entrar como Gerente Demo** (`gerente@srconsultores.com`):
   - Ir a **Proyecto "Supervisión de Proyecto Residencial"**.
   - Abrir la pestaña **Reuniones** y luego el detalle de la reunión `m2` (reunión a la que el Especialista NO asiste).
   - En el **Panel de acceso específico**, conceder acceso al **Especialista Demo** con un motivo (ej: "Revisión de acuerdos").
2. **Cambiar a Especialista Demo** usando el selector de usuario en la barra superior:
   - Verificar que llega una notificación "Has recibido un acceso nuevo" en la campana 🔔.
   - Hacer clic en la notificación: navega al detalle del recurso concedido (acta `min1` ligada a `m2`).
3. **Volver a Gerente Demo** y **revocar** el acceso desde el mismo panel.
4. **Cambiar a Especialista Demo** y verificar que el recurso ya no es visible.

## 7. Matriz de Permisos

| Categoría | Permiso (Key) | ADMIN | GERENTE | ESPECIALISTA |
|-----------|---------------|:-----:|:-------:|:------------:|
| Proyectos | PROJECT_VIEW | ✓ | ✓ | ✓ |
| Proyectos | PROJECT_CREATE | ✓ | ✓ | ✗ |
| Proyectos | PROJECT_EDIT | ✓ | ✓ | ✗ |
| Proyectos | PROJECT_DELETE | ✓ | ✗ | ✗ |
| Tareas | TASK_VIEW | ✓ | ✓ | ✓ |
| Tareas | TASK_CREATE | ✓ | ✓ | ✗ |
| Tareas | TASK_ASSIGN | ✓ | ✓ | ✗ |
| Tareas | TASK_UPDATE | ✓ | ✓ | ✗ |
| Tareas | TASK_UPDATE_OWN | ✓ | ✓ | ✓ |
| Informes | REPORT_VIEW | ✓ | ✓ | ✓ |
| Informes | REPORT_CREATE | ✓ | ✓ | ✗ |
| Documentos | DOC_VIEW | ✓ | ✓ | ✓ |
| Documentos | DOC_MANAGE | ✓ | ✓ | ✗ |
| Bitácoras | LOG_VIEW / LOG_CREATE | ✓ | ✓ | ✓ / ✗ |
| Actas | MINUTE_VIEW / MINUTE_CREATE | ✓ | ✓ | ✓ / ✗ |
| Reuniones | MEETING_VIEW / MEETING_CREATE | ✓ | ✓ | ✓ / ✗ |
| Visitas | VISIT_VIEW / VISIT_CREATE | ✓ | ✓ | ✓ / ✗ |
| Correos | EMAIL_VIEW / EMAIL_REGISTER | ✓ | ✓ | ✗ |
| Accesos | ACCESS_GRANT | ✓ | ✓ | ✗ |
| Administración | USER_MANAGE / ROLE_MANAGE / SETTINGS | ✓ | ✗ | ✗ |

## 7. Estructura de Carpetas Relevante

- `src/features/system/security/` — Reglas y hook de acceso.
- `src/features/system/context/` — Estado global (Auth + Data).
- `src/features/system/data/` — Tipos y seed.
- `src/features/system/services/` — Persistencia y utilidades.
- `src/features/system/components/access/` — Componentes reutilizables (`RestrictedNotice`, `AccessPanel`).
- `src/features/system/pages/` — Páginas principales y paneles.
