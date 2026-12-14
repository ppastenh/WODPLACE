import { Router, type IRouter, type Request, type Response } from "express";
import {
  blockedUsersTable,
  boxSettingsTable,
  db,
  socialCommentsTable,
  socialPostsTable,
  socialReactionsTable,
  socialReportsTable,
  wodplaceNotificationsTable,
  wodplaceUsersTable,
} from "@workspace/db";
import {
  and,
  asc,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNull,
  lt,
  not,
  or,
} from "drizzle-orm";
import { z } from "zod";

import { validateSocialImageUris } from "../lib/socialImageValidation";
import { canModerateBox, resolveSessionCaller } from "../lib/panelAccess";
import { resolveBoxIdForAthlete } from "../lib/boxContext";
import { assertOwnsAccount, resolveSupabaseUser } from "../lib/supabaseAuth";
import { isAnyStaff } from "../lib/boxOwnership";
import { isContractAcceptanceEnforced } from "../lib/featureFlags";
import { computePendingSlugs } from "./contracts";
import { REACTION_EMOJIS } from "../lib/reactionSet";

const router: IRouter = Router();

/**
 * Express types every route param as `string | string[]` (a route CAN
 * capture repeated segments), even though every `:id`/`:commentId`/
 * `:userId` in this file is a plain single segment that only ever produces
 * a string at runtime. Normalizes defensively — takes the first segment if
 * an array somehow shows up — rather than an `as string` cast, so this
 * still degrades sanely instead of silently mismatching a query if a route
 * here ever changes shape.
 */
