# Autenticación — bcrypt + JWT

Cómo funciona el login del sistema SR Consultores. Explicado desde cero, sin dar por sabido nada.

> **Estado**: los 7 pasos completados y probados.
> **Si estás perdido**, empezá por `COSAS-FALTANTES.md`.

---

## 1. EL PROBLEMA

Hoy la base de datos guarda las contraseñas así:

```typescript
password: "password123"
```

Eso significa que **quien lea la base de datos lee las contraseñas**. Si la base se filtra, se filtran todas las contraseñas de todos los usuarios.

### Autenticación vs Autorización

Son dos cosas distintas y a veces se confunden:

| Concepto | Pregunta que responde | Ejemplo |
|---|---|---|
| **Autenticación** | ¿Quién sos? | Iniciar sesión con email y contraseña |
| **Autorización** | ¿Podés hacer esto? | Solo gerencia puede aprobar una tarea |

Esta guía cubre **solo autenticación**. La autorización (permisos por rol) viene después.

---

## 2. BCRYPT — Proteger la contraseña

### Qué hace

Convierte la contraseña en un **hash**: una cadena larga e irreconocible.

```
"password123"  →  "$2b$10$Q1IfJ27noIMIH4FMvzudvuBYs3sL/fmnHsH6Z95bGFcH7cI1ZGpO."
```

### Hash ≠ cifrado (la confusión más común)

| | Cifrado | Hash |
|---|---|---|
| ¿Se puede volver atrás? | ✅ Sí | ❌ No, es irreversible |
| ¿Para qué sirve? | Ocultar algo que **necesitás recuperar** | Verificar contraseñas, que **nunca** recuperás |
| Ejemplo | Archivos cifrados | Contraseñas |

Una contraseña nunca se "recupera": se **verifica**. Por eso el login no necesita devolverte tu contraseña.

### La sal

Si dos usuarios tienen la misma contraseña, sus hashes **distintos**:

```
Ana con "password123"     →  $2b$10$AAA...x9
Carlos con "password123"  →  $2b$10$BBB...k2    ← diferente, misma contraseña
```

Eso se llama **sal** (salt): texto aleatorio que se mezcla antes de hashear. Evita los ataques con tablas precalculadas ("tabla arcoíris"), donde un atacante ya tiene los hashes de las contraseñas más comunes.

### El número 10: las rondas

```
$2b$10$...      ← el 10 son las rondas de cálculo
```

Cada ronda duplica el trabajo. Más rondas = más seguro, pero más lento.

| Rondas | Cuándo |
|---|---|
| 10 | Desarrollo (lo que usamos) |
| 12+ | Producción |

### Por qué el login NO compara con `===`

```typescript
// ❌ NUNCA ASÍ
if (passwordIngresada === hashGuardado) // siempre da false
```

Los hashes **nunca** coinciden dos veces, por la sal. Hay que usar `bcrypt.compare()`, que internamente aplica el mismo proceso de sal y compara correctamente.

---

## 3. JWT — El boleto de acceso

### Qué es

**JSON Web Token**. Cuando te logueás bien, el servidor te devuelve un "boleto digital" con tres partes separadas por puntos:

```
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiIxMjM0NTY3ODkwIn0 . aBcD3fGh1jKlMnOpQrStUv
└─────── cabecera ──────┘   └─────── contenido ───────┘   └──── firma ────┘
```

### Las tres partes

**1. La cabecera** — qué algoritmo se usó
```json
{ "alg": "HS256", "typ": "JWT" }
```

**2. El contenido (payload)** — los datos del usuario
```json
{ "sub": "id-del-usuario", "role": "GERENCIA", "exp": 1730000000 }
```

**3. La firma** — el sello de autenticidad que crea el servidor

### ⚠️ El contenido NO está cifrado

Cualquiera puede pegar el token en un sitio web y **leerlo**:

🔗 https://jwt.io

Por eso **nunca** se mete información sensible (contraseñas, datos personales) en el token.

La seguridad está en la **firma**: si alguien edita el contenido para cambiar `role: "ESPECIALISTA"` por `role: "GERENCIA"`, la firma deja de coincidir y el servidor lo rechaza.

