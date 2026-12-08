# DESIGN.md

Identidad visual y tokens reales de WODPLACE. Documento de referencia, para que cualquier cambio visual (propio o de una skill) se mida contra esto, no contra el gusto de turno. Complementa a `CLAUDE.md` (reglas de trabajo) y `AUDITORIA-VISUAL.md` (hallazgos e historial de migración).

**Estado: borrador para tu revisión (2ª versión). No tiene skill propia todavía — esa se escribe después de que apruebes este documento. Este documento solo describe; no cambia ningún color ni código.**

## Identidad

La identidad visual actual es beige y cobre: fondo crema cálido (`#F6F1E8`) y acento cobre/latón (`#B98250`), un box de CrossFit cálido y terroso. **Beige y cobre son la identidad ACTUAL de la app; la paleta se está reconsiderando en el chat de diseño y no es una decisión cerrada. Hasta que se resuelva, no se cambia ningún color.**

Pero **hoy la acción principal de la app del alumno es índigo, no cobre.** En la paleta clara, `primary` es `#4B3CF5` (índigo) y `secondary` es lavanda `#EAE6F9`; `primary` es el color de botones, enlaces y selección. El cobre queda solo para la navegación activa, el nombre del box y detalles (`navActive`). O sea: la app tiene dos colores de énfasis que compiten, y el que manda en los botones no es el cobre. La paleta oscura (módulo RM y pantallas admin de `wodplace`) sí es coherente: allí `primary` es cobre (`#C79A6B`).

**De dónde salió el índigo (evidencia de git, no una opinión):**

- `primary: '#4B3CF5'`, `secondary: '#EAE6F9'` y `secondaryForeground: '#4B3CF5'` entran el **2026-07-12** en el commit `e9657b2` ("Update pnpm dependencies", autor *Replit Agent*), que es el commit donde aparece por primera vez `colors.ts` (la importación inicial de la app de alumno; el repositorio parte el 2026-07-08). Desde entonces ese valor no ha cambiado (`git blame` los atribuye a ese commit; los comentarios de `*Pressed` son de Pía, 2026-10-18).
- La única explicación escrita es el comentario del encabezado de `colors.ts`: *"Brand: bold, energetic CrossFit box. Warm stone/cream surfaces for the in-app experience, deep indigo as the primary action color, and a near-black 'night box' tone for the auth flow."* No hay mensaje de commit, ni línea en `ESTADO.md`, `replit.md` ni `AUDITORIA-VISUAL.md` que justifique o apruebe el índigo: nació de la generación inicial del agente.
- Los tonos cálidos fueron entrando después: el fondo era `#F4EEE1` y pasó a `#F6F1E8` el 2026-08-15 (`5adf8e9`, Replit Agent, el mismo commit que agregó la skill `ui-ux-pro-max`); el cobre `navActive` `#B98250` entra en ese mismo commit. La paleta oscura (`darkColors.ts`, cobre como primario) entra el 2026-09-02 con el módulo RM (`ce1e63b`).
- Conclusión: **el índigo vino de la importación inicial y no tiene decisión registrada en ninguna parte.** Los commits del agente solo muestran cuándo llegó cada color al código, no quién decidió. Lleva más de 3 meses en el código. Su destino, junto con el del cobre, queda como decisión abierta (a) y (e), no como regla.

**Dónde se usa realmente (conteo sobre `app/` y `components/` de `wodplace`).** "Texto" = propiedad `color` de un `<Text>`; "ícono" = `color` de un ícono; el resto son fondo, borde u otro (ej. un ternario). Clasificación automática por línea de código: es una cota, no un conteo auditado a mano.

**Paleta clara (la app normal del alumno) — cuánto índigo hay:**

| Token | Total | Desglose | Archivos |
|---|---|---|---|
| `primary` (índigo) | 41 | 9 texto · 15 ícono · 12 fondo · 3 borde · 2 otro | 25 |
| `primaryPressed` | 1 | 1 fondo | 1 |
| `secondary` (lavanda) | 39 | 35 fondo · 4 otro | 22 |
| `secondaryPressed` | 1 | 1 otro | 1 |
| `secondaryForeground` (índigo sobre lavanda) | 42 | 17 texto · 20 ícono · 5 otro | 18 |

