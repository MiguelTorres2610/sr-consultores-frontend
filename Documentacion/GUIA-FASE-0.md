# Guía — Infraestructura del Backend (adoptada de la rama `database`)

Guía para alguien que NUNCA ha visto backend. Explica qué se instaló, cómo funciona y cómo se corre.
Actualizada a la infraestructura de tu amigo: **Fastify + Prisma + PostgreSQL en Docker, dentro de un monorepo con pnpm**.

---

## PARTE 1 — QUÉ CAMBIÓ (de nuestro Fase 0 a esto)

| Antes (nuestro Fase 0) | Ahora (la del amigo) |
|---|---|
| Express (framework simple) | **Fastify** (framework moderno y rápido) |
| npm | **pnpm** (más rápido, usado en monorepos) |
| Todo en la raíz | Backend en carpeta **`server/`** (monorepo junto al frontend) |
| Ruta de prueba `/api/saludar` | Rutas de salud `/health` y `/health/db` |
| Credenciales `srconsultores` | Credenciales **`sr_user` / `sr_password` / `sr_consultores`** |
| `postgres:16` | `postgres:16-alpine` (versión más liviana) |

Todo lo que aprendiste sobre Docker, contenedores, imágenes y volúmenes sigue igual.

---

## PARTE 2 — FASTIFY (lo que debes saber)

Fastify es como Express en concepto (recibe peticiones, responde JSON) pero se organiza distinto: en vez de funciones sueltas, usa **plugins**.

### Tabla de equivalencias (Express → Fastify)

| Concepto | Express | Fastify |
|---|---|---|
| Crear el servidor | `const app = express()` | `const app = Fastify({ logger: true })` |
| Permitir CORS | `app.use(cors())` | `await app.register(cors, {...})` |
| Leer JSON del body | `app.use(express.json())` | viene incluido: `app.addHook('onRequest', ...)` o opciones |
| Ruta GET | `app.get("/x", (req,res) => ...)` | `app.get("/x", async (req, reply) => ...)` |
| Responder JSON | `res.json({...})` | `return {...}` o `reply.send({...})` |
| Middleware | `app.use(fn)` | **Plugin** registrado con `register` |
| Apagar | `server.close()` | `await app.close()` |

### Conceptos clave de Fastify

- **Plugin**: un paquete de funcionalidad con nombre. Tu amigo hizo `plugins/prisma.ts` (conecta la base de datos) y `plugins/error-handler.ts` (maneja errores). Se "instalan" con `await app.register(plugin)`.
- **`fastify-plugin` (fp)**: un envoltorio. Sin él, un plugin queda aislado y no comparte sus cosas. Con `fp`, lo que el plugin agregue (como `app.prisma`) queda disponible para todos.
- **Hooks**: funciones que corren en momentos del ciclo de vida del servidor: `onRequest` (llega petición), `onClose` (se apaga), etc. El plugin de Prisma usa `onClose` para desconectar la base de datos cuando el servidor se apaga.
- **Decoradores**: `app.decorate("prisma", prisma)` = "cuelga" la conexión a la base de datos en el servidor para que cualquier ruta la use como `app.prisma`.
- **Logger incluido**: Fastify trae registro de eventos (`app.log.info(...)`) sin instalar nada extra. Por eso en los logs ves `{"level":30,"msg":"Server listening at..."}`.
- **Cierre elegante**: `server.ts` escucha las señales SIGINT (Ctrl+C) y SIGTERM y cierra la conexión a la base de datos antes de morir. Así no quedan conexiones colgadas.

### Para aprender más

Documentación oficial: https://fastify.io — tiene "Getting Started" y "Guides" muy claros. Con la tabla de arriba y los archivos comentados de `server/`, tienes suficiente para empezar.

---

## PARTE 3 — EL MONOREPO (cómo se organiza)

