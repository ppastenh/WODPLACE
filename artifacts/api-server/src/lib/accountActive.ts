import type { Request, Response } from "express";

import { resolveSupabaseUser } from "./supabaseAuth";
import { isAnyStaff } from "./boxOwnership";
import { isContractAcceptanceEnforced } from "./featureFlags";
import { computePendingSlugs } from "../routes/contracts";

export const INACTIVE_ACCOUNT_ERROR =
  "Tu cuenta no está activa. Revisa tus contratos pendientes para publicar y comentar.";

/**
 * Misma regla de "cuenta activa" que usa la app (AuthContext): el personal
 * (box_admin, coach, super_admin) siempre está activo; el resto está activo
 * solo si no le quedan contratos pendientes. Responde 403 y devuelve true si
 * la cuenta NO está activa. Respeta el mismo interruptor que las reservas
 * (ENFORCE_CONTRACT_ACCEPTANCE=false lo desactiva sin redeploy).
 */
export async function rejectIfInactive(req: Request, res: Response, userId: string): Promise<boolean> {
  if (!isContractAcceptanceEnforced()) return false;
  const callerAal = (await resolveSupabaseUser(req))?.aal ?? null;
  if (await isAnyStaff(userId, callerAal)) return false;
  const pending = await computePendingSlugs(userId);
  if (pending.length === 0) return false;
  res.status(403).json({ error: INACTIVE_ACCOUNT_ERROR, code: "ACCOUNT_INACTIVE" });
  return true;
}
