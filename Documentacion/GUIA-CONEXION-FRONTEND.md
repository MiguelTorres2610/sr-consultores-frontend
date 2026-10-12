# Conexión Frontend ↔ Backend — El login real

Cómo el frontend valida las credenciales contra el backend real, y por qué el resto de los datos sigue en el navegador.

> **Dónde vive el código:** el frontend y el backend están en el **mismo repositorio** (`sr-consultores-backend`), un monorepo. El frontend en `src/`, la API en `server/`.
>
> **Si estás perdido**, empezá por `COSAS-FALTANTES.md`.

---

## 1. QUÉ CAMBIÓ

| | Antes | Ahora |
|---|---|---|
| Login | Fingido: comparaba la contraseña contra `mockData` | Real: `POST /auth/login` al backend |
| Contraseña | Se comparaba **en el navegador** | `bcrypt.compare` contra el hash en PostgreSQL |
| Sesión | Solo en memoria (se perdía al recargar) | JWT en `localStorage` (sobrevive al refresh) |
| Token | No existía | Firma JWT, 1 hora de duración |
| Datos de negocio | `localStorage` | **Siguen en `localStorage`** |

**Lo importante:** solo el login se conectó. Proyectos, tareas, informes y entregas siguen en el navegador. El backend todavía no expone endpoints para ellos.

---

## 2. EL FLUJO COMPLETO

Este es el recorrido de un inicio de sesión, de punta a punta:

```
  PANTALLA DE LOGIN                      BACKEND (Fastify)                  BASE DE DATOS
─────────────────────                   ────────────────────                  ──────────────
  El usuario escribe
  email + contraseña
         │
         │  1. fetch POST /auth/login
         │     { email, password }
         ├──────────────────────────────────►
         │                                    2. Busca el usuario
         │                                       SELECT * FROM "User"
         │                                       WHERE email = $1
         │                                       ◄──────────────────────  { password: "$2b$10$aB3..." }
         │
         │                                    3. Compara
         │                                       bcrypt.compare("12345", hash)
         │                                       │
         │                                 ¿coincide?
         │                                  │           │
         │                               sí │           │ no
         │                                  │           └──────► 401
         │                                  ▼                   INVALID_CREDENTIALS
         │                            4. Firma el token
         │                               jwt.sign({sub, role}, JWT_SECRET)
         │                                  │
         │  ◄─────────────────────────────────┤
         │  { token, user: { id, name,      │   200
         │                email, role } }    │
         │
         │  5. Guarda el token en localStorage
         │
         │  6. Busca el usuario LOCAL con ese mismo email
         │     (en mockData)  ──────────────►  aquí están su avatar,
         │                                      su color y su roleId
         │
         │  7. Lee sus permisos desde los roles locales
         │     (ya estaban completos: NO se duplican)
         │
    ✅ Entra a la aplicación
```

**Los pasos 1-5 son reales.** Los pasos 6-7 son donde el frontend completa lo que la API no devuelve.

### Qué devuelve cada parte

**El backend devuelve:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": "8547f99d-abd8-4e8b-b46d-d4f7d694df68",
    "name": "Gerencia Demo",
    "email": "gerencia@srconsultores.com",
    "role": "GERENCIA"
  }
}
```

**El frontend necesita además:**

| Campo | ¿Viene de la API? | De dónde sale |
|---|---|---|
| `id` propio (`u1`) | ❌ | `mockData` |
| `avatar` (`GD`) | ❌ | `mockData` |
| `color` (`#0EA5E9`) | ❌ | `mockData` |
| `roleId` (`role1`) | ❌ | `mockData` |
| `perms` (los permisos) | ❌ | `mockData` (ya estaban definidos) |

---

## 3. POR QUÉ NO SE DUPLICAN LOS PERMISOS

La pregunta obvia: si el backend devuelve el rol, ¿por qué el frontend guarda los permisos aparte?

Porque **el backend todavía no tiene los permisos**. La matriz de autorización (qué puede hacer cada rol) está definida en el frontend:

```
src/features/system/data/mockData.ts  →  roles[] con sus perms
```

Cuando se implemente la autorización en el backend, esa matriz pasa a ser la fuente de verdad y el frontend dejará de mantenerla. Por ahora hay **una sola fuente**: el frontend.

La traducción se hace por **email**, que es el único dato que existe igual en los dos lados.

---

## 4. LOS ARCHIVOS

### `services/api.ts` (nuevo)

Cliente HTTP. Es el **único** archivo que sabe que existe una API.

```typescript
const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001";
```

**Por qué `import.meta.env`:** Vite solo expone al navegador las variables que empiezan por `VITE_`. Si algún día el backend cambia de puerto, se define `VITE_API_URL` en un `.env` y no hay que tocar el código. El `?? "http://localhost:3001"` es el valor por defecto.

| Función | Qué hace |
|---|---|
| `login(email, password)` | `POST /auth/login` |
| `me(token)` | `GET /auth/me` |
| `checkHealth()` | `GET /health/db` |

**El detalle importante de `fetch`:** no lanza error cuando el servidor responde `401`. Solo entrega el cuerpo de la respuesta. Por eso hay que mirar `response.ok` a mano:

