# SR Consultores — Corte de estado

**Fecha:** 12 de octubre de 2026 · **Rama:** `feature/database` · **Commits sin subir:** 7

Este documento es un **corte**: congela el estado del proyecto en este punto.
Sirve para leerlo dentro de un tiempo y saber exactamente dónde quedó todo, qué
falta y por qué.

---

## 1. DÓNDE ESTÁ EL PROYECTO

| | Carpeta | Repositorio | Rama |
|---|---|---|---|
| **Monorepo** (el que se usa) | `C:\Users\guada\Desktop\sr-consultores-backend` | `Kevin8775/sr-consultores-backend` | `feature/database` |
| **Copia vieja** | `C:\Users\guada\Desktop\SRConsultores_Website` | `MiguelTorres2610/sr-consultores-frontend` | `feat/permissions` |

El **monorepo** tiene frontend y backend juntos:

```
sr-consultores-backend\
├── src\            ← frontend (React 19, Vite, Tailwind v4)
├── server\         ← backend (Fastify 5, Prisma, PostgreSQL 16)
├── Documentacion\  ← las 6 guías
├── docker-compose.yml
├── pnpm-workspace.yaml
└── PLAN_BACKEND.md
```

La copia vieja **no se usa más**. Ver "Decisiones pendientes".

---

## 2. LEVANTAR EL SISTEMA

### 1. Base de datos

```powershell
cd C:\Users\guada\Desktop\sr-consultores-backend
docker compose up -d
```

### 2. Backend — terminal 1 (dejala corriendo)

```powershell
cd C:\Users\guada\Desktop\sr-consultores-backend
pnpm --filter server dev
```

### 3. Frontend — terminal 2

```powershell
cd C:\Users\guada\Desktop\sr-consultores-backend
pnpm dev
```

### 4. Abrir

`http://localhost:8443`

### Si la base está vacía

```powershell
pnpm --filter server prisma:migrate --name init
pnpm --filter server db:seed
```

### Si el navegador muestra el usuario viejo

Recargar con **Ctrl+Shift+R** (fuerza a borrar la semilla anterior de `localStorage`).

---

## 3. CREDENCIALES

### Usuarios

| Email | Contraseña | Rol | Qué puede hacer |
|---|---|---|---|
| `gerencia@srconsultores.com` | `12345` | GERENCIA | Todo: proyectos, tareas, informes, aprobaciones |
| `gerencia.adm@srconsultores.com` | `12345` | GERENCIA_ADM | Igual que Gerencia, más actas y ayudas de memoria |
| `especialista@srconsultores.com` | `12345` | ESPECIALISTA | Solo los proyectos en los que participa y sus tareas |
| `archivo@srconsultores.com` | `12345` | ARCHIVO | Bitácoras y actas. No gestiona proyectos |

### Base de datos

| | |
|---|---|
| Host | `localhost` |
| Puerto | `5432` |
| Base | `sr_consultores` |
| Usuario | `sr_user` |
| Contraseña | `sr_password` |
| Contenedor | `sr_consultores_db` |

### Direcciones

| Servicio | Dónde |
|---|---|
| API | `http://localhost:3001` |
| Frontend | `http://localhost:8443` |
| Prisma Studio | se abre al correr `pnpm --filter server prisma:studio` |

---

## 4. LO QUE YA FUNCIONA

### Infraestructura

- PostgreSQL 16 en Docker, persistente, con healthcheck
- Fastify 5 en el puerto 3001
- Monorepo con pnpm workspaces
- CORS apuntando al frontend (`http://localhost:8443`)
- Manejo de errores uniforme en toda la API

**Para probarlo:**
```powershell
curl.exe http://localhost:3001/health      # el proceso responde
curl.exe http://localhost:3001/health/db   # la base responde
```

### Base de datos

- **11 modelos** en Prisma, validados y migrados
- Seed con datos de ejemplo
- Contraseñas hasheadas con bcrypt

**Para verlo:**
```powershell
pnpm --filter server prisma:studio
```

**Los 11 modelos:** Role, User, Project, Task, TaskSubmission, Report,
ReportVersion, ReportReview, Log, Minute, Notification.

### Autenticación

