import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, RotateCcw, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { useBox } from "@/lib/box-context";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  CANCEL_REASON_MAX, cancelClass, classActionErrorMessage, formatCancelledAt, pluralAlumnos, restoreClass,
} from "@/lib/classCancellation";

type Session = { id: string; name: string; session_date: string };
type Counts = { confirmed: number; waiting: number };

/** Refresca todo lo que muestra clases o reservas después de cancelar o reactivar. */
function useRefreshClasses(sessionId: string) {
  const qc = useQueryClient();
  const { boxId } = useBox();
  return () => {
    qc.invalidateQueries({ queryKey: ["classes-range"] });
    qc.invalidateQueries({ queryKey: ["class", boxId, sessionId] });
    qc.invalidateQueries({ queryKey: ["class-bookings", boxId, sessionId] });
    qc.invalidateQueries({ queryKey: ["dashboard-stats", boxId] });
    qc.invalidateQueries({ queryKey: ["member-upcoming-classes"] });
  };
}

function summary(counts: Counts): string {
  const { confirmed, waiting } = counts;
  if (confirmed === 0 && waiting === 0) return "Nadie tiene reserva en esta clase.";
  const partes: string[] = [];
  if (confirmed > 0) partes.push(`${pluralAlumnos(confirmed)} ${confirmed === 1 ? "agendado" : "agendados"}`);
  if (waiting > 0) partes.push(`${waiting} en lista de espera`);
  return `Esta clase tiene ${partes.join(" y ")}.`;
}

