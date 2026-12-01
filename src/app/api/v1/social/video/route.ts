import { z } from "zod";
import { currentUser, isStaff } from "@/server/auth";
import { audit, hasDb } from "@/server/db";
import { finishUpload, missingKeys, safeUploadUrl, sendChunk, startUpload, TARGET_LABEL, uploadStatus, type UploadSession, type VideoTarget } from "@/server/launch/social-video";
import type { Creds } from "@/server/launch/publishers";
import { credsFor } from "@/server/live/secrets";
import { allow } from "@/server/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const TARGETS = ["ig_reel", "ig_story", "fb_reel", "fb_story"] as const;
const MAX_PIECE = 3_500_000; // under Vercel's 4.5 MB request limit
const MAX_VIDEO = 100_000_000;

/** Team-only: the seller's own Meta keys. In demo (no database) the server's own keys. */
async function keysFor(request: Request, clientId: string | null): Promise<Creds | Response> {
  if (!hasDb()) return process.env;
  const u = await currentUser(request);
  if (!u || !isStaff(u)) return Response.json({ ok: false, message: "Only the agency team can post." }, { status: 403 });
  if (!clientId) return Response.json({ ok: false, message: "Which seller is this for?" }, { status: 422 });
  return credsFor(clientId);
}

const session = z.object({ target: z.enum(TARGETS), id: z.string().min(1).max(80).regex(/^[\w-]+$/), url: z.string().url().refine(safeUploadUrl) });
const json = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start"), clientId: z.string().max(80).nullable().optional(), target: z.enum(TARGETS), caption: z.string().max(2200).default(""), size: z.number().int().positive().max(MAX_VIDEO) }),
  z.object({ action: z.literal("status"), clientId: z.string().max(80).nullable().optional(), session }),
  z.object({ action: z.literal("finish"), clientId: z.string().max(80).nullable().optional(), session, caption: z.string().max(2200).default(""), label: z.string().max(200).default("") }),
]);

/**
 * JSON body: start / status / finish.
 * Video pieces: POST ?action=chunk&clientId=…&target=…&id=…&url=…&offset=…&total=… with the raw bytes as the body.
 */
export async function POST(request: Request) {
  if (!allow(request, 10, 60)) return Response.json({ ok: false, message: "Too many requests — wait a few seconds." }, { status: 429 });
  const q = new URL(request.url).searchParams;
  try {
    if (q.get("action") === "chunk") {
      const s = session.safeParse({ target: q.get("target"), id: q.get("id"), url: q.get("url") });
      const offset = Number(q.get("offset")), total = Number(q.get("total"));
      if (!s.success || !Number.isInteger(offset) || offset < 0 || !Number.isInteger(total) || total <= 0 || total > MAX_VIDEO) return Response.json({ ok: false, message: "Bad video piece." }, { status: 422 });
      const c = await keysFor(request, q.get("clientId")); if (c instanceof Response) return c;
      const bytes = await request.arrayBuffer();
      if (!bytes.byteLength || bytes.byteLength > MAX_PIECE || offset + bytes.byteLength > total) return Response.json({ ok: false, message: "Video piece is the wrong size." }, { status: 413 });
      await sendChunk(s.data as UploadSession, offset, total, bytes, c);
      return Response.json({ ok: true, next: offset + bytes.byteLength });
    }
    const parsed = json.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return Response.json({ ok: false, message: "Something is missing." }, { status: 422 });
    const d = parsed.data;
    const c = await keysFor(request, d.clientId ?? null); if (c instanceof Response) return c;
    if (d.action === "start") {
      const miss = missingKeys(d.target as VideoTarget, c);
      if (miss.length) return Response.json({ ok: false, needsConnection: true, missing: miss, message: `Not connected yet: add ${miss.join(", ")} for this seller (Channels → Meta keys). Use the step-by-step way for now.` });
      const s = await startUpload(d.target as VideoTarget, d.caption, c);
      return Response.json({ ok: true, session: s, piece: MAX_PIECE });
    }
    if (d.action === "status") return Response.json({ ok: true, status: await uploadStatus(d.session as UploadSession, c) });
    const r = await finishUpload(d.session as UploadSession, d.caption, c);
    if (hasDb()) { const u = await currentUser(request); await audit(u?.email ?? "?", `social.${d.session.target}.live`, `${d.clientId ?? ""}:${d.label}`); }
    return Response.json({ ok: true, id: r.id, url: r.url, message: `Posted as ${TARGET_LABEL[d.session.target as VideoTarget]}.` });
  } catch (e) {
    return Response.json({ ok: false, message: e instanceof Error ? e.message.slice(0, 400) : "Meta did not accept it." }, { status: 502 });
  }
}
