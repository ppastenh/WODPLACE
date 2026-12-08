# Plan: nuevo set de 4 reacciones (solo plan, sin código ni migraciones)

Fecha: 2026-12-08 · Rama: `chore/expo-sdk-57` · Estado: PROPUESTA, espera aprobación de Pía.

Set nuevo (decisión (an) de `DECISIONES-DISENO.md`, rama `rediseno`): ❤️ Apoyar, 🔥 ¡Vamos!, 🤘 Grande, 🏆 Celebrar. Hoy el servidor acepta 💪🔥👏❤️🎉.

## 1. Dónde se valida la lista de emojis

| Capa | Resultado |
|---|---|
| **Servidor, publicaciones** | `artifacts/api-server/src/routes/social.ts:48`, `ALLOWED_EMOJIS`. Se usa en 3 sitios: (a) `z.enum` al reaccionar (línea 386, si no coincide responde 400 "emoji inválido"); (b) al LEER el feed (línea 103) y (c) al responder tras reaccionar (línea 427): solo se listan en los conteos los emojis de la lista, así que una fila guardada con un emoji fuera de la lista queda **escondida del conteo** (aunque `myReaction` sí la devuelve). |
| **Servidor, avisos del box** | `artifacts/api-server/src/routes/boxes.ts:21`, `ANNOUNCEMENT_REACTION_EMOJIS`, MISMA lista duplicada, con su propio `z.enum` (línea 866). Tabla distinta (`announcement_reactions`). |
| **Base de datos** | **Sin restricción sobre el emoji** (`text NOT NULL`, sin CHECK ni triggers). **CORRECCIÓN (2026-12-08):** la versión anterior de este plan decía que tampoco había único por persona; era un error mío (solo miré `pg_constraint`, no `pg_indexes`). Sí existen `social_reactions_post_user_idx (post_id, user_id)` y `announcement_reactions_announcement_user_idx (announcement_id, user_id)`, ambos UNIQUE, y hay 0 duplicados. |
| **App** | Comunidad (`app/community.tsx:723,843`) solo dibuja y manda ❤️; el perfil (`PostsGrid.tsx`) dibuja cualquier emoji que llegue como texto. El set nuevo, con nombre y descripción, vive en `components/profile/postReactions.ts` (rama `rediseno`, aún sin conectar). |
| **OpenAPI** | No lo menciona: `lib/api-spec/openapi.yaml` no tiene reacciones; los hooks (`lib/api-client-react/src/social.ts`, `myBox.ts`) están escritos a mano y el emoji es `string`. Nada que regenerar. |
| Otros | `check-booking-notifications.ts:185` reacciona con 🔥 (sigue válido); `seed-community.ts` usa ❤️ (válido). El texto de la notificación incluye el emoji tal cual. |

## 2. Reacciones que existen hoy (solo conteos, consulta de solo lectura, transacción `READ ONLY` con rollback)

| Tabla | Emoji | Total | De prueba (correo `@wodplace.test`, `test…`, `prueba…`, `seed…`) |
|---|---|---|---|
| `social_reactions` | ❤️ | 2 (en 2 publicaciones, 1 box) | 0 (parecen reales; el criterio es por correo, no lo puedo asegurar) |
| `social_reactions` | 💪 👏 🎉 🔥 | **0** | — |
| `announcement_reactions` | todas | **0** | — |

Notificaciones "Nueva reacción" guardadas: 0. Conclusión: **no existe ninguna reacción 💪, 👏 ni 🎉** en la base. Las 2 ❤️ ya son del set nuevo.

## 3. Qué hacer con las reacciones viejas 💪 👏 🎉