Lectura: el índigo no está en toda la app, pero sí en casi todo lo que es botón, selección y "chip" de color: 41 + 42 = 83 usos de color índigo directo en 25+18 archivos (varios coinciden), y 39 superficies lavanda en 22 archivos. `primaryPressed` casi no se usa (1 vez): los botones principales no tienen un estado presionado índigo propio salvo en `ErrorFallback`.

**Por pantalla y componente (paleta clara; entre paréntesis, qué uso y cuántos):**

- `primary`:
  - Pantallas — `+not-found` (texto 1) · `active-contracts` (ícono 1, fondo 4) · `auth-callback` (ícono 1) · `box-detail` (ícono 1, fondo 1) · `create-box` (ícono 1) · `forgot-password` (ícono 1) · `login-password` (texto 2) · `medallas` (ícono 1) · `notifications` (texto 1) · `personal-data` (fondo 1) · `plan` (ícono 1, otro 1) · `register-google` (ícono 2) · `register` (texto 2, ícono 2) · `reset-password` (ícono 1) · `wod/history` (ícono 1) · `wod/index` (ícono 1, fondo 1).
  - Componentes — `Avatar` (fondo 1) · `ClassCard` (texto 1, fondo 2) · `EditPhraseModal` (ícono 1) · `ErrorFallback` (otro 1) · `MonthCalendar` (fondo 1, borde 1) · `PinField` (borde 1) · `SegmentedControl` (texto 1) · `SideDrawer` (texto 1) · `WeekCalendar` (fondo 1, borde 1).
- `primaryPressed`: solo `ErrorFallback` (fondo 1).
- `secondary` (todo fondo salvo donde se indica):
  - Pantallas — `active-contracts` 4 · `box-detail` 4 · `box-waiting` 1 · `choose-view` 1 · `community` 1 · `create-box` 2 · `home` 2 · `medallas` (otro 1) · `member/[id]` 2 · `notifications` (otro 1) · `personal-data` 4 · `platform-agreement` 1 · `profile` 1 · `wod/history` (otro 1) · `wod/index` 2.
  - Componentes — `AnnouncementModal` 1 · `AttendeesModal` 1 · `BirthdateModal` 3 · `ClassCard` (fondo 1, otro 1) · `EditPhraseModal` 1 · `PhoneModal` 2 · `SideDrawer` 1.
- `secondaryForeground`:
  - Pantallas — `active-contracts` (texto 8, ícono 2) · `box-detail` (ícono 4) · `box-waiting` (ícono 1) · `choose-view` (ícono 1) · `community` (texto 1) · `create-box` (ícono 2) · `medallas` (otro 1) · `member/[id]` (texto 2, ícono 1) · `personal-data` (ícono 4) · `platform-agreement` (ícono 1) · `profile` (texto 1) · `wod/history` (otro 1) · `wod/index` (texto 2, ícono 1).
  - Componentes — `AnnouncementModal` (ícono 1) · `AttendeesModal` (texto 1) · `ClassCard` (texto 1, ícono 1, otro 2) · `EditPhraseModal` (otro 1) · `SideDrawer` (texto 1, ícono 1).

**Paleta oscura (módulo RM y pantallas admin de `wodplace`):** aquí `primary` es cobre, no índigo — 50 usos (16 texto · 19 ícono · 13 fondo · 3 borde · 9 otro) en 15 archivos, todo en `admin-dashboard`, `admin-login`, `more` y el módulo RM (`rm/*`, `components/rm/*`). `primaryPressed` oscuro: 3 usos (`admin-login`, `rm/index`, `rm/record`).

Los paneles `box-admin` y `super-admin` (Tailwind) no usan este índigo: el valor `#4B3CF5` existe solo en `colors.ts`.

Se mantiene la regla de que ninguna guía externa (skill de terceros, tendencia visual) tiene autoridad sobre la paleta. Cualquier cambio real de paleta —incluido resolver el índigo— pasa primero por la "ronda de color" y la aprobación explícita de Pía.

