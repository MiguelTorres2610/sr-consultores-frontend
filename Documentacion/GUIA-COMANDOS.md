# Guía de Comandos — Referencia Rápida

Todos los comandos que usamos en el backend SR Consultores, explicados en español.

> **Todos los comandos se ejecutan desde la raíz del proyecto**: `C:\Users\guada\Desktop\sr-consultores-backend`
>
> **Si estás perdido**, empezá por `COSAS-FALTANTES.md`.

---

## 1. LA REGLA DE ORO: `--filter server`

Casi todos los comandos llevan esto. Es lo que más confunde al principio.

| | |
|---|---|
| **Qué es pnpm** | Un gestor de dependencias (como npm, pero más rápido). Organiza el proyecto en "workspaces" — carpetas que se instalan juntas. |
| **Qué es `--filter server`** | Le dice a pnpm: "busca esto dentro de la carpeta `server`". |

Nuestro proyecto tiene esta estructura:

```
sr-consultores-backend/     ← la raíz (acá corrés los comandos)
├── docker-compose.yml
├── pnpm-workspace.yaml
└── server/                  ← el backend (va con --filter server)
    ├── package.json
    └── prisma/
```

**`prisma`, `tsx` y las demás herramientas están instaladas SOLO dentro de `server/`.** Por eso, desde la raíz, `pnpm exec prisma` da error.

✅ Correcto: `pnpm --filter server prisma:studio`
❌ Error: `pnpm exec prisma` (desde la raíz)

---

## 2. COMANDOS DE PNPM

| Comando | Qué hace |
|---|---|
| `pnpm install` | Instala las dependencias. Correr después de clonar o de agregar algo nuevo |
| `pnpm --filter server dev` | Levanta el servidor con recarga automática (`tsx watch`). **Dejalo corriendo** |
| `pnpm --filter server build` | Compila TypeScript a JavaScript en `dist/` |
| `pnpm --filter server start` | Corre el servidor ya compilado (sin recarga) |
| `pnpm --filter server typecheck` | Revisa errores de tipos SIN generar archivos |
| `pnpm --filter server db:seed` | Carga los datos de ejemplo en la BD |
| `pnpm --filter server db:up` | Levanta PostgreSQL en Docker |
| `pnpm --filter server db:down` | Detiene PostgreSQL |

**Regla general:** `pnpm --filter server <nombre-del-script>`

Para ver todos los scripts disponibles:
```powershell
pnpm --filter server run
```

---

## 3. COMANDOS DE LA BASE DE DATOS

Estos van dentro del bloque `scripts` de `server/package.json`:

| Comando | Qué hace |
|---|---|
| `pnpm --filter server db:up` | Levanta PostgreSQL (Docker) |
| `pnpm --filter server db:down` | Detiene PostgreSQL |
| `pnpm --filter server prisma:generate` | Genera el "cliente" de Prisma (el programa que consulta la BD) |
| `pnpm --filter server prisma:migrate --name init` | Crea las tablas a partir del schema |
| `pnpm --filter server prisma:migrate` | Aplica cambios nuevos del schema |
| `pnpm --filter server prisma:studio` | Abre una web para ver y editar los datos |
| `pnpm --filter server db:seed` | Carga los datos de ejemplo |

### Flujo normal de Prisma

1. Escribís modelos en `schema.prisma`
2. `prisma:migrate --name <nombre>` → crea/aplica las tablas
3. `prisma:generate` → genera el cliente
4. `prisma:studio` → ves los datos

> **Después de CADA cambio en el schema**, repetí los pasos 2 y 3.

---

## 4. COMANDOS DE DOCKER

| Comando | Qué hace |
|---|---|
| `docker compose up -d` | Levanta la base de datos en segundo plano |
| `docker compose ps` | Muestra si el contenedor está **healthy** (sano) |
| `docker compose down` | Detiene y borra el contenedor (conserva los datos) |
| `docker compose down -v` | Detiene y **borra el volumen** (se pierden los datos) |
| `docker logs -f sr_consultores_db` | Muestra el log de PostgreSQL en vivo |

**Nuestro contenedor:** `sr_consultores_db` (PostgreSQL 16, imagen `postgres:16-alpine`)

### Cuándo usar `down -v` ⚠️

PostgreSQL **solo aplica las credenciales la primera vez** que se crea el volumen. Si cambiás la contraseña en `docker-compose.yml`, la base sigue con la vieja. La única forma de aplicar el cambio es:

