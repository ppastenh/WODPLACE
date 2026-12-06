# Plan — cancelar una clase avisando a los alumnos agendados

Fecha: 2026-12-05. Rama: `chore/expo-sdk-57`. **Solo plan: no se cambió código, base de datos ni datos.** Nada de esto se programa hasta que Pía apruebe (toca base de datos, permisos y servidor).

## DECISIONES APROBADAS POR PÍA (2026-12-05) — mandan sobre el resto de este documento

Pía aprobó el plan con estas decisiones (numeración de la sección 9):
1. **A**: las reservas quedan intactas al cancelar.
2. **Sí**: se avisa también a la lista de espera, con texto propio.
3. **Sí**: "Avisar" viene marcado por defecto.
4. **Sí**: el coach cancela solo sus clases y con `classes_edit`.
5. **Sí**: "Eliminar" solo para clases sin reservas ni lista de espera.
6. **Oculta en la agenda del alumno, PERO visible como "Cancelada" en sus reservas o historial** para quien la tenía agendada: **nunca** como "confirmed" ni reservable. (Cambia la sección 2: `GET /bookings` NO oculta esas reservas, las devuelve con estado `cancelled`; la app lo dibuja como "Cancelada".)
7. **Sí**: reactivar con aviso, **salvo** que al cancelar se haya elegido "No avisar": en ese caso al reactivar tampoco se avisa. (Cambia la sección 6: la migración guarda si se avisó al cancelar, columna `cancel_notified boolean`, y `restore` la lee.)
8. **Sí**: recurrentes, solo esa fecha.
9. **Sí**: motivo opcional, máximo 140 caracteres.
10. **Sí**: ventana liviana de Inicio como paso 7, después y en `rediseno`.

**Texto del aviso (sección 3), corregido:** "Tu cupo del plan se devolvió." no vale para planes ilimitados. Se reemplaza **para todos** por "**Esta clase no se descontará de tu plan.**" (una sola frase, verdadera con cualquier plan y sin tener que consultar el plan de cada alumno). Cuerpo final para inscritos: `Se canceló tu clase de CrossFit del martes 10 a las 19:00. Esta clase no se descontará de tu plan.` La versión de lista de espera no lleva esa frase.

**Estado de avance:** paso 1 (filtros del servidor, sin migración) aprobado el 2026-12-05 y se implementa a continuación; su resultado queda en ESTADO.md. Comprobación previa de solo lectura a la base real (mismo día): sin contradicciones con este plan. Matices: las políticas reales de `class_sessions` y `class_bookings` ya usan `user_is_box_admin_or_super_admin()` (las migraciones antiguas citadas abajo están superadas por S3-B); `class_bookings.status` no tiene restricción; `wodplace_notifications` tiene RLS y 0 políticas y 0 filas; las 89 clases reales están `programada` y no hay ninguna `cancelada`.

## 0. Cómo está hoy (con archivos y líneas)

