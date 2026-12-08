# Plan de rediseño de pantallas (Agenda, Perfil, Comunidad, Progreso y subpantallas)

Estado: **solo plan**. No se tocó código de pantallas, ni servidor, ni base. Rama: `rediseno`. Fecha: 2026-12-07.
Referencia: Inicio ya terminado y `DECISIONES-DISENO.md` (que manda sobre cualquier otra cosa).
Capturas de hoy: `C:\Users\piapa\Documents\wodplace-capturas\pantallas-hoy\` (21 imágenes; ver sección 8).

## 1. Resumen en simple

- Inicio, el menú inferior y las ventanas de aviso ya hablan el idioma nuevo: **carbón, cobre y crema**, letra **Anton** para títulos y números, tarjetas **grafito** con borde y cobre, botones de **cobre**, presionado **sólido**.
- Las demás pantallas siguen en el idioma anterior: fondo crema con **tarjetas blancas** y un **color índigo/violeta** (`#4B3CF5`) como acento en botones, chips, íconos y selección. Ese violeta no existe en Inicio y es **la diferencia más grande** entre pantallas.
- Hay **dos mundos visuales dentro de la app**: lo claro (Agenda, Perfil, Comunidad, Plan, Datos personales, Contratos, Medallas, Notificaciones, WOD, Box) y lo oscuro (todo el módulo Progreso/RM, que ya usa grafito y cobre claro `#C79A6B`, pero con letra Inter y una barra inferior propia).
- Lo que más usan los alumnos es **Agenda** (reservar) y **Perfil** (ver lo agendado), así que empezaría por ahí. Esas dos pantallas son **sensibles** (reservas y cancelaciones), y eso condiciona cómo se trabajan (sección 6).

## 2. Qué define el diseño de Inicio (lo que hay que replicar)

Tomado de `DECISIONES-DISENO.md` y de las capturas (`01-inicio.png`):

- **Barra superior** de carbón `#0D0F10` con logo WODPLACE en Anton; **menú inferior** de carbón con cinco opciones y Agenda elevado, selección en cobre claro `#C79A6B`, inactivo `#A29E94` (decisión (p), ya aplicado a toda la app).
- **Superficie crema** (`#F2E9DB` / fondo de la app `#F6F1E8`) con esquinas superiores redondeadas.
- **Tarjetas** grafito (`#18191A`) con texto crema, borde fino de cobre, título en Anton, flecha pequeña circular en la esquina; variantes de cobre con textura (Progreso, Medallas).
- **Botón principal**: ancho, cobre `#B98250` con texto carbón; presionado en cobre claro (nunca opacidad, regla (i)).
- **Texto chico sobre claro**: `#8B5E34` (el cobre normal no cumple contraste).
- **Hojas/ventanas**: grafito, título en Anton, botón ancho de cobre (`AnnouncementModal`, `CancelNoticeModal`, `WaitlistNoticeModal`).
- **Contraste** 4,5:1 texto y 3:1 íconos/bordes (regla (h)); estados presionados con tokens `*Pressed` de la paleta (`charcoalPressed`, `navActivePressed`, `accentPressed`, etc.).

## 3. Desajustes que se repiten en casi todas las pantallas

| # | Qué pasa hoy | Cómo se ve en Inicio | Dónde |
|---|---|---|---|
| A | **Acento índigo `#4B3CF5`** (token `primary`) en botones, chips, íconos, selección, enlaces | cobre `#B98250` / `#C79A6B` | Agenda, Perfil, Comunidad (avatares), Plan, Datos personales, Contratos, Medallas (chips), Box |
| B | **Cabecera clara** (`AppHeader`, logo en Anton sobre crema) | barra de carbón | todas las pantallas que no son Inicio |
| C | **Tarjetas blancas** con borde crema | tarjetas grafito/cobre | Agenda, Perfil, Comunidad, Datos personales |
| D | **Botón negro** "Agenda Ahora" (pastilla `#111318`) y botones índigo "Agendar" | botón de cobre con texto carbón | Perfil, Agenda |
| E | **Títulos de página inconsistentes**: algunos en Anton ("Plan", "Datos Personales", "Contratos Activos", "Diciembre 2026") y otros en Inter negrita ("WOD de hoy", "Medallas") | Anton para títulos | todas |
| F | **Presionado**: la regla manda color sólido; hay entradas conocidas de opacidad en `check:pressed-opacity` (lista en `scripts/src/check-pressed-opacity.ts` y en `ESTADO.md`). Habrá que revisar pantalla por pantalla | sólido | todas |
| G | **Dos barras inferiores**: la app usa el menú oscuro nuevo, pero **Progreso tiene la suya** (`RmBottomNav`: Barra, Historial, Ajustes, colores del tema) | decisión (p) la dejó **pendiente** ("unificar RmBottomNav con este menú") | Progreso |
| H | **Contraste no medido hoy**: no medí números sobre estas pantallas (solo las vi). Se mide en cada una antes de darla por hecha, con `test:theme` / `test:dark-contrast` | 4,5:1 / 3:1 | todas |

