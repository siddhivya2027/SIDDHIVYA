import "server-only";
import { call, type Creds } from "@/server/launch/publishers";

/**
 * Posting a recorded reel straight to Instagram and Facebook, without storing the video anywhere:
 * 1. start  — Meta opens an upload session and gives an upload address on rupload.facebook.com
 * 2. chunk  — the browser sends the video in small pieces (under Vercel's 4.5 MB limit); each piece is passed to Meta
 * 3. status — Instagram processes the video (can take a minute)
 * 4. finish — publish it and get the link
 * The seller's Page token never leaves the server.
 */
export type VideoTarget = "ig_reel" | "ig_story" | "fb_reel" | "fb_story";
export const TARGET_LABEL: Record<VideoTarget, string> = { ig_reel: "Instagram Reel", ig_story: "Instagram Story", fb_reel: "Facebook Reel", fb_story: "Facebook Story" };
export interface UploadSession { target: VideoTarget; id: string; url: string }

const ver = (c: Creds) => c.META_GRAPH_VERSION || "v23.0";
const graph = (c: Creds) => `https://graph.facebook.com/${ver(c)}`;
const isIg = (t: VideoTarget) => t === "ig_reel" || t === "ig_story";

export function missingKeys(target: VideoTarget, c: Creds): string[] {
  const need = isIg(target) ? ["META_PAGE_TOKEN", "META_IG_USER_ID"] : ["META_PAGE_ID", "META_PAGE_TOKEN"];
  return need.filter((k) => !c[k]);
}

/** Only Meta's own upload host may receive the video. */
export function safeUploadUrl(url: string): boolean {
  try { const u = new URL(url); return u.protocol === "https:" && u.hostname === "rupload.facebook.com"; } catch { return false; }
}

export async function startUpload(target: VideoTarget, caption: string, c: Creds): Promise<UploadSession> {
  const token = c.META_PAGE_TOKEN!;
  if (isIg(target)) {
    const body: Record<string, unknown> = { media_type: target === "ig_reel" ? "REELS" : "STORIES", upload_type: "resumable", access_token: token };
    if (target === "ig_reel") { body.caption = caption.slice(0, 2200); body.share_to_feed = true; }
    const r = await call<{ id: string }>(`${graph(c)}/${c.META_IG_USER_ID}/media`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    return { target, id: r.id, url: `https://rupload.facebook.com/ig-api-upload/${ver(c)}/${r.id}` };
  }
  const edge = target === "fb_reel" ? "video_reels" : "video_stories";
  const r = await call<{ video_id: string; upload_url?: string }>(`${graph(c)}/${c.META_PAGE_ID}/${edge}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ upload_phase: "start", access_token: token }) });
  return { target, id: r.video_id, url: r.upload_url || `https://rupload.facebook.com/video-upload/${ver(c)}/${r.video_id}` };
}

export async function sendChunk(s: UploadSession, offset: number, total: number, bytes: ArrayBuffer, c: Creds): Promise<void> {
  if (!safeUploadUrl(s.url)) throw new Error("Wrong upload address.");
  const res = await fetch(s.url, {
    method: "POST",
    headers: { Authorization: `OAuth ${c.META_PAGE_TOKEN}`, offset: String(offset), file_size: String(total), "content-type": "application/octet-stream" },
    body: bytes,
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`Meta refused the video piece: ${(await res.text()).slice(0, 300)}`);
}

/** Instagram: "IN_PROGRESS" until the video is processed, then "FINISHED". Facebook needs no waiting here. */
export async function uploadStatus(s: UploadSession, c: Creds): Promise<"ready" | "processing" | "error"> {
  if (!isIg(s.target)) return "ready";
  const r = await call<{ status_code?: string }>(`${graph(c)}/${s.id}?fields=status_code&access_token=${encodeURIComponent(c.META_PAGE_TOKEN!)}`, { method: "GET" });
  return r.status_code === "FINISHED" ? "ready" : r.status_code === "ERROR" || r.status_code === "EXPIRED" ? "error" : "processing";
}

export async function finishUpload(s: UploadSession, caption: string, c: Creds): Promise<{ id: string; url?: string }> {
  const token = c.META_PAGE_TOKEN!;
  if (isIg(s.target)) {
    const m = await call<{ id: string }>(`${graph(c)}/${c.META_IG_USER_ID}/media_publish`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ creation_id: s.id, access_token: token }) });
    const link = await call<{ permalink?: string }>(`${graph(c)}/${m.id}?fields=permalink&access_token=${encodeURIComponent(token)}`, { method: "GET" }).catch(() => ({ permalink: undefined }));
    return { id: m.id, url: link.permalink };
  }
  const edge = s.target === "fb_reel" ? "video_reels" : "video_stories";
  const body: Record<string, unknown> = { upload_phase: "finish", video_id: s.id, access_token: token };
  if (s.target === "fb_reel") { body.video_state = "PUBLISHED"; body.description = caption.slice(0, 2200); }
  const r = await call<{ success?: boolean; post_id?: string }>(`${graph(c)}/${c.META_PAGE_ID}/${edge}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return { id: r.post_id ?? s.id, url: s.target === "fb_reel" ? `https://www.facebook.com/reel/${s.id}` : r.post_id ? `https://www.facebook.com/${r.post_id}` : undefined };
}