## Paleta clara (wodplace, pantallas normales de alumno)

Fuente: `artifacts/wodplace/constants/colors.ts` (objeto `light`).

| Token | Hex | Uso |
|---|---|---|
| `background` | `#F6F1E8` | Fondo general |
| `foreground` | `#18191A` | Texto principal |
| `card` | `#FFFFFF` | Tarjetas/superficies elevadas |
| `cardForeground` | `#191A1E` | Texto sobre tarjeta |
| `cardPressed` | `#EBEBEB` | Presionado sólido de `card` (14.58:1 contra foreground) |
| `primary` | `#4B3CF5` | Acción principal (botones, links). **Índigo — ver "Identidad" y decisión (a)** |
| `primaryForeground` | `#FFFFFF` | Texto sobre `primary` |
| `primaryPressed` | `#4033D0` | Presionado sólido de `primary` (8.07:1) |
| `secondary` | `#EAE6F9` | Superficie secundaria (lavanda) |
| `secondaryForeground` | `#4B3CF5` | Texto sobre `secondary` |
| `secondaryPressed` | `#DEDBED` | Presionado sólido (4.74:1) |
| `muted` | `#EAE2CF` | Separadores, placeholders |
| `mutedForeground` | `#8C8574` | Texto secundario |
| `accent` | `#F0D9A8` | Resaltes, badges, selección |
| `accentForeground` | `#6B4A12` | Texto sobre `accent` |
| `destructive` | `#E0524A` | Acciones destructivas/cancelar |
| `destructiveForeground` | `#FFFFFF` | Texto sobre `destructive` |
| `destructivePressed` | `#BE463F` | Presionado sólido (5.08:1) |
| `destructiveTextSmall` | `#B13A33` | Texto chico destructivo sobre fondo claro (5.3–6.0:1; `destructive` solo da 3.4–3.8:1) |
| `adminAction` / `adminActionPressed` | `#18191A` / `#2E2F35` | Botón de acceso a un panel (sólido en ambos estados) |
| `border` | `#E3D9C2` | Bordes |
| `input` | `#EFE8D8` | Fondo de inputs |
| `navActive` | `#B98250` | **El cobre.** Iconos/bordes/botones activos de navegación |
| `navActiveTextSmall` | `#8B5E34` | El cobre normal da 2.93:1 sobre `background` — **bajo el mínimo 4.5:1 para texto chico.** Este valor da 4.98:1; úsalo siempre que el cobre sea TEXTO CHICO sobre fondo claro |
| `navActivePressed` | `#8B623C` | Presionado sólido de `navActive` como fondo de botón (5.37:1 contra `card`) |
| `navInactive` | `#706B63` | Navegación inactiva — **y de hecho el texto secundario más usado de Home y Comunidad** (55 usos) |
| `navFloating` / `navFloatingForeground` | `#18191A` / `#F6F1E8` | Botón flotante central de la barra de navegación |
| `warning` / `warningBackground` | `#F5A623` / `#FFF0D5` | Advertencia |
| `success` / `successBackground` | `#2F9E56` / `#E7F8EC` | Éxito |
| `authBackground` / `authCard` / `authText` | `#111319` / `#1B1D26` / `#F5F4F2` | Pantallas de login/splash ("night box"), ya oscuras por diseño |

**Regla de contraste vigente:** mínimo WCAG AA 4.5:1 para todo texto. La excepción de 3:1 "texto grande" solo aplica desde 24 px en tamaño normal o desde 18,66 px (14 pt) en negrita; en esta app casi ningún texto llega a eso (`FONT_SIZE.md` = 14 px bold NO califica), así que **este documento no la usa para ningún par**. El 3:1 se usa solo para íconos y bordes (contraste de componentes gráficos). El cobre (`navActive`, `#B98250`) NO cumple esto para texto chico sobre `background` — por eso existe `navActiveTextSmall` (`#8B5E34`). Nunca usar el cobre normal para texto chico sobre fondo claro. **Ojo:** la auditoría de abajo muestra que esta regla hoy se cumple solo en parte (ver decisión (b)).

