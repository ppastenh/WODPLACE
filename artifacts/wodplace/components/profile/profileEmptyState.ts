/**
 * Textos del estado vacío de "Mis publicaciones" (rediseño, pedido 2). No se conecta a nada todavía.
 */
// CUÁNDO se muestra el estado vacío lo decide `getPostsViewState` (postsViewState.ts): solo con la carga terminada, sin error y con 0 publicaciones.

export const EMPTY_TITLE = 'Cada historia comienza aquí.';
export const EMPTY_DESCRIPTION = 'Comparte tus entrenamientos, logros y momentos con tu comunidad. Este será tu espacio para recordarlos.';
export const EMPTY_BUTTON = 'Crear mi primera publicación';
export const EMPTY_QUOTE = 'Tu historia dentro del box, en un solo lugar.';
/** Perfil de OTRA persona: solo ilustración y este texto, sin botón ni frase. */
export const EMPTY_OTHER_PERSON = 'Aún no hay publicaciones.';

/** Textos de la pantalla de error (sin datos) y del aviso al final de la lista (pedido 3). */
export const LOADING_LABEL = 'Cargando tus publicaciones';
export const LOADING_MORE_LABEL = 'Cargando más publicaciones';
export const ERROR_TITLE = 'No pudimos cargar tus publicaciones.';
export const ERROR_BODY = 'Revisa tu conexión e inténtalo de nuevo.';
export const ERROR_RETRY = 'Reintentar';
export const ERROR_MORE = 'No pudimos cargar más publicaciones.';