function paramString(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const EDIT_WINDOW_MS = 15 * 60 * 1000;
/** Mismo tope que el creador de la app (community.tsx). */
const MAX_POST_BODY = 1000;
const INACTIVE_ACCOUNT_ERROR =
  "Tu cuenta no está activa. Revisa tus contratos pendientes para publicar y comentar.";

/**
 * Misma regla de "cuenta activa" que usa la app (AuthContext): el personal
 * (box_admin, coach, super_admin) siempre está activo; el resto está activo
 * solo si no le quedan contratos pendientes. Responde 403 y devuelve true si
 * la cuenta NO está activa. Respeta el mismo interruptor que las reservas
 * (ENFORCE_CONTRACT_ACCEPTANCE=false lo desactiva sin redeploy).
 */
async function rejectIfInactive(req: Request, res: Response, userId: string): Promise<boolean> {
  if (!isContractAcceptanceEnforced()) return false;
  const callerAal = (await resolveSupabaseUser(req))?.aal ?? null;
  if (await isAnyStaff(userId, callerAal)) return false;
  const pending = await computePendingSlugs(userId);
  if (pending.length === 0) return false;
  res.status(403).json({ error: INACTIVE_ACCOUNT_ERROR, code: "ACCOUNT_INACTIVE" });
  return true;
}
const REPORT_REASONS = ["spam", "inappropriate", "other"] as const;
const FEED_DAYS = 60;
const PAGE = 15;

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function parseImageUris(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try { return JSON.parse(raw) as string[]; } catch { return []; }
}

type PostRow = typeof socialPostsTable.$inferSelect;

type EnrichedPost = {
  id: string; userId: string | null; authorName: string;
  /** Foto de perfil del autor (wodplace_users.avatar_url) o null si no tiene. Es el ÚNICO dato del autor que se agrega. */
  authorAvatarUrl: string | null;
  body: string; imageUris: string[]; type: string;
  createdAt: string; canEdit: boolean;
  reactions: { emoji: string; count: number }[];
  myReaction: string | null; commentCount: number;
};

async function enrichPosts(rows: PostRow[], viewerUserId?: string): Promise<EnrichedPost[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const now = Date.now();

  const authorIds = [...new Set(rows.map((r) => r.userId).filter((u): u is string => !!u))];
  const [reactions, comments, authors] = await Promise.all([
    db.select().from(socialReactionsTable).where(inArray(socialReactionsTable.postId, ids)),
    db
      .select({ postId: socialCommentsTable.postId })
      .from(socialCommentsTable)
      .where(and(inArray(socialCommentsTable.postId, ids), isNull(socialCommentsTable.deletedAt))),
    // Solo las fotos de los autores de ESTAS publicaciones (ya filtradas por box): ningún otro dato del autor sale de aquí.
    authorIds.length > 0
      ? db.select({ id: wodplaceUsersTable.id, avatarUrl: wodplaceUsersTable.avatarUrl }).from(wodplaceUsersTable).where(inArray(wodplaceUsersTable.id, authorIds))
      : Promise.resolve([] as { id: string; avatarUrl: string | null }[]),
  ]);
  const avatarByUser = new Map(authors.map((a) => [a.id, a.avatarUrl ?? null]));

  const reactionsByPost = new Map<string, (typeof reactions)[0][]>();
  const commentCountByPost = new Map<string, number>();
  for (const r of reactions) {
    if (!reactionsByPost.has(r.postId)) reactionsByPost.set(r.postId, []);
    reactionsByPost.get(r.postId)!.push(r);
  }
  for (const c of comments) {
    commentCountByPost.set(c.postId, (commentCountByPost.get(c.postId) ?? 0) + 1);
  }

  return rows.map((row) => {
    const postReactions = reactionsByPost.get(row.id) ?? [];
    const emojiCounts = new Map<string, number>();
    let myReaction: string | null = null;
    for (const r of postReactions) {
      emojiCounts.set(r.emoji, (emojiCounts.get(r.emoji) ?? 0) + 1);
      if (r.userId === viewerUserId) myReaction = r.emoji;
    }
    const reactionsList = REACTION_EMOJIS.filter((e) => emojiCounts.has(e)).map((e) => ({
      emoji: e, count: emojiCounts.get(e)!,
    }));
    const ageMs = now - new Date(row.createdAt).getTime();
    const canEdit = !!viewerUserId && row.userId === viewerUserId && ageMs < EDIT_WINDOW_MS;
    return {
      id: row.id, userId: row.userId, authorName: row.authorName,
      authorAvatarUrl: (row.userId && avatarByUser.get(row.userId)) || null,
      body: row.body, imageUris: parseImageUris(row.imageUris), type: row.type,
      createdAt: row.createdAt.toISOString(), canEdit,
      reactions: reactionsList, myReaction, commentCount: commentCountByPost.get(row.id) ?? 0,
    };
  });
}

// ─── Box settings ─────────────────────────────────────────────────────────────

// El nombre es POR BOX (box_settings tiene PRIMARY KEY (box_id, key)): sin ?boxId= no hay nombre.
router.get("/settings/box-name", async (req: Request, res: Response) => {
  const boxId = typeof req.query.boxId === "string" ? req.query.boxId : null;
  if (!boxId) { res.json({ name: "" }); return; }
  try {
    const [row] = await db.select().from(boxSettingsTable)
      .where(and(eq(boxSettingsTable.boxId, boxId), eq(boxSettingsTable.key, "box_name"))).limit(1);
    res.json({ name: row?.value ?? "" });
  } catch { res.json({ name: "" }); }
});

// ─── Feed (paginated, last 60 days) ──────────────────────────────────────────

router.get("/social/feed", async (req: Request, res: Response) => {
  const parsed = z.object({
    userId: z.string().optional(),
    cursor: z.string().optional(),
    limit: z.coerce.number().min(1).max(30).default(PAGE),
  }).safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }
  const { userId, cursor, limit } = parsed.data;
  if (userId && !(await assertOwnsAccount(req, res, userId))) return;
  const cutoff = new Date(Date.now() - FEED_DAYS * 86_400_000);
  try {
    // Box-scoped: an athlete only ever sees their own box's Comunidad
    // content. No userId (shouldn't happen from the app, but defensively
    // handled) or no box membership -> nothing to show, not the whole
    // platform's feed.
    const boxId = userId ? await resolveBoxIdForAthlete(userId) : null;
    if (!boxId) {
      res.json({ posts: [], nextCursor: null, hasMore: false });
      return;
    }

    // El bloqueo es por box: solo se ocultan los autores bloqueados por el box de quien mira.
    const blocked = await db.select({ userId: blockedUsersTable.userId }).from(blockedUsersTable).where(eq(blockedUsersTable.boxId, boxId));
    const blockedIds = blocked.map((r) => r.userId);
    const conditions = [
      eq(socialPostsTable.boxId, boxId),
      isNull(socialPostsTable.deletedAt),
      gte(socialPostsTable.createdAt, cutoff),
      ...(cursor ? [lt(socialPostsTable.createdAt, new Date(cursor))] : []),
      ...(blockedIds.length > 0
        ? [or(isNull(socialPostsTable.userId), not(inArray(socialPostsTable.userId, blockedIds)))!]
        : []),
    ];
    const rows = await db.select().from(socialPostsTable)
      .where(and(...conditions)).orderBy(desc(socialPostsTable.createdAt)).limit(limit + 1);
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const enriched = await enrichPosts(page, userId);
    const nextCursor = hasMore && page.length > 0 ? page[page.length - 1].createdAt.toISOString() : null;
    res.json({ posts: enriched, nextCursor, hasMore });
  } catch (error) {
    req.log.error({ err: error }, "Error fetching feed");
    res.status(500).json({ error: "Failed to fetch feed" });
  }
});