| Tema | Hoy | Dónde |
|---|---|---|
| Qué puede hacer el admin | Solo **Eliminar**: borra TODAS las reservas (también la lista de espera) y luego la clase. No avisa a nadie. | `box-admin/src/components/admin/ClassQuickView.tsx:95-107` (mutación `del`), botón `:209-217`, confirmación `:224-233` |
| Estado "cancelada" | Existe en la base (`programada`, `en_curso`, `finalizada`, `cancelada`) pero **el panel nunca lo escribe**. | `supabase/migrations/20260830190000_wodplace_admin_panel_port.sql:177` |
| Lo que ya hace el servidor con "cancelada" | `GET /class-sessions` la **oculta** (`routes/bookings.ts:134`); `POST /bookings` la rechaza con "Esta clase fue cancelada." (`:313-316`). | api-server |
| Lo que NO hace el servidor con "cancelada" | `GET /bookings` no mira el estado de la clase (`:213-247`) y traduce **cualquier** estado que no sea lista de espera como "confirmed" (`:231`). `GET /box-memberships/my-plans` cuenta reservas `inscrito` sin mirar si la clase está cancelada (`routes/boxes.ts:353-359`). `POST /bookings/cancel` no mira el estado de la clase (`:513-560`) y puede subir a alguien de la lista de espera a una clase cancelada. | api-server |
| Panel | `class-detail.$id.tsx:124-138` ya sabe dibujar "Cancelada". `dashboard.tsx:229` ya excluye canceladas del conteo. | box-admin |
| App del alumno | "Tu próxima clase" sale de `getUpcomingBooked` (`context/BookingContext.tsx:165-168`), que parte de `GET /class-sessions`: **como el servidor oculta las canceladas, una clase cancelada hoy no puede salir de próxima clase**. Es una protección que hay que conservar (y probar). | wodplace |
| Notificaciones | Tabla `wodplace_notifications` (id, user_id, title, body, created_at, read_at, box_id). Sin tipo. Tiene RLS activado y **sin ninguna política** (`20261013100000_enable_rls_on_unprotected_tables.sql:40`): el panel NO puede insertar ahí; solo el servidor (service role). | `lib/db/src/schema/wodplace.ts:489-515`, `routes/notifications.ts` |
| Clases repetidas | "Repetir semanalmente" crea N filas independientes en `class_sessions` (hasta N semanas), sin vínculo entre ellas. | `box-admin/.../classes.tsx:581-636` |
| Permisos de clases | Admin del box y super_admin: todo. Coach: crear/editar/borrar SOLO sus clases y con el permiso `classes_create`/`classes_edit`. | `20261001130000_coach_classes_members_edit_enforcement.sql:53-95` |
| Teléfono | La app NO envía notificaciones push; el aviso solo se ve dentro de la app. | — |

## 1. Decisión de fondo: cancelar ≠ eliminar

**Cancelar** = la clase queda en la base con estado `cancelada`, sus reservas **no se tocan**, y se avisa. **Eliminar** = borrar la fila (queda para errores).

Recomendación (opción A): **no tocar las reservas** al cancelar.
- Ventaja: el historial se conserva y **deshacer** una cancelación es solo volver el estado a `programada`; reservas y lista de espera vuelven solas.
- Costo: toda consulta que cuente o muestre reservas debe ignorar las de clases canceladas. Hoy faltan 3 (tabla de arriba); se arreglan con un filtro `cs.status <> 'cancelada'` y quedan cubiertas por la matriz de pruebas.
- Opción B (descartada): pasar las reservas a un estado "clase_cancelada". Deshacer sería más difícil y `GET /bookings` hoy lo mostraría como "confirmed" (`:231`).

### Lo que pasa con cada cosa (opción A)
- **Reservas confirmadas**: quedan como están; la clase deja de verse para el alumno y su reserva deja de contar.
- **Lista de espera**: igual, queda intacta y NO sube nadie. Se les avisa también (propuesta: sí, con texto distinto: "Se canceló la clase en la que estabas en lista de espera…").
- **Clase descontada del plan**: se devuelve sola, porque el cupo del plan se calcula contando reservas (`lib/planPeriodStats.ts`), no con un contador. **Hoy NO es cierto para una clase cancelada** (falta el filtro de `boxes.ts:353-359`); es el paso 1 del orden de trabajo. Confirmado también: una clase cancelada no cuenta como realizada ni como reservada.
- **Deshacer**: botón "Reactivar clase" (solo si la clase aún no terminó): vuelve a `programada`, las reservas reaparecen y los alumnos reciben un aviso "La clase se reactivó". Ver sección 5.

### "Eliminar" vs "Cancelar" en el panel
- Botón principal: **Cancelar clase** (naranja, con ícono de aviso). Solo si la clase NO terminó.
- **Eliminar** queda, pero solo para clases **sin ninguna reserva ni lista de espera** (creadas por error). Con alumnos agendados el botón no aparece y un texto explica: "Para quitar esta clase, cancélala."
- Distinción visual (diseño, después): "Cancelar" lleva el color de advertencia; "Eliminar" el rojo destructivo y va separado. Textos de confirmación distintos.

## 2. Dónde se ve una clase cancelada