```powershell
docker compose down -v
docker compose up -d
```

---

## 5. COMANDOS DE GIT

| Comando | Qué hace |
|---|---|
| `git status` | Muestra qué archivos cambiaron |
| `git add <archivo>` | Prepara un archivo para el commit |
| `git add .` | Prepara TODOS los archivos modificados |
| `git commit -m "mensaje"` | Guarda el cambio con un mensaje |
| `git log --oneline` | Historial de commits (una línea cada uno) |
| `git push` | Sube los commits al repositorio remoto |
| `git pull` | Descarga los cambios remotos |
| `git diff` | Muestra qué cambió, línea por línea |
| `git status --short --branch` | Resumen rápido: rama + archivos |

**Flujo normal de un commit:**
```powershell
git status                                    # ver qué cambió
git add server/prisma/schema.prisma           # preparar
git commit -m "feat: descriptive message"     # guardar (en inglés)
git push                                      # subir (solo cuando te lo pidan)
```

**Nuestro historial:**
```
166c3ba  feat: add seed data and dedicated prisma tsconfig
c16e061  feat: define Prisma schema with 11 domain models
46d95cb  feat: configurar infraestructura base del backend y monorepo
```

---

## 6. VERIFICAR QUE TODO FUNCIONA

### El servidor

Primero, con el servidor corriendo (`pnpm --filter server dev`), en otra terminal:

```powershell
# ¿El servidor responde?
curl.exe http://localhost:3001/health

# ¿La base de datos responde?
curl.exe http://localhost:3001/health/db
```

**Respuesta esperada de `/health`:**
```json
{ "status": "ok", "service": "sr-consultores-api", "env": "development",
  "uptime": 12.34, "timestamp": "2026-10-12T03:30:00.000Z" }
```

**Respuesta esperada de `/health/db`:**
```json
{ "status": "ok", "database": "connected" }
```

Si `/health/db` devuelve **503**, es que Prisma no conecta con PostgreSQL.

### Consultar la BD directamente

```powershell
docker exec -i sr_consultores_db psql -U sr_user -d sr_consultores -c "SELECT count(*) FROM ""User"";"
```

---

## 7. ERRORES QUE YA NOS PASARON ⚠️

Esta es la parte más útil. Los problemas reales y cómo se resuelven:

### `Command "prisma" not found`

**Causa:** Corriste el comando desde la raíz sin filtro.
**Solución:** Usar `pnpm --filter server prisma:studio` (con el filtro).

### `Environment variables loaded from .env` marcado como ERROR

**Causa:** Es un **mensaje normal**, no un error. PowerShell 5.1 trata cualquier salida de un programa como error si va por stderr.
**Solución:** Ignorarlo. Si el seed corrió bien, verás `Seed completado: ...`

### `No se encuentra el nombre "process"`

**Causa:** El editor (VS Code) no encuentra los tipos de Node.js porque `prisma/seed.ts` está **fuera** de `src/` (el `include` del `tsconfig.json` principal).
**Solución:** Ya existe `server/prisma/tsconfig.json` (un tsconfig propio para la carpeta). Si sigue apareciendo: **Ctrl+Shift+P** → `TypeScript: Restart TS Server`.

### Error de sintaxis: `Unexpected "}"`

**Causa:** Hay una llave `}` de sobra en el archivo.
**Solución:** Revisá que las llaves `{` y `}` cierren correctamente. Para encontrar el error exacto:
```powershell
pnpm --filter server exec tsx prisma/seed.ts
```

### Las tablas están vacías

**Causa:** No corriste la migración.
**Solución:**
```powershell
pnpm --filter server prisma:migrate --name init
pnpm --filter server db:seed
```

### `prisma db seed` no hace nada

**Causa:** A veces el comando de Prisma falla en silencio si el seed tiene un error de sintaxis.
**Solución:** Usar directamente `pnpm --filter server db:seed`, que ejecuta el archivo con `tsx` y muestra el error real.

### El servidor no conecta después de cambiar la contraseña de la BD

**Causa:** El volumen viejo de Docker tiene las credenciales originales.
**Solución:**
```powershell
docker compose down -v
docker compose up -d
```
⚠️ Esto **borra los datos**. Después hay que volver a correr la migración y el seed.

### `pnpm` no se reconoce como comando

