import { useMemo } from 'react';
import { agendaColors } from '@/components/agenda/agendaColors';
import { useColors } from '@/hooks/useColors';

/** Colores de Agenda de la paleta ACTIVA (ver components/agenda/agendaColors.ts). */
export function useAgendaColors() {
  const c = useColors();
  return useMemo(() => agendaColors(c), [c]);
}