| Lugar | Qué se ve | Cambio |
|---|---|---|
| Calendario del alumno | **Se oculta** (como hoy). Alternativa: mostrarla tachada con la etiqueta "Cancelada". Recomiendo ocultarla y que el aviso explique; así no hay riesgo de que alguien intente reservar. | Ninguno (ya filtra); queda con prueba. |
| Tarjeta "Tu próxima clase" de Inicio | **Nunca** una cancelada. Hoy está protegido por el filtro del servidor. | Prueba específica, sin cambio de código. |
| Historial del alumno | Solo cuenta lo realizado: una cancelada no es "clase realizada". Si hay una lista de historial, no la incluye. | Filtro en `GET /bookings` (o en quien la consuma). |
| Panel: calendario y detalle | Se ve con la etiqueta "Cancelada" y gris (el detalle ya la dibuja). Asistentes: lista visible solo para consulta, sin tomar asistencia ni agregar gente. | Calendario y vista rápida; el servidor rechaza reservar. |
| Panel: dashboard | Ya excluye canceladas. | Ninguno. |

## 3. El aviso

**Texto propuesto** (se arma en el servidor con la fecha/hora de Chile, nunca con la hora del dispositivo):
- Título: `Se canceló tu clase`
- Cuerpo: `Se canceló tu clase de CrossFit del martes 10 a las 19:00. Tu cupo del plan se devolvió.` (versión lista de espera: `Se canceló la clase de CrossFit del martes 10 a las 19:00, en la que estabas en lista de espera.`)
- Si el admin escribe un motivo (campo opcional, máx. 140 caracteres), se agrega: `Motivo: …`.

**Dónde lo ve el alumno**
1. Campana de notificaciones (hoy). Funciona ya, solo falta crearlo.
2. Recomendación: además, **ventana liviana en Inicio** (Nivel 2 del diagnóstico: informativa, SIN "¿Ya leíste este aviso?") con "Entendido" y "Ver Agenda". No usa la ventana de avisos importantes: esa es para lo que el box escribe y exige confirmación; esta es del sistema. Es trabajo de diseño y toca Inicio (aprobación aparte, ver sección 8).
3. Push al teléfono: **no existe todavía**; queda fuera. Cuando exista, esta notificación ya trae su tipo y puede engancharse.

**Cómo se marca visto**: igual que hoy, `read_at` en el servidor (`POST /notifications/:id/read`, `routes/notifications.ts:49`). La ventana de Inicio se muestra mientras exista una notificación `class_cancelled` sin leer y de una clase todavía futura.

**Cambio de base de datos** (la tabla no guarda tipo):
```sql
alter table public.wodplace_notifications
  add column if not exists kind text not null default 'general',
  add column if not exists session_id text null;
create index if not exists wodplace_notifications_user_kind_idx
  on public.wodplace_notifications (user_id, kind) where read_at is null;
```
`kind`: `general` (todo lo de hoy), `class_cancelled`, `class_restored`. Sin política nueva: la tabla sigue con RLS y sin acceso directo; solo escribe el servidor. El esquema de Drizzle debe declarar las dos columnas (regla de CLAUDE.md). Reversa: `drop index …; alter table … drop column session_id, drop column kind;`.

## 4. Quién puede cancelar y cómo se protege

- **Dueño/admin del box y super_admin**: pueden cancelar cualquier clase de su box.
- **Coach**: solo SUS clases y con el permiso `classes_edit` (misma regla que editar). Recomendación: sí, porque ya puede eliminarlas; cancelar es más suave. Decisión de Pía.
- **Alumno**: nunca. No hay ruta ni política para él; las pruebas lo comprueban.
- **Ruta nueva en el servidor** (no escribir desde el panel): `POST /class-sessions/:id/cancel` con cuerpo `{ notify: boolean, reason?: string }` y `POST /class-sessions/:id/restore`. El servidor, en UNA transacción: verifica sesión y rol/permiso con `panelAccess.ts` (nunca confía en el box que mande el cliente), bloquea la clase, cambia estado, guarda auditoría y crea los avisos. Si algo falla, no queda nada a medias. Esto cierra el hueco de que el panel escriba el estado directo por RLS sin avisar.
- **Auditoría**: columnas nuevas en `class_sessions`: `cancelled_at timestamptz`, `cancelled_by uuid`, `cancel_reason text`. Se llenan solo en la ruta. Además, un disparador (`trigger`) en la base que, si alguien cambia `status` a `cancelada` por RLS directo, también estampe `cancelled_at/by` desde `auth.uid()` (así ningún camino queda sin rastro).
- **RLS**: no cambia ninguna política existente. Las columnas nuevas heredan las de `class_sessions`. Cualquier función nueva `SECURITY DEFINER` (el disparador) nace sin `EXECUTE` para `anon`/`authenticated`; y antes del commit se corren `check:super-admin-inlining` y `check:security-definer-grants` (CLAUDE.md).
- **Lo que no se puede filtrar**: el aviso de un alumno lo crea el servidor solo para alumnos con reserva en ESA clase y en ESE box; un alumno no puede crear avisos para otros.