```
sr-consultores-backend/          ← raíz del proyecto (el "mono" repositorio)
├── pnpm-workspace.yaml         ← dice: "los paquetes de este proyecto son..."
│     packages:
│       - "server"              ← ...la carpeta server/
├── pnpm-lock.yaml              ← lista exacta de todo lo instalado (se genera solo)
├── docker-compose.yml          ← PostgreSQL en contenedor (aplica a todo el proyecto)
├── package.json                ← package.json raíz (pnpm lo creó al instalar)
├── PLAN_BACKEND.md             ← el plan del amigo (léelo, es excelente)
├── README.md                   ← instrucciones del proyecto
├── server/                     ← EL BACKEND (todo lo que toques de API vive aquí)
│   ├── package.json            ← dependencias del backend
│   ├── .env                    ← secretos del backend (DATABASE_URL, etc.) — NO se sube
│   ├── .env.example            ← plantilla pública de las variables
│   ├── .gitignore
│   ├── tsconfig.json           ← config de TypeScript del backend
│   ├── prisma/
│   │   └── schema.prisma       ← EL MODELO DE DATOS (nuestra Fase 1)
│   └── src/
│       ├── server.ts           ← prende el servidor (escucha en el puerto)
│       ├── app.ts              ← buildApp(): arma el servidor con sus plugins
│       ├── config/env.ts       ← lee y valida las variables de entorno
│       ├── plugins/
│       │   ├── prisma.ts       ← conecta Prisma y la cuelga en app.prisma
│       │   └── error-handler.ts← maneja errores y rutas 404
│       └── routes/
│           └── health.ts       ← GET /health y GET /health/db
└── src/                        ← el FRONTEND (React, de aquí no tocamos por ahora)
```

**Regla**: todo lo de backend va en `server/`. El frontend sigue en `src/` (raíz). `pnpm` instala las dependencias de ambos desde la raíz.

### ¿Cómo "entra" a la carpeta server?

`server` es un paquete del workspace. Para correr comandos SOBRE el backend se usa:

```powershell
pnpm --filter server <comando>     # --filter = "aplica esto solo al paquete server"
```

Ejemplos: `pnpm --filter server dev`, `pnpm --filter server prisma:generate`.

---

## PARTE 4 — DOCKER (el docker-compose del amigo)

```yaml
services:
  db:
    image: postgres:16-alpine
    container_name: sr_consultores_db
    restart: unless-stopped
    environment:
      POSTGRES_USER: sr_user
      POSTGRES_PASSWORD: sr_password
      POSTGRES_DB: sr_consultores
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U sr_user -d sr_consultores"]
      interval: 5s
      timeout: 5s
      retries: 10

volumes:
  pgdata:
```

Diferencias con el nuestro de antes:
- **`postgres:16-alpine`**: la versión "alpine" usa un sistema operativo mínimo — pesa ~100 MB menos.
- **`restart: unless-stopped`**: si la PC se reinicia o Docker se apaga, la base de datos se prende sola de nuevo (a menos que tú la hayas apagado a propósito).
- **`container_name: sr_consultores_db`** (con guion bajo).
- **Credenciales nuevas**: usuario `sr_user`, contraseña `sr_password`, base `sr_consultores`.

**Regla de oro de las credenciales**: el `docker-compose.yml` y el `server/.env` deben tener las MISMAS credenciales. El `.env` del servidor tiene:

```
DATABASE_URL="postgresql://sr_user:sr_password@localhost:5432/sr_consultores?schema=public"
```

Si no coinciden → error de autenticación (como el que vimos y arreglamos).

---

## PARTE 5 — CÓMO CORRERLO TÚ SOLO

### Cada vez que vayas a trabajar:

1. **Docker Desktop prendido** (búscalo en el inicio de Windows).
2. **Prender la base de datos**:
   ```powershell
   docker compose up -d
   ```
   Debe salir `Container sr_consultores_db Started` y `docker compose ps` debe mostrar `Up ... (healthy)`.
3. **Prender el servidor** (desde la RAÍZ del proyecto, no de server/):
   ```powershell
   pnpm --filter server dev
   ```
   Debe salir `{"msg":"Server listening at http://127.0.0.1:3001"}`. **Deja la terminal abierta.**