## Paleta oscura (módulo RM, admin-login/more de wodplace, y los dos paneles box-admin/super-admin)

Fuente: `artifacts/wodplace/constants/darkColors.ts`.

| Token | Hex | Uso |
|---|---|---|
| `background` | `#0E0F11` | Fondo |
| `foreground` | `#F2EDE2` | Texto principal |
| `card` | `#24262A` | Tarjetas |
| `primary` | `#C79A6B` | Acento cobre (versión oscura) |
| `primaryForeground` | `#0E0F11` | Texto sobre `primary` |
| `primaryPressed` | `#B3885E` | Presionado sólido |
| `secondary` / `muted` | `#181A1D` | Superficies subordinadas |
| `secondaryPressed` / `mutedPressed` | `#242528` | Presionado sólido (6.03:1 / 5.19:1) |
| `mutedForeground` | `#9A968C` | Texto secundario |
| `destructive` | `#E0524A` | Destructivo |
| `destructivePressed` | `#B3423B` | Presionado sólido (4.78:1) |
| `border` / `input` | `#2C2F34` / `#181A1D` | Bordes/inputs |
| `navActive` | `#C79A6B` | Navegación activa |
| `navActivePressed` | `#B38B60` | Presionado sólido (4.89:1 contra `card`) |

Mismos nombres de token que la paleta clara — una pantalla cambia de paleta llamando `useDarkColors()` en vez de `useColors()`, no inventando nuevos nombres. (Nota: `box-admin`/`super-admin` usan Tailwind/shadcn con fondo `#0E0F11`; esta tabla describe `darkColors.ts` de `wodplace`, no auditado para los paneles.)

## Auditoría de contraste (WCAG 2.x, calculada)

Método: luminancia relativa WCAG (sRGB → lineal, 0.2126 R + 0.7152 G + 0.0722 B) y ratio `(L1+0.05)/(L2+0.05)`, calculado con script sobre los hex reales de `colors.ts` y `darkColors.ts`. Umbral: **4.5:1 para todo texto**; **3:1 solo para íconos y bordes**. La excepción de "texto grande" (≥24 px normal o ≥18,66 px negrita) no se aplica a ningún par de esta tabla: a 14 px, aunque sea negrita, se exigen 4.5:1.

**Cómo leer los usos:** "T" = veces que el token se usa como color de un `<Text>` (el único caso donde corre el 4.5:1); "I" = veces como color de un ícono (corre 3:1). Son conteos automáticos sobre `app/` y `components/`: cota, no auditoría manual. El fondo real de cada uso no se midió uno por uno; se asume el habitual del token. ✗ = no cumple el umbral que le corresponde. Los pares marcados "solo texto" son pares que no se usan como ícono.

### Paleta clara

