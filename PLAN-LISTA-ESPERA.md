# PLAN: lista de espera de clases

Rama: `chore/expo-sdk-57`. Fecha: 2026-12-06 (decisiones aprobadas el mismo día, ver abajo). **Sin migraciones; la base solo se tocó con datos desechables, ya limpiados.** Todo lo de la sección 1 se leyó del código (`artifacts/api-server/src/routes/bookings.ts`, `lib/classCancellation.ts`, el panel `box-admin` y la app `wodplace`); no se probó contra la base.

Reglas que mandan: la base es una sola y compartida con producción; las pruebas solo con datos desechables; ninguna migración sin el OK de Pía; nada de commit de código sin su aprobación.

---

## DECISIONES APROBADAS POR PÍA (2026-12-06) — mandan sobre el resto de este documento

1. **Opción A, inscripción directa.** (La opción B queda descartada; no hace falta migración para lo aprobado.)
2. **Aviso a quien se salta por no tener clases en su plan: SÍ**, y **conserva su lugar** en la lista (D1 y D2 tal como están más abajo).
3. **Nadie sube con menos de 1 hora para empezar la clase** (D5 recomendada, aprobada). Dentro de la última hora el cupo queda libre y el administrador decide.
4. No aplica (era solo de la opción B).
5. **No se avisa, por ahora, a quien el administrador saca** de una clase.
6. **Pasos opcionales después.** La migración que cierra el borrado directo del panel **solo con tu OK** explícito y con respaldo previo.

**Se agregan a lo aprobado (pedido de Pía, 2026-12-06):**
- **D8. Clase sobrevendida: no sube nadie hasta que haya cupo real.** Si hay más inscritos que el aforo (por ejemplo el administrador agregó un sobrecupo), una cancelación o un "quitar" **no sube a nadie** mientras los inscritos sigan siendo `aforo` o más. Sube solo cuando `inscritos < aforo`.
- **D9. Si el administrador sube el aforo, suben de la lista los que quepan**, con **exactamente las mismas reglas** (en orden de llegada, saltando a quien no tiene clases o no está activo, nada dentro de la última hora, nada en clases canceladas o terminadas). Esto **ya no es un paso opcional**: se hace con la misma función que usan cancelar y quitar, que siempre llena **todos** los cupos reales libres (uno, o varios si se subió el aforo en más de uno). La parte del panel (avisar al servidor al guardar el aforo) queda para el paso del panel.
- **"Activo" se define con `box_members.status = 'activo'`** (ver la verificación de abajo). Quien está pausado, suspendido, vencido o bloqueado se salta **sin aviso** y conserva su lugar (el aviso de D2 es solo para quien no tiene clases en el plan).

### Verificado antes de implementar (2026-12-06, solo lectura y datos desechables, limpieza a 0 restos)

- **Valores de `box_members.status`:** la base solo acepta cinco (restricción `box_members_status_check`): `activo`, `pausado`, `suspendido`, `vencido`, `bloqueado`. Hoy los datos reales usan solo `activo` (3 filas). Antes de esta tarea, ni reservar ni entrar a la lista miraban ese estado.
- **Borrado del panel y RLS (confirmado):** con cuentas desechables y el mismo camino del panel (sesión real + PostgREST): el **administrador** del box borra la reserva (1 fila); el **coach con permiso de reservas en su propia clase** también (1 fila); el coach en clase **ajena**, el coach **sin** permiso de reservas, el **alumno** y el **administrador de otro box** borran 0 filas (sin error: RLS las oculta). Es decir, hoy el panel sigue pudiendo borrar directo sin pasar por el servidor, tal como se describe en la sección 1. Importante para la ruta nueva: el permiso de un coach para quitar reservas es **`bookings_manage`** (no `classes_edit`, que es el de cancelar clases), así que la ruta nueva usa ese.
- **La app actual con el tipo de aviso nuevo:** el cliente (`wodplace`) no valida la respuesta con esquemas; solo compara `kind === 'class_cancelled'` para su ventana, así que un tipo desconocido se ve en la campana como un aviso normal y la lista nunca se cae (se agregó una prueba de eso en `test:cancellation-notices`). **Lo que sí se rompería es el servidor**: `GET /notifications` valida el tipo contra una lista fija y devolvería error 500 a quien tenga un aviso de tipo nuevo; por eso, en el servidor, el tipo nuevo se agrega a esa lista **antes** de crear el primer aviso, y hay prueba de ello.
- **Límite de esta verificación:** se probó el código actual de la app, no una versión instalada antigua en un teléfono (no hay forma de hacerlo desde aquí).