- **Hoy no hay datos que convertir ni borrar.** Además, ninguna versión de la app publicada puede haberlas creado: Comunidad solo manda ❤️. Por eso **recomiendo NO hacer migración** y tratar esto como un cambio de código del servidor.
- **Recomendación si, justo antes de desplegar, aparece alguna** (se vuelve a contar entonces): **convertir**, no borrar: 💪→🤘, 👏→🤘, 🎉→🏆 (borrar le quitaría a la gente un gesto de apoyo y de paso falsearía los conteos). Se convertiría con un `UPDATE` acotado a esos tres emojis, en ambas tablas, con respaldo (ver §4). Como cada persona tiene una sola reacción por publicación, la conversión no puede chocar consigo misma. Mientras no se convierta, esas filas quedarían escondidas del conteo (por el filtro de lectura, §1).
- **App vieja con los emojis nuevos** (la que hoy está en las tiendas): al leer, el feed de Comunidad solo cuenta ❤️ (otras reacciones no se ven ni se cuentan, y `isLiked` solo se enciende con ❤️); el perfil (`PostsGrid`) sí las muestra, porque pinta cualquier texto, y el emoji nuevo debería verse (🤘/🏆 dependen de la tipografía del teléfono). No puede romperse ni fallar: el emoji es solo un texto. La app vieja nunca manda 🤘/🏆, así que tampoco recibe errores.
- **App nueva contra servidor viejo** (el riesgo real): 🤘 y 🏆 darían 400 y la app, que ignora el error en silencio, parecería no responder. Por eso **el orden de despliegue es: primero el servidor, después la app**. Como el servidor se despliega al hacer push a `chore/expo-sdk-57` y el diseño se une después, ese orden se da solo.

## 4. ¿Hace falta migración?

**No, tal como están hoy los datos** (0 filas por convertir y ninguna restricción que cambiar). Cambios de código que sí se necesitan (todos en `chore/expo-sdk-57`):
1. Una sola lista compartida, p. ej. `artifacts/api-server/src/lib/reactionSet.ts` con `["❤️", "🔥", "🤘", "🏆"]`, usada por `social.ts` y por `boxes.ts` (hoy está copiada en dos sitios, ese es el origen del riesgo de que se desalineen).
2. Mantener el filtro de lectura con la lista nueva.

**Plan condicional (solo si el recuento previo al despliegue da > 0):** migración `supabase/migrations/<fecha>_reactions_new_set.sql` con `UPDATE` de los 3 emojis en las 2 tablas; **respaldo** previo en una tabla `reactions_backup_<fecha>` (id, tabla, emoji original, con RLS activado desde el día uno y sin acceso para `anon`/`authenticated`), y **reversa** en `supabase/rollbacks/<fecha>_reactions_new_set.revert.sql` que restaura el emoji original desde el respaldo. Como todas las reversas de esa carpeta, la corre Pía a mano en el SQL Editor. Antes de tocar nada: mostrar los conteos y esperar su OK (la base es la misma que producción).

## 5. Pruebas que cambiaría

- `scripts/src/check-booking-notifications.ts` (necesita cuentas desechables, `DATABASE_URL`, etc.): hoy reacciona con 🔥, que sigue siendo válido. Agregar: ❤️, 🤘 y 🏆 aceptados (200); 💪 (y 👏, 🎉) rechazados con 400; mismo emoji dos veces = quita la reacción; otro emoji = la cambia; el conteo solo lista el set nuevo; lo mismo para los avisos del box. Debe dejar 0 restos.
- `scripts/src/test-home-logic.ts` (rama `rediseno`): la prueba informativa "el servidor hoy solo acepta ❤️ y 🔥" pasa a ser estricta: las 4 del set deben estar aceptadas. Falla mientras el servidor no se cambie, a propósito.
- Prueba nueva, sin base de datos: que `social.ts` y `boxes.ts` importen la MISMA lista compartida y que esa lista coincida con la de la app.
- `check:community-comments`: no cambia; solo se vuelve a correr como regresión porque se toca `/social/*` (es obligatorio por CLAUDE.md antes de ese commit), junto con el typecheck.

## 6. Hallazgo aparte (CORREGIDO)

La versión anterior decía que faltaba el único por persona y publicación: **era falso**, los índices únicos ya existen en la base (ver §1) y no hay duplicados, así que NO hace falta ninguna migración. Lo que sí fallaba: dos toques simultáneos no duplicaban, pero el segundo recibía error 500; se arregló en el servidor con `ON CONFLICT DO NOTHING` (commit aparte).

## Qué necesito de ti

1. ¿Avisos y publicaciones usan el mismo set de 4? (el plan supone que sí).
2. Tu OK para implementar el cambio de código (§4, puntos 1 y 2) y las pruebas (§5), sin migración.
3. (resuelto: ver §6).