| Par (texto / fondo) | Ratio | Usos y dónde |
|---|---|---|
| `foreground` / `background` | 15.65 ✓ | T121 · I12, 36 archivos |
| `foreground` / `card` | 17.61 ✓ | idem sobre tarjetas |
| `cardForeground` / `card` | 17.39 ✓ | sin usos directos |
| **`mutedForeground` / `background`** | **3.26 ✗ texto** (✓ ícono) | T82 · I20, 33 archivos (incluye 17 `placeholderTextColor`) |
| **`mutedForeground` / `card`** | **3.67 ✗ texto** (✓ ícono) | idem sobre tarjetas |
| **`mutedForeground` / `muted`** | **2.84 ✗ texto e ícono** | placeholders y texto sobre chips/separadores muted |
| **`mutedForeground` / `input`** | **3.01 ✗ texto** (✓ ícono, justo) | placeholders de inputs |
| `primary` / `background` | 5.72 ✓ | T9 · I15, 25 archivos |
| `primary` / `card` | 6.43 ✓ | idem |
| `primaryForeground` / `primary` | 6.43 ✓ | T7 · I6, 9 archivos |
| `secondaryForeground` / `secondary` | 5.27 ✓ | T17 · I20, 18 archivos |
| `accentForeground` / `accent` | 5.81 ✓ | T8 · I8 (Home, JoinBoxCard) |
| **`destructive` / `background`** | **3.41 ✗ texto** (✓ ícono) | T10 · I2, 14 archivos: errores de login/registro, comunidad, perfil "Cuenta no activa", contratos, teléfono |
| **`destructive` / `card`** | **3.84 ✗ texto** (✓ ícono) | idem sobre tarjeta |
| `destructiveTextSmall` / `background` · `card` | 5.30 · 5.96 ✓ | T1 · I1, solo `SideDrawer` ("Cerrar sesión") |
| **`destructiveForeground` / `destructive`** | **3.84 ✗ — solo texto** | T1 · I1, `ClassCard` (texto blanco sobre fondo rojo) |
| **`success` / `background`** | **3.04 ✗ texto** (✓ ícono, justo) | T1 (`wod/history`, nivel RX/Elite) · I1 (Home, trofeo) |
| **`success` / `card`** | **3.42 ✗ texto** (✓ ícono) | idem |
| **`successForeground` / `success`** | **3.42 ✗ — solo texto** | 0 usos hoy |
| **`warning` / `background`** | **1.80 ✗ texto e ícono** | T2 (etiqueta "BOX" en `community`) · I3 (Home) |
| **`warning` / `card`** | **2.03 ✗ texto e ícono** | idem |
| **`warning` / `warningBackground`** | **1.80 ✗ texto e ícono** | idem sobre avisos |
| **`navActive` / `background`** | **2.93 ✗ texto e ícono (justo bajo 3:1)** | T8 · I8, 11 archivos: pestañas de `profile`, Home, comunidad, ficha de miembro, WOD, anuncio, `PostsGrid` |
| **`navActive` / `card`** | **3.30 ✗ texto** (✓ ícono) | idem |
| **`card` (blanco) / `navActive`** | **3.30 ✗ — solo texto** | T2 · I3, 3 archivos: botón "Publicar" activo de `community` (texto bold 14 px: **FALLA**, no aplica excepción de texto grande), chip de próxima clase de `home` (texto) y ícono de llave de `JoinBoxCard` |
| `navActiveTextSmall` / `background` · `card` | 4.98 · 5.60 ✓ | T1 (Home) |
| `navInactive` / `background` · `card` | 4.70 · 5.29 ✓ | T42 · I13, 6 archivos (Home, comunidad, `PostsGrid`; es el texto secundario real de esas pantallas) |
| `navFloatingForeground` / `navFloating` | 15.65 ✓ | T2 · I3 |
| `adminActionForeground` / `adminAction` | 15.65 ✓ | T1 · I1 |
| **`inactiveForeground` / `inactive`** | **2.88 ✗ — solo texto** | 0 usos |
| `authText` / `authBackground` · `authCard` | 16.89 · 15.28 ✓ | T35 · I9, 13 archivos (login, registro) |
| `authMuted` / `authBackground` · `authCard` · `authInput` | 5.70 · 5.15 · 4.86 ✓ | T18 · I6, 9 archivos |
| `primary` / `authBackground` | 2.89 ✗ — **par hipotético** | no verifiqué si algún texto índigo cae sobre `authBackground` |
| `destructive` / `authCard` | 4.38 ✗ (casi) — **par hipotético** | errores sobre tarjeta oscura de login: fondo no verificado |

### Paleta oscura