4. **Probar** en el navegador:
   - `http://localhost:3001/health` → `{"status":"ok","service":"sr-consultores-api",...}`
   - `http://localhost:3001/health/db` → `{"status":"ok","database":"connected"}`

### Solo la primera vez (o si algo se rompe):

```powershell
pnpm install                          # instala todo (frontend + backend)
pnpm --filter server prisma:generate  # genera el cliente de Prisma
```

### Para detener:

- Servidor: `Ctrl+C` en su terminal.
- Base de datos: `docker compose down`.

### Comandos útiles del backend

| Comando | Qué hace |
|---|---|
| `pnpm --filter server dev` | Servidor con recarga automática |
| `pnpm --filter server typecheck` | Revisa tipos sin correr |
| `pnpm --filter server build` | Compila a `dist/` |
| `pnpm --filter server prisma:generate` | Genera el cliente de Prisma |
| `pnpm --filter server prisma:migrate` | Crea/aplica migraciones (nuestra Fase 1) |
| `pnpm --filter server prisma:studio` | Abre la base de datos en el navegador |
| `pnpm --filter server db:up` / `db:down` | Prende/apaga PostgreSQL |

---

## PARTE 6 — PROBLEMAS COMUNES

| Problema | Causa | Solución |
|---|---|---|
| `Cannot GET /health` | Estás probando la ruta vieja o el servidor viejo | El servidor del amigo usa `/health` (sin `/api`). Asegúrate de que el proceso nuevo esté corriendo |
| Error de autenticación (503 en `/health/db`) | Credenciales distintas entre docker-compose y `.env`, o volumen viejo | `docker compose down -v` y `docker compose up -d` (borra datos y recrea) |
| Puerto 3001 ocupado | Un servidor viejo sigue corriendo | Mátalo: busca el proceso en el Administrador de tareas o `Get-NetTCPConnection -LocalPort 3001` |
| `pnpm: no se reconoce` | pnpm no instaló | `npm install -g pnpm` |
| `docker: no se reconoce` | Docker Desktop apagado | Ábrelo y espera 1-2 minutos |
| Cambios que no se ven | El servidor no está en modo `dev` | Usa `pnpm --filter server dev` (recarga automática) |

---

## PARTE 7 — GLOSARIO (actualizado)

| Palabra | Significado simple |
|---|---|
| **Fastify** | El framework del backend (como Express, pero con plugins) |
| **Plugin** | Paquete de funcionalidad con nombre que se "instala" en el servidor |
| **Register** | "Instalar" un plugin en Fastify |
| **Hook** | Función que corre en un momento del ciclo de vida (onRequest, onClose) |
| **Decorador** | "Colgar" algo en el servidor para que todos lo usen (`app.prisma`) |
| **Monorepo** | Un solo repositorio con varios proyectos (aquí: frontend + server) |
| **pnpm workspace** | La configuración que dice qué carpetas son paquetes |
| **--filter** | "Aplica este comando solo al paquete server" |
| **Prisma** | El ORM: traduce entre TypeScript y la base de datos |
| **Migración** | Un cambio en la estructura de las tablas (crear/modificar) |
| **Cliente de Prisma** | El programa generado que tu código usa para consultar la BD |
| **Semilla (seed)** | Datos de ejemplo cargados en la BD |
| **Liveness / Readiness** | `/health` = "el proceso responde"; `/health/db` = "la base de datos responde" |
| **Graceful shutdown** | Apagar el servidor cerrando bien sus conexiones |
| **CORS** | El permiso para que el frontend le hable al backend |
| **ESM / NodeNext** | El formato de módulos moderno de JavaScript (import/export) |

---

## RESUMEN

- **Stack**: Fastify + Prisma + PostgreSQL (Docker), organizado en monorepo con pnpm.
- **Dónde trabajas**: en `server/` (el backend). El frontend sigue en `src/`.
- **Para correr**: `docker compose up -d` + `pnpm --filter server dev` → probar `/health` y `/health/db`.
- **Siguiente paso (Fase 1)**: escribir el modelo de datos en `server/prisma/schema.prisma` — está vacío a propósito, es tu trabajo.
