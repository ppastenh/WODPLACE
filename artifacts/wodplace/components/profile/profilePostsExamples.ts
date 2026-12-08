import type { ProfilePostItem } from '@/components/profile/groupProfilePosts';

/**
 * Datos de EJEMPLO de "Mis publicaciones" para la Galería (dev). Textos y fechas ficticios. Las fotos son SOLO archivos que ya están en el
 * proyecto y figuran en CREDITOS-IMAGENES.md, sin personas ni caras (anillo, pizarra, paisaje, fondos). Solo desarrollo.
 */
const ANILLO: number = require('../../assets/images/home/home-banner-anillo.jpg');
const PIZARRA = require('../../assets/images/home/home-card-pizarra.jpg');
const PAISAJE = require('../../assets/images/home/home-fondo-frase.jpg');
const MEDALLAS = require('../../assets/images/home/home-fondo-medallas.jpg');
const SIN_BOX = require('../../assets/images/home/home-fondo-sin-box.jpg');
/** Dirección que no existe: la tarjeta muestra el ícono de imagen que no carga. */
const ROTA = 'https://imagen-que-no-existe.invalid/foto.jpg';

let n = 0;
const post = (createdAt: string, body: string, imageUri: string | number | null): ProfilePostItem => ({ id: `ej-${++n}`, createdAt, body, imageUri });
/** Día de hoy (hora de Chile) a las 21:30 para probar "Hoy, 21:30": se toma de la fecha actual. */
const HOY = new Date().toISOString();

const LARGO =
  'Hoy fue una de esas clases que cuesta empezar y después no quieres que terminen. Calentamos con movilidad de cadera, seguimos con sentadillas pesadas y cerramos con un WOD corto pero brutal. Gracias al equipo por el aliento en las últimas rondas, sin ustedes no salía el último set. A seguir sumando semanas.';

/** `reachedEnd` falso = todavía hay más páginas (no se muestra el cierre y se retiene la última foto sola). */
export type ProfilePostsScenario = { title: string; posts: ProfilePostItem[]; reachedEnd: boolean };