// ─── My posts (no 60-day cutoff) ─────────────────────────────────────────────

router.get("/social/posts/mine", async (req: Request, res: Response) => {
  const parsed = z.object({
    userId: z.string(),
    // Who is actually looking (for canEdit/myReaction) — defaults to
    // `userId` for the original "my own posts" screen. The public member
    // profile in Comunidad passes the real viewer here while `userId`
    // stays the profile owner, so it doesn't show the viewer able to edit
    // someone else's posts.
    viewerId: z.string().optional(),
    cursor: z.string().optional(),
    limit: z.coerce.number().min(1).max(30).default(PAGE),
  }).safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "userId required" }); return; }
  const { userId, viewerId, cursor, limit } = parsed.data;
  try {
    const conditions = [
      isNull(socialPostsTable.deletedAt),
      eq(socialPostsTable.userId, userId),
      ...(cursor ? [lt(socialPostsTable.createdAt, new Date(cursor))] : []),
    ];
    const rows = await db.select().from(socialPostsTable)
      .where(and(...conditions)).orderBy(desc(socialPostsTable.createdAt)).limit(limit + 1);
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const enriched = await enrichPosts(page, viewerId ?? userId);
    const nextCursor = hasMore && page.length > 0 ? page[page.length - 1].createdAt.toISOString() : null;
    res.json({ posts: enriched, nextCursor, hasMore });
  } catch (error) {
    req.log.error({ err: error }, "Error fetching user posts");
    res.status(500).json({ error: "Failed to fetch posts" });
  }
});

// ─── Create / Edit / Delete post ─────────────────────────────────────────────

router.post("/social/posts", async (req: Request, res: Response) => {
  const parsed = z.object({
    userId: z.string(), authorName: z.string(),
    body: z.string().max(MAX_POST_BODY).default(""),
    imageUris: z.array(z.string()).max(4).default([]),
    type: z.enum(["post", "announcement"]).default("post"),
  }).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Datos inválidos" }); return; }
  const { userId, authorName, body, imageUris, type } = parsed.data;
  if (!body.trim() && imageUris.length === 0) {
    res.status(400).json({ error: "Se requiere texto o al menos una foto." }); return;
  }
  if (!(await assertOwnsAccount(req, res, userId))) return;
  try {
    if (await rejectIfInactive(req, res, userId)) return;
    const boxId = await resolveBoxIdForAthlete(userId);
    if (!boxId) {
      res.status(403).json({ error: "Necesitas pertenecer a un box para publicar." });
      return;
    }
    // Enforce image size/content limits against the ACTUAL uploaded bytes.
    // The presign endpoint can't restrict what the client PUTs to storage,
    // so this is where posts referencing invalid objects get rejected.
    if (imageUris.length > 0) {
      const imageError = await validateSocialImageUris(imageUris);
      if (imageError) {
        res.status(400).json({ error: imageError });
        return;
      }
    }
    const id = makeId("post");
    await db.insert(socialPostsTable).values({
      id, userId, authorName, boxId,
      body: body.trim() || "Compartió una foto con la comunidad.",
      imageUris: imageUris.length > 0 ? JSON.stringify(imageUris) : null,
      type,
    });
    const [row] = await db.select().from(socialPostsTable).where(eq(socialPostsTable.id, id));
    const [enriched] = await enrichPosts([row], userId);
    res.status(201).json(enriched);
  } catch (error) {
    req.log.error({ err: error }, "Error creating post");
    res.status(500).json({ error: "No se pudo publicar." });
  }
});

