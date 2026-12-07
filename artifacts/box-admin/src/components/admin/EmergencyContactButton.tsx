import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PhoneCall } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/**
 * "Ver contacto de emergencia" de una persona inscrita (o en lista de espera) de una clase.
 * El dato NO viaja con la lista de nombres: solo se pide, a una función aparte de la base (`class_student_emergency_contact`), al tocar
 * el botón. La base lo entrega solo a administradores y al coach dueño de esa clase (con la clase vigente y la persona en ella);
 * el botón se muestra solo donde la base lo permite (quien llama decide con la misma regla: administrador o coach dueño).
 * Solo nombre y teléfono del contacto. Uso exclusivo para emergencias.
 */
type Contact = { name: string | null; phone: string | null; source: "contrato" | "admin" };

export function EmergencyContactButton({ sessionId, userId, personName }: { sessionId: string; userId: string; personName: string }) {
  const [open, setOpen] = useState(false);
  const contact = useQuery({
    queryKey: ["class-emergency-contact", sessionId, userId],
    enabled: open,
    staleTime: 0,
    gcTime: 0,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("class_student_emergency_contact" as never, { _session_id: sessionId, _user_id: userId } as never);
      if (error) throw error;
      return (data ?? null) as Contact | null;
    },
  });
  const c = contact.data;
  return (
    <>
      <button
        type="button"
        aria-label={`Ver contacto de emergencia de ${personName}`}
        title="Ver contacto de emergencia"
        onClick={() => setOpen(true)}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-muted-foreground active:bg-secondary"
      >
        <PhoneCall className="h-4 w-4" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-3xl">
          <DialogHeader><DialogTitle>Contacto de emergencia</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">De {personName}</p>
          {contact.isLoading && <p className="py-4 text-sm">Cargando...</p>}
          {contact.isError && <p className="py-4 text-sm text-destructive">No se pudo cargar el contacto. Intenta de nuevo.</p>}
          {contact.isSuccess && !c && <p className="py-4 text-sm">No tienes acceso a este dato.</p>}
          {contact.isSuccess && c && !c.name && !c.phone && <p className="py-4 text-sm">Esta persona no tiene contacto de emergencia registrado.</p>}
          {contact.isSuccess && c && (c.name || c.phone) && (
            <div className="space-y-1 rounded-2xl border border-border/60 p-4">
              <p className="text-base font-semibold">{c.name || "—"}</p>
              {c.phone ? (
                <a href={`tel:${c.phone}`} className="text-sm font-semibold text-primary underline-offset-2 hover:underline">{c.phone}</a>
              ) : (
                <p className="text-sm">—</p>
              )}
            </div>
          )}
          <p className="text-xs text-muted-foreground">Solo para emergencias.</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