export const PROFILE_POSTS_SCENARIOS: ProfilePostsScenario[] = [
  {
    title: 'texto-foto-texto (3 meses)',
    reachedEnd: true,
    posts: [
      post(HOY, 'Nuevo PR en peso muerto, por fin pasé los 100 kilos.', null),
      post('2026-12-05T15:00:00.000Z', 'Mi rincón favorito del box.', ANILLO),
      post('2026-11-20T15:00:00.000Z', 'Descanso activo hoy: caminata larga y mucha agua.', null),
      post('2026-10-12T15:00:00.000Z', 'Primera clase de gimnasia del mes.', null),
      post('2026-03-14T15:00:00.000Z', 'Aquí empecé.', null),
    ],
  },
  { title: '2 fotos seguidas', reachedEnd: true, posts: [post('2026-12-07T15:00:00.000Z', 'Pizarra del día', PIZARRA), post('2026-12-06T15:00:00.000Z', 'Cumbre de la semana', PAISAJE)] },
  {
    title: '3 fotos (par + completa)',
    reachedEnd: true,
    posts: [post('2026-12-07T15:00:00.000Z', 'Aros', ANILLO), post('2026-12-06T15:00:00.000Z', '', PIZARRA), post('2026-12-04T15:00:00.000Z', 'Vista desde el entrenamiento al aire libre', PAISAJE)],
  },
  {
    title: '5 fotos (par + par + completa)',
    reachedEnd: true,
    posts: [
      post('2026-12-07T15:00:00.000Z', 'Aros', ANILLO),
      post('2026-12-06T15:00:00.000Z', 'Pizarra', PIZARRA),
      post('2026-12-05T15:00:00.000Z', '', PAISAJE),
      post('2026-12-04T15:00:00.000Z', 'Medallas del mes', MEDALLAS),
      post('2026-12-03T15:00:00.000Z', 'Box vacío antes de la clase de las 7', SIN_BOX),
    ],
  },
  {
    title: 'varios textos seguidos',
    reachedEnd: true,
    posts: [
      post('2026-12-07T15:00:00.000Z', 'Lunes de fuerza, a darle.', null),
      post('2026-12-06T15:00:00.000Z', 'Gracias por el aguante en la clase de ayer.', null),
      post('2026-11-30T01:00:00.000Z', 'Alguien para entrenar el sábado temprano?', null),
    ],
  },
  { title: 'foto con texto + foto sin texto (par)', reachedEnd: true, posts: [post('2026-12-07T15:00:00.000Z', 'Con texto: pizarra de hoy, mucho trabajo de barra', PIZARRA), post('2026-12-06T15:00:00.000Z', '', ANILLO)] },
  { title: '2 fotos de meses distintos (no se emparejan)', reachedEnd: true, posts: [post('2026-12-02T15:00:00.000Z', 'Primera de diciembre', ANILLO), post('2026-11-28T15:00:00.000Z', 'Última de noviembre', PAISAJE)] },
  { title: 'texto largo (con "Leer más")', reachedEnd: true, posts: [post('2026-12-07T15:00:00.000Z', LARGO, null)] },
  {
    title: 'emojis y saltos de línea',
    reachedEnd: true,
    posts: [post('2026-12-07T15:00:00.000Z', 'Semana completa 💪🔥\n\nLunes: fuerza\nMiércoles: gimnasia\nViernes: WOD largo 🏋️\n\n¡Vamos por más! 🎉', null)],
  },
  {
    title: 'palabra larga y enlace (sin desbordar)',
    reachedEnd: true,
    posts: [post('2026-12-07T15:00:00.000Z', 'Receta: https://ejemplo.invalid/recetas/avena-proteica-con-platano-y-mantequilla-de-mani-para-despues-del-entrenamiento y anótenla.', null)],
  },
  {
    title: 'imagen que no carga',
    reachedEnd: true,
    posts: [post('2026-12-07T15:00:00.000Z', 'Esta foto no carga', ROTA), post('2026-12-06T15:00:00.000Z', '', ANILLO), post('2026-12-05T15:00:00.000Z', 'Foto completa que tampoco carga', ROTA)],
  },
  { title: '1 sola publicación de texto', reachedEnd: true, posts: [post('2026-12-07T15:00:00.000Z', 'Mi primera publicación en la comunidad.', null)] },
  { title: '1 sola foto', reachedEnd: true, posts: [post('2026-12-07T15:00:00.000Z', 'La única foto', PAISAJE)] },
  {
    title: 'lista sin terminar (última foto retenida, sin cierre)',
    reachedEnd: false,
    posts: [post('2026-12-07T15:00:00.000Z', 'Un texto', null), post('2026-12-06T15:00:00.000Z', 'Foto que queda sola al final', ANILLO)],
  },
];

/** Publicaciones de TEXTO para probar las acciones ("Apoyar" / "Comentar") en las 4 variantes de la Galería. */
export const PROFILE_ACTIONS_POSTS: ProfilePostItem[] = [
  post(HOY, 'Nuevo PR en peso muerto, por fin pasé los 100 kilos.', null),
  post('2026-12-05T15:00:00.000Z', 'Descanso activo hoy: caminata larga y mucha agua.', null),
  post('2026-12-02T15:00:00.000Z', LARGO, null),
];

/** Grilla corta para los escenarios de carga y de error de la Galería (pedido 3). */
export const STATE_POSTS_SHORT: ProfilePostItem[] = [
  post('2026-12-07T15:00:00.000Z', 'Lunes de fuerza, a darle.', null),
  post('2026-12-06T15:00:00.000Z', 'Pizarra del día', PIZARRA),
  post('2026-12-05T15:00:00.000Z', '', ANILLO),
  post('2026-12-02T15:00:00.000Z', 'Descanso activo hoy: caminata larga y mucha agua.', null),
];

/** Termina en una foto que quedaría sola: con hasMore se retiene; si la página siguiente falla, SE MUESTRA. */
export const STATE_POSTS_HELD: ProfilePostItem[] = [
  post('2026-12-07T15:00:00.000Z', 'Nuevo PR en peso muerto.', null),
  post('2026-12-06T15:00:00.000Z', 'Foto que antes quedaba escondida', PAISAJE),
];