## 4. Pantalla por pantalla

Leyenda de "Sensible": la ruta exige `DESIGN_SENSITIVE_OK=<ruta exacta>` que solo pone Pía (lista en `scripts/src/check-design-boundary.ts`).

### 4.1 Agenda (`app/calendar.tsx`, 401 líneas) — **SENSIBLE** (reservas y cancelaciones)
- **Hoy** (`02`, `16`, `17`): cabecera clara, selector **Mes / Semana** en cápsula (seleccionado blanco con texto índigo), título "Diciembre 2026" en Anton, calendario en tarjeta blanca con el día de hoy en círculo **índigo**, punto verde en días con clase, lista "Hoy" / "Martes 8 de Diciembre" con tarjetas blancas (`ClassCard`): nombre, "Imparte: …", puntos índigo ("1 hora", "12 máx"), "Quedan 11 cupos" con el número en índigo, botón **Agendar** índigo, o chips lavanda **Agendado** / **En espera #1**.
- **No calza**: A, B, C, D, E; el día seleccionado y los chips en índigo; punto verde en el calendario (verde de éxito, no es cobre); chips lavanda.
- **Reutilizable de Inicio**: menú inferior (ya está), botón de cobre (patrón `NoBoxCard`), patrón de tarjeta grafito de `NextClassCard` para la clase agendada, `ArrowBadge`, `PlanNoticeV2` (aviso de clases que quedan), tokens `charcoal*`/`nav*`.
- **Subcomponentes**: `ClassCard.tsx` (289 líneas, no sensible), `CancelConfirmModal.tsx`, `AttendeesModal.tsx` (privacidad: nombres de asistentes) — ambos **sensibles**; `WeekCalendar.tsx`, `MonthCalendar.tsx`, `SegmentedControl.tsx` (no sensibles).
- **Riesgo**: es la pantalla de reservas; solo se cambia el dibujo, nunca consultas ni reglas.

### 4.2 Detalle de clase y reservar
- No existe una pantalla de detalle propia en la app del alumno: el detalle es la **tarjeta de clase** (`ClassCard`) con el botón Agendar/Cancelar y el enlace a **Asistentes** (`AttendeesModal`). No pude abrir la ventana de reservar ni la de asistentes en las capturas de hoy (ver sección 8). Se rediseñan junto con Agenda (4.1).
- Reutilizable: hojas de Inicio (`CancelNoticeModal`, `WaitlistNoticeModal`) como molde para `CancelConfirmModal` y `AttendeesModal`.

### 4.3 Perfil (`app/profile.tsx`, 457 líneas) — **SENSIBLE** (cerrar sesión y cancelar reservas)
- **Hoy** (`03`, `18`, `19`): avatar circular "Foto" con botón de cámara índigo, nombre, frase en cursiva con lápiz, chips "Cuenta Activa" (verde) y "Scaled" (lavanda), botón negro **Agenda Ahora**, dos pestañas **Agendado / Mis publicaciones** (subrayado cobre: ya coincide con Inicio), tarjetas blancas de clases agendadas, sección **Canceladas** con tarjeta tachada y etiqueta "Cancelada" con borde cobre (`CancelledClassCard`), estado vacío "Sin publicaciones aún".
- **Menú lateral** (`SideDrawer.tsx`, 422 líneas, no sensible) (`19`): hoja blanca con avatar, "Ver perfil" en índigo, lista de ítems con íconos, "Cerrar sesión" en rojo.
- **No calza**: A, B, C, D; chip "Scaled" lavanda; botón de cámara índigo; menú lateral blanco.
- **Reutilizable**: `LevelStreakCards` (insignias de escudo y rango en Anton) para el rango "Scaled"; `MedalsCard`; patrón de tarjeta grafito de Inicio; `EmptyState` (`components/ui`).
- **Solo en desarrollo** (no salen en producción, `__DEV__`): "Apariencia (dev)" Claro/Oscuro y "Galería (dev)" del menú. Se ven en mis capturas porque se tomaron con la app en modo desarrollo; no hay que rediseñarlos.
- Las tarjetas de "Agendado" y "Canceladas" son las **mismas** que usa Agenda (`ClassCard`, `CancelledClassCard`): se cambian juntas.