## 5. Casos borde

| Caso | Decisión propuesta |
|---|---|
| Clase que ya empezó pero no terminó | Se puede cancelar (el coach no llegó, corte de luz). Aviso igual. |
| Clase que ya terminó | **No** se puede cancelar (409 `SESSION_ENDED`): ya hay asistencia e historial. Si fue un error, se elimina solo si no tiene reservas; si las tiene, se deja. |
| Recurrentes | Cada fecha es una fila suelta (no hay serie). Fase 1: se cancela **solo esa fecha**. Fase 2 (opcional): "cancelar esta y las siguientes del mismo día y hora", agrupando por nombre+día+hora; se deja para después. |
| Cancelar dos veces | Idempotente: la segunda llamada responde 200 sin crear avisos duplicados (se mira el estado dentro de la transacción). |
| Deshacer | `restore` solo si la clase aún no terminó; vuelve a `programada`, limpia `cancelled_*`, avisa "La clase se reactivó" (`class_restored`). Si en el intertanto un alumno se quedó sin cupo en su plan, el servidor lo informa a la admin en la respuesta, no lo borra. |
| Alguien reserva justo mientras se cancela | `POST /bookings` ya toma `pg_advisory_xact_lock` por clase (`bookings.ts:334`); la cancelación toma el mismo candado y mira el estado dentro de la transacción. Quien llega después recibe "Esta clase fue cancelada." (`:313`). Una reserva que entró un instante antes queda incluida y recibe aviso. |
| Alumno cancela su reserva en una clase ya cancelada | Hoy subiría a alguien de la lista de espera. Se agrega: si la clase está cancelada, responde 200 sin promover ni avisar. |
| Menores | El aviso sale a la cuenta que reservó (la del menor o su apoderado según hoy). El texto **nunca** incluye edad ni año de nacimiento. |
| Varios boxes | Todo se filtra por `box_id` del servidor; un admin de otro box recibe 403/404 (prueba obligatoria). El aviso lleva el `box_id` de la clase. |
| Sin alumnos agendados | El panel no pregunta nada y cancela directo (o ofrece eliminar). |
| Admin dice "No avisar" | Se cancela igual (reservas intactas, plan devuelto) y no se crean avisos; queda registrado `notify=false` en la auditoría. Advertencia en el panel: "Los alumnos verán que la clase desapareció sin explicación." |

## 6. Cambios por parte (con reversa)

**Base de datos** — migración nueva `supabase/migrations/2026120X…_class_cancellation.sql` (aplicable y reversible):
1. `class_sessions`: `cancelled_at`, `cancelled_by`, `cancel_reason` (todas nulas por defecto).
2. `wodplace_notifications`: `kind`, `session_id` + índice parcial (sección 3).
3. Disparador de auditoría (opcional, ver sección 4).
Reversa: archivo `…_down.sql` con los `drop`, probado en un esquema de prueba antes de tocar la base real (la base es **una sola** compartida con producción).

**Servidor** (`api-server`):
- `routes/bookings.ts`: filtro de clases canceladas en `GET /bookings`, y en `POST /bookings/cancel` no promover en una cancelada.
- `routes/boxes.ts:353-359` (`my-plans`): `AND cs.status <> 'cancelada'`.
- Ruta nueva `classSessions` (cancel/restore) con transacción, candado, auditoría y avisos.
- Esquema Drizzle y OpenAPI al día (dos columnas de notificaciones). El cliente generado (`lib/api-client-react`) se regenera con el comando de siempre.