### `sub` (*subject*)

Es el **id del usuario**. Por convención JWT guarda el id del usuario ahí. En nuestro caso el payload lleva:

| Campo | Qué es |
|---|---|
| `sub` | Id del usuario (quién es) |
| `role` | Su rol (qué permisos tiene) |
| `exp` | Cuándo expira (fecha Unix) |

### `JWT_EXPIRES_IN="1h"`

Cada token **expira en 1 hora**. Es una medida de seguridad: si un token se filtra, deja de servir rápido y el usuario tiene que loguearse otra vez.

---

## 4. `JWT_SECRET` — La clave maestra

```typescript
jwt.sign({ sub: id, role: "GERENCIA" }, env.jwtSecret)
```

Ese string es lo que **solo el servidor conoce**. Quien tenga el secreto puede firmar cualquier token. Si se filtra, cualquiera puede fabricar un token con `role: "GERENCIA_ADM"` y hacerse pasar por gerente.

### Reglas de seguridad

| Regla | Por qué |
|---|---|
| Va en `.env`, nunca en el código | `.env` está ignorado por git |
| `.env.example` tiene un valor falso | Para que el repo no exponga el secreto real |
| Es aleatorio y largo | 48 bytes = 96 caracteres hex |
| En producción: variable de entorno del servidor | Nunca en un archivo versionado |

### Generar uno

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## 5. EL FLUJO COMPLETO

```
                    el usuario escribe                     el servidor
                            │                                   │
  ana@srconsultores.com ────┼──────────────────────────────────►│ 1. Busca el email
  password123               │                                   │    SELECT * FROM "User"
                            │                                   │    WHERE email = 'ana@...'
                            │                                   │
                            │              ◄────────────────────┤    Recibe: { password: "$2b$10$abc..." }
                            │                  (el hash)       │
                            │                                   │ 2. Compara
                            │                                   │    bcrypt.compare("password123", hash)
                            │                                   │
                            │                                   ▼    ¿Coincide?
  ◄─────────────────────────────────────────────────────────────┤
       { "token": "eyJhbGci...",                              │ sí → firma el token
         "user": { "id": "...", "name": "Ana", "role": "GERENCIA" } }
                            │                                   │
                            │                                   │ 3. jwt.sign(payload, CLAVE_SECRETA)
                            │                                   │
  ──── más tarde, cualquier petición ──────────────────────────────
                            │                                   │
  Authorization: Bearer eyJhbJ... ─────────────────────────────►│ 4. jwt.verify(token, CLAVE)
                            │                                   │
                            │                        ┌──────────┴──────────┐
                            │                        │                     │
                            │                     válido                inválido
                            │                        │                     │
                            │                      200 OK           401 Unauthorized
                            │                        │
                            │          (si falla el rol, eso es AUTORIZACIÓN — fase siguiente)
```

**Detalle importante en el paso 2:** si el email no existe **y** si la contraseña está mal, la respuesta debe ser **exactamente la misma** (mismo código, mismo mensaje). Si diéramos mensajes distintos, alguien podría usar el login para averiguar qué emails existen.

---

## 6. ARCHIVOS QUE VAMOS A CREAR

| Archivo | Responsabilidad |
|---|---|
| `src/lib/password.ts` | Hashear y verificar contraseñas |
| `src/lib/token.ts` | Firmar y verificar tokens |
| `src/plugins/auth.ts` | Proteger rutas privadas |
| `src/routes/auth.ts` | Endpoints de login y perfil |

---

## 7. ENDPOINTS

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/auth/login` | No | Recibe email + contraseña, devuelve el token |
| `GET` | `/auth/me` | Sí | Devuelve el usuario del token |

**Formato de la respuesta de `POST /auth/login` (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": "abc-123",
    "name": "Ana Martínez",
    "email": "ana@srconsultores.com",
    "role": "GERENCIA"
  }
}
```

