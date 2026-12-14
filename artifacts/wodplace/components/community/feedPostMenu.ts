/**
 * Acciones del menú de tres puntos de una publicación del feed de Comunidad (rediseño, pedido 7). Lógica PURA con las MISMAS reglas que
 * tiene hoy el menú de `app/community.tsx` (PostCard); solo cambian los textos y el orden:
 *  - administrador (del box): Borrar y, si la publicación tiene autor, Bloquear autor (no edita ni reporta, igual que hoy);
 *  - autor (no administrador): Editar (solo si el servidor la deja editar: `canEdit`) y Borrar;
 *  - cualquier otra persona: Reportar.
 * "Bloquear autor" es solo del administrador porque el servidor exige que quien llama administre ese box.
 * Cada acción lleva una `key` estable: la pantalla conecta cada una con la función que ya existe (onEdit, onDelete, onReport, onBlock).
 */
export type FeedMenuKey = 'edit' | 'delete' | 'report' | 'block';
export type FeedMenuAction = { key: FeedMenuKey; label: string; icon: 'edit-2' | 'trash-2' | 'flag' | 'slash'; destructive: boolean };

const ACTIONS: Record<FeedMenuKey, FeedMenuAction> = {
  edit: { key: 'edit', label: 'Editar', icon: 'edit-2', destructive: false },
  delete: { key: 'delete', label: 'Borrar', icon: 'trash-2', destructive: true },
  report: { key: 'report', label: 'Reportar', icon: 'flag', destructive: false },
  block: { key: 'block', label: 'Bloquear autor', icon: 'slash', destructive: true },
};

export function feedMenuActions({ isAdmin, isAuthor, canEdit, hasAuthorId }: { isAdmin: boolean; isAuthor: boolean; canEdit: boolean; hasAuthorId: boolean }): FeedMenuAction[] {
  if (isAdmin) return [ACTIONS.delete, ...(hasAuthorId ? [ACTIONS.block] : [])];
  if (isAuthor) return [...(canEdit ? [ACTIONS.edit] : []), ACTIONS.delete];
  return [ACTIONS.report];
}