| Par (texto / fondo) | Ratio | Usos y dónde |
|---|---|---|
| `foreground` / `background` · `card` | 16.43 · 12.98 ✓ | T42 · I10, 13 archivos |
| `mutedForeground` / `background` · `card` · `muted` | 6.50 · 5.13 · 5.91 ✓ | T67 · I13, 15 archivos |
| `primary` / `background` · `card` | 7.55 · 5.96 ✓ | T16 · I19, 15 archivos (cobre) |
| `primaryForeground` / `primary` | 7.55 ✓ | T11 · I3 |
| `secondaryForeground` / `secondary` | 6.86 ✓ | T1 · I1 |
| `accentForeground` / `accent` | 7.55 ✓ | sin usos |
| `destructive` / `background` | 5.00 ✓ | T4, 3 archivos (`admin-login`, `rm/index`) |
| **`destructive` / `card`** | **3.95 ✗ texto** (✓ ícono) | hasta T4 si algún error cae sobre tarjeta (fondo no medido) |
| **`destructiveForeground` / `destructive`** | **3.29 ✗ — solo texto** | 0 usos hoy |
| `success` / `background` · `card` | 8.05 · 6.36 ✓ | sin usos de texto |
| `warning` / `background` · `card` | 9.46 · 7.48 ✓ | sin usos de texto |
| `navActive` / `background` · `card` | 7.55 · 5.96 ✓ | T1 (`RmBottomNav`) |
| **`navInactive` / `background`** | **4.46 ✗ texto (casi)** | T2 · I1, `more` |
| **`navInactive` / `card`** | **3.53 ✗ texto** (✓ ícono) | idem sobre tarjeta |
| `navFloatingForeground` / `navFloating` | 7.55 ✓ | — |
| **`inactiveForeground` / `inactive`** | **2.41 ✗ — solo texto** | 0 usos |
| `authMuted` / `authBackground` · `authCard` | 6.50 · 5.13 ✓ | T13 · I1 (`admin-login`) |

**Resumen:** en la paleta clara fallan los textos secundarios más usados de toda la app (`mutedForeground`: 82 textos), todos los semánticos de estado como texto (`destructive` 10, `success` 1, `warning` 2) y el cobre normal como texto (8). En la oscura solo fallan casos de borde (`destructive` sobre tarjeta, `navInactive`). Cumplen: `foreground`, `primary`, `secondaryForeground`, `accentForeground`, `navInactive` (claro), `authText`, `authMuted`.

### Correcciones propuestas (NO aplicadas; mismo tono de cada color, solo más oscuro/claro)

"Usos afectados" = textos (T) e íconos (I) que cambiarían de color. Si el ícono ya cumple 3:1 con el color actual, no hace falta tocarlo.

| Par | Ratio actual | Color propuesto | Ratio nuevo | Usos afectados |
|---|---|---|---|---|
| `mutedForeground` / `background` | 3.26 | `#8C8574` → `#6B6455` | 5.22 | T82 · I20 en total (reparto por fondo no medido) |
| `mutedForeground` / `card` | 3.67 | idem | 5.87 | (incluido arriba) |
| `mutedForeground` / `muted` | 2.84 | idem | 4.55 | (incluido arriba) |
| `mutedForeground` / `input` | 3.01 | idem | 4.81 | (incluido arriba; 17 son placeholders) |
| `destructive` como texto / `background` | 3.41 | usar `destructiveTextSmall` `#B13A33` (ya existe) | 5.30 | T10 (los íconos I2 ya cumplen 3:1) |
| `destructive` como texto / `card` | 3.84 | idem | 5.96 | (incluido arriba) |
| `destructiveForeground` / `destructive` (botón) | 3.84 | fondo `destructive` `#E0524A` → `#C8433B` | 4.86 con blanco | T1 · I1 (`ClassCard`); además cambiaría todo fondo rojo |
| `success` como texto / `background` | 3.04 | nuevo `successTextSmall` `#1F7A40` | 4.77 | T1 (el ícono I1 pasa 3:1 justo) |
| `success` como texto / `card` | 3.42 | idem | 5.36 | (incluido arriba) |
| `successForeground` / `success` | 3.42 | fondo `success` → `#26814A` | 4.86 con blanco | 0 (token sin uso) |
| `warning` como texto / `background` | 1.80 | nuevo `warningTextSmall` `#7A5000` | 6.27 | T2 · I3 (los íconos de Home necesitarían otro tono; `#F5A623` no llega a 3:1) |
| `warning` como texto / `card` · `warningBackground` | 2.03 · 1.80 | idem | 7.06 · 6.28 | (incluido arriba) |
| `navActive` como texto / `background` | 2.93 | usar `navActiveTextSmall` `#8B5E34` (ya existe) | 4.98 | T8 (los íconos I8 quedan en cobre normal: 2.93 está justo bajo 3:1 sobre `background`) |
| `navActive` como texto / `card` | 3.30 | idem | 5.60 | (incluido arriba) |
| `card` (blanco) / `navActive` como fondo de botón (ej. "Publicar") | 3.30 | fondo `navActive` → `navActivePressed` `#8B623C` (o `navActiveTextSmall` `#8B5E34`) | 5.37 (5.60) | T2 · I3; cambia el color del botón, es decisión de marca |
| `inactiveForeground` / `inactive` (claro) | 2.88 | texto `#403C34` (o eliminar el par) | 4.33 (aún justo) | 0 |
| Oscura: `destructive` texto / `card` | 3.95 | texto `#F0716A` | 5.25 | hasta T4 |
| Oscura: `destructiveForeground` / `destructive` | 3.29 | texto `#0E0F11` | 5.00 | 0 |
| Oscura: `navInactive` / `background` | 4.46 | `#7C7A73` → `#938F87` | 5.95 | T2 · I1 |
| Oscura: `navInactive` / `card` | 3.53 | idem | 4.70 | (incluido arriba) |
| Oscura: `inactiveForeground` / `inactive` | 2.41 | texto `#F2EDE2` | 6.09 | 0 |