**Formato de error (401):**

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Credenciales inválidas"
  }
}
```

---

## 8. PASOS YA HECHOS

### ✅ Paso 1 — Instalar las librerías

```powershell
pnpm --filter server add bcrypt jsonwebtoken
pnpm --filter server add -D @types/bcrypt @types/jsonwebtoken
```

| Librería | Para qué | Tipo |
|---|---|---|
| `bcrypt` | Hashear contraseñas | dependencia |
| `jsonwebtoken` | Firmar tokens | dependencia |
| `@types/bcrypt` | Los tipos de TypeScript | desarrollo |
| `@types/jsonwebtoken` | Los tipos de TypeScript | desarrollo |

**¿Qué es `@types`?** TypeScript no lee el código de las librerías — solo sus nombres. `@types` son archivos `.d.ts` que le dicen "esto es una función, recibe un string y devuelve una promesa". Sin ellos tendrías error `Cannot find name 'hash'` aunque la función exista.

**¿Por qué en `dependencies` y en `devDependencies`?**

| Carpeta | Contiene | ¿En producción? |
|---|---|---|
| `dependencies` | El motor (el código que corre) | ✅ Sí, siempre |
| `devDependencies` | El manual de instrucciones (`@types`) | ❌ No hace falta para ejecutar |

**El detalle de `allowBuilds`** — `bcrypt` tiene código en C++ dentro del paquete. pnpm no ejecuta scripts de instalación por seguridad, así que hay que autorizarlo en `pnpm-workspace.yaml`:

```yaml
allowBuilds:
  bcrypt: true
```

### ✅ Paso 2 — Variables de entorno

```
JWT_SECRET="<96 caracteres hex aleatorios>"
JWT_EXPIRES_IN="1h"
```

Van en `server/.env` (ignorado por git) y en `server/.env.example` (con un valor falso).

### ✅ Paso 3 — Leerlas desde el código

Dos líneas en `src/config/env.ts`:

```typescript
jwtSecret: required("JWT_SECRET"),
jwtExpiresIn: optional("JWT_EXPIRES_IN", "1h"),
```

**`required()` vs `optional()`** — el patrón que ya usa ese archivo:

| Función | Qué hace |
|---|---|
| `required(nombre)` | Falla al arrancar si la variable falta. Para lo imprescindible (como la clave de la BD) |
| `optional(nombre, valorPorDefecto)` | Usa el valor por defecto si falta. Para lo que puede tener un valor por defecto |

Usamos `required` para el secreto: **sin `JWT_SECRET` el servidor no debe arrancar**, porque firmaría tokens con una clave vacía.

### ✅ Paso 4 — Los dos archivos de `lib/`

**`src/lib/password.ts`** — envuelve `bcrypt`

```typescript
import bcrypt from "bcrypt";

const RONDAS = 10;

export function hashearPassword(password: string): Promise<string> {
  return bcrypt.hash(password, RONDAS);
}

export function verificarPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

**`src/lib/token.ts`** — envuelve `jsonwebtoken`

```typescript
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

export type TokenPayload = { sub: string; role: string };

export function firmarToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  });
}

export function verificarToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtSecret) as TokenPayload;
}
```

#### ¿Por qué envolver en funciones propias?

Se podría llamar a las librerías directamente en cada ruta. Pero el número `10` quedaría repetido en todos lados, y cambiarlo a 12 rondas obligaría a tocar varios archivos. Con un archivo propio, **el valor vive en un solo lugar**.

#### ¿Por qué los imports terminan en `.js` siendo archivos `.ts`?

```
import { env } from "../config/env.js";
                            ↑
```

Es el sistema **ESM** (módulos de JavaScript moderno). TypeScript no renombra los imports, así que hay que escribir la extensión real (`.js`) aunque el archivo sea `.ts`. Si se olvida, da error de módulo no encontrado. Es la convención del proyecto.

#### El error que apareció y cómo se resolvió

```
error TS2769: Type 'string' is not assignable to type 'number | StringValue'
```

`env.jwtExpiresIn` es un `string` normal, pero `jsonwebtoken` espera un tipo restringido (`StringValue`) que solo admite formatos válidos como `"1h"` o `"2d"`. Un `string` cualquiera podría ser `"hola"`, que no serviría.

La solución es el operador `as`:

```typescript
expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"]
```

Es una **afirmación de tipo**: le decís a TypeScript "confiá en mí". No comprueba nada en tiempo de ejecución. Por eso el `.env` es responsable de tener un valor válido.

#### El `as TokenPayload`

`jwt.verify()` devuelve datos genéricos — la librería no sabe qué mandaste al firmar. El `as TokenPayload` le indica a TypeScript cuál es la forma. Es el mismo mecanismo: una afirmación, no una validación.

#### Verificación del paso

```
1. Hash: $2b$10$sFQFnoDW4AAx3Hz9iF/z0e4G2FKc...
2. Verifica correcta:   true
3. Verifica incorrecta: false
4. Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIi...
5. Verifica token: {"sub":"abc-123","role":"GERENCIA","iat":...,"exp":...}
6. Partes: 3 (cabecera.contenido.firma)
   contenido legible: {"sub":"abc-123","role":"GERENCIA",...}
7. Token alterado: rechazado correctamente
```

El punto 7 es el más importante: confirma que si alguien edita el token, la firma deja de coincidir y se rechaza.

### ✅ Paso 5 — El plugin de autenticación

`src/plugins/auth.ts` decora Fastify con dos cosas:

| Decorado | Para qué |
|---|---|
| `app.authenticate` | Middleware que exige un token válido. Corta con 401 si falta o es inválido |
| `app.currentUser` | Devuelve el usuario del token de la petición, consultando la base |

#### Cómo se lee el token

```typescript
const ESQUEMA_BEARER = /^Bearer\s+(.+)$/i;

function leerToken(request: FastifyRequest): string | null {
  const header = request.headers.authorization;
  if (!header) return null;
  const match = ESQUEMA_BEARER.exec(header);
  return match?.[1] ?? null;
}
```

El header tiene esta forma:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

La **expresión regular** `/^Bearer\s+(.+)$/i` lo separa en dos partes:

| Parte | Significado |
|---|---|
| `^Bearer\s+` | Tiene que empezar por "Bearer" y al menos un espacio |
| `(.+)` | Captura todo lo que viene después (el token) |
| `$` | Termina ahí |
| `i` | No distingue mayúsculas (`bearer` también sirve) |

**Los dos casos de 401:**

| Situación | `code` |
|---|---|
| No hay header, o el formato está mal | `UNAUTHORIZED` |
| Hay token pero está alterado o vencido | `INVALID_TOKEN` |

#### `preHandler` — el candado de la ruta

```typescript
app.get("/prueba", {
  preHandler: [(request, reply) => app.authenticate(request, reply)],
}, async (request) => ({ ok: true }));
```

`preHandler` es un **gancho** que se ejecuta antes del handler. Si `authenticate` manda una respuesta 401 y no hace `return`, el handler nunca corre. Esa es la forma en que "bloquea" la ruta.

#### `dependencies: ["prisma"]`

```typescript
export default fp(async (app) => { ... }, { name: "auth", dependencies: ["prisma"] });
```

El plugin usa `app.prisma`, así que declara que depende de él. Fastify se encarga del orden. En `app.ts` también va después de `prismaPlugin`.

#### Verificación del paso

```
sin token                             -> HTTP 401  UNAUTHORIZED
header mal formado                    -> HTTP 401  UNAUTHORIZED
token alterado                        -> HTTP 401  INVALID_TOKEN
token valido (usuario inexistente)    -> HTTP 200
```

### ✅ Paso 6 — Los endpoints

`src/routes/auth.ts`, registrado en `app.ts` con `{ prefix: "/auth" }`.

#### `POST /auth/login`

```typescript
app.post<{ Body: LoginBody }>("/login", async (request, reply) => {
  const { email, password } = request.body;

  if (!email || !password) {
    return reply.code(400).send({ error: { code: "MISSING_FIELDS", ... } });
  }

  const user = await app.prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });

  if (!user || !(await verificarPassword(password, user.password))) {
    return reply.code(401).send({ error: { code: "INVALID_CREDENTIALS", ... } });
  }

  const token = firmarToken({ sub: user.id, role: user.role.name });
  return { token, user: { id, name, email, role } };
});
```

