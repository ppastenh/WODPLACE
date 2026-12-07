/**
 * Fixed, curated list of achievements — a design decision, not user data, so
 * it lives in code rather than a database table (same reasoning as
 * DAILY_QUOTES/PERMISSIONS-style constants elsewhere in this codebase).
 * `user_achievements` only records WHO unlocked WHAT and WHEN; this file is
 * the single source of truth for names/descriptions/category structure.
 *
 * `icon` is a Feather icon name (@expo/vector-icons/Feather, the icon set
 * wodplace already uses everywhere else) — kept as a plain string here so
 * this file has no dependency on any UI library; the client renders it
 * directly (`<Feather name={a.icon} />`). One exception: `"trophy"` (the 3
 * podium-place COMPETENCIA achievements) has no Feather equivalent, so
 * MedalBadge special-cases that one value to MaterialCommunityIcons and
 * tints it gold/silver/bronze by achievement id — see
 * wodplace/lib/medalColors.ts.
 *
 * Fase 1 covers 5 automatic categories (evaluate.ts computes all of these
 * from data that already exists: bookings, PRs, Comunidad, box tenure, app
 * usage). MOVIMIENTO (Fase 2) is coach-granted instead — box-admin's
 * member-detail.$id.tsx writes/deletes user_achievements rows directly via
 * Supabase (RLS lets box staff manage rows that carry a box_id, see
 * supabase/migrations/..._user_achievements_movimiento_rls.sql), never
 * evaluate.ts. box-admin keeps its OWN small {id, name} list for rendering
 * the checkboxes (a separate app, no shared package for this) — its ids
 * must match the ones below exactly, or a granted achievement won't show up
 * here with the right name/icon. The BW-relative tiers (back/front squat,
 * deadlift × 1x/1.5x/2x bodyweight) are Fase 3, not included yet.
 */

export type AchievementCategoryId =
  | "movimiento"
  | "constancia"
  | "pr"
  | "comunidad"
  | "box"
  | "wodplace"
  | "wod"
  | "competencia";

export type AchievementDef = {
  id: string;
  category: AchievementCategoryId;
  name: string;
  description: string;
  /** Feather icon name — see this file's own doc comment. */
  icon: string;
  /** Automatic ones are unlocked by evaluate.ts from existing data; manual
   *  ones (Fase 2) are granted by a coach in box-admin. */
  kind: "automatic" | "manual";
};

export const ACHIEVEMENT_CATEGORIES: Array<{ id: AchievementCategoryId; name: string }> = [
  { id: "box", name: "Box" },
  { id: "movimiento", name: "Movimiento" },
  { id: "constancia", name: "Constancia" },
  { id: "pr", name: "PR" },
  { id: "comunidad", name: "Comunidad" },
  { id: "wod", name: "WOD del Día" },
  { id: "competencia", name: "Competencia" },
  { id: "wodplace", name: "WODPLACE" },
];