| Pieza | Qué hace |
|---|---|
| `bcrypt` | Hashea las contraseñas (10 rondas, con sal) |
| `jsonwebtoken` | Firma el token (expira en 1 hora) |
| `POST /auth/login` | Recibe credenciales, devuelve token + usuario |
| `GET /auth/me` | Devuelve el usuario del token (protegido) |
| `app.authenticate` | Candado para rutas privadas |
| `app.currentUser` | Resuelve el usuario desde el token |

**Para probarlo:**
```powershell
'{"email":"gerencia@srconsultores.com","password":"12345"}' | Out-File -Encoding ascii g.json
curl.exe -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" --data-binary "@g.json"
```

| Prueba | Resultado |
|---|---|
| Credenciales correctas | 200 + token |
| Contraseña incorrecta | 401 `INVALID_CREDENTIALS` |
| Email inexistente | 401 `INVALID_CREDENTIALS` (mensaje idéntico) |
| `/me` sin token | 401 `UNAUTHORIZED` |
| `/me` con token alterado | 401 `INVALID_TOKEN` |

### Frontend conectado

- El login **valida contra la API**: la contraseña viaja al servidor y se
  compara con el hash bcrypt en PostgreSQL
- Antes se comparaba en el navegador, contra un campo de texto plano
- El token queda en `localStorage`, así que la sesión sobrevive al refresh
- Al recargar, se revalida el token; si venció, cierra la sesión

**Para probarlo:** entrar en `http://localhost:8443` con cualquiera de los 4 usuarios.

---

## 5. LO QUE FALTA

### Prioridad 1 — Bloquean que el sistema esté completo

| Falta | Detalle |
|---|---|
| **Endpoints de negocio** | No existe forma de pedir proyectos, tareas, informes, entregas, actas o bitácoras a la API. Solo hay login y los dos de salud |
| **Los datos no salen del navegador** | Proyectos, tareas e informes siguen en `localStorage`. El login es real, los datos de negocio no |
| **Migrar datos a la base** | Hay que escribir los endpoints, migrar la carga de cada pantalla y decidir qué se queda en el navegador |

**Endpoints que harían falta:**

| Endpoint | Qué devuelve |
|---|---|
| `GET /projects` | Proyectos con su responsable y cuántas tareas tiene |
| `GET /projects/:id` | Detalle con JOIN a User y Task |
| `GET /projects/:id/tasks` | Tareas del proyecto |
| `GET /users/:id/tasks` | Tareas asignadas a un usuario |
| `GET /tasks/:id/submissions` | Entregas de una tarea |
| `GET /reports` | Informes con su responsable |

> **Para una cursada de base de datos, esto es lo que más suma**: son los JOIN y
> las consultas que demuestran que el modelo funciona.

### Prioridad 2 — Importante

| Falta | Detalle |
|---|---|
| **Autorización por rol** | El token dice `role: "GERENCIA"` pero **nadie lo chequea**. Cualquiera con token puede hacer lo mismo |
| **Arreglos en el modelo** | Ver la sección de abajo. **Esperar al rediseño del amigo** |
| **Más datos de ejemplo** | Hay 3 tareas. Con 3 no se ve nada: con 50+ se notan las relaciones y se pueden probar consultas |

### Prioridad 3 — Cuando haga falta

| Falta | Detalle |
|---|---|
| Registro de usuarios | No hay forma de crear uno nuevo |
| Cambiar la contraseña | No hay endpoint ni pantalla |
| Rate limiting | El login no tiene límite de intentos |
| Refresh token | El token expira en 1h y hay que loguearse otra vez |

---

## 6. DECISIONES PENDIENTES

### ¿Qué frontend queda?

Hoy hay **dos frontends con el login conectado**:

| | Monorepo `src/` | Copia `SRConsultores_Website` |
|---|---|---|
| Login real | ✅ | ✅ (commit `8456523`) |
| Datos de ejemplo | 4 usuarios, resto vacío | 4 usuarios + proyectos y tareas |
| ¿Se usa? | ✅ Sí | ❌ No |
| Sigue el backend | ✅ Sí | ⚠️ Los datos mock no coinciden |

**Pendiente:** borrar la copia vieja, o decidir que el trabajo de esa copia
(versionado de entregas, informes automáticos, rediseño del detalle de tarea)
se lleve al monorepo.