router.patch("/social/posts/:id", async (req: Request, res: Response) => {
  const parsed = z.object({ userId: z.string(), body: z.string().min(1).max(MAX_POST_BODY) }).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Body required" }); return; }
  const { userId, body } = parsed.data;
  if (!(await assertOwnsAccount(req, res, userId))) return;
  try {
    const [post] = await db.select().from(socialPostsTable).where(eq(socialPostsTable.id, paramString(req.params.id)));
    if (!post || post.deletedAt) { res.status(404).json({ error: "No encontrado." }); return; }
    if (post.userId !== userId) { res.status(403).json({ error: "No puedes editar esta publicación." }); return; }
    if (Date.now() - new Date(post.createdAt).getTime() > EDIT_WINDOW_MS) {
      res.status(403).json({ error: "El tiempo de edición (15 min) ha expirado." }); return;
    }
    await db.update(socialPostsTable).set({ body: body.trim() }).where(eq(socialPostsTable.id, paramString(req.params.id)));
    const [updated] = await db.select().from(socialPostsTable).where(eq(socialPostsTable.id, paramString(req.params.id)));
    const [enriched] = await enrichPosts([updated], userId);
    res.json(enriched);
  } catch (error) {
    req.log.error({ err: error }, "Error editing post");
    res.status(500).json({ error: "No se pudo editar." });
  }
});

router.delete("/social/posts/:id", async (req: Request, res: Response) => {
  // Quien llama sale de la sesión verificada (sin token de administrador).
  const caller = await resolveSessionCaller(req, res, typeof req.query.userId === "string" ? req.query.userId : undefined);
  if (!caller) return;
  try {
    const [post] = await db.select().from(socialPostsTable).where(eq(socialPostsTable.id, paramString(req.params.id)));
    if (!post || post.deletedAt) { res.status(404).json({ error: "No encontrado." }); return; }
    // Autor, o administrador/dueño del MISMO box (o super admin autorizado).
    if (post.userId !== caller.userId && !(await canModerateBox(caller, post.boxId))) {
      res.status(403).json({ error: "No puedes eliminar esta publicación." }); return;
    }
    await db.update(socialPostsTable).set({ deletedAt: new Date() }).where(eq(socialPostsTable.id, paramString(req.params.id)));
    res.status(204).end();
  } catch (error) {
    req.log.error({ err: error }, "Error deleting post");
    res.status(500).json({ error: "No se pudo eliminar." });
  }
});

// ─── Comments ─────────────────────────────────────────────────────────────────

router.get("/social/posts/:id/comments", async (req: Request, res: Response) => {
  const parsed = z.object({
    cursor: z.string().optional(),
    limit: z.coerce.number().min(1).max(30).default(20),
  }).safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }
  const { cursor, limit } = parsed.data;
  try {
    const conditions = [
      eq(socialCommentsTable.postId, paramString(req.params.id)),
      isNull(socialCommentsTable.deletedAt),
      ...(cursor ? [gt(socialCommentsTable.createdAt, new Date(cursor))] : []),
    ];
    const rows = await db.select().from(socialCommentsTable)
      .where(and(...conditions)).orderBy(asc(socialCommentsTable.createdAt)).limit(limit + 1);
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    res.json({
      comments: page.map((r) => ({
        id: r.id, postId: r.postId, userId: r.userId, authorName: r.authorName,
        body: r.body, createdAt: r.createdAt.toISOString(),
      })),
      nextCursor: hasMore && page.length > 0 ? page[page.length - 1].createdAt.toISOString() : null,
      hasMore,
    });
  } catch (error) {
    req.log.error({ err: error }, "Error fetching comments");
    res.status(500).json({ error: "Failed to fetch comments" });
  }
});

router.post("/social/posts/:id/comments", async (req: Request, res: Response) => {
  const parsed = z.object({ userId: z.string(), authorName: z.string(), body: z.string().min(1).max(500) }).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Missing fields" }); return; }
  const { userId, authorName, body } = parsed.data;
  if (!(await assertOwnsAccount(req, res, userId))) return;
  try {
    const [post] = await db.select().from(socialPostsTable).where(eq(socialPostsTable.id, paramString(req.params.id)));
    if (!post || post.deletedAt) { res.status(404).json({ error: "No encontrado." }); return; }
    if (await rejectIfInactive(req, res, userId)) return;
    const boxId = await resolveBoxIdForAthlete(userId);
    if (!boxId) {
      res.status(403).json({ error: "Necesitas pertenecer a un box para comentar." });
      return;
    }
    const id = makeId("comment");
    await db.insert(socialCommentsTable).values({ id, postId: paramString(req.params.id), userId, authorName, body, boxId });
    if (post.userId && post.userId !== userId) {
      db.insert(wodplaceNotificationsTable).values({
        id: makeId("notif"), userId: post.userId, boxId: post.boxId,
        title: "Nuevo comentario", body: `${authorName} comentó en tu publicación.`,
      }).catch(() => {});
    }
    const [row] = await db.select().from(socialCommentsTable).where(eq(socialCommentsTable.id, id));
    res.status(201).json({
      id: row.id, postId: row.postId, userId: row.userId, authorName: row.authorName,
      body: row.body, createdAt: row.createdAt.toISOString(),
    });
  } catch (error) {
    req.log.error({ err: error }, "Error creating comment");
    res.status(500).json({ error: "No se pudo comentar." });
  }
});