---

## 1. Cómo funciona HOY (lenguaje simple)

**Entrar a la lista.** Cuando una clase está llena, el botón de la app pasa a "Lista de espera". La lista admite **hasta 5 personas** y cada una ocupa un lugar por orden de llegada. Entrar a la lista cuenta como "una acción del día" (solo una clase o lista de espera por día) y exige tener clases disponibles en el plan (igual que reservar). La app avisa: *"Estás en la lista de espera — Te avisaremos automáticamente si se libera un cupo. La lista admite hasta 5 alumnos."* Si ya hay 5: *"Lista de espera llena — Ya hay 5 alumnos esperando esta clase."*

**Cuándo sube alguien.** Hoy sube alguien en **un solo caso**: cuando una persona **inscrita se cancela sola desde la app**. En ese momento el servidor toma a la primera de la lista (la que llegó antes) y la pasa a "inscrita" **directamente**: no se le ofrece nada, no tiene que aceptar, queda inscrita sola.

**El aviso que recibe** (queda en la campana de notificaciones de la app; **no hay notificación al teléfono**, solo aparece al abrir la app):
- Título: **¡Tu clase se agendó!**
- Texto: **Se liberó un cupo en {clase} del {día}/{mes} a las {hora}. Ya estás agendado.**

**Qué pasa si a la persona no le quedan clases en el plan.** **Nada lo revisa.** El servidor sube a la primera de la lista sin mirar su plan. Como la clase pasa a "inscrita", se le cuenta como usada y puede quedar sobre el tope de su plan (el tope solo se revisa al reservar o al entrar a la lista, no al subir). Tampoco se revisa que la persona siga activa en el box.

**Qué pasa cuando el administrador saca a alguien desde el panel.** **No sube nadie.** El panel borra la fila directamente en la base (no pasa por el servidor), sin avisar a nadie y sin mover la lista. El cupo queda libre, la lista sigue esperando y la única forma de llenarlo es que el administrador agregue a alguien a mano con "Agregar miembro". Los comentarios del propio código del panel lo dicen así a propósito.

**Qué pasa si la clase empieza pronto.** El servidor **no tiene ningún corte**: sube al siguiente aunque falten 5 minutos o la clase ya haya empezado (solo se bloquea si la clase ya terminó). El corte de "1 hora antes" existe **solo en la app** para cancelar. Resultado: una persona puede quedar inscrita 10 minutos antes de la clase, solo con un aviso en la campana que quizá no vea, y la app ya no le deja cancelar (menos de 1 hora).

**Qué pasa si la clase se cancela con gente en espera.** La clase se marca "cancelada" y **nadie sube** (el servidor lo cuida con el mismo candado). La gente en espera recibe: **Se canceló una clase — Se canceló la clase de {clase} del {día} a las {hora}, en la que estabas en lista de espera.{motivo}**. Las filas de la lista **se conservan**: si la clase se reactiva, reciben *"La clase de … se reactivó. Sigues en la lista de espera."* y todo sigue igual.