> ⚠️ Ese trabajo **no está en el monorepo**. El frontend del amigo es más
> reducido: no tiene versionado de entregas ni informes automáticos.

### ¿Se avisa al amigo?

Estás trabajando en `feature/database`, que es la rama **del amigo**. Sus 7
commits están solo en tu máquina. Hay que decidir:

| Opción | Qué implica |
|---|---|
| Push a su rama | Él ve todo el trabajo directo |
| Rama propia + PR | Más prolijo, él revisa antes |
| Nada por ahora | Los commits quedan solo locales |

### Arreglos del modelo — esperar el rediseño

Tu amigo está rediseñando el modelo de datos. Estos problemas se detectaron,
pero **no conviene arreglarlos ahora** porque el rediseño los va a cambiar:

| Problema | Detalle |
|---|---|
| `Notification` sin relación | El `userId` es texto suelto, sin `@relation` ni llave foránea. No se puede hacer JOIN con `User` |
| Sin índices | `Task.projectId`, `Task.assigneeId` y `User.roleId` se consultan siempre y no tienen índice. PostgreSQL recorre la tabla entera |
| Estados sin control | `status`, `priority` y `type` son texto libre. Nada impide que un proyecto tenga `"activo"` y otro `"active"` |

**Anotado como pendiente, no como urgente.**

---

## 7. PROBLEMAS CONOCIDOS

| Síntoma | Causa | Solución |
|---|---|---|
| Entrás y el sistema se ve vacío | El frontend del monorepo arranca con todo vacío, por diseño del amigo | Es normal. Los datos de negocio todavía no vienen de la API |
| Aparece un `admin@` que no existe | La semilla vieja quedó en `localStorage` | Ctrl+Shift+R, o borrar el `localStorage` |
| "No se pudo conectar con el servidor" | El backend no está corriendo | `pnpm --filter server dev` en otra terminal |
| Error de CORS en la consola | El Vite corre en otro puerto | Actualizar `CORS_ORIGIN` en `server/.env` y **reiniciar el backend** |
| El login deja de funcionar al rato | El token expira en 1 hora | Volver a iniciar sesión |
| `Command "prisma" not found` | Corriste desde la raíz sin filtro | Agregar `--filter server` |
| La base no conecta tras cambiar la contraseña | PostgreSQL solo aplica las credenciales al crear el volumen | `docker compose down -v` y `docker compose up -d` (borra los datos) |

> Todos estos están documentados con detalle en `GUIA-COMANDOS.md`.

---

## 8. COMMITS

### Monorepo — `feature/database` (7 sin subir)

```
e3c2170  docs: add credentials and service addresses to the integration guide
23287f8  feat: authenticate the monorepo frontend against the backend
1d4edf5  feat: align seed users with the frontend demo accounts
c26062e  feat: add login and profile endpoints with hashed seed passwords
1d33a50  feat: add JWT authentication with bcrypt password hashing
166c3ba  feat: add seed data and dedicated prisma tsconfig
c16e061  feat: define Prisma schema with 11 domain models
46d95cb  feat: configurar infraestructura base del backend y monorepo   ← del amigo
```

### Copia vieja — `feat/permissions` (1 sin subir)

```
8456523  feat: authenticate against the backend instead of the prototype
```

---

## 9. DOCUMENTACIÓN DEL PROYECTO

| Guía | Qué explica |
|---|---|
| **`COSAS-FALTANTES.md`** ← este documento | Dónde quedó el proyecto y qué sigue |
| `GUIA-AUTH.md` | bcrypt, JWT, el flujo de login, los 7 pasos |
| `GUIA-CONEXION-FRONTEND.md` | Cómo el frontend llama a la API, credenciales, errores |
| `GUIA-COMANDOS.md` | Todos los comandos + los errores que nos pasaron |
| `GUIA-PRISMA.md` | Schema, modelos, relaciones, tipos |
| `GUIA-FASE-0.md` | Fastify, plugins, monorepo |

Están en tres lugares:

- `C:\Users\guada\Desktop\Documentacion\`
- `sr-consultores-backend\Documentacion\`
- `SRConsultores_Website\Documentacion\` ← solo la copia vieja

### Si estás perdido, leé en este orden

1. **Este documento** — para saber dónde estás
2. `GUIA-COMANDOS.md` — para saber cómo hacer algo
3. La guía específica — para entender un tema