router.delete("/social/posts/:id/comments/:commentId", async (req: Request, res: Response) => {
  const caller = await resolveSessionCaller(req, res, typeof req.query.userId === "string" ? req.query.userId : undefined);
  if (!caller) return;
  try {
    const [comment] = await db.select().from(socialCommentsTable).where(eq(socialCommentsTable.id, paramString(req.params.commentId)));
    if (!comment || comment.deletedAt) { res.status(404).json({ error: "No encontrado." }); return; }
    if (comment.userId !== caller.userId && !(await canModerateBox(caller, comment.boxId))) {
      res.status(403).json({ error: "No puedes eliminar este comentario." }); return;
    }
    await db.update(socialCommentsTable).set({ deletedAt: new Date() }).where(eq(socialCommentsTable.id, paramString(req.params.commentId)));
    res.status(204).end();
  } catch (error) {
    req.log.error({ err: error }, "Error deleting comment");
    res.status(500).json({ error: "No se pudo eliminar." });
  }
});

// ─── Reactions ────────────────────────────────────────────────────────────────

router.post("/social/posts/:id/reactions", async (req: Request, res: Response) => {
  const parsed = z.object({ userId: z.string(), emoji: z.enum(REACTION_EMOJIS) }).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "emoji inválido" }); return; }
  const { userId, emoji } = parsed.data;
  if (!(await assertOwnsAccount(req, res, userId))) return;
  try {
    const [post] = await db.select().from(socialPostsTable).where(eq(socialPostsTable.id, paramString(req.params.id)));
    if (!post || post.deletedAt) { res.status(404).json({ error: "No encontrado." }); return; }
    const [existing] = await db.select().from(socialReactionsTable)
      .where(and(eq(socialReactionsTable.postId, paramString(req.params.id)), eq(socialReactionsTable.userId, userId)));

    let isNew = false;
    if (existing) {
      if (existing.emoji === emoji) {
        await db.delete(socialReactionsTable).where(eq(socialReactionsTable.id, existing.id));
      } else {
        await db.update(socialReactionsTable).set({ emoji }).where(eq(socialReactionsTable.id, existing.id));
        isNew = true;
      }
    } else {
      const boxId = await resolveBoxIdForAthlete(userId);
      if (!boxId) {
        res.status(403).json({ error: "Necesitas pertenecer a un box para reaccionar." });
        return;
      }
      // Dos toques simultáneos: el índice único (post, persona) deja pasar solo uno; el otro NO es un error, solo no crea nada.
      const inserted = await db.insert(socialReactionsTable)
        .values({ id: makeId("reaction"), postId: paramString(req.params.id), userId, emoji, boxId })
        .onConflictDoNothing()
        .returning({ id: socialReactionsTable.id });
      isNew = inserted.length > 0;
      if (isNew && post.userId && post.userId !== userId) {
        db.insert(wodplaceNotificationsTable).values({
          id: makeId("notif"), userId: post.userId, boxId: post.boxId,
          title: "Nueva reacción", body: `Alguien reaccionó a tu publicación con ${emoji}.`,
        }).catch(() => {});
      }
    }

    const allReactions = await db.select().from(socialReactionsTable).where(eq(socialReactionsTable.postId, paramString(req.params.id)));
    const emojiCounts: Record<string, number> = {};
    let myReaction: string | null = null;
    for (const r of allReactions) {
      emojiCounts[r.emoji] = (emojiCounts[r.emoji] ?? 0) + 1;
      if (r.userId === userId) myReaction = r.emoji;
    }
    const reactionsList = REACTION_EMOJIS.filter((e) => emojiCounts[e]).map((e) => ({ emoji: e, count: emojiCounts[e] }));
    res.json({ added: isNew, myReaction, reactions: reactionsList });
  } catch (error) {
    req.log.error({ err: error }, "Error toggling reaction");
    res.status(500).json({ error: "No se pudo reaccionar." });
  }
});