**Otros detalles encontrados al leer el código (afectan al plan):**
1. **El cupo no se revisa al subir.** Si el administrador agregó un "sobrecupo" (hay más inscritos que el aforo) y alguien se cancela, igual sube uno de la lista aunque la clase siga llena. Hoy sube siempre, sin comparar con el aforo.
2. **Si el administrador sube el aforo** de una clase (por ejemplo de 10 a 12), no sube nadie de la lista: los cupos nuevos quedan libres con gente esperando.
3. **El administrador puede agregar a alguien a la lista** desde el panel (escribe directo en la base): eso se salta el tope de 5 y el chequeo del plan (el panel solo pregunta "¿seguro?").
4. **El tope del plan se calcula por el período vigente de la persona**, no por el período de la fecha de la clase (por ejemplo, una clase del mes siguiente igual se cuenta contra el período actual). Es una regla que ya existe al reservar; este plan **no la cambia** (ver riesgo R8).

---

## 2. Lo que se propone

### 2.1 Decisiones de comportamiento (con mi recomendación)

**D1. Tope del plan: saltar a quien no tiene clases y pasar al siguiente.** Al liberarse un cupo, el servidor recorre la lista **en orden** y sube a la **primera persona que cumpla**: (a) sigue activa en el box, (b) le quedan clases en su plan (misma cuenta que al reservar), (c) la clase no está cancelada. A quien se salta **no se le quita su lugar** en la lista.
*Recomendación: sí, tal cual. Por qué:* hoy puede dejar a alguien pasado de su plan sin que nadie lo decida; con el salto, el cupo no queda perdido y se respeta lo que el plan dice al reservar. Se mantiene el lugar de quien se salta para no castigarla si la regla cambia (renueva el plan, el box le suma clases).

**D2. Aviso a quien se salta.** *Recomendación: sí, un aviso corto y solo la primera vez por clase:* **"Había un cupo, pero tu plan no tiene clases" — "Se liberó un cupo en {clase} del {fecha} a las {hora}, pero ya usaste todas las clases de tu plan en este período, así que pasamos al siguiente. Sigues en la lista de espera."** *Por qué:* sin aviso la persona cree que "no hubo cupo" o que el sistema falló; con el aviso sabe qué pasó y puede hablar con el box. (Si prefieres menos avisos, se puede quitar sin tocar nada más.)

**D3. Subir al siguiente cuando el administrador saca a alguien.** El panel dejará de borrar directo y llamará a una **ruta nueva del servidor** que hace lo mismo que la cancelación propia: borra la reserva y sube al siguiente que cumpla (D1). Aplica **solo si la persona sacada estaba inscrita** (si estaba en la lista, solo se borra). Con sus mismos permisos de hoy (administrador, dueña, coach en su propia clase con permiso).
*Recomendación: sí. Por qué:* es el hueco más grande de hoy (un cupo vacío con gente esperando). Hacerlo en el servidor y no en la base permite revisar el plan, el aforo y mandar el aviso en el mismo candado que ya protege las reservas. El panel mostrará, antes de confirmar, una línea del tipo *"Al quitar a Ana, subirá Pedro de la lista de espera"* (o *"no hay nadie que cumpla"*).

**D4. Subir solo si hay cupo de verdad.** Antes de subir se compara inscritos con el aforo; si la clase sigue llena (sobrecupo), **no sube nadie**. Y si el administrador **sube el aforo** o aparece más de un cupo libre, se sube a tantos como cupos reales haya.
*Recomendación: sí* (corrige el detalle 1). **Actualización (D8 y D9, aprobadas):** con sobrevendida no sube nadie hasta que haya cupo real, y si el administrador sube el aforo suben los que quepan (el detalle 2 ya no es opcional).

**D5. Si la clase empieza pronto.** *Recomendación: sube hasta **1 hora antes** del inicio (el mismo corte que ya existe para cancelar en la app). Dentro de la última hora no sube nadie automáticamente: el cupo queda libre y el administrador decide.* *Por qué:* si sube a alguien con menos de una hora, la app ya no le deja cancelar y puede no enterarse (el aviso es solo dentro de la app, no llega al teléfono) y quedar como "ausente". El administrador sí puede agregar a mano, con la lista a la vista. **Aprobado por Pía (decisión 3).**