/** Botón "Cancelar clase" + su diálogo. Llama a POST /class-sessions/:id/cancel (nunca cambia el estado directo en la base). */
export function CancelClassButton({
  session, counts, onDone, className,
}: { session: Session; counts: Counts; onDone?: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const [notify, setNotify] = useState(true);
  const [reason, setReason] = useState("");
  const sending = useRef(false);
  const refresh = useRefreshClasses(session.id);
  const hasPeople = counts.confirmed + counts.waiting > 0;

  const mut = useMutation({
    mutationFn: () => cancelClass(session.id, { notify: hasPeople ? notify : true, reason }),
    onSuccess: (r) => {
      toast.success(
        r.alreadyInState
          ? "La clase ya estaba cancelada."
          : r.notifiedCount > 0
            ? `Clase cancelada. Avisamos a ${pluralAlumnos(r.notifiedCount)}.`
            : "Clase cancelada.",
      );
      refresh();
      setOpen(false);
      onDone?.();
    },
    onError: (e) => toast.error(classActionErrorMessage(e, "cancel")),
    onSettled: () => { sending.current = false; },
  });

  function confirm() {
    if (sending.current) return; // evita el doble toque antes de que React deshabilite el botón
    sending.current = true;
    mut.mutate();
  }

  return (
    <>
      <Button
        type="button"
        onClick={() => { setNotify(true); setReason(""); setOpen(true); }}
        className={`h-11 rounded-full bg-warning font-semibold text-warning-foreground hover:bg-warning/90 ${className ?? ""}`}
      >
        <Ban className="mr-2 h-4 w-4" /> Cancelar clase
      </Button>
      <Dialog open={open} onOpenChange={(v) => { if (!mut.isPending) setOpen(v); }}>
        <DialogContent className="max-w-sm rounded-3xl">
          <DialogHeader>
            <DialogTitle>Cancelar clase</DialogTitle>
            <DialogDescription>
              {session.name} · {format(parseISO(session.session_date), "EEEE d 'de' MMMM", { locale: es })}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm">{summary(counts)}</p>
          {hasPeople && (
            <div className="flex items-start gap-2">
              <Checkbox
                id="cancel-notify"
                checked={notify}
                onCheckedChange={(v) => setNotify(v === true)}
                className="mt-0.5 h-5 w-5"
              />
              <Label htmlFor="cancel-notify" className="cursor-pointer text-sm leading-snug">Avisar a los alumnos</Label>
            </div>
          )}
          {hasPeople && !notify && (
            <p className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              Los alumnos verán que la clase desapareció sin explicación.
            </p>
          )}
          <div>
            <Label htmlFor="cancel-reason">Motivo (opcional)</Label>
            <Textarea
              id="cancel-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value.slice(0, CANCEL_REASON_MAX))}
              maxLength={CANCEL_REASON_MAX}
              rows={2}
              placeholder="Por ejemplo: se cortó la luz"
              className="mt-1"
            />
            <p className="mt-1 text-right text-[11px] text-muted-foreground">{reason.length}/{CANCEL_REASON_MAX}</p>
          </div>
          <p className="text-xs text-muted-foreground">
            La clase no se borra: las reservas se conservan y no se descuentan del plan. Puedes reactivarla mientras no termine.
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="h-11 flex-1 rounded-full" disabled={mut.isPending} onClick={() => setOpen(false)}>
              Volver
            </Button>
            <Button
              type="button"
              disabled={mut.isPending}
              onClick={confirm}
              className="h-11 flex-1 rounded-full bg-warning font-semibold text-warning-foreground hover:bg-warning/90"
            >
              {mut.isPending ? "Cancelando..." : "Cancelar clase"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Botón "Reactivar clase" + confirmación que explica si se avisará (según se haya avisado al cancelar). */
export function RestoreClassButton({
  session, counts, notified, onDone, className,
}: { session: Session; counts: Counts; notified: boolean | null; onDone?: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const sending = useRef(false);
  const refresh = useRefreshClasses(session.id);
  const hasPeople = counts.confirmed + counts.waiting > 0;

  const mut = useMutation({
    mutationFn: () => restoreClass(session.id),
    onSuccess: (r) => {
      toast.success(
        r.alreadyInState
          ? "La clase ya estaba activa."
          : r.notifiedCount > 0
            ? `Clase reactivada. Avisamos a ${pluralAlumnos(r.notifiedCount)}.`
            : "Clase reactivada.",
      );
      refresh();
      setOpen(false);
      onDone?.();
    },
    onError: (e) => toast.error(classActionErrorMessage(e, "restore")),
    onSettled: () => { sending.current = false; },
  });

  function confirm() {
    if (sending.current) return;
    sending.current = true;
    mut.mutate();
  }

  const aviso = !hasPeople
    ? "Nadie tiene reserva en esta clase, así que no hay a quién avisar."
    : notified
      ? "Se avisará a los alumnos agendados y en lista de espera que la clase se reactivó. Sus reservas siguen vigentes."
      : "No se avisará a los alumnos, porque al cancelar elegiste no avisar. Sus reservas siguen vigentes.";

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)} className={`h-11 rounded-full ${className ?? ""}`}>
        <RotateCcw className="mr-2 h-4 w-4" /> Reactivar clase
      </Button>
      <Dialog open={open} onOpenChange={(v) => { if (!mut.isPending) setOpen(v); }}>
        <DialogContent className="max-w-sm rounded-3xl">
          <DialogHeader>
            <DialogTitle>Reactivar clase</DialogTitle>
            <DialogDescription>
              {session.name} · {format(parseISO(session.session_date), "EEEE d 'de' MMMM", { locale: es })}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm">{summary(counts)}</p>
          <p className="text-sm text-muted-foreground">{aviso}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="h-11 flex-1 rounded-full" disabled={mut.isPending} onClick={() => setOpen(false)}>
              Volver
            </Button>
            <Button type="button" disabled={mut.isPending} onClick={confirm} className="h-11 flex-1 rounded-full font-semibold">
              {mut.isPending ? "Reactivando..." : "Reactivar clase"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/**
 * Quién canceló: primero la tabla de coaches (todo el staff del box ya puede leerla, así un coach ve su propio nombre sin abrir
 * datos de nadie más) y, si no es coach, la cuenta en wodplace_users (solo la leen quienes tienen permiso de ver miembros).
 * Si ninguna se puede leer, el llamador muestra "el equipo del box".
 */
function useCancelledByName(authUserId: string | null | undefined) {
  const { boxId } = useBox();
  return useQuery({
    queryKey: ["cancelled-by-name", boxId, authUserId],
    enabled: !!authUserId && !!boxId,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data: coach } = await supabase.from("coaches").select("name").eq("box_id", boxId).eq("user_id", authUserId!).maybeSingle();
      if (coach?.name) return coach.name as string;
      const { data } = await supabase.from("wodplace_users").select("name").eq("auth_user_id", authUserId!).maybeSingle();
      return (data as { name: string } | null)?.name ?? null;
    },
  });
}

/** Resumen de la cancelación: motivo, quién y cuándo. */
export function CancelledInfo({
  reason, cancelledAt, cancelledBy,
}: { reason: string | null; cancelledAt: string | null; cancelledBy: string | null }) {
  const who = useCancelledByName(cancelledBy);
  const cuando = formatCancelledAt(cancelledAt);
  const quien = who.data ?? (cancelledBy ? "el equipo del box" : null);
  return (
    <div className="mt-3 rounded-2xl border border-border/60 bg-secondary/40 p-3 text-sm">
      <p className="font-semibold text-muted-foreground">Clase cancelada</p>
      {reason ? <p className="mt-1">Motivo: {reason}</p> : <p className="mt-1 text-muted-foreground">Sin motivo indicado.</p>}
      {(quien || cuando) && (
        <p className="mt-1 text-xs text-muted-foreground">
          {quien ? `Cancelada por ${quien}` : "Cancelada"}
          {cuando ? ` el ${cuando}` : ""}.
        </p>
      )}
    </div>
  );
}