// Hero/benchmark catalog ids — must match public.wods (see
// supabase/migrations/20260930090000_wod_of_the_day.sql). A fixed design
// decision like the rest of this file, not user data, so it's hardcoded here
// too rather than queried — same reasoning as BW_LIFTS in evaluate.ts.
export const HERO_WODS: Array<{ id: string; name: string }> = [
  { id: "fran", name: "Fran" },
  { id: "grace", name: "Grace" },
  { id: "helen", name: "Helen" },
  { id: "isabel", name: "Isabel" },
  { id: "diane", name: "Diane" },
  { id: "annie", name: "Annie" },
  { id: "nancy", name: "Nancy" },
  { id: "karen", name: "Karen" },
  { id: "fight-gone-bad", name: "Fight Gone Bad" },
  { id: "murph", name: "Murph" },
  { id: "chad", name: "Chad" },
  { id: "dt", name: "DT" },
  { id: "cindy", name: "Cindy" },
  { id: "angie", name: "Angie" },
  { id: "barbara", name: "Barbara" },
  { id: "chelsea", name: "Chelsea" },
  { id: "elizabeth", name: "Elizabeth" },
  { id: "linda", name: "Linda" },
  { id: "kalsu", name: "Kalsu" },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  // ── MOVIMIENTO — otorgadas a mano por el coach, no evaluadas por evaluate.ts.
  // Gimnasia:
  { id: "movimiento_pullup", category: "movimiento", kind: "manual", icon: "arrow-up", name: "Primera dominada", description: "Otorgada por el coach." },
  { id: "movimiento_strict_pullup", category: "movimiento", kind: "manual", icon: "arrow-up-circle", name: "Dominada estricta", description: "Otorgada por el coach." },
  { id: "movimiento_bar_muscle_up", category: "movimiento", kind: "manual", icon: "chevrons-up", name: "Muscle-up en barra", description: "Otorgada por el coach." },
  { id: "movimiento_ring_muscle_up", category: "movimiento", kind: "manual", icon: "circle", name: "Muscle-up en anillas", description: "Otorgada por el coach." },
  { id: "movimiento_double_under", category: "movimiento", kind: "manual", icon: "rotate-cw", name: "Doble salto", description: "Otorgada por el coach." },
  { id: "movimiento_triple_under", category: "movimiento", kind: "manual", icon: "repeat", name: "Triple salto", description: "Otorgada por el coach." },
  { id: "movimiento_handstand", category: "movimiento", kind: "manual", icon: "triangle", name: "Parada de manos", description: "Otorgada por el coach." },
  { id: "movimiento_hspu", category: "movimiento", kind: "manual", icon: "chevron-down", name: "Flexión de pino", description: "Otorgada por el coach." },
  { id: "movimiento_pistol_squat", category: "movimiento", kind: "manual", icon: "user", name: "Pistol squat", description: "Otorgada por el coach." },
  { id: "movimiento_rope_climb", category: "movimiento", kind: "manual", icon: "trending-up", name: "Subida de cuerda", description: "Otorgada por el coach." },
  { id: "movimiento_toes_to_bar", category: "movimiento", kind: "manual", icon: "corner-up-right", name: "Toes to bar", description: "Otorgada por el coach." },
  { id: "movimiento_chest_to_bar", category: "movimiento", kind: "manual", icon: "corner-up-left", name: "Chest to bar", description: "Otorgada por el coach." },
  // Levantamientos:
  { id: "movimiento_snatch", category: "movimiento", kind: "manual", icon: "zap", name: "Primer snatch", description: "Otorgada por el coach." },
  { id: "movimiento_clean", category: "movimiento", kind: "manual", icon: "zap", name: "Primer clean", description: "Otorgada por el coach." },
  { id: "movimiento_clean_and_jerk", category: "movimiento", kind: "manual", icon: "zap", name: "Clean & Jerk", description: "Otorgada por el coach." },
  { id: "movimiento_power_clean", category: "movimiento", kind: "manual", icon: "zap", name: "Power clean", description: "Otorgada por el coach." },
  { id: "movimiento_power_snatch", category: "movimiento", kind: "manual", icon: "zap", name: "Power snatch", description: "Otorgada por el coach." },
  { id: "movimiento_squat_clean", category: "movimiento", kind: "manual", icon: "zap", name: "Squat clean", description: "Otorgada por el coach." },
  { id: "movimiento_squat_snatch", category: "movimiento", kind: "manual", icon: "zap", name: "Squat snatch", description: "Otorgada por el coach." },
  { id: "movimiento_jerk", category: "movimiento", kind: "manual", icon: "zap", name: "Primer jerk", description: "Otorgada por el coach." },
  { id: "movimiento_split_jerk", category: "movimiento", kind: "manual", icon: "zap", name: "Split jerk", description: "Otorgada por el coach." },
  { id: "movimiento_push_jerk", category: "movimiento", kind: "manual", icon: "zap", name: "Push jerk", description: "Otorgada por el coach." },
  { id: "movimiento_overhead_squat", category: "movimiento", kind: "manual", icon: "arrow-up", name: "Overhead squat", description: "Otorgada por el coach." },
  { id: "movimiento_back_squat", category: "movimiento", kind: "manual", icon: "arrow-down", name: "Back squat", description: "Otorgada por el coach." },
  { id: "movimiento_front_squat", category: "movimiento", kind: "manual", icon: "arrow-down", name: "Front squat", description: "Otorgada por el coach." },
  { id: "movimiento_deadlift", category: "movimiento", kind: "manual", icon: "arrow-down-circle", name: "Deadlift", description: "Otorgada por el coach." },
  { id: "movimiento_bench_press", category: "movimiento", kind: "manual", icon: "minus", name: "Bench press", description: "Otorgada por el coach." },
  { id: "movimiento_strict_press", category: "movimiento", kind: "manual", icon: "arrow-up", name: "Strict press", description: "Otorgada por el coach." },
  { id: "movimiento_push_press", category: "movimiento", kind: "manual", icon: "arrow-up", name: "Push press", description: "Otorgada por el coach." },
  // Relativas al peso corporal (Fase 3) — automáticas, usan el RM ya cargado
  // + el peso corporal autorreportado en Ajustes de RM. Null bodyweight =
  // simplemente no se evalúan (evaluate.ts), no un error.
  { id: "movimiento_back_squat_1x", category: "movimiento", kind: "automatic", icon: "trending-up", name: "Back Squat 1×BW", description: "Levanta 1x tu peso corporal en back squat." },
  { id: "movimiento_back_squat_1_5x", category: "movimiento", kind: "automatic", icon: "award", name: "Back Squat 1.5×BW", description: "Levanta 1.5x tu peso corporal en back squat." },
  { id: "movimiento_back_squat_2x", category: "movimiento", kind: "automatic", icon: "star", name: "Back Squat 2×BW", description: "Levanta 2x tu peso corporal en back squat." },
  { id: "movimiento_front_squat_1x", category: "movimiento", kind: "automatic", icon: "trending-up", name: "Front Squat 1×BW", description: "Levanta 1x tu peso corporal en front squat." },
  { id: "movimiento_front_squat_1_5x", category: "movimiento", kind: "automatic", icon: "award", name: "Front Squat 1.5×BW", description: "Levanta 1.5x tu peso corporal en front squat." },
  { id: "movimiento_front_squat_2x", category: "movimiento", kind: "automatic", icon: "star", name: "Front Squat 2×BW", description: "Levanta 2x tu peso corporal en front squat." },
  { id: "movimiento_deadlift_1x", category: "movimiento", kind: "automatic", icon: "trending-up", name: "Deadlift 1×BW", description: "Levanta 1x tu peso corporal en deadlift." },
  { id: "movimiento_deadlift_1_5x", category: "movimiento", kind: "automatic", icon: "award", name: "Deadlift 1.5×BW", description: "Levanta 1.5x tu peso corporal en deadlift." },
  { id: "movimiento_deadlift_2x", category: "movimiento", kind: "automatic", icon: "star", name: "Deadlift 2×BW", description: "Levanta 2x tu peso corporal en deadlift." },

  // ── CONSTANCIA — rachas de días consecutivos reservando clases ────────────
  { id: "constancia_3", category: "constancia", kind: "automatic", icon: "zap", name: "Racha de hierro", description: "Entrena 3 días seguidos." },
  { id: "constancia_7", category: "constancia", kind: "automatic", icon: "calendar", name: "Sin excusas", description: "Entrena 7 días seguidos." },
  { id: "constancia_14", category: "constancia", kind: "automatic", icon: "shield", name: "Disciplina", description: "Entrena 14 días seguidos." },
  { id: "constancia_30", category: "constancia", kind: "automatic", icon: "trending-up", name: "Imparable", description: "Entrena 30 días seguidos." },
  { id: "constancia_60", category: "constancia", kind: "automatic", icon: "award", name: "Leyenda de la constancia", description: "Entrena 60 días seguidos." },
  { id: "constancia_100", category: "constancia", kind: "automatic", icon: "star", name: "Inquebrantable", description: "Entrena 100 días seguidos." },

  // ── PR — integrado con el módulo de RM ────────────────────────────────────
  { id: "pr_first", category: "pr", kind: "automatic", icon: "flag", name: "Primer PR", description: "Registra tu primer PR." },
  { id: "pr_5", category: "pr", kind: "automatic", icon: "bar-chart-2", name: "5 PRs", description: "Registra 5 PRs." },
  { id: "pr_10", category: "pr", kind: "automatic", icon: "bar-chart-2", name: "10 PRs", description: "Registra 10 PRs." },
  { id: "pr_25", category: "pr", kind: "automatic", icon: "bar-chart-2", name: "25 PRs", description: "Registra 25 PRs." },
  { id: "pr_50", category: "pr", kind: "automatic", icon: "bar-chart-2", name: "50 PRs", description: "Registra 50 PRs." },
  { id: "pr_break_ceiling", category: "pr", kind: "automatic", icon: "arrow-up-circle", name: "Rompe tu techo", description: "Supera tu propio récord anterior en un movimiento." },
  { id: "pr_comeback_30", category: "pr", kind: "automatic", icon: "refresh-cw", name: "Segundo aire", description: "Logra un PR después de 30 días sin mejorar ese movimiento." },
  { id: "pr_comeback_90", category: "pr", kind: "automatic", icon: "refresh-cw", name: "Resurgimiento", description: "Logra un PR después de 90 días sin mejorar ese movimiento." },
  { id: "pr_evolution_10", category: "pr", kind: "automatic", icon: "trending-up", name: "Evolución +10%", description: "Mejora un 10% tu primer registro de un movimiento." },
  { id: "pr_evolution_20", category: "pr", kind: "automatic", icon: "trending-up", name: "Evolución +20%", description: "Mejora un 20% tu primer registro de un movimiento." },
  { id: "pr_evolution_30", category: "pr", kind: "automatic", icon: "trending-up", name: "Evolución +30%", description: "Mejora un 30% tu primer registro de un movimiento." },

  // ── COMUNIDAD ──────────────────────────────────────────────────────────────
  { id: "community_first_like", category: "comunidad", kind: "automatic", icon: "heart", name: "Primer like", description: "Dale like a un post por primera vez." },
  { id: "community_first_comment", category: "comunidad", kind: "automatic", icon: "message-circle", name: "Primer comentario", description: "Comenta un post por primera vez." },
  { id: "community_first_post", category: "comunidad", kind: "automatic", icon: "edit-3", name: "Primer post", description: "Publica tu primer post en Comunidad." },
  { id: "community_10", category: "comunidad", kind: "automatic", icon: "users", name: "10 interacciones", description: "Suma 10 likes, comentarios o posts." },
  { id: "community_50", category: "comunidad", kind: "automatic", icon: "users", name: "50 interacciones", description: "Suma 50 likes, comentarios o posts." },

  // ── BOX — antigüedad y entrenamientos en tu box ───────────────────────────
  { id: "box_welcome", category: "box", kind: "automatic", icon: "home", name: "Bienvenido al Box", description: "Completa tu primer entrenamiento." },
  { id: "box_10", category: "box", kind: "automatic", icon: "map-pin", name: "10 entrenamientos", description: "Entrena 10 veces." },
  { id: "box_50", category: "box", kind: "automatic", icon: "map-pin", name: "50 entrenamientos", description: "Entrena 50 veces." },
  { id: "box_100", category: "box", kind: "automatic", icon: "award", name: "Local Legend", description: "Entrena 100 veces." },
  { id: "box_1_year", category: "box", kind: "automatic", icon: "clock", name: "Veterano", description: "Cumple 1 año en el box." },
  { id: "box_2_years", category: "box", kind: "automatic", icon: "shield", name: "Pilar del Box", description: "Cumple 2 años en el box." },

  // ── WODPLACE — uso de la app ───────────────────────────────────────────────
  { id: "wodplace_complete_profile", category: "wodplace", kind: "automatic", icon: "user-check", name: "Perfil completo", description: "Completa tu foto, frase, rango y fecha de nacimiento." },
  { id: "wodplace_first_photo", category: "wodplace", kind: "automatic", icon: "camera", name: "Primera foto", description: "Sube tu foto de perfil." },
  { id: "wodplace_first_pr", category: "wodplace", kind: "automatic", icon: "flag", name: "Primer PR registrado", description: "Registra tu primer PR en la app." },
  { id: "wodplace_first_booking", category: "wodplace", kind: "automatic", icon: "calendar", name: "Primera reserva", description: "Reserva tu primera clase." },
  { id: "wodplace_10_bookings", category: "wodplace", kind: "automatic", icon: "check-circle", name: "10 reservas", description: "Reserva 10 clases." },
  { id: "wodplace_50_bookings", category: "wodplace", kind: "automatic", icon: "check-circle", name: "50 reservas", description: "Reserva 50 clases." },
  { id: "wodplace_100_bookings", category: "wodplace", kind: "automatic", icon: "check-circle", name: "100 reservas", description: "Reserva 100 clases." },

  // ── WOD DEL DÍA — resultados registrados en el módulo de WOD del día ──────
  // Cantidad total de resultados registrados (héroe + propios del box):
  { id: "wod_count_1", category: "wod", kind: "automatic", icon: "zap", name: "Primer WOD", description: "Registra tu primer resultado de WOD del día." },
  { id: "wod_count_10", category: "wod", kind: "automatic", icon: "bar-chart-2", name: "10 WODs", description: "Registra 10 resultados de WOD del día." },
  { id: "wod_count_25", category: "wod", kind: "automatic", icon: "bar-chart-2", name: "25 WODs", description: "Registra 25 resultados de WOD del día." },
  { id: "wod_count_50", category: "wod", kind: "automatic", icon: "bar-chart-2", name: "50 WODs", description: "Registra 50 resultados de WOD del día." },
  { id: "wod_count_100", category: "wod", kind: "automatic", icon: "award", name: "100 WODs", description: "Registra 100 resultados de WOD del día." },
  { id: "wod_count_250", category: "wod", kind: "automatic", icon: "award", name: "250 WODs", description: "Registra 250 resultados de WOD del día." },
  { id: "wod_count_500", category: "wod", kind: "automatic", icon: "star", name: "500 WODs", description: "Registra 500 resultados de WOD del día." },
  // Primera vez registrando un resultado en cada nivel:
  { id: "wod_level_beginner", category: "wod", kind: "automatic", icon: "circle", name: "Nivel Beginner", description: "Registra un WOD en nivel Beginner." },
  { id: "wod_level_rookie", category: "wod", kind: "automatic", icon: "circle", name: "Nivel Rookie", description: "Registra un WOD en nivel Rookie." },
  { id: "wod_level_scaled", category: "wod", kind: "automatic", icon: "circle", name: "Nivel Scaled", description: "Registra un WOD en nivel Scaled." },
  { id: "wod_level_master", category: "wod", kind: "automatic", icon: "award", name: "Nivel Master", description: "Registra un WOD en nivel Master." },
  { id: "wod_level_rx", category: "wod", kind: "automatic", icon: "award", name: "Nivel RX", description: "Registra un WOD en nivel RX." },
  { id: "wod_level_elite", category: "wod", kind: "automatic", icon: "star", name: "Nivel Elite", description: "Registra un WOD en nivel Elite." },
  // Primera vez completando cada WOD héroe del catálogo:
  ...HERO_WODS.map(
    (w): AchievementDef => ({
      id: `wod_hero_${w.id}`,
      category: "wod",
      kind: "automatic",
      icon: "flag",
      name: w.name,
      description: `Completa el WOD "${w.name}".`,
    }),
  ),
  // Superar tu propia marca anterior en un WOD héroe ya hecho antes:
  { id: "wod_improve", category: "wod", kind: "automatic", icon: "trending-up", name: "Mejora tu tiempo", description: "Supera tu propia marca anterior en un WOD que ya habías hecho." },
  // 5 WODs registrados en la misma semana (lunes a domingo):
  { id: "wod_beast_mode", category: "wod", kind: "automatic", icon: "flame", name: "Modo Bestia", description: "Completa 5 WODs en la misma semana." },

  // ── COMPETENCIA — otorgadas a mano por el coach/admin del box, mismo
  // patrón que MOVIMIENTO (no un sistema de gestión de eventos todavía).
  { id: "competencia_first", category: "competencia", kind: "manual", icon: "flag", name: "Primera competencia", description: "Otorgada por el coach." },
  { id: "competencia_podium", category: "competencia", kind: "manual", icon: "award", name: "Primer podio", description: "Otorgada por el coach." },
  { id: "competencia_first_place", category: "competencia", kind: "manual", icon: "trophy", name: "Primer 1er lugar", description: "Otorgada por el coach." },
  { id: "competencia_second_place", category: "competencia", kind: "manual", icon: "trophy", name: "Primer 2do lugar", description: "Otorgada por el coach." },
  { id: "competencia_third_place", category: "competencia", kind: "manual", icon: "trophy", name: "Primer 3er lugar", description: "Otorgada por el coach." },
  { id: "competencia_recurring", category: "competencia", kind: "manual", icon: "repeat", name: "Competidor recurrente", description: "Otorgada por el coach." },
  { id: "competencia_count_3", category: "competencia", kind: "manual", icon: "bar-chart-2", name: "3 competencias", description: "Otorgada por el coach." },
  { id: "competencia_count_5", category: "competencia", kind: "manual", icon: "bar-chart-2", name: "5 competencias", description: "Otorgada por el coach." },
  { id: "competencia_count_10", category: "competencia", kind: "manual", icon: "bar-chart-2", name: "10 competencias", description: "Otorgada por el coach." },
  // Primera vez compitiendo en cada categoría de la escala de 6 niveles
  // (misma escala que wodplace_users.rank / wod_results.level).
  { id: "competencia_category_beginner", category: "competencia", kind: "manual", icon: "circle", name: "1era vez en Beginner", description: "Otorgada por el coach." },
  { id: "competencia_category_rookie", category: "competencia", kind: "manual", icon: "circle", name: "1era vez en Rookie", description: "Otorgada por el coach." },
  { id: "competencia_category_scaled", category: "competencia", kind: "manual", icon: "circle", name: "1era vez en Scaled", description: "Otorgada por el coach." },
  { id: "competencia_category_master", category: "competencia", kind: "manual", icon: "award", name: "1era vez en Master", description: "Otorgada por el coach." },
  { id: "competencia_category_rx", category: "competencia", kind: "manual", icon: "award", name: "1era vez en RX", description: "Otorgada por el coach." },
  { id: "competencia_category_elite", category: "competencia", kind: "manual", icon: "star", name: "1era vez en Elite", description: "Otorgada por el coach." },
];

export function achievementsByCategory(category: AchievementCategoryId): AchievementDef[] {
  return ACHIEVEMENTS.filter((a) => a.category === category);
}
