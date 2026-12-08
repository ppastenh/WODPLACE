# PLAN-COMENTARIOS.md — comentar desde el perfil sin entrar a Comunidad (opción A)

Estado: **solo plan, sin código.** Rama: `chore/expo-sdk-57`. Nada de esto se hace sin la aprobación de Pía.

## 1. Qué hay hoy

En `artifacts/wodplace/app/community.tsx` los comentarios de publicaciones viven en `CommentsModal` (líneas ~228–385), dentro del mismo archivo de la pantalla. Hay una copia casi igual para avisos, `AnnouncementCommentsModal` (~391–545). La pantalla los abre con el estado `commentsPost` / `commentsVisible`.

`PostDetailModal` (en `components/PostsGrid.tsx`) muestra la publicación y el **contador** de comentarios, pero no la lista ni el campo para escribir.

## 2. Qué es lógica y qué es dibujo (en `CommentsModal`)

**Lógica** (se mueve tal cual, sin cambiar comportamiento):
- Cargar comentarios: `useComments(postId)` (ya vive en `lib/api-client-react/src/social.ts`; 20 por página, cursor, `error`, `refresh`, `fetchNextPage`).
- Publicar: `addComment` (de `useSocialMutations`), con la regla de cuenta no activa ("Cuenta no activa…") y el borrador (`draft`, `submitting`).
- Eliminar: `deleteComment`, con confirmación (Alert) y mensaje de error del servidor. Puede eliminar el autor del comentario o el administrador (`item.userId === userId || isAdmin`).
- Avisar el cambio de contador: `onDelta(postId, +1/-1)`.
- Recargar al abrir (`useEffect` sobre `visible` y `post.id`).

**Dibujo:** el `Modal` con fondo, la hoja que sube, `KeyboardAvoidingView`, la lista de comentarios (avatar, nombre, `relativeTime`, texto, botón eliminar), el campo de texto y el botón enviar, `CommentsLoadError` (estado de error con reintentar), estado vacío y cargando.

**Reportar / bloquear:** NO son parte del modal de comentarios. `reportPost` y `blockAuthor` se usan desde el menú de cada publicación (`ReportModal`, `blockAuthor` en la pantalla). Este plan **no** los mueve. Hoy no existe reportar un comentario suelto; no se agrega.

## 3. Propuesta

Crear un componente reutilizable `components/comments/PostCommentsSheet.tsx` con la misma interfaz que hoy tiene `CommentsModal`:

```
<PostCommentsSheet post userId authorName isAdmin isActive visible onClose onDelta colors />
```

- Se mueve el código de `CommentsModal` (lógica + dibujo) sin reescribirlo; solo cambia de archivo. `CommentsLoadError` y `relativeTime` se mueven o se exportan junto con él.
- `community.tsx` pasa a importarlo y se borra su copia local. El resto de `community.tsx` (feed, avisos, reacciones, reportes, creador) no cambia.
- Desde el perfil: `PostDetailModal` (o el botón "Comentar" de las tarjetas de texto) recibe una acción opcional `onComment(post)`; el perfil abre `PostCommentsSheet` con la publicación elegida. Si el cambio de contador (`onDelta`) ocurre, el perfil actualiza la lista con `updatePost` de `useMyPosts` (ya existe).
- **Avisos (`AnnouncementCommentsModal`) quedan como están en esta etapa.** El perfil no muestra avisos. Se puede unificar después con un componente genérico, pero mezclarlo ahora agranda el riesgo sin beneficio para el perfil.

## 4. Archivos que se tocarían

| Archivo | Cambio |
|---|---|
| `components/comments/PostCommentsSheet.tsx` (nuevo) | El `CommentsModal` movido |
| `app/community.tsx` | Borrar la copia local, importar el componente nuevo (sensible: es Comunidad) |
| `components/PostsGrid.tsx` | `PostDetailModal` con `onComment` opcional (también lo usa `member/[id]`; sin la prop se ve igual que hoy) |
| `app/profile.tsx` | Estado de la publicación a comentar, abrir el componente, `updatePost` al cambiar el contador |
| Tarjetas del perfil (`ProfilePostCards`, `PostActions`) | Ya tienen `onComment`; solo se activa la bandera |
| `scripts/src/` | Pruebas nuevas (sección 7) |

`lib/api-client-react` **no cambia**: los hooks ya existen.