**Panel** (`box-admin`): `ClassQuickView.tsx` (botón Cancelar clase, diálogo con la pregunta, Eliminar solo sin reservas), `classes.tsx` (etiqueta "Cancelada"), `class-detail.$id.tsx` (bloquear acciones). Textos y estilo: ver sección 8.

**App** (`wodplace`): mostrar la notificación `class_cancelled` (campana ya funciona) y, después, la ventana liviana de Inicio. No cambia nada más.

## 7. Matriz de pruebas (resultados esperados escritos antes)

Todo con **cuentas, box y clases desechables** creados por el propio script (nunca cuentas ni datos reales; nunca tokens de cuentas de Pía), dentro de un script `check:class-cancellation` (misma forma que `check:booking-notifications`: crea, prueba por la API como la app, y limpia). Las pruebas de permisos usan transacciones con rollback.

| # | Prueba | Resultado esperado |
|---|---|---|
| 1 | Cancelar clase con 3 inscritos + 1 en espera, `notify=true` | 200; clase `cancelada`; 4 notificaciones `class_cancelled` (3 con texto de inscrito, 1 de espera), cada una con `box_id` y `session_id` de la clase; `cancelled_by` y `cancelled_at` llenos |
| 2 | Misma, `notify=false` | 200; 0 notificaciones; auditoría con `notify=false` |
| 3 | Clase sin agendados | 200 sin notificaciones; el panel no hace la pregunta (prueba de panel) |
| 4 | Plan por cantidad (3 clases/período), 1 reserva en la clase cancelada | `my-plans`: reservadas baja en 1, restantes sube en 1; realizadas no cambia |
| 5 | Plan ilimitado | Reservadas baja en 1 |
| 6 | `GET /class-sessions` del alumno | La clase cancelada no aparece |
| 7 | "Próxima clase" (`getUpcomingBooked` con esos datos) | Salta a la siguiente; nunca la cancelada |
| 8 | `GET /bookings` del alumno | No devuelve la reserva de la cancelada (o la marca claramente; nunca "confirmed") |
| 9 | `POST /bookings` a clase cancelada | 400 "Esta clase fue cancelada." |
| 10 | Alumno cancela su reserva en clase cancelada | 200, sin promover a nadie, sin avisos |
| 11 | Cancelar dos veces | Segunda: 200, 0 avisos nuevos |
| 12 | Cancelar clase ya terminada | 409 `SESSION_ENDED`; nada cambia |
| 13 | Cancelar clase en curso | 200 |
| 14 | Reactivar | Estado `programada`; reservas intactas; plan vuelve a descontar; aviso `class_restored` |
| 15 | Alumno intenta cancelar o reactivar | 403; 0 cambios |
| 16 | Admin de OTRO box | 403/404; 0 cambios |
| 17 | Coach con permiso, clase propia / ajena / sin permiso | Propia: 200. Ajena: 403. Sin `classes_edit`: 403 |
| 18 | Sin sesión / sesión de otro usuario | 401/403 |
| 19 | Reservar y cancelar a la vez (dos peticiones simultáneas) | Ninguna reserva queda "inscrita" sin aviso ni se pierde un aviso; sin errores 500 |
| 20 | Alumno de otro box mira notificaciones | No ve ninguna de estas |
| 21 | Notificación leída | `POST /notifications/:id/read` guarda `read_at` en el servidor |
| 22 | Menor de edad | Texto sin edad ni año; apoderado/cuenta correcta recibe el aviso |
| 23 | Eliminar con reservas (panel) | El botón no aparece; por RLS directa, el servidor/panel no borra reservas sin aviso |
| 24 | Eliminar clase sin reservas | Funciona como hoy |
| 25 | Esquema Drizzle vs `information_schema` | Todas las columnas NOT NULL sin default declaradas |
| 26 | Migración y reversa | Aplica y revierte limpio en el esquema de prueba |
| 27 | Limpieza | 0 filas de prueba en `class_sessions`, `class_bookings`, `wodplace_notifications`, usuarios, boxes y roles; conteos reales idénticos a los de antes |