**Lo más importante: las dos líneas de seguridad**

```typescript
if (!user || !(await verificarPassword(password, user.password))) {
```

Se usa **un solo `if` con `||`** para los dos casos, y un solo mensaje de error:

| Situación | Respuesta |
|---|---|
| El email no existe | `401 INVALID_CREDENTIALS` |
| La contraseña está mal | `401 INVALID_CREDENTIALS` |

Si se escribieran por separado con mensajes distintos, alguien podría usar el login para **descubrir qué emails existen** en el sistema. A veces se llama "user enumeration".

**El `||` cortocircuita**: si `!user` es `true`, no se llega a evaluar `verificarPassword`, así que no se intenta hashear con la contraseña de un usuario inexistente.

#### `GET /auth/me`

```typescript
app.get(
  "/me",
  { preHandler: [(request, reply) => app.authenticate(request, reply)] },
  async (request) => app.currentUser(request),
);
```

Ruta protegida: si `authenticate` responde 401, el handler nunca corre.

#### El `include: { role: true }`

Prisma no trae las relaciones por defecto. Con `include` también trae el `role` del usuario, así se puede usar `user.role.name` sin hacer una segunda consulta.

---

### ✅ Paso 7 — Seed con hashes y verificación

El seed ahora hashea **una sola vez** y reutiliza el resultado para los 4 usuarios:

```typescript
const PASSWORD_POR_DEFECTO = "12345";

async function main() {
  const passwordHasheada = await bcrypt.hash(PASSWORD_POR_DEFECTO, 10);
  // ... se usa en los 4 usuarios
}
```

**¿Por qué una sola vez?** Hashear es caro (10 rondas de CPU). Si se hasheara dentro de cada `create`, se calcularía 4 veces lo mismo. Una vez alcanza: el hash ya es una cadena y se puede guardar en varias filas.

**Contraseña del seed:** `12345` (el valor que definiste).

#### Verificación completa

```
1. LOGIN CORRECTO              -> 200  { token, user }
2. PASSWORD INCORRECTA        -> 401  INVALID_CREDENTIALS
3. EMAIL INEXISTENTE          -> 401  INVALID_CREDENTIALS  (idéntico al 2)
4. /me SIN token              -> 401  UNAUTHORIZED
5. /me CON token válido       -> 200  { id, name, email, role }
6. /me CON token alterado     -> 401  INVALID_TOKEN
```

Las contraseñas en la base ahora son hashes de 60 caracteres (`$2b$10$...`), no texto plano.

#### Nota sobre `curl` en PowerShell

Comillas dobles y saltos de línea dan problemas en Windows. Es más seguro usar un archivo JSON:

```powershell
'{"email":"ana@srconsultores.com","password":"12345"}' | Out-File -Encoding ascii login.json
curl.exe -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" --data-binary "@login.json"
```

---

## 9. GLOSARIO

| Palabra | Significado |
|---|---|
| **Hash** | Representación irreversible de un dato. No se puede volver al original |
| **Sal (salt)** | Texto aleatorio que se mezcla antes de hashear, para que dos contraseñas iguales den hashes distintos |
| **Rondas** | Cuántas veces se procesa el hash. Más = más seguro y más lento |
| **JWT** | Token firmado que demuestra quién sos, sin consultar la base cada vez |
| **Payload** | El contenido del token. Va codificado, **no cifrado** |
| **Firma** | Sello que crea el servidor con la clave secreta. Si el contenido cambia, la firma deja de servir |
| **`JWT_SECRET`** | La clave maestra con la que se firman los tokens |
| **`sub`** | (*subject*) El id del usuario dentro del token |
| **`exp`** | Fecha de expiración del token |
| **`Authorization: Bearer`** | La cabecera HTTP donde va el token: `Authorization: Bearer eyJhbGci...` |
| **401 Unauthorized** | "No sé quién sos" (credenciales malas o token ausente) |
| **403 Forbidden** | "Sé quién sos, pero no tenés permiso" |
| **`bcrypt.compare`** | La función que verifica una contraseña contra su hash. Nunca usar `===` |