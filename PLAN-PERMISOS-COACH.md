# Plan: que el coach vea el nombre de los alumnos de SUS clases

Estado: **solo plan**. No se programó nada, no se tocó la base, no hay migración.
Rama: `chore/expo-sdk-57`. Fecha: 2026-12-07.

## 1. Cómo funciona hoy (en simple)

### Qué permisos tiene un coach
Cada coach tiene una lista de permisos (columna `coaches.permissions`; el catálogo está en `artifacts/box-admin/src/lib/permissions.ts`). Los que importan aquí:

- `calendar_view_all`: ver las clases de todos los coaches (sin él, solo las propias).
- `bookings_manage`: crear y quitar reservas en sus propias clases.
- `members_view`: ver la lista y la ficha de los miembros del box.
- `members_edit`: editar miembros (también deja leerlos).
- `classes_create` / `classes_edit`: crear y editar clases propias.

Un coach SIEMPRE puede leer las reservas (`class_bookings`) de sus propias clases, sin ningún permiso extra. Lo que no puede leer sin `members_view` es la tabla de miembros.

### De dónde sale el "?"
Al abrir una clase, el panel pide las reservas y, pegado a cada una, el nombre del alumno (`wodplace_users(name)`). La base decide por separado si ese coach puede leer a ese alumno. La regla de `wodplace_users` dice, en simple: "el personal del box puede leer a un usuario si ese usuario es miembro del box". Para comprobarlo, la base mira la tabla de miembros (`box_members`), y esa tabla **solo se deja leer a quien tiene `members_view` o `members_edit`**.

Resultado: el coach sin ese permiso ve la reserva, pero la base le oculta al alumno, el nombre llega vacío (`null`) y el panel dibuja "?" (`class-detail.$id.tsx` líneas 248 y 461).

> Esto lo deduje leyendo las políticas reales de la base (solo lectura). **Falta confirmarlo con datos desechables dentro de una transacción con rollback** (paso 0 del orden de trabajo).

### En qué pantallas pasa
Panel (box-admin), todas las que traen el nombre pegado a otra tabla:

- Detalle de clase (`class-detail.$id.tsx`): asistentes y lista de espera. Es donde se vio el "?" (avatar y nombre vacío; además el buscador de la lista de espera usa `lib/waitlist.ts`, que cae a "Sin nombre").
- Dashboard (`dashboard.tsx`, clases de hoy con nombre y nivel): mismo problema.
- Vista rápida de clase y reservar a alguien desde el calendario: dependen de los mismos datos.
- Agregar a alguien a una clase (buscador de miembros): lee `box_members`, así que un coach sin `members_view` **no encuentra a nadie**. Es un problema parecido, pero distinto (buscar vs. mostrar); queda fuera de este plan y se anota abajo.

App del alumno (wodplace): **no se ve afectada**. Los nombres de asistentes los arma el servidor (`bookings.ts`, `attendeeNames`) con su propia conexión, no con los permisos del coach. (Confirmar en el teléfono que un coach de prueba ve los nombres.)

### Qué datos de los alumnos puede ver hoy un coach

| | Sin `members_view` | Con `members_view` |
|---|---|---|
| Nombre del alumno de su clase | **No** (sale "?") | Sí |
| Reserva (estado, asistió) de su clase | Sí | Sí |
| Correo, teléfono, fecha de nacimiento, foto, frase | No | **Sí, de todos los miembros del box** |
| Plan, próximo pago, notas, contacto de emergencia | No | **Sí, de todos** |
| PR y logros del alumno | Solo si es miembro visible (hoy no) | Sí |

Conclusión: hoy es "todo o nada". Para ver un nombre hay que darle al coach acceso a los datos personales de TODO el box. Eso es demasiado.

## 2. Qué debería ver el coach (datos mínimos)

Solo de los alumnos **inscritos o en lista de espera de SUS clases**:

- nombre
- foto (avatar) o, si no hay, las iniciales (se calculan en el panel)
- nivel (`rank`: beginner, intermediate, etc.)
- (lo que ya ve de la reserva: estado, asistió, hora de inscripción)

**Nunca**: correo, teléfono, fecha de nacimiento ni edad (menores: jamás), plan, pagos, estado de contrato, contacto de emergencia, salud, notas.

## 3. Opciones

**A. Función en la base que devuelve solo esas columnas (recomendada).** Una función `SECURITY DEFINER` que recibe las clases y devuelve (id de reserva, id de usuario, nombre, avatar, nivel) solo si quien pregunta es admin del box, super admin, o el coach dueño de esa clase.
- Pro: la regla vive en la base, vale para panel y cualquier cliente; las columnas sensibles ni siquiera salen de la base; migración chica y reversible; no cambia lo que ven los admins.
- Contra: una migración (con tu OK) y cambios en 3 o 4 consultas del panel.

**B. Servidor (api-server) con un endpoint nuevo.** El servidor verifica la sesión y devuelve los datos mínimos.
- Pro: sin migración; la app ya funciona así.
- Contra: el panel hoy habla directo con la base; habría que rehacer esa parte, duplicar la regla en código y depender de que el servidor (Render) esté arriba. Más piezas y más margen de error.

**C. Nueva política RLS sobre `wodplace_users` ("el coach lee a los alumnos de sus clases").**
- Descartada: una política RLS decide por FILA, no por columna. El coach leería correo, teléfono y fecha de nacimiento de esos alumnos. Rompe la regla de datos mínimos.

**D. Vista.** Una vista que oculte columnas. Para saltarse RLS debería correr con permisos del dueño, y esas vistas son más fáciles de abrir por error (cualquiera con acceso a la vista la consulta entera). Una función con la regla adentro es más controlable. Descartada.