Revisiones previas a cada commit (CLAUDE.md): typecheck, `check:super-admin-inlining`, `check:security-definer-grants` (si hay migración), `check:booking-notifications` (se toca `bookings.ts`/notificaciones/`my-plans`), y el check nuevo. **Lo que estas pruebas no cubren**: cómo se dibuja en el teléfono real → checklist de teléfono con la línea fija de Comunidad no aplica; llevará "la clase cancelada no aparece como próxima clase ni en la agenda, y la campana muestra el aviso".

## 8. Orden de implementación (pasos chicos, cada uno con su commit y su prueba)

| Paso | Qué | Prueba | Tipo |
|---|---|---|---|
| 1 | Filtros del servidor: `my-plans`, `GET /bookings`, no promover en cancelada. Sin migración. | Pruebas 4-10 contra datos desechables | Servidor |
| 2 | Migración (columnas de auditoría y de notificaciones) + esquema Drizzle + OpenAPI; reversa probada | 25, 26 | Base |
| 3 | Rutas `cancel` y `restore` con transacción, permisos y avisos | 1-3, 11-22 | Servidor |
| 4 | Script `check:class-cancellation` y su paso en CLAUDE.md (con tu OK) | Matriz completa + 27 | Pruebas |
| 5 | Panel: botón Cancelar, pregunta de avisar, Eliminar solo sin reservas, etiqueta "Cancelada" (funcional, estilo actual) | 23, 24 + prueba manual con clase desechable | Panel |
| 6 | App: la campana ya muestra `class_cancelled`; textos finales | Teléfono | App (mínimo) |
| 7 | **Diseño** (después, con el estilo nuevo, en `rediseno`): diálogo de cancelar del panel (a revisar con Pía), ventana liviana de Inicio "Se canceló tu clase" con "Entendido" / "Ver Agenda". El Inicio real y `app/home.tsx` requieren tu aprobación explícita de esa ruta. | Pruebas de diseño | Diseño |

Pasos 1-4 son seguridad/servidor (esta rama); 5 es panel (esta rama); 7 es diseño (otra rama). Cada commit con su descripción completa; sin push hasta tu orden. Nada de lo anterior despliega solo hasta que tú empujes `chore/expo-sdk-57`, y la migración se aplica a la base real (compartida): solo con tu OK en el momento.

## 9. Estimación y decisiones que necesito de Pía

**Estimación**: 4 a 5 sesiones — (1) pasos 1-2, (2) paso 3, (3) pasos 4-5, (4) paso 6 + checklist de teléfono, (5) diseño (paso 7), aparte y en otra rama.

| # | Decisión | Mi recomendación |
|---|---|---|
| 1 | Cancelar deja las reservas intactas (A) o las pasa a otro estado (B) | **A**: se puede deshacer y conserva historial |
| 2 | ¿Se avisa también a la lista de espera? | **Sí**, con texto propio |
| 3 | ¿"Avisar" viene marcado por defecto? | **Sí** (como pediste) |
| 4 | ¿Coach puede cancelar sus clases? | **Sí**, solo las suyas y con `classes_edit` |
| 5 | ¿"Eliminar" queda solo para clases sin reservas? | **Sí** |
| 6 | Clase cancelada en la agenda del alumno: ¿oculta o tachada con "Cancelada"? | **Oculta** |
| 7 | ¿Se permite deshacer (reactivar) con aviso? | **Sí** |
| 8 | Recurrentes: ¿solo esa fecha ahora y "esta y las siguientes" después? | **Sí** |
| 9 | ¿Campo opcional "motivo" en el diálogo? | **Sí**, máx. 140 caracteres |
| 10 | ¿Ventana liviana en Inicio además de la campana? | **Sí**, pero como paso 7 y después |

## 10. Riesgos y lo que este plan NO verificó

- No se probó nada contra la base real: todo lo anterior sale de leer el código y las migraciones. Antes de programar hay que confirmar con `information_schema` y `pg_policies` el estado real de `class_sessions`, `class_bookings` (no vi una restricción sobre sus valores de `status`) y `wodplace_notifications`.
- No revisé si `box-admin` tiene otras pantallas que cuenten reservas (p. ej. reportes, asistencia, ficha del alumno) sin excluir canceladas: es parte del paso 1 (búsqueda sistemática de `class_bookings`).
- Push al teléfono: no existe; el aviso depende de que el alumno abra la app.
- Pendiente de decidir cómo se ve en el panel una clase cancelada que ya tenía asistencia marcada (no debería ocurrir: solo se cancelan clases no terminadas).

## 11. Paso 1 hecho (2026-12-05, commit 5e04832) y lista para el paso 5 (panel)

**Hecho en el servidor, sin migración:** `my-plans` (`routes/boxes.ts`), tope del plan y tope diario de `POST /bookings`, `GET /bookings` (devuelve `cancelled`), `POST /bookings/cancel` (no promueve en clase cancelada) y logros (`lib/achievements/evaluate.ts`). Pruebas 4 a 10 en `pnpm --filter @workspace/scripts check:class-cancellation` (22 de 22; contra el código anterior fallaban 10).

**Decisión tomada en el paso 1:** si alguien cancela su propia reserva en una clase ya cancelada, la reserva se borra como siempre (fue su acción explícita) pero no sube nadie de la lista de espera y no se avisa.

**Hallazgo: la app del alumno hoy NO usa `GET /bookings`** (su agenda sale de `GET /class-sessions`, que oculta las canceladas). Para que quien tenía la clase agendada la vea como "Cancelada" en sus reservas o historial (decisión 6) hay que construir esa pantalla o lista en la app: queda para el paso 6/7.

**Búsqueda sistemática de `class_bookings` y `class_sessions` — servidor (corregido en el paso 1):** `boxes.ts:353`, `bookings.ts` tope diario (~:371), tope del plan (~:416), `GET /bookings` (~:224), `POST /bookings/cancel` (~:551-590), `achievements/evaluate.ts:62`. Sin cambios necesarios: `GET /class-sessions` (`bookings.ts:134`, ya oculta canceladas), `describeSession`, `positionFor`.

**Panel (box-admin): NO corregido, para el paso 5**
| Archivo y línea | Qué cuenta o muestra hoy | Qué falta |
|---|---|---|
| `routes/_authenticated/_admin/classes.tsx:304, 305, 340, 394, 521, 530, 531` | Inscritos y asistentes de cada clase salen de `class_bookings` | En una clase cancelada, mostrar la etiqueta "Cancelada" y no presentar sus reservas como cupo ocupado |
| `routes/_authenticated/_admin/dashboard.tsx:40` | Cantidad de "clases de hoy" no excluye canceladas | `.neq("status","cancelada")` |
| `dashboard.tsx:118-130` y `:172-181` | Lista "mis clases de hoy" (admin y coach) y sus reservas no excluyen canceladas | Excluir canceladas o marcarlas |
| `dashboard.tsx:225-241` | Ya excluye canceladas (`:229`); revisar que sus reservas queden coherentes | Solo revisar |
| `lib/planLimit.ts:44-58` | Tope del plan al agendar a mano desde el panel: cuenta clases sin excluir canceladas | `.neq("status","cancelada")` en la consulta de sesiones |
| `lib/upcomingBookings.ts:28-43` | "Próximas clases" de un alumno en su ficha incluye canceladas | Excluirlas o mostrarlas como "Cancelada" |
| `components/admin/BookClassSheet.tsx:55-88` | Clases que el staff puede elegir para agendar a un alumno | No ofrecer clases canceladas |
| `components/admin/ClassQuickView.tsx:95-107, 245` | Eliminar borra reservas sin avisar; el conteo de reservas decide si se puede eliminar | Cambio principal del paso 5 (Cancelar clase; Eliminar solo sin reservas ni lista de espera) |
| `routes/_authenticated/_admin/class-detail.$id.tsx:63-100, 347-360` | Asistentes, quitar y agregar alumnos | Bloquear agregar/quitar/marcar asistencia en una clase cancelada |
| `routes/_authenticated/_admin/member-detail.$id.tsx:410` | Quitar una reserva desde la ficha | Revisar que no ofrezca acciones sobre clases canceladas |

El panel escribe directo a Supabase por RLS (no pasa por el servidor), así que estos filtros se hacen en las consultas del propio panel.