**Causa:** pnpm no está instalado globalmente.
**Solución:** `npm install -g pnpm`

---

## 8. FLUJOS COMPLETOS (recetas)

### Desde cero (levantar todo)

```powershell
# 1. Instalar dependencias
pnpm install

# 2. Crear el archivo de entorno
copy server\.env.example server\.env

# 3. Levantar PostgreSQL
pnpm --filter server db:up

# 4. Generar el cliente de Prisma
pnpm --filter server prisma:generate

# 5. Crear las tablas
pnpm --filter server prisma:migrate --name init

# 6. Cargar datos de ejemplo
pnpm --filter server db:seed

# 7. Levantar el servidor
pnpm --filter server dev

# 8. Verificar (en otra terminal)
curl.exe http://localhost:3001/health/db
```

### Cambié el schema

```powershell
# 1. Editar server/prisma/schema.prisma
# 2. Aplicar los cambios
pnpm --filter server prisma:migrate --name mi-cambio
# 3. Regenerar el cliente
pnpm --filter server prisma:generate
```

### Quiero ver los datos

```powershell
pnpm --filter server prisma:studio
```
Se abre en el navegador (típicamente `http://localhost:5555`). **Dejá la terminal corriendo** mientras la uses.

### Quiero datos de ejemplo de nuevo

```powershell
# Primero vaciar las tablas (si no, falla por email duplicado)
docker exec -i sr_consultores_db psql -U sr_user -d sr_consultores -c "TRUNCATE ""User"", ""Role"" CASCADE;"
# Luego cargar de nuevo
pnpm --filter server db:seed
```

### Probar la autenticación

Con el servidor corriendo (`pnpm --filter server dev`):

```powershell
# Login correcto -> 200 con token
curl.exe -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" -d "{\"email\":\"ana@srconsultores.com\",\"password\":\"password123\"}"

# Contrasena incorrecta -> 401
curl.exe -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" -d "{\"email\":\"ana@srconsultores.com\",\"password\":\"mala\"}"

# Perfil sin token -> 401
curl.exe http://localhost:3001/auth/me

# Perfil con token -> 200 (pegar el token del login)
curl.exe http://localhost:3001/auth/me -H "Authorization: Bearer PEGAR_AQUI_EL_TOKEN"
```

### Generar un nuevo JWT_SECRET

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Probar el login desde la terminal

```powershell
'{"email":"gerencia@srconsultores.com","password":"12345"}' | Out-File -Encoding ascii g.json
curl.exe -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" --data-binary "@g.json"
```

Los cuatro usuarios de demostración (los mismos del frontend):

| Email | Contraseña | Rol |
|---|---|---|
| `gerencia@srconsultores.com` | `12345` | GERENCIA |
| `gerencia.adm@srconsultores.com` | `12345` | GERENCIA_ADM |
| `especialista@srconsultores.com` | `12345` | ESPECIALISTA |
| `archivo@srconsultores.com` | `12345` | ARCHIVO |

### Detener el servidor

Si el puerto 3001 queda ocupado:

```powershell
Get-NetTCPConnection -LocalPort 3001 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

---

## 9. GLOSARIO DE COMANDOS

| Palabra | Significado simple |
|---|---|
| **pnpm** | Gestor de dependencias (reemplaza a npm) |
| **`--filter server`** | Indica en qué carpeta del monorepo buscar |
| **script** | Un comando con nombre corto guardado en `package.json` |
| **monorepo** | Un proyecto con varias carpetas que se instalan juntas |
| **migración** | Un cambio en la estructura de las tablas de la BD |
| **seed** | Datos de ejemplo que se cargan en la base |
| **cliente de Prisma** | El programa generado que hace las consultas a la BD |
| **contenedor** | Una instancia aislada de PostgreSQL corriendo en Docker |
| **volumen** | Donde Docker guarda los datos del contenedor. `down -v` lo borra |
| **commit** | Un punto guardado en la historia de Git |
| **push** | Subir commits al repositorio remoto |
| **diff** | Mostrar las diferencias entre dos versiones |
| **endpoint / ruta** | Una dirección web del servidor (ej: `/health`) |
| **curl** | Programa para hacer peticiones HTTP desde la terminal |
| **tsx** | Ejecuta TypeScript directamente, sin compilar |
| **tsc** | El compilador de TypeScript (revisa errores de tipos) |
| **healthcheck** | Prueba automática que Docker hace para saber si algo está sano |