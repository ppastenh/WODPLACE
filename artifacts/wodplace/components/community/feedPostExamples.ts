import { Image } from 'react-native';
import type { FeedPostView } from '@/components/community/FeedPostCard';

/**
 * Datos de EJEMPLO del feed de Comunidad para la Galería (dev). Textos, nombres y fechas ficticios. Las fotos son SOLO archivos que ya están en el
 * proyecto y figuran en CREDITOS-IMAGENES.md, sin personas ni caras. Solo desarrollo.
 */
// En el teléfono la foto es un número que se resuelve con Image.resolveAssetSource; en la web (react-native-web) esa función no existe y la foto ya viene como dirección.
const asUri = (module: number | string | { uri: string }): string => {
  if (typeof module === 'string') return module;
  if (typeof module === 'object') return module.uri;
  return typeof Image.resolveAssetSource === 'function' ? Image.resolveAssetSource(module).uri : String(module);
};
const ANILLO = asUri(require('../../assets/images/home/home-banner-anillo.jpg'));
const PIZARRA = asUri(require('../../assets/images/home/home-card-pizarra.jpg'));
const PAISAJE = asUri(require('../../assets/images/home/home-fondo-frase.jpg'));
const MEDALLAS = asUri(require('../../assets/images/home/home-fondo-medallas.jpg'));
/** Dirección que no existe: la foto muestra el ícono de imagen que no carga. */
const ROTA = 'https://imagen-que-no-existe.invalid/foto.jpg';

const HOY = new Date().toISOString();
const DIAS = (n: number): string => new Date(Date.now() - n * 86_400_000).toISOString();
const LARGO =
  'Hoy fue una de esas clases que cuesta empezar y después no quieres que terminen. Calentamos con movilidad de cadera, seguimos con sentadillas pesadas y cerramos con un WOD corto pero intenso. Al final nos quedamos un rato conversando sobre la semana, las metas del mes y lo bien que se siente volver a entrenar en grupo. Gracias al coach por la paciencia con las cargas y a todos por el aliento en los últimos metros.';

export type FeedExample = { title: string; post: FeedPostView; isAdmin: boolean; isAuthor: boolean; canEdit: boolean };

const base = { authorAvatarUri: null, myReaction: null, imageUris: [] as string[] };

export const FEED_EXAMPLES: FeedExample[] = [
  { title: 'solo texto corto, de otra persona, sin reaccionar ni comentarios', isAdmin: false, isAuthor: false, canEdit: false, post: { ...base, id: 'f1', authorName: 'Camila Autora', createdAt: HOY, body: 'Hoy entrené fuerza. Sentadilla pesada y buen ánimo.' } },
  { title: 'texto largo (Leer más), con ❤️', isAdmin: false, isAuthor: false, canEdit: false, post: { ...base, id: 'f2', authorName: 'Diego Prueba', createdAt: DIAS(1), body: LARGO, myReaction: '❤️', topReaction: '🔥' } },
  { title: '1 foto, con 🔥', isAdmin: false, isAuthor: false, canEdit: false, post: { ...base, id: 'f3', authorName: 'Sofía Sinfoto', createdAt: DIAS(2), body: 'Foto del box al terminar.', imageUris: [ANILLO], myReaction: '🔥', topReaction: '🔥' } },
  { title: '2 fotos, con 🤘', isAdmin: false, isAuthor: false, canEdit: false, post: { ...base, id: 'f4', authorName: 'Camila Autora', createdAt: DIAS(4), body: 'Dos fotos del WOD de hoy.', imageUris: [PIZARRA, PAISAJE], myReaction: '🤘', topReaction: '🤘' } },
  { title: '3 fotos, con 🏆', isAdmin: false, isAuthor: false, canEdit: false, post: { ...base, id: 'f5', authorName: 'Diego Prueba', createdAt: DIAS(9), body: 'Tres fotos del evento.', imageUris: [ANILLO, PAISAJE, MEDALLAS], myReaction: '🏆', topReaction: '❤️' } },
  { title: '4 fotos (2×2), sin texto', isAdmin: false, isAuthor: false, canEdit: false, post: { ...base, id: 'f6', authorName: 'Sofía Sinfoto', createdAt: DIAS(30), body: '', imageUris: [ANILLO, PIZARRA, PAISAJE, MEDALLAS] } },
  { title: 'foto que no carga', isAdmin: false, isAuthor: false, canEdit: false, post: { ...base, id: 'f7', authorName: 'Camila Autora', createdAt: DIAS(40), body: 'La foto no cargó.', imageUris: [ROTA] } },
  { title: 'MI publicación (menú: Editar y Borrar)', isAdmin: false, isAuthor: true, canEdit: true, post: { ...base, id: 'f8', authorName: 'Diego Prueba', createdAt: HOY, body: 'Mi publicación: el menú ofrece Editar y Borrar.' } },
  { title: 'MI publicación que ya no se puede editar (solo Borrar)', isAdmin: false, isAuthor: true, canEdit: false, post: { ...base, id: 'f9', authorName: 'Diego Prueba', createdAt: DIAS(20), body: 'Pasó el plazo para editar.' } },
  { title: 'vista del ADMINISTRADOR (menú: Borrar y Bloquear autor)', isAdmin: true, isAuthor: false, canEdit: false, post: { ...base, id: 'f10', authorName: 'Camila Autora', createdAt: DIAS(1), body: 'El administrador puede borrar y bloquear al autor.' } },
  { title: 'enlace larguísimo sin espacios (se corta dentro de la tarjeta, con Leer más)', isAdmin: false, isAuthor: false, canEdit: false, post: { ...base, id: 'f11', authorName: 'Camila Autora', createdAt: DIAS(3), body: 'Mira esta rutina completa: https://ejemplo.cl/rutinas/entrenamiento-de-fuerza/semana-12/dia-3/sentadilla-frontal-con-pausa-y-tempo-controlado-para-todas-las-categorias-del-box?utm_source=comunidad&utm_medium=publicacion&utm_campaign=rutina-semanal-de-fuerza-y-acondicionamiento Y una palabra inmensa: Supercalifragilisticoespialidosoextraordinariamenteinterminable' } },
  { title: 'muchos saltos de línea (máximo 6 líneas, con Leer más)', isAdmin: false, isAuthor: false, canEdit: false, post: { ...base, id: 'f12', authorName: 'Camila Autora', createdAt: DIAS(6), body: 'Mi rutina de hoy:\n\nSentadilla 5x5\nPress militar 4x8\nDominadas 4x10\nRemo 3x12\nPlancha 3x1 min\nEstiramiento final\n\nGracias por leer.', topReaction: '🔥' } },
];