### 4.4 Comunidad (`app/community.tsx`, **1.613 líneas**, no sensible)
- **Hoy** (`04`, `20`): título "COMUNIDAD / BOX … SOCIAL" en Anton apilado (en un nombre largo ocupa tres líneas), botón **+** circular negro, "Lo último del box", tarjetas blancas de publicación (avatar con iniciales lavanda/índigo, nombre, tiempo, corazón y comentario, texto), hoja **Nueva publicación** (crema, título Anton, campo con borde negro grueso, botón "Foto", **Publicar** gris deshabilitado).
- **No calza**: A, C, D; avatares lavanda; borde negro del campo de texto; el título apilado en tres líneas; el ícono del box (calendario cobre) mezcla estilos.
- **Reutilizable**: tarjeta grafito de Inicio para publicaciones del box (aviso fijo `NoticeCardV2`, mismo patrón), hoja grafito + botón cobre (`AnnouncementModal`) para "Nueva publicación" y comentarios, `Avatar.tsx` con cobre, `PostsGrid.tsx`.
- **Archivo gigante**: antes de rediseñar conviene **dividirlo en componentes** (feed, tarjeta de publicación, hoja de publicar, comentarios, reportar) como se hizo con Inicio. Es solo mover dibujo.
- **Regla fija** (CLAUDE.md): toda checklist de teléfono de Comunidad lleva "el comentario se ve para el autor, para otro alumno y para el administrador"; y si se tocan rutas `/social/*` o `community.tsx` corre `check:community-comments` (hoy solo se toca presentación, pero el hook de comentarios no debe cambiar).
- **Hallazgo (no es de diseño)**: al abrir `/community` directamente (recargar o enlace directo) la pantalla se cayó con "Something went wrong" en mi prueba web ("Rendered more hooks than during the previous render", un hook que se llama después de un `return` temprano mientras carga el usuario). Entrando desde el menú funciona. Hay que mirarlo con cuidado antes de dividir el archivo (ver sección 7).

### 4.5 Progreso (módulo RM: `app/rm/*`, no sensible)
- **Hoy** (`05`, `13`, `14`, `23`): ya es **oscuro**: fondo `#0E0F11`, tarjetas grafito, cobre claro `#C79A6B` para selección y botones, números grandes en Anton. Pantallas: **Barra** (calculadora de carga con dibujo de la barra y discos; abre aquí al tocar Progreso), **Historial** ("Mis RM", botón "Registrar RM", lista de movimientos con último valor), **Registrar RM** (movimiento, peso, esfuerzo por porcentaje/repeticiones, fecha, nota), **Ajustes** (unidad, peso corporal) y detalle de movimiento.
- **No calza**: G (barra inferior propia de 3 pestañas), títulos en Inter negrita centrados sin logo (no usan el `AppHeader`), el botón "Registrar RM" ya es cobre claro pero distinto del cobre `#B98250` de Inicio.
- **Reutilizable**: `PrHighlightCard` (PR destacado, barra olímpica), menú inferior unificado, tokens de `darkColors`.
- **Decisión pendiente (p)**: unificar `RmBottomNav` con el menú de la app. Hoy Progreso queda con **dos** barras inferiores posibles (la app y la suya); conviene decidirlo antes de tocar esta pantalla.
- Es la pantalla que **menos** se aleja del diseño nuevo; es la de menor trabajo.