// ─── Reports ─────────────────────────────────────────────────────────────────

router.post("/social/posts/:id/report", async (req: Request, res: Response) => {
  const parsed = z.object({
    reporterId: z.string(), reporterName: z.string(), reason: z.enum(REPORT_REASONS),
    // Optional screenshot/evidence — the publicUrl from
    // /storage/report-uploads/request-url, already uploaded by the time
    // this posts. Same trust level as every other client-declared URL here
    // (e.g. avatarUrl): not re-validated against storage at submit time.
    imageUrl: z.string().url().optional(),
  }).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Datos inválidos" }); return; }
  if (!(await assertOwnsAccount(req, res, parsed.data.reporterId))) return;
  try {
    const [post] = await db.select().from(socialPostsTable).where(eq(socialPostsTable.id, paramString(req.params.id)));
    if (!post) { res.status(404).json({ error: "No encontrado." }); return; }
    // The reported content's own box, not the reporter's — this is what
    // routes the report into the right box's local moderation queue.
    await db.insert(socialReportsTable).values({
      id: makeId("report"), postId: paramString(req.params.id),
      reporterId: parsed.data.reporterId, reporterName: parsed.data.reporterName, reason: parsed.data.reason,
      imageUrl: parsed.data.imageUrl,
      boxId: post.boxId,
    });
    res.status(201).json({ ok: true });
  } catch (error) {
    req.log.error({ err: error }, "Error creating report");
    res.status(500).json({ error: "No se pudo reportar." });
  }
});

// ─── Block ────────────────────────────────────────────────────────────────────

// Bloqueo desde la publicación, con sesión + rol + box (F2; sin token). El autor y el box salen de la publicación,
// no de lo que mande el cliente.
// Semántica de hoy: bloquear solo oculta al autor del feed del box. blocked_users tiene llave primaria solo por
// user_id (una persona, un box): si ya está bloqueada por OTRO box, no se guarda y se avisa en vez de responder "ok".
router.post("/social/posts/:id/block-author", async (req: Request, res: Response) => {
  const caller = await resolveSessionCaller(req, res);
  if (!caller) return;
  try {
    const [post] = await db.select().from(socialPostsTable).where(eq(socialPostsTable.id, paramString(req.params.id)));
    if (!post || !post.userId || !post.boxId) { res.status(404).json({ error: "No encontrado." }); return; }
    if (!(await canModerateBox(caller, post.boxId))) { res.status(403).json({ error: "Forbidden" }); return; }
    if (post.userId === caller.userId) { res.status(400).json({ error: "No puedes bloquearte a ti mismo." }); return; }
    await db.insert(blockedUsersTable).values({ userId: post.userId, boxId: post.boxId }).onConflictDoNothing();
    const [row] = await db.select({ boxId: blockedUsersTable.boxId }).from(blockedUsersTable).where(eq(blockedUsersTable.userId, post.userId));
    if (!row || row.boxId !== post.boxId) { res.status(409).json({ error: "No se pudo bloquear." }); return; }
    res.status(201).json({ ok: true });
  } catch (error) {
    req.log.error({ err: error }, "Error blocking author");
    res.status(500).json({ error: "No se pudo bloquear." });
  }
});

router.delete("/social/users/:userId/block", async (req: Request, res: Response) => {
  const boxId = typeof req.query.boxId === "string" ? req.query.boxId : null;
  if (!boxId) { res.status(400).json({ error: "boxId es requerido" }); return; }
  const caller = await resolveSessionCaller(req, res);
  if (!caller) return;
  try {
    if (!(await canModerateBox(caller, boxId))) { res.status(403).json({ error: "Forbidden" }); return; }
    // Solo se levanta un bloqueo hecho por ESE box.
    await db.delete(blockedUsersTable).where(and(
      eq(blockedUsersTable.userId, paramString(req.params.userId)),
      eq(blockedUsersTable.boxId, boxId),
    ));
    res.status(204).end();
  } catch (error) {
    req.log.error({ err: error }, "Error unblocking user");
    res.status(500).json({ error: "No se pudo desbloquear." });
  }
});

export default router;