Ninguna corrección toca el cobre de marca ni el índigo; todas son ajustes de luminosidad dentro del mismo tono. **Ninguna se aplica antes de la "ronda de color"** descrita en "Decisiones abiertas".

## Espaciado (`SPACING`, `artifacts/wodplace/constants/spacing.ts`)

```
xs: 2    xs2: 4    sm: 6    sm2: 8    md: 10    lg: 12    xl: 16    xxl: 20    xxxl: 32
```

Son los valores que YA estaban en uso real en Home/ClassCard/BottomNavBar/AppHeader — no números inventados. Convención de nombres: cuando aparece un valor real entre dos escalones existentes, se nombra agregando `2` al escalón de ABAJO (`xs`→`xs2`, `sm`→`sm2`), nunca un nombre nuevo sin relación. Valores sueltos que aparecen una o dos veces (1, 3, 5, 7, 9, 11, 13, 14, 15, 17, 18) quedan fuera a propósito — ver la tabla de "Fase 2 (alineación)" en `AUDITORIA-VISUAL.md` para la propuesta de cada uno, pendiente de tus capturas anotadas.

## Radios (`RADIUS`, `artifacts/wodplace/constants/radius.ts`)

```
sm: 4    md: 10    lg: 16    xl: 20    full: 999
```

`xl` (20) coincide con el `colors.radius` que ya existía en `colors.ts`. Mismo criterio: valores reales de Home, no inventados.

## Tipografía (`FONT_SIZE`/`FONT_WEIGHT`, `artifacts/wodplace/constants/typography.ts`)

```
FONT_SIZE:  xs:11  sm:12  base:13  md:14  lg:16  xl:18  display:22  hero:26
FONT_WEIGHT: regular → Inter_400Regular · medium → Inter_500Medium ·
             semibold → Inter_600SemiBold · bold → Inter_700Bold
```

Familia display (números/títulos hero, WOD del día, lectura de RM): `Anton_400Regular` — la única familia no-Inter en uso.

## Estados presionados: siempre sólidos, nunca opacidad

Regla ya aplicada en los 11 archivos corregidos en la primera ronda visual (ver `AUDITORIA-VISUAL.md`): un estado "presionado" cambia a un color SÓLIDO distinto (o a un `transform: scale(...)`), nunca baja la opacidad del color de fondo. La opacidad diluye el color contra lo que haya detrás y puede arruinar el contraste ya verificado. Cada `*Pressed` de las tablas de arriba fue verificado con su ratio WCAG real, no estimado.

## Orden de pantallas por impacto (migración de tokens)

Mismo orden ya aprobado y en curso para la segunda ronda visual (ver `ESTADO.md`/`AUDITORIA-VISUAL.md`):

