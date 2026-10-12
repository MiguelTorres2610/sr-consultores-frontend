# Guía de Prisma — Referencia Rápida

Todo lo que necesitas saber para escribir y entender el `schema.prisma`. En español, sin tecnicismos innecesarios.

> **Si estás perdido**, empezá por `COSAS-FALTANTES.md`.

---

## 1. SÍMBOLOS DE PRISMA (la @ y sus amigos)

Prisma usa símbolos con `@` para darle instrucciones especiales a los campos.

| Símbolo | Nombre | Qué hace | Ejemplo |
|---|---|---|---|
| `@id` | Llave primaria | El campo es el identificador único de la fila. No se repite, no puede estar vacío | `id String @id` |
| `@default(valor)` | Valor por defecto | Si no das valor, Prisma pone este automáticamente | `estado String @default("assigned")` |
| `@default(now())` | Fecha actual | Guarda la fecha y hora del momento de crear el registro | `createdAt DateTime @default(now())` |
| `@default(uuid())` | Código único | Genera un código único aleatorio automáticamente | `id String @default(uuid())` |
| `@unique` | Único | El valor no puede repetirse en toda la tabla | `email String @unique` |
| `@updatedAt` | Fecha de actualización | Se actualiza sola cada vez que el registro cambia | `updatedAt DateTime @updatedAt` |
| `@relation` | Relación | Conecta este campo con otro modelo | `@relation(fields: [roleId], references: [id])` |

**El orden no importa**: `@id @default(uuid())` es lo mismo que `@default(uuid()) @id`.

---

## 2. TIPOS DE DATO

Qué tipo de valor guarda cada campo:

| Tipo | Qué guarda | Ejemplo | En nuestro proyecto |
|---|---|---|---|
| `String` | Texto | `"Ana García"`, `"GERENCIA"` | nombres, emails, títulos |
| `Int` | Número entero (sin decimales) | `1`, `2`, `10` | la versión de una entrega |
| `Boolean` | Verdadero o falso | `true`, `false` | si una notificación fue leída |
| `DateTime` | Fecha y hora | `2026-10-11 18:30` | fechas de creación, entrega |
| `Json` | Texto JSON (objeto) | `[{"archivo": "x.pdf"}]` | los archivos de una entrega |
| `Float` | Número con decimales | `3.14`, `99.9` | (por ahora no lo usamos) |

---

## 3. CÓMO SE DEFINE UN MODELO

```prisma
model Task {
  id     String @id @default(uuid())
  titulo String
  nota   String?
}
```

Leído en español:
- `model Task` = "voy a definir una cosa llamada Task (una tarea)". Cada model se convierte en una **tabla** en PostgreSQL.
- `id String @id @default(uuid())` = "el identificador es texto, es la llave primaria, y se genera solo".
- `titulo String` = "el título es texto obligatorio".
- `nota String?` = "la nota es texto **opcional**" (el `?` permite que esté vacío).

**Regla de oro**: `String?` = opcional · `String` = obligatorio.

---

## 4. RELACIONES (cómo se conectan las tablas)

### Uno a muchos (1:N) — la más común

"Un proyecto tiene MUCHAS tareas":

```prisma
model Project {
  id     String @id @default(uuid())
  nombre String
  tasks  Task[]        // ← "muchas tareas"
}

model Task {
  id        String  @id @default(uuid())
  titulo    String
  projectId String              // ← apunta al proyecto
  project   Project @relation(fields: [projectId], references: [id])
}
```

- `Task[]` (con corchetes) = "muchos".
- `@relation(fields: [projectId], references: [id])` = "este campo apunta al id del otro modelo".

### Uno a uno (1:1)

"Una tarea tiene como máximo UN informe":

```prisma
model Report {
  taskId String? @unique   // ← @unique = uno a uno
  task   Task?   @relation(fields: [taskId], references: [id])
}
```

### Relaciones con nombre (cuando hay varias entre las mismas tablas)

Si DOS modelos se relacionan de **dos maneras distintas**, Prisma exige nombrar cada relación:

```prisma
model User {
  assignedTasks Task[] @relation("TaskAssignee")   // el asignado
  createdTasks  Task[] @relation("TaskCreator")    // el creador
}

model Task {
  assignado User? @relation("TaskAssignee", fields: [asignadoId], references: [id])
  creador   User? @relation("TaskCreator", fields: [creadorId], references: [id])
}
```

Los nombres deben **coincidir exactamente** en ambos modelos.

---

## 5. LOS NOMBRES DE RELACIÓN DE NUESTRO PROYECTO

Estos son los que vamos a usar (en inglés, sin tildes):

| Nombre | Entre | Significado |
|---|---|---|
| `"ProjectManager"` | User ↔ Project | el responsable del proyecto |
| `"TaskAssignee"` | User ↔ Task | el especialista asignado a la tarea |
| `"TaskCreator"` | User ↔ Task | quien creó la tarea |

---

## 6. COMANDOS DE PRISMA

| Comando | Qué hace |
|---|---|
| `pnpm --filter server prisma:migrate --name init` | Lee el esquema y crea/cambia las tablas en PostgreSQL (la migración) |
| `pnpm --filter server prisma:generate` | Genera el "cliente": el programa que tu código usa para consultar la BD |
| `pnpm --filter server prisma:studio` | Abre una página web para ver y editar la BD como una hoja de cálculo |
| `pnpm --filter server prisma:deploy` | Aplica migraciones pendientes (se usa en producción) |
| `pnpm --filter server prisma:migrate` | Crea una migración nueva (después de cambiar el esquema) |

**Flujo normal**:
1. Escribes modelos en `schema.prisma`
2. `prisma:migrate` → crea las tablas
3. `prisma:generate` → genera el cliente
4. `prisma:studio` → ves los datos

---

## 7. REGLAS IMPORTANTES

1. **Sin tildes ni ñ** en nombres: `contrasena` (no `contraseña`), `fechaCreacion` (no `fechaCreación`).
2. **Los nombres de relación coinciden exactamente** en ambos modelos (mayúsculas incluidas).
3. **`?` = opcional, sin `?` = obligatorio**.
4. **Un campo `Int` no acepta texto** y un `String` no acepta números — el tipo debe calzar.
5. **Las migraciones se llaman** con `--name` descriptivo: `--name init`, `--name add-reports`, etc.
6. **Después de cada cambio al esquema**: `prisma:migrate` y `prisma:generate` otra vez.

---

## 8. GLOSARIO DE PRISMA

| Palabra | Significado simple |
|---|---|
| **Model** | Una cosa que existe = una tabla (User, Task, Project) |
| **Campo (field)** | Una columna de la tabla (name, email, estado) |
| **Relación (relation)** | Cómo dos tablas se conectan entre sí |
| **Migración** | Un cambio en la estructura de las tablas (crear, modificar, borrar) |
| **Seed / Semilla** | Datos de ejemplo que se cargan en la BD |
| **Cliente de Prisma** | El programa generado que usa tu código para hacer consultas |
| **Prisma Studio** | La interfaz web para ver la BD |
| **ORM** | El traductor entre objetos de código y tablas de la BD |
| **Llave primaria (@id)** | El identificador único de cada fila |
| **Llave foránea (roleId, projectId...)** | Un campo que apunta a la llave primaria de otra tabla |