## 5. ¿Hace falta algo del servidor?

**No para el caso base.** Las rutas `GET/POST /social/posts/:id/comments` y `DELETE …/comments/:commentId` ya existen y ya validan caja, sesión y permisos (probadas por `check:community-comments`). Un alumno del mismo box ve las publicaciones del perfil, así que puede comentar igual que hoy.

Puntos a confirmar antes (no a cambiar):
- Perfil **propio**: el servidor ya permite comentar la propia publicación (Comunidad lo permite hoy).
- Perfil **de otra persona** (`member/[id]`, pedido 5): la ruta se rige por el box de la publicación; hay que confirmar con `check:community-comments` que alguien de otro box no puede, algo que ya cubre.
- Notificación al autor del comentario: ya la crea el servidor (cubierta por `check:booking-notifications`).

## 6. Cómo no romper Comunidad

1. Mover el código **sin modificarlo** (mismas props, mismos textos, mismos estilos). Los estilos que hoy comparte con el resto de `community.tsx` (por ejemplo `commentTime`) se copian al archivo nuevo, no se comparten entre los dos.
2. Un solo commit para el movimiento, separado del que lo conecta al perfil; así, si algo se ve distinto en Comunidad, se revierte solo ese.
3. Antes y después del movimiento: `check:community-comments` (servidor) más la checklist de teléfono fija ("el comentario se ve para el autor, para otro alumno y para el administrador"), porque el servidor no prueba el dibujo (así se coló la lista con alto cero).
4. Prueba automática que compare: `community.tsx` ya no define `CommentsModal`, importa el componente, y las props que le pasa son las mismas.

## 7. Error de hooks al abrir `/community` directamente

**Causa encontrada (leyendo el código):** en `CommunityScreen`, línea ~1017, hay `if (!user) return null;` y **después** de él se llaman hooks (`useCallback` en `handleDelta`, línea ~1199, y `handleAnnouncementDelta`, ~1204). Al abrir `/community` directo, el primer dibujo ocurre con `user` aún sin cargar: se dibuja con menos hooks y, al llegar el usuario, React lanza "Rendered more hooks than during the previous render".

**Recomendación:** arreglarlo, pero **en un commit aparte y antes** del movimiento de comentarios: subir esos dos `useCallback` por encima del `if (!user) return null;` (o convertirlos en funciones normales). Es un cambio de dos líneas sin efecto en el comportamiento cuando hay usuario. Va primero porque, si no, no se puede saber si un error al probar viene del movimiento o de esto. Lo ideal es confirmarlo reproduciéndolo en web antes (abrir `/community` con la sesión recién cargando).

## 8. Pruebas

- Lógica pura (sin renderizador en el repo): extraer las reglas del componente a funciones sin React (¿puede comentar?: `isActive`; ¿puede eliminar?: autor o admin; texto recortado vacío no se envía) y probarlas con `test-home-logic` o un archivo propio.
- Comprobación de código (como las que ya existen): `community.tsx` importa `PostCommentsSheet` y no define `CommentsModal`; el perfil no hace llamadas de red propias; los hooks usados son `useComments` y `useSocialMutations` sin cambios.
- Servidor: `check:community-comments` y `check:booking-notifications` (la última porque el comentario notifica).
- Teléfono (Pía): comentar desde Comunidad (igual que antes), comentar desde el perfil, el contador del perfil sube, eliminar el propio, admin elimina uno ajeno, cuenta no activa ve el aviso, teclado no tapa el campo, y "el comentario se ve para el autor, para otro alumno y para el administrador".
- Siempre: typecheck y `test:home-logic`.

## 9. Orden sugerido (cada paso, un commit, con tu aprobación)

1. Arreglo de hooks en `community.tsx` (aparte).
2. Mover `CommentsModal` a `PostCommentsSheet` sin cambios; probar Comunidad en el teléfono.
3. Conectarlo al perfil (esto es diseño/presentación: en `rediseno`, con `DESIGN_SENSITIVE_OK` para los archivos sensibles que toque) y activar la bandera de "Comentar".

Los pasos 1 y 2 tocan `community.tsx`, que es de código/seguridad (rama `chore/expo-sdk-57`); el 3 va en `rediseno` después de unir.

## 10. Lo que NO incluye

Comentarios de avisos, reportar comentarios, editar comentarios, respuestas anidadas, cambios de servidor.