**D6. Texto del aviso, más claro.** Hoy: *"¡Tu clase se agendó! — Se liberó un cupo en {clase} del {dd}/{mm} a las {hh:mm}. Ya estás agendado."* No dice que **se descuenta del plan** ni cómo salirse. Propuesta:
- **Título:** `Te inscribimos en una clase`
- **Texto:** `Se liberó un cupo y quedaste inscrito en {clase} del {fecha} a las {hora}. Esta clase cuenta en tu plan. Si no puedes ir, cancela tu reserva en Agenda hasta 1 hora antes.`
- La fecha usa el mismo formato de los avisos de cancelación (`when()`), para que todos los avisos digan la fecha igual.
*Por qué:* una persona que no pidió la clase en ese momento necesita saber (1) que quedó inscrita, (2) que gasta una clase de su plan, (3) cómo deshacerlo.

**D7. Ventana "Te inscribimos en…" en Inicio.** Una ventana más de Inicio, con el mismo mecanismo de la de cancelación: el servidor guarda el aviso con un tipo nuevo (`waitlist_promoted`, más el id de la clase) y la app la muestra **mientras exista un aviso de ese tipo sin leer cuya clase todavía no terminó**; "Entendido" lo marca leído en el servidor (igual que hoy). **Orden y regla de "nunca dos a la vez":** primero la ventana de **aviso importante**, después la de **clase cancelada**, y por último la de **"Te inscribimos en…"**; solo se muestra la primera que corresponda, y la siguiente aparece al cerrarse la anterior (se reutiliza la regla que ya existe para que nunca haya dos). El aviso fijo de Inicio (franja) no es una ventana y sigue como está.
Contenido: título "Te inscribimos en una clase", nombre, fecha y hora de la clase, la frase "Esta clase cuenta en tu plan" y dos botones: **"Entendido"** y **"Ver mi agenda"**; sin botón de cancelar dentro de la ventana (para cancelar se usa Agenda, que ya tiene el corte de 1 hora).
*Recomendación: sí.* Es lo que resuelve que hoy el aviso solo está en la campana y no se ve. Nota de nombre: en el código actual "nivel 3" es la franja del aviso fijo (una tarjeta, no una ventana); aquí la llamo "tercera ventana".

### 2.2 Las dos opciones para que elijas

**Opción A — Inscripción directa (como hoy, pero bien hecha).** Al liberarse un cupo, el servidor sube de inmediato a la primera persona que cumple (D1) y le llega la ventana/aviso "Te inscribimos en…". No tiene que aceptar nada. Se puede salir cancelando desde Agenda (hasta 1 h antes).
- **Si la persona no ve el aviso:** queda inscrita igual (puede ir o cancelar hasta 1 h antes; si no va, queda como ausente, igual que cualquier reserva).
- **Migración:** **no hace falta ninguna.** Se usan columnas que ya existen (`status`, el tipo de aviso `kind` y `session_id`, ya sin restricción de valores).
- **Riesgos:** quedar inscrita sin querer; se reduce con D5 (corte de 1 h) y con el aviso claro (D6/D7).

**Opción B — Se ofrece el cupo y la persona acepta dentro de un plazo.** Al liberarse un cupo, se le **ofrece** a la primera que cumple; el cupo queda **reservado para ella** durante un plazo (propongo 30 minutos, o la mitad del tiempo que falte si la clase empieza antes de 1 hora y media; nunca más tarde de 1 hora antes). Si **acepta**, queda inscrita. Si **rechaza** o **no responde** a tiempo, **pierde la oferta y sale de la lista** (con un aviso: "No respondiste a tiempo; saliste de la lista de espera de {clase}") y la oferta pasa a la siguiente que cumpla.
- **Qué pasa si no responde:** lo anterior; mientras la oferta está viva nadie más puede tomar ese cupo (ni siquiera reservando normal).
- **Migración:** **sí.** Un estado nuevo ("oferta") y dos columnas (a quién se ofreció y hasta cuándo) en `class_bookings`, más cambios de conteo en todos los lugares que cuentan cupos.
- **Algo que vigile los plazos:** hoy el servidor **no tiene ninguna tarea programada**; hay que agregar una (un trabajo programado en Render, que no vive en este repo) o resolver los plazos "perezosamente" cada vez que alguien abre la clase (falla si nadie la abre: el cupo queda congelado).
- **Riesgos:** más piezas (cupos "retenidos", cuenta del aforo, plazo, dos botones nuevos en la app, estados nuevos en el panel), más posibilidad de cupos que quedan vacíos esperando una respuesta, y más pruebas de carrera.