```typescript
if (!response.ok) {
  throw new ApiError(cuerpo?.error?.message ?? "Error", response.status, ...);
}
```

Y el `try/catch` alrededor del `fetch` es para otro caso: cuando **no hay conexión** (el backend está apagado). Ahí sí `fetch` lanza.

### `services/authService.ts` (nuevo)

El puente. Hace tres cosas:

| Función | Para qué |
|---|---|
| `iniciarSesion(state, email, password)` | Llama a la API y devuelve el usuario **local** |
| `revalidarSesion(state)` | Al recargar, comprueba que el token siga válido |
| `borrarSesion()` | Cierra sesión y limpia `localStorage` |

**La búsqueda del usuario local:**

```typescript
const userLocal = state.users.find(
  (u) => u.email.toLowerCase() === usuarioBackend.email.toLowerCase(),
);
```

Si el backend acepta el login pero el frontend no tiene ese email, se lanza un error que lo dice explícitamente. Así un desincronización entre `seed.ts` y `mockData.ts` se ve al instante en vez de fallar en silencio más adelante.

### `context/AuthContext.tsx` (modificado)

El cambio de firma:

```typescript
// Antes
login: (userId: string) => void;

// Ahora
login: (email: string, password: string) => Promise<boolean>;
```

También suma `loginError`, que la pantalla muestra al usuario.

**La revalidación al recargar** (useEffect):

```typescript
useEffect(() => {
  if (!currentUserId) return;
  const sesion = await revalidarSesion(state);
  if (!sesion) setUserId(null);   // el token venció → cerrar sesión
}, [currentUserId, state]);
```

### `pages/Login.tsx` (modificado)

| Antes | Ahora |
|---|---|
| `users.find(...)` + `user.password !== password` | `await login(email, password)` |
| `setTimeout(..., 600)` fingiendo | Espera la respuesta real de la API |
| Estado `error` propio | Usa `loginError` del contexto |

**Antes**, la contraseña se comparaba contra el campo `password` de `mockData`, dentro del navegador. Eso significa que **cualquiera que abriera el código podía leer las contraseñas**. Ahora ese campo queda sin uso: la contraseña viaja al servidor y se compara contra el hash bcrypt en PostgreSQL.

### `data/mockData.ts` (modificado)

El usuario de bootstrap `admin@srconsultores.com` fue reemplazado por los cuatro usuarios de demostración, que son los que crea el seed del backend.

### `services/localStorageService.ts` (modificado)

```typescript
export const SEED_VERSION = "clean-1.1";  // antes "clean-1.0"
```

`ensureSeed()` compara la versión guardada con la del código. Si no coinciden, **descarta los datos viejos y vuelve a sembrar**. Sin este cambio, un navegador que ya tenía el `admin@` guardado nunca vería los cuatro usuarios nuevos.

---

## 5. LOS USUARIOS

Los cuatro coinciden entre `src/features/system/data/mockData.ts` (frontend) y `server/prisma/seed.ts` (backend):

| Email | Contraseña | Rol | id local |
|---|---|---|---|
| `gerencia@srconsultores.com` | `12345` | GERENCIA | `u1` |
| `gerencia.adm@srconsultores.com` | `12345` | GERENCIA_ADM | `u9` |
| `especialista@srconsultores.com` | `12345` | ESPECIALISTA | `u3` |
| `archivo@srconsultores.com` | `12345` | ARCHIVO | `u10` |

**Si el backend reconoce un email que el frontend no tiene, el login muestra un error explicándolo.** Es el síntoma de que el seed y `mockData` se desincronizaron.

---

## 5-bis. CREDENCIALES Y DIRECCIONES

Todo lo necesario para levantar y probar el sistema, en un solo lugar.

### Usuarios del sistema

| Email | Contraseña | Rol | Qué puede hacer |
|---|---|---|---|
| `gerencia@srconsultores.com` | `12345` | GERENCIA | Todo: proyectos, tareas, informes, aprobaciones |
| `gerencia.adm@srconsultores.com` | `12345` | GERENCIA_ADM | Igual que Gerencia, más actas y ayudas de memoria |
| `especialista@srconsultores.com` | `12345` | ESPECIALISTA | Solo los proyectos en los que participa y sus tareas |
| `archivo@srconsultores.com` | `12345` | ARCHIVO | Bitácoras, actas y ayudas de memoria. No gestiona proyectos |

Todos comparten la contraseña `12345`. Es el mismo valor que crea el seed del backend.

### Base de datos (PostgreSQL)

| | |
|---|---|
| Host | `localhost` |
| Puerto | `5432` |
| Base de datos | `sr_consultores` |
| Usuario | `sr_user` |
| Contraseña | `sr_password` |
| Contenedor Docker | `sr_consultores_db` |

Estos valores están en dos lugares y **deben coincidir**:
- `server/.env` → `DATABASE_URL`
- `docker-compose.yml` → las variables del servicio de PostgreSQL

### API (backend)

