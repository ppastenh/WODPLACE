import { useQuery } from '@tanstack/react-query';
import { getMyPlans } from '@workspace/api-client-react';

/** Clave del caché de GET /box-memberships/my-plans. Una sola para toda la app: Inicio, Agenda y quien la necesite comparten la misma consulta. */
export const myPlansQueryKey = (userId: string | undefined) => ['my-plans', userId] as const;

/**
 * Planes del alumno y datos del período (GET /box-memberships/my-plans), con la MISMA clave y la MISMA función que usa Inicio. Quien lo
 * monte lo pide si no está en el caché (o está vencido) y comparte el resultado con los demás. `enabled` permite a la pantalla apagarlo
 * (por ejemplo, Inicio solo lo pide si hay plan activo); además se apaga solo si no hay usuario.
 */
export function useMyPlans(userId: string | undefined, enabled: boolean = true) {
  return useQuery({
    queryKey: myPlansQueryKey(userId),
    queryFn: () => getMyPlans(userId!),
    enabled: !!userId && enabled,
  });
}