### 4.6 Subpantallas
| Pantalla | Archivo / capturas | Hoy | Sensible | Reutilizar |
|---|---|---|---|---|
| **Plan** | `app/plan.tsx` (179 líneas), `06` | título Anton "Plan", una tarjeta carbón con nombre, precio y chip verde "Suscrito". Ya está cerca del estilo nuevo; el resto de la pantalla está vacío. | No | `MonthlyProgressCard`, `PlanNoticeV2` (días y clases) |
| **Datos personales** | `app/personal-data.tsx` (294), `07` | dos tarjetas blancas (estado, rango) con íconos lavanda, tarjeta "Box suscrito" con logo índigo, lista de campos con íconos lavanda y flechas. | **Sí** (edita celular y fecha de nacimiento, incluidos menores) | `LevelStreakCards`, `NoBoxCard` (botón cobre), ventana de JoinBox grafito para `PhoneModal`/`BirthdateModal` (también **sensibles**) |
| **Contratos activos** | `app/active-contracts.tsx` (788), `08` | contacto de emergencia (dos campos crema), aviso lavanda "Necesitamos tu fecha de nacimiento…", botón **ACEPTADO** deshabilitado. Sin documentos de contrato en mi dato de prueba, así que no vi la lectura del contrato. | **Sí** (lectura y aceptación; legal) | `ContractPendingCardV2` (tarjeta destacada), campos de `JoinBoxModal` (#232428 con foco de cobre) |
| **Medallas** | `app/medallas.tsx` (257), `09` | chips de categoría (activa cobre, otras lavanda), listas con medallas grises y la lograda en cobre | No | `MedalsCard`, `MedalBadge`, `AchievementShowcase`, cobre de medallas |
| **Notificaciones** | `app/notifications.tsx` (129), `10` | vacía en mi prueba ("No tienes notificaciones."); no vi una con datos | No | tarjetas `NoticeCardV2`, tipos de aviso de Inicio |
| **WOD de hoy / historial** | `app/wod/*` (268 / 137), `11`, `12` | estado vacío con ícono de rayo; "Historial" en cobre. No vi un WOD publicado. | No | `WodCard` y `WodExerciseBlocks` (ya existen en Inicio) |
| **Detalle del box** | `app/box-detail.tsx`, `15` | logo "B" índigo y nombre en Anton; casi vacío en mi prueba | No | `NoBoxCard`, fondo de concreto |
| **Perfil de otro miembro** | `app/member/[id].tsx` (232) | **no capturado** | No | tarjeta de perfil |

## 5. Componentes de Inicio reutilizables (resumen)

- **Ya compartidos**: `BottomNavBar` (menú inferior), paleta y tokens `charcoal*`, `nav*`, `accentPressed`.
- **Tarjetas**: `NextClassCard` (clase agendada), `MonthlyProgressCard` (barra de progreso), `PlanNoticeV2`, `NoticeCardV2`/`NoticeBanners`, `ContractPendingCardV2`, `LevelStreakCards`, `PrHighlightCard`, `MedalsCard`/`AchievementShowcase`/`MedalBadge`, `WodCard`/`WodExerciseBlocks`, `NoBoxCard`, `BirthdayCardsV3`.
- **Detalles**: `ArrowBadge` (flecha circular), `CopperBackdrop` y `copperSurface` (superficies de cobre con textura), `DailyQuoteCard`.
- **Ventanas**: `AnnouncementModal`, `CancelNoticeModal`, `WaitlistNoticeModal` (hoja grafito, título Anton, botón ancho de cobre, fondo toca para cerrar).
- **Base común** (`components/`): `AppButton`, `AppHeader`, `BottomSheet`, `Avatar`, `SegmentedControl`, `ui/Badge`, `ui/EmptyState`, `ui/Skeleton`. Faltan: **cabecera de carbón** para las pantallas internas, **botón de cobre** como componente único (`AppButton` hoy usa `primary` índigo), **tarjeta grafito genérica**.

## 6. Rutas sensibles (de `check-design-boundary`) y cómo manejarlas

Sensibles que tocarían estas pantallas (cada una necesita `DESIGN_SENSITIVE_OK` con la ruta exacta, que solo pone Pía, pedido por pedido):
`app/calendar.tsx`, `app/profile.tsx`, `app/personal-data.tsx`, `app/active-contracts.tsx`, `components/CancelConfirmModal.tsx`, `components/AttendeesModal.tsx`, `components/BirthdateModal.tsx`, `components/PhoneModal.tsx`, y los de arranque que **no** habría que tocar (`_layout.tsx`, `index.tsx`, `home.tsx`, `ErrorBoundary.tsx`, login/registro/administración).
**No sensibles**: `community.tsx`, `plan.tsx`, `medallas.tsx`, `notifications.tsx`, `rm/*`, `wod/*`, `member/[id].tsx`, `box-detail.tsx`, `SideDrawer.tsx`, `ClassCard.tsx`, `CancelledClassCard.tsx`, calendarios, `AppHeader.tsx`, `AppButton.tsx`.
**Prohibido** para diseño (si algo lo necesita, se detiene): servidor, base, `package.json`/dependencias, `app.json`, claves, paneles de administración.

Estrategia propuesta (la misma que funcionó con Inicio): **mover el dibujo a `components/<pantalla>/`** (no sensibles) y dejar en el archivo sensible solo consultas y reglas. Así el cambio visible cae en archivos libres y el archivo sensible cambia lo mínimo (pocas líneas, como con `home.tsx`: 20 líneas).

## 7. Orden recomendado y por qué

**Paso 0 — Base común** (afecta a todas; nada sensible): cabecera de carbón, botón de cobre, tarjeta grafito genérica, chips y avatares sin violeta, y la **decisión sobre el acento índigo** (sección 9). Sin esto cada pantalla reinventaría lo suyo. Incluye decidir qué pasa con `RmBottomNav` (decisión (p)).

1. **Agenda** (con `ClassCard`, `CancelConfirmModal`, `AttendeesModal`). Es lo que más usan los alumnos (reservar, ver cupos, lista de espera, que además ya tiene ventana nueva en Inicio). Sensible: requiere `DESIGN_SENSITIVE_OK` de `calendar.tsx` y de los dos modales.
2. **Perfil + menú lateral** (Agendado, Canceladas, Mis publicaciones). Comparte tarjetas con Agenda, así que se hace enseguida y queda coherente. Sensible: `profile.tsx`.
3. **Comunidad**. Uso diario pero sin reservas ni datos sensibles; es la más larga (1.613 líneas) y la que más conviene **dividir primero**. Revisar antes el error de hooks (hallazgo de 4.4).
4. **Plan** (rápido, ya casi calza; sin sensibilidad) y **Medallas** (reutiliza `MedalsCard`/`MedalBadge`): victorias pequeñas y visibles.
5. **Progreso/RM**: el que menos se aleja; se hace después de decidir `RmBottomNav`.
6. **Notificaciones, WOD, Box** (pantallas chicas, con estados vacíos).
7. **Datos personales y Contratos** al final: son sensibles (menores, legal), de poco uso diario y de más riesgo; mejor con el patrón ya probado en las anteriores. Contratos con especial cuidado: texto legal, aceptación y contacto de emergencia no cambian.

Para cada pantalla, el método de Inicio: **un cambio a la vez, primero en una pantalla de desarrollo, revisión en el teléfono de Pía** (decisión (j)), medición de contraste, presionado sólido, y `check:design-boundary` + typecheck + `expo export` de Android + `check:pressed-opacity` + pruebas de tema/contraste antes de cada commit.

## 8. Cómo se hicieron las capturas y qué falta

- App web (Expo) en un navegador sin ventana, 390 × 844 con densidad 2, contra la API local y la base compartida, con una **cuenta, box, plan, clases, reservas, PR y publicaciones desechables**; todo borrado después (**0 restos, datos reales iguales**). El franja vacía arriba en las capturas es la zona del reloj del sistema (en un teléfono la llena la barra de estado).
- Capturas: `01-inicio`, `02-agenda`, `03-perfil`, `04-comunidad`, `05-progreso-rm`, `06-plan`, `07-datos-personales`, `08-contratos`, `09-medallas`, `10-notificaciones`, `11-wod`, `12-wod-historial`, `13-rm-historial`, `14-rm-registrar`, `15-box-detalle`, `16-agenda-semana`, `17-agenda-dia-con-clases`, `18-perfil-mis-publicaciones`, `19-menu-lateral`, `20-comunidad-publicar`, `23-rm-ajustes`.
- **No pude ver**: nada en un teléfono real (tipografía, sombras, zona segura y gestos pueden cambiar); la ventana de reservar, Asistentes, cancelar reserva, teléfono y fecha de nacimiento; Comunidad con fotos, comentarios y reportar; Contratos con un documento real; Notificaciones con datos; un WOD publicado; el detalle de un movimiento en Progreso; el perfil de otro miembro; login/registro (sensibles).
- Tipografías: en web cargan igual (Inter y Anton), pero el renderizado de Android puede diferir.

## 9. Decisiones que necesito de Pía antes de empezar

1. **Acento índigo `#4B3CF5`**: ¿pasa a cobre en todas las pantallas? `test:theme` congela los valores del claro y la regla (b) dice "el claro actual debe quedar idéntico salvo que Pía indique lo contrario": esto es justamente ese cambio y necesita su indicación explícita (y es el que más transforma la app).
2. **Cabecera**: ¿barra de carbón también en las pantallas internas (Agenda, Perfil, Comunidad…), como Inicio? ¿O la cabecera clara actual se mantiene?
3. **Fondo**: ¿las pantallas internas se quedan en crema con tarjetas grafito, o llevan la superficie crema con esquinas superiores redondeadas sobre carbón como Inicio?
4. **Progreso**: ¿se unifica `RmBottomNav` con el menú de la app (decisión (p) pendiente)? ¿y la primera pantalla de Progreso sigue siendo la calculadora de barra?
5. **Orden**: ¿confirmas Agenda → Perfil → Comunidad → Plan/Medallas → Progreso → resto → Datos personales/Contratos?
6. **Aprobaciones sensibles**: cuando llegue el momento, `DESIGN_SENSITIVE_OK` para `calendar.tsx` y sus dos modales, `profile.tsx`, y más adelante `personal-data.tsx`, `active-contracts.tsx`, `PhoneModal.tsx`, `BirthdateModal.tsx`.

## 9-bis. Decisiones de Pía (2026-12-07), ya respondidas

- **(1) Acento:** el violeta `#4B3CF5` pasa a **cobre en todas las pantallas** (cambio explícito autorizado sobre la regla de "claro idéntico"; lo que congela `test:theme` se actualiza junto con ese cambio, a propósito).
- **(2) Cabecera:** todas las pantallas internas llevan la **cabecera de carbón**, igual que Inicio.
- **(3) Horas:** todas las horas se muestran en **formato 24 h** ("07:00", "19:30"), sin AM/PM, en toda la app. Es solo cómo se dibujan; "hoy" sigue en hora de Chile.
- **(4) Fondo:** superficie crema con esquinas superiores redondeadas sobre la cabecera de carbón, igual que Inicio.
- **(5) Progreso:** se unifica `RmBottomNav` con el menú de la app: Barra, Historial y Ajustes pasan a ser **pestañas arriba dentro de Progreso**; la calculadora de barra sigue siendo la primera.
- **(6) Orden:** confirmado (Agenda → Perfil → Comunidad → Plan/Medallas → Progreso → resto → Datos personales/Contratos).
- **(7) Aprobaciones sensibles:** de a una, al empezar cada pantalla. Aprobado el 2026-12-07 para empezar Agenda: `artifacts/wodplace/app/calendar.tsx`, `components/CancelConfirmModal.tsx` y `components/AttendeesModal.tsx`, SOLO presentación (no cambia cómo se reserva, cancela ni entra a lista de espera).
- **Nota sobre las horas en 24 h:** `formatHM` (con AM/PM) vive en `lib/dateUtils.ts`, que está FUERA del área de diseño. Agenda usa un formateador nuevo de solo presentación (`components/agenda/time24.ts`). Inicio (próxima clase) y Perfil siguen con AM/PM hasta que su pantalla se rediseñe o hasta que el chat de código cambie `formatHM` para toda la app.

## 10. Hallazgos que NO son de diseño (para el chat de seguridad/código)

- **Hooks en `community.tsx`**: `/community` abierto directo se cae con "Rendered more hooks than during the previous render" (confirmado por la consola del navegador). Puede ocurrir también en teléfono al volver a abrir la app en esa pantalla. Revisar antes de dividir el archivo.
- **Voseo en los textos de las medallas** ("Entrená 10 veces", "Cumplí 1 año en el box"): vienen del **servidor** (`artifacts/api-server/src/lib/achievements/catalog.ts`), no de la app. Las reglas del proyecto piden tuteo, nunca voseo. Es un cambio de servidor, aparte.
- Ninguna de estas dos cosas se tocó.