**E. Darle `members_view` al coach.** Descartada: es justo la fuga que queremos evitar (ver tabla de arriba).

## 4. Recomendación: opción A

Es la única que cumple a la vez "solo nombre, foto y nivel", "solo sus clases" y "lo decide la base, no el panel". Es aditiva: no se modifica ninguna política ni tabla existente, así que no se puede romper lo que hoy funciona; si algo sale mal, se borra la función (reversa de una línea).

### Cómo se haría de forma segura

Función `public.class_roster(_session_ids text[])` (nombre tentativo):

- **Devuelve** solo: `booking_id, session_id, user_id, status, attended, created_at, name, avatar_url, rank`. Sin correo, teléfono, nacimiento ni nada del miembro.
- **Quién entra** (se decide dentro, con los ayudantes que ya existen): `user_is_box_admin_or_super_admin(box)` **o** (`my_coach_id(box)` = coach de esa clase). `my_coach_id` ya descarta coaches inactivos o removidos. Cualquier otro caso: devuelve 0 filas, sin error que revele nada.
- **No usa** `role = 'super_admin'` escrito a mano: solo los ayudantes (regla de CLAUDE.md; lo vigila `check:super-admin-inlining`).
- **`SECURITY DEFINER`: sí**, y es necesario: por definición debe leer `wodplace_users` saltándose la regla que hoy la oculta. Para que sea seguro: `SET search_path = public` (o vacío con nombres completos), la comprobación de quién es el que llama va **dentro** de la función usando `auth.uid()`, y solo trae filas de las clases pedidas.
- **Permisos de ejecución:** nace cerrada (default del proyecto). Se otorga `EXECUTE` solo a `authenticated`, nunca a `anon` ni `PUBLIC`. Hay que agregarla, con su razón, a la lista explícita de `scripts/src/check-security-definer-grants.ts`.
- **No la llama ninguna política RLS** (se llama desde el panel), así que revocar a `anon` no rompe nada (el cuidado del 2026-10-19 no aplica).
- **Menores:** no se devuelve edad ni año de nacimiento; el nombre ya lo ve hoy el personal con permiso.
- **Solo lectura.** No cambia permisos, roles ni datos.

Cambios en el panel (después de la migración): detalle de clase, dashboard, vista rápida y `lib/waitlist.ts` piden los nombres con la función en lugar del embed `wodplace_users(name)`. El admin sigue viendo lo mismo.

### ¿Hace falta migración?
Sí, **una**, solo para crear la función. Va en `supabase/migrations/` con respaldo previo y reversa en `supabase/rollbacks/` (`DROP FUNCTION`). Las demás opciones (B) no la necesitan, pero son más frágiles.

## 5. Pruebas (todo con datos desechables, en transacción con rollback; nada real cambia)

Montaje desechable: 2 boxes, admin de cada uno, 2 coaches en el box 1 (A y B, ambos SIN `members_view`), 1 coach en el box 2, 1 alumno inscrito y 1 en lista de espera en una clase de A, 1 alumno cualquiera, 1 alumno con rol de menor (comprobar que no sale edad).

| Quién consulta | Esperado |
|---|---|
| Coach A (dueño de la clase) | ve nombre, avatar y nivel de inscritos y lista de espera; **no** ve ninguna otra columna |
| Coach B (mismo box, clase ajena, sin `calendar_view_all`) | 0 filas de esa clase |
| Coach de otro box | 0 filas |
| Coach A inactivo o removido | 0 filas |
| Admin del box 1 / super admin (con aal2) | ve todo lo del box; admin del box 2: 0 filas del box 1 |
| Alumno (inscrito o no) | 0 filas |
| Sin sesión (`anon`) | no puede ni ejecutar la función |
| Lista de IDs mezclada (clase propia + ajena) | solo vuelven las propias |
| Antes/después | las políticas existentes, `members_view` y lo que ve el admin no cambian; comparar `pg_policies` antes y después |

Además: `check:super-admin-inlining`, `check:security-definer-grants`, typecheck, builds de box-admin, `check:class-cancellation` y `check:waitlist-prod` (para confirmar que nada de reservas cambió). El "?" se confirma primero en el paso 0 y se vuelve a mirar en el panel con un coach desechable al terminar.

## 6. Orden de los pasos

0. **Confirmar la causa** (solo lectura + rollback): con un coach desechable sin `members_view`, comprobar que ve la reserva pero no al alumno, y que con `members_view` lo ve. Si la causa fuera otra, este plan se corrige antes de seguir.
1. **Tu aprobación del plan** (tú decides la opción; recomiendo A).
2. **Respaldo** de la base y escribir la migración y su reversa (`supabase/rollbacks/`, mismo nombre con `.revert.sql`). Pruebas en rollback, sin aplicarla todavía.
3. **Tu OK explícito para aplicar la migración** (la base es compartida con producción). Se aplica, se vuelven a correr las pruebas de la sección 5 y los dos checks de seguridad.
4. **Panel:** cambiar las consultas del detalle de clase, dashboard, vista rápida y waitlist para usar la función. Typecheck y builds.
5. **Verificación en vivo** con un coach desechable sin `members_view`: ver nombre, avatar y nivel en sus clases, y nada en las ajenas. Capturas.
6. Commits separados (migración + checks; panel; ESTADO.md). Push solo con tu OK.

## 7. Fuera de este plan (anotado para después)

- El buscador "agregar alumno a la clase" del panel necesita leer `box_members`: un coach con `bookings_manage` pero sin `members_view` no encuentra a nadie. Se resolvería con una función de búsqueda mínima parecida. Se decide aparte.
- Decidir si "solo admins" debería poder quitar reservas (hoy el panel borra directo; ver ESTADO.md).