1. `home.tsx` (hecho — Tanda A)
2. `ClassCard.tsx` + `BottomNavBar.tsx` + `AppHeader.tsx` + `Avatar.tsx` (hecho — Tanda A)
3. `community.tsx` + `calendar.tsx` (Tanda B, en curso)
4. `more.tsx` / `profile.tsx` (Tanda C)
5. Módulo RM y las pantallas oscuras propias de wodplace (admin-login, more) — paleta oscura, no la clara
6. `box-admin` / `super-admin` — Tailwind/shadcn, stack distinto; no se tocan en esta ronda

## Qué NO se toca

- `artifacts/wodplace/app/super-admin.tsx` y los 4 helpers de `api-server` citados en `ESTADO.md` para aal2/roles — frontera de seguridad ya validada en producción (S3-B), no superficie de trabajo visual.
- Ninguna dependencia nativa nueva (Reanimated, FlashList, gesture-handler, etc.) sin aprobación explícita de Pía, venga la sugerencia de donde venga (incluida cualquier skill).
- Ningún color de la paleta (ni el cobre ni el índigo ni los de contraste) hasta la "ronda de color" — ver "Decisiones abiertas".
- Nada de Fase 2 (los literales 13, 14, 17, 18, 20 listados en `AUDITORIA-VISUAL.md`) hasta tener las capturas anotadas.

## Decisiones abiertas

**Ronda de color:** las correcciones de contraste (b) y el destino del índigo y del cobre (a, e) se resuelven JUNTOS en una "ronda de color" posterior, con antes y después a la vista. **No se cambia ningún color suelto antes de eso** (ni un contraste, ni el índigo, ni el cobre), aunque el cambio parezca chico.

| # | Decisión | Estado |
|---|---|---|
| (a) | **Índigo frente a la identidad cobre.** La acción principal (`primary`) y la lavanda (`secondary`) son índigo desde la importación inicial (2026-07-12), sin decisión registrada; la identidad actual es beige y cobre. Opciones: mantener índigo como color de acción, pasar `primary` a cobre (como ya hace la paleta oscura), o híbrido. Alcance: 41 usos de `primary` en 25 archivos, 39 de `secondary` en 22 y 42 de `secondaryForeground` en 18 (ver "Identidad"). | **Abierta.** Se resuelve en la ronda de color. No se toca nada hasta entonces. |
| (b) | **Pares de contraste que no cumplen.** 18 pares en la paleta clara y 5 en la oscura (tabla de auditoría). Los de mayor impacto: `mutedForeground` (82 textos), `destructive`/`success`/`warning` como texto, `navActive` como texto, `destructiveForeground` sobre `destructive`. Correcciones propuestas, sin aplicar. | **Abierta — propuesta lista.** Se resuelve en la ronda de color, junto con (a) y (e), con revisión en teléfono. |
| (c) | **Fase 2 de valores sueltos** (espaciados/tamaños 13, 14, 17, 18, 20 y similares, fuera de los tokens). | **En espera** de las capturas anotadas (ver `AUDITORIA-VISUAL.md`). Sin cambios hasta entonces. |
| (d) | **Modo oscuro general.** Hoy la app del alumno es siempre clara; la paleta oscura solo se usa en el módulo RM y las pantallas admin de `wodplace`. No hay interruptor claro/oscuro. | **Inactiva / sin decidir.** Depende de (a), (b) y (e): un modo oscuro general necesita antes un `primary` y contrastes definidos. |
| (e) | **Paleta de marca completa** (beige, cobre, índigo, lavanda y semánticos). Se está reconsiderando en el chat de diseño; no es una decisión cerrada. | **En revisión.** Hasta que se resuelva, no se cambia ningún color. |
| (f) | **Botón deshabilitado: gris sólido, no atenuado.** Hoy un botón deshabilitado se ve atenuado con el color del botón (por ejemplo `opacity` 0,7 sobre el cobre o el índigo en `rm/record` y `wod/index` mientras guarda). Debe verse como un gris sólido propio (fondo y texto con contraste definido), igual que el estado presionado debe ser un color sólido. Necesita tokens nuevos (`*Disabled`) en las dos paletas. | **Anotada para la ronda de color** (junto con MovementSheet y la tarjeta de próxima clase de `home`, que no tienen token `*Pressed` adecuado). |