| | |
|---|---|
| URL base | `http://localhost:3001` |
| Variable | `PORT` en `server/.env` |
| Origen permitido | `http://localhost:8443` (`CORS_ORIGIN`) |

| Endpoint | Método | Auth | Qué hace |
|---|---|---|---|
| `/auth/login` | POST | No | Recibe credenciales, devuelve token |
| `/auth/me` | GET | Sí | Devuelve el usuario del token |
| `/health` | GET | No | El proceso responde |
| `/health/db` | GET | No | La base responde |

### Frontend

| | |
|---|---|
| URL | `http://localhost:8443` |
| Puerto | `PORT` del entorno, o 8443 por defecto |
| URL de la API | `import.meta.env.VITE_API_URL`, o `http://localhost:3001` |

### Si cambiás la contraseña de la base

PostgreSQL **solo aplica las credenciales la primera vez** que se crea el volumen. Si editás `docker-compose.yml`, la base sigue con la contraseña vieja:

```powershell
docker compose down -v
docker compose up -d
```

Después hay que volver a correr la migración y el seed, porque el volumen se borra.

---

## 6. CÓMO PROBAR

**1. Levantar el backend** (en una terminal, dejalo corriendo):
```powershell
cd C:\Users\guada\Desktop\sr-consultores-backend
pnpm --filter server dev
```

**2. Cargar la base** (solo si la reiniciaste):
```powershell
pnpm --filter server prisma:migrate --name init
pnpm --filter server db:seed
```

**3. Levantar el frontend** (en otra terminal):
```powershell
cd C:\Users\guada\Desktop\sr-consultores-backend
pnpm dev
```

**4. Probar desde la línea de comandos** (sin abrir el navegador):
```powershell
'{"email":"gerencia@srconsultores.com","password":"12345"}' | Out-File -Encoding ascii g.json
curl.exe -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" --data-binary "@g.json"
```

**5. En el navegador** (puerto 8443): entrar con cualquiera de los cuatro.

### Checklist de pruebas

| Prueba | Resultado esperado |
|---|---|
| Login con datos válidos | Entra, y el nombre viene de la base |
| Password incorrecta | Error: "Credenciales inválidas." |
| Email inexistente | El mismo error que la password mala |
| Recargar la página | La sesión sigue (token en localStorage) |
| Los 4 roles | Cada uno entra con permisos distintos |
| Backend apagado | Mensaje claro, no pantalla en blanco |
| Cerrar sesión | Vuelve al login |

---

## 7. ERRORES POSIBLES

### "No se pudo conectar con el servidor"

El backend no está corriendo. Es el `ApiError` con código `NETWORK_ERROR`.

**Solución:** en otra terminal, `pnpm --filter server dev`.

### "Revisá que el seed del backend y mockData.ts tengan los mismos correos"

El backend acepta el email pero el frontend no lo tiene en `mockData`.

**Solución:** correr `pnpm --filter server db:seed` en el backend, y revisar que `mockData.ts` tenga el mismo email.

### El navegador dice "CORS" en la consola

El backend solo permite el origen configurado en `CORS_ORIGIN`:

```
CORS_ORIGIN="http://localhost:8443"
```

Si el Vite corre en otro puerto, hay que actualizar esa variable y **reiniciar el backend** (lee el `.env` al arrancar).

### Veo el usuario `admin@` en vez de los cuatro

El navegador tiene la semilla vieja guardada. Actualizá la página con **Ctrl+Shift+R** (recarga forzada) o borrá el `localStorage`.

### El login entra pero no carga ningún proyecto

Es lo esperado: los datos de negocio todavía están en `localStorage` y el backend no expone endpoints para ellos. El login real no implica que los proyectos vengan de la base.

---

## 8. LO QUE FALTA PARA TERMINAR LA INTEGRACIÓN

| Falta | Nota |
|---|---|
| Endpoints de proyectos, tareas, informes | No existen. Hay que crearlos |
| Migrar los datos a la base | Hoy viven en `localStorage` |
| Autorización por rol | El token dice el rol, pero nadie lo chequea |
| Registro de usuarios | No hay forma de crear uno nuevo |

---

## 9. CÓMO VOLVER ATRÁS

Si algo falla y se quiere dejar el frontend como estaba:

```powershell
cd C:\Users\guada\Desktop\sr-consultores-backend
git checkout src/features/system/
```

---

## 10. GLOSARIO

| Palabra | Significado |
|---|---|
| **fetch** | La función nativa del navegador para hacer peticiones HTTP |
| **`response.ok`** | Indica si el servidor respondió con éxito (200-299) |
| **CORS** | Regla del navegador que decide si una página puede llamar a otro servidor |
| **`localStorage`** | Almacenamiento del navegador que sobrevive al cierre de la pestaña |
| **`import.meta.env`** | Variables de entorno que Vite expone al navegador (empiezan por `VITE_`) |
| **`SEED_VERSION`** | Versión de la semilla. Si cambia, los datos viejos se descartan |
| **Desincronización** | Cuando dos partes del sistema tienen datos distintos (seed vs mockData) |
| **`state.users`** | La lista de usuarios del frontend, con sus avatares y permisos |