**Mi recomendación: A.** Por qué: ya es lo que hace hoy el sistema (la gente de la lista espera justamente que la inscriban), no necesita migración ni tarea programada, es mucho más simple de probar, y los dos riesgos reales de A (quedar inscrita sin querer, no enterarse) se cubren con el corte de 1 hora, el aviso claro y la ventana. B vale la pena solo si el box quiere que la persona **confirme** su asistencia; si lo prefieres, se puede hacer **después** de A sin deshacer nada (A deja listos el recorrido por la lista, la revisión del plan y el aviso).

---

## 3. ¿Hace falta migración?

| Cambio | ¿Migración? |
|---|---|
| Opción A completa (D1 a D7) | **No.** El aviso nuevo usa `kind = 'waitlist_promoted'` (la columna `kind` se creó a propósito **sin restricción de valores**, ver `20261205160000_class_cancellation_columns.sql`) y `session_id` ya existe. `status` es texto libre (`inscrito` / `lista_espera`). |
| Cambio en el contrato de la API (OpenAPI) | Sí, pero es **código**, no base: sumar `waitlist_promoted` a los tipos de aviso y regenerar el cliente. |
| Opción B | **Sí** (estado "oferta" + columnas de plazo + tarea programada fuera del repo). |
| Cerrar el borrado directo del panel (que nadie pueda saltarse la ruta nueva) | **Sí, opcional y al final:** una política de seguridad (RLS) que impida el `DELETE` directo de reservas inscritas por parte del panel, igual que se hizo con la cancelación de clases. **Solo con tu OK explícito y respaldo previo.** Mientras no se haga, el borrado directo antiguo sigue funcionando (sin subir a nadie): no rompe nada, solo no aprovecha la mejora. |

Ninguna migración se prepara ni se aplica sin tu OK. Si se hace la opcional, pasa antes por `check:super-admin-inlining` y `check:security-definer-grants`.

---

## 4. Carreras: reservas al mismo tiempo (el riesgo principal)

Hoy hay dos candados en `POST /bookings` y uno en cancelar: **por clase** (`pg_advisory_xact_lock(hashtext(sessionId))`) y **por persona y día**. La cancelación **sube a la persona dentro del candado de la clase**, por eso dos cancelaciones a la vez no suben a la misma persona. Lo nuevo debe respetar el mismo orden:

| # | Riesgo | Cómo se evita |
|---|---|---|
| R1 | Dos cancelaciones (o una cancelación y un "sacar" del panel) a la vez en la misma clase suben a la **misma** persona o a dos para un solo cupo | La ruta nueva toma el **mismo candado por clase** y **vuelve a contar inscritos contra el aforo dentro del candado** antes de subir (D4). |
| R2 | Alguien se pasa de su plan: lo suben a la clase A mientras reserva la B (candados distintos) | Un **tercer candado por persona** (`hashtext(userId)`) tomado **después** de los otros dos y solo para la revisión del plan, **tanto al reservar como al subir**. Orden fijo (clase → persona+día → persona) para que no haya bloqueos cruzados. |
| R3 | Una persona de la lista cancela su lugar justo mientras la suben | Ambas operaciones usan el candado de la clase: o se cancela antes (y se salta) o se sube antes (y queda inscrita; puede cancelar). La ruta vuelve a leer la fila **dentro** del candado. |
| R4 | La clase se cancela justo mientras se sube a alguien | Igual que hoy: se vuelve a leer el estado de la clase dentro del candado y, si está cancelada, no sube nadie. |
| R5 | Borrado directo del panel (sin candado) mientras alguien sube | No se puede evitar sin cerrar el `DELETE` directo (migración opcional). Efecto limitado: una cuenta de aforo desactualizada por milisegundos; D4 la corrige al volver a contar. |
| R6 | Aviso repetido / persona subida dos veces | La fila pasa a `inscrito` en la misma transacción que crea el aviso; si algo falla, todo se revierte (no queda aviso sin cambio ni cambio sin aviso). |
| R7 | Una lista larga recorrida entera dentro del candado | La lista tiene tope de 5 (más lo que agregue el panel): el recorrido es de a lo más unas pocas filas. |
| R8 | Tope del plan calculado por el período de la persona y no el de la fecha de la clase | **No se cambia aquí** (se reutiliza la misma función que al reservar, extraída a un solo lugar para que las dos usen la misma cuenta). Se anota como pendiente aparte. |
| R9 | Aviso que no se ve (no hay notificaciones al teléfono) | Ventana en Inicio (D7) y corte de 1 hora (D5). Las notificaciones al teléfono quedan **fuera** de este plan. |
| R10 | App antigua instalada con un tipo de aviso que no conoce | Un aviso de tipo nuevo se ve en la campana como un aviso normal (título y texto); **por verificar** en pruebas que el cliente antiguo no se caiga al leerlo antes de publicar. |

---

## 5. Pruebas (todas con cuentas, cajas, planes, clases y reservas desechables; se borra todo al terminar y se compara que los datos reales no cambiaron)

**Lógica pura (sin base):** elegir a quién subir (orden por llegada, salto por plan, salto por inactivo, nadie cumple, varios cupos, sobrecupo, dentro/fuera de la última hora), textos de los avisos, y la regla de ventana "nunca dos a la vez" con el orden importante → cancelación → "Te inscribimos".

**Script `check:waitlist` (misma forma que `check:booking-notifications` y `check:class-cancellation`):**
1. Cancelación propia con lista: sube la primera que cumple y recibe el aviso con el `box_id` y la clase correctos.
2. Primera sin clases en el plan → se salta, sube la segunda; la saltada sigue en la lista y recibe su aviso (D2); plan por cantidad e **ilimitado**.
3. Nadie cumple → el cupo queda libre y no hay error.
4. Sobrecupo: con inscritos ≥ aforo no sube nadie.
5. Administrador saca a un inscrito → sube el siguiente; saca a alguien **de la lista** → no sube nadie; permisos: administrador, dueña, coach propio / ajeno / sin permiso / inactivo, otro box, alumno, sin sesión (≥ 8 casos negativos).
6. Última hora: dentro del corte no sube nadie; fuera del corte sube.
7. Clase cancelada: no sube nadie; clase terminada: tampoco.
8. **Carreras:** 10 cancelaciones simultáneas con 3 en espera (sube exactamente la cantidad de cupos); cancelación + "sacar" del panel en paralelo; reservar en la clase B mientras se sube a la persona en la clase A (nunca queda sobre el tope de su plan); cancelar la reserva de una persona de la lista mientras la suben.
9. El aviso: tipo `waitlist_promoted`, estado leído guardado en el servidor, un alumno de otro box no lo ve.
10. Que **no cambian** las pruebas existentes: `check:booking-notifications` y `check:class-cancellation` (51 pruebas) deben seguir en verde, porque se toca el mismo código de cancelación.

**App y panel:** pruebas de la ventana (que no aparezca con otra a la vez, que se cierre con "Entendido", que respete clases ya terminadas) y de la línea de aviso previo del panel. **No se puede verificar sin un teléfono real:** el dibujo de la ventana y el comportamiento al abrir la app con el aviso pendiente (como en la cancelación de clases, se prepara una checklist de teléfono con datos desechables).

---

## 6. Orden de los pasos

Cada paso es un commit chico con su prueba; nada de commit sin tu aprobación; ningún push sin tu OK.

0. **Tu aprobación de este plan y tus decisiones** (sección 7).
1. **Lógica pura y pruebas** (`lib`, sin base): elegir a quién subir, textos, regla de ventanas.
2. **Servidor** (api-server, rama `chore/expo-sdk-57`): (a) extraer la revisión del plan a una sola función usada al reservar y al subir; (b) reescribir "subir al siguiente" con D1, D4, D5 y el candado por persona; (c) la cancelación propia usa esa función (sin cambio visible salvo los avisos); (d) **ruta nueva** para que el administrador saque a alguien y suba al siguiente, con los permisos de hoy; (e) tipo de aviso `waitlist_promoted` en la API y el cliente generado; (f) script `check:waitlist` y revisar los dos checks existentes. **Aquí se aplica la regla del repo de revisar el esquema de Drizzle contra la tabla real antes de escribir.**
3. **Panel** (box-admin): "Quitar" usa la ruta nueva en las tres pantallas que hoy borran directo (detalle de la clase, ficha del miembro, hoja de reservar); línea "subirá X" antes de confirmar. Se despliega **después** del servidor (un push redespliega ambos a la vez: el panel maneja bien el error si la ruta aún no está lista).
4. **App, lógica** (rama `chore/expo-sdk-57`): lectura del nuevo tipo de aviso y la regla de "tercera ventana"; el aviso se ve bien en la campana también para versiones antiguas.
5. **App, diseño** (rama `rediseno`, después de unir `chore/expo-sdk-57`): la ventana "Te inscribimos en…" con el diseño aprobado, y el cableado mínimo en `app/home.tsx` (archivo sensible: **necesita `DESIGN_SENSITIVE_OK` solo puesto por ti**, como en la ventana de cancelación).
6. **Prueba real en tu teléfono** con datos desechables (checklist y script de limpieza), como en la cancelación.
7. **(Opcional, solo con tu OK y respaldo)** migración que cierra el borrado directo del panel; (subir de la lista cuando el administrador aumenta el aforo ya NO es opcional: pasó a D9).
8. **ESTADO.md** y limpieza de datos de prueba.

---

## 7. Decisiones que necesito de ti

1. **Opción A o B** (recomiendo **A**).
2. **D2:** ¿aviso a quien se salta por no tener clases? (recomiendo **sí**).
3. **D5, última hora:** ¿no subir a nadie dentro de la última hora (**recomendado**), o subir siempre como hoy aunque falten pocos minutos?
4. **Plazo de la oferta** (solo si eliges B): propongo 30 minutos; ¿lo cambias?
5. **Avisar a quien el administrador saca de una clase** (hoy no se avisa a nadie): ¿lo dejamos igual (recomiendo **igual por ahora**, el administrador suele avisar en persona) o se agrega un aviso?
6. **Pasos opcionales del paso 7:** ¿los incluyo en el alcance o los dejo para después? (recomiendo **después**).

## 8. Lo que este plan NO verificó

- No se probó nada contra la base real ni contra producción: la sección 1 sale de leer el código. Falta confirmar con una prueba desechable, por ejemplo, que el borrado directo del panel realmente pasa por RLS como administrador y que el cliente antiguo no se cae con un tipo de aviso nuevo (R10).
- No se revisó el estado `status` de `box_members` más allá de saber que es texto libre: antes de implementar D1(a) hay que listar qué valores usa de verdad (activo, vencido, etc.) para decidir qué cuenta como "sigue activa".
- No hay notificaciones al teléfono en el proyecto (se buscó): todo aviso es dentro de la app.
- El dibujo de la ventana y su comportamiento en un teléfono real solo se pueden ver en una prueba real.
