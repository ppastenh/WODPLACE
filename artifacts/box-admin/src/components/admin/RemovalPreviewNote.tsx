/**
 * Bajo "¿Eliminar la reserva de …?": quién subirá de la lista de espera ("Subirá Ana") o por qué nadie puede subir. Es una vista
 * previa; lo que de verdad pasa lo decide el servidor al confirmar y se muestra después en el aviso. Sin texto = quitar no mueve a nadie.
 */
export function RemovalPreviewNote({ loading, text }: { loading: boolean; text: string | null }) {
  if (loading) return <p className="rounded-2xl bg-secondary/40 p-3 text-xs text-muted-foreground">Revisando la lista de espera...</p>;
  if (!text) return null;
  return <p className="rounded-2xl border border-border/60 bg-secondary/40 p-3 text-sm font-semibold text-foreground">{text}</p>;
}
