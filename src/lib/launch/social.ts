import { CH } from "./channels";
import { patchLaunch, setJob } from "./state";
import type { LaunchProduct, PostTarget, SocialPost } from "./types";

export const POST_LABEL: Record<PostTarget, string> = {
  ig_reel: "Instagram Reel", ig_story: "Instagram Story", ig_post: "Instagram Post",
  fb_reel: "Facebook Reel", fb_story: "Facebook Story", fb_post: "Facebook Post",
};
export const isInstagram = (t: PostTarget) => t.startsWith("ig_");
export const isVideo = (t: PostTarget) => !t.endsWith("_post");

/** Step-by-step for posting by hand (when Meta keys are not added yet or Meta refused). */
export function handSteps(t: PostTarget): { open: { label: string; href: string }; steps: string[] } {
  const ig = isInstagram(t);
  const open = ig ? { label: "Open Instagram", href: "https://www.instagram.com/" } : { label: "Open Meta Business Suite", href: "https://business.facebook.com/latest/composer" };
  const steps: Record<PostTarget, string[]> = {
    ig_reel: ["On the phone: download the video (button 2) — it saves to the gallery.", "Instagram (seller's account) → + → Reel → pick the video.", "Next → paste the caption (button 1) → add location → Share."],
    ig_story: ["Download the video (button 2).", "Instagram → + → Story → pick the video.", "Add a Link sticker (order link) and a location sticker → Your story."],
    ig_post: ["Download the product photo (button 2).", "Instagram → + → Post → pick the photo.", "Next → paste the caption (button 1) → Share."],
    fb_reel: ["Download the video (button 2).", "Meta Business Suite → Create reel → upload the video.", "Paste the caption (button 1) → Share now."],
    fb_story: ["Download the video (button 2).", "Meta Business Suite → Create story → upload the video.", "Add a link button if offered → Share story."],
    fb_post: ["Download the product photo (button 2).", "Meta Business Suite → Create post → Facebook → add the photo.", "Paste the caption (button 1) → Publish."],
  };
  return { open, steps: steps[t] };
}

/** Saves the post on the product and marks Instagram / Facebook as live for it. Returns the new post id. */
export function recordPost(launchId: string, target: PostTarget, opts: { url?: string; by?: string; direct: boolean }): string {
  const id = Math.random().toString(36).slice(2, 10);
  const post: SocialPost = { id, at: Date.now(), target, url: opts.url, by: opts.by, direct: opts.direct, ad: { state: "todo" } };
  patchLaunch(launchId, (p) => ({ ...p, posts: [post, ...(p.posts ?? [])].slice(0, 100) }));
  const channel = isInstagram(target) ? "instagram" : "facebook";
  setJob(launchId, { channel, state: "live", message: `${POST_LABEL[target]} ${opts.direct ? "posted by SIDDHIVYA" : `posted by hand${opts.by ? ` by ${opts.by}` : ""}`}.`, ts: Date.now(), url: opts.url, manual: !opts.direct, by: opts.by });
  return id;
}

export function setAd(launchId: string, postId: string, ad: SocialPost["ad"]) {
  patchLaunch(launchId, (p) => ({ ...p, posts: (p.posts ?? []).map((x) => (x.id === postId ? { ...x, ad } : x)) }));
}

/** Caption for Instagram / Facebook, taken from the product's own listing. */
export function captionOf(p: LaunchProduct, t: PostTarget): string {
  const l = p.listings.find((x) => x.channel === (isInstagram(t) ? "instagram" : "facebook"));
  return l?.description || `${p.brand} ${p.name} ${p.size}`.trim();
}
export const channelLabel = (t: PostTarget) => CH[isInstagram(t) ? "instagram" : "facebook"].label;

type Progress = (text: string) => void;
async function api<T>(body: unknown): Promise<T & { ok: boolean; message?: string; needsConnection?: boolean }> {
  const r = await fetch("/api/v1/social/video", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return r.json();
}

/** Uploads the recorded video to Meta in pieces and publishes it. Throws with a plain message on failure. */
export async function postVideo(video: Blob, target: Exclude<PostTarget, "ig_post" | "fb_post">, clientId: string, caption: string, label: string, progress: Progress): Promise<{ url?: string } | { needsConnection: true; message: string }> {
  progress("Opening upload with Meta…");
  const st = await api<{ session: { target: string; id: string; url: string }; piece: number }>({ action: "start", clientId, target, caption, size: video.size });
  if (st.needsConnection) return { needsConnection: true, message: st.message ?? "Meta is not connected." };
  if (!st.ok) throw new Error(st.message || "Meta did not open the upload.");
  const piece = st.piece || 3_000_000;
  for (let off = 0; off < video.size; off += piece) {
    progress(`Uploading ${Math.min(100, Math.round(((off + piece) / video.size) * 100))}%…`);
    const q = new URLSearchParams({ action: "chunk", clientId, target, id: st.session.id, url: st.session.url, offset: String(off), total: String(video.size) });
    const r = await fetch(`/api/v1/social/video?${q}`, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: video.slice(off, off + piece) });
    const j = (await r.json()) as { ok: boolean; message?: string };
    if (!j.ok) throw new Error(j.message || "Upload stopped.");
  }
  for (let i = 0; i < 60; i++) {
    const s = await api<{ status: "ready" | "processing" | "error" }>({ action: "status", clientId, session: st.session });
    if (!s.ok) throw new Error(s.message || "Could not check the video.");
    if (s.status === "ready") break;
    if (s.status === "error") throw new Error("Meta could not process the video. Instagram needs MP4 (record in Chrome or Edge), 3–90 seconds.");
    progress(`Meta is processing the video… (${(i + 1) * 3}s)`);
    await new Promise((res) => setTimeout(res, 3000));
  }
  progress("Publishing…");
  const f = await api<{ url?: string }>({ action: "finish", clientId, session: st.session, caption, label });
  if (!f.ok) throw new Error(f.message || "Meta did not publish it.");
  return { url: f.url };
}

/** Photo post (feed) through the existing publisher. */
export async function postPhoto(p: LaunchProduct, target: "ig_post" | "fb_post"): Promise<{ url?: string } | { needsConnection: true; message: string }> {
  const channel = target === "ig_post" ? "instagram" : "facebook";
  const l = p.listings.find((x) => x.channel === channel);
  const res = await fetch("/api/v1/publish", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
    clientId: p.clientId, channel, image: p.photos[0]?.src,
    listing: { title: l?.title || p.name, bullets: [], description: captionOf(p, target), price: l?.price || p.price || 1, stock: p.stock },
    product: { name: p.name || "Product", brand: p.brand, sku: p.sku, size: p.size, mrp: p.mrp, weightGrams: p.weightGrams, amazonProductType: "", flipkartFsn: "" },
  }) });
  const j = (await res.json()) as { state: string; message: string; url?: string };
  if (j.state === "needs_connection") return { needsConnection: true, message: j.message };
  if (j.state !== "live") throw new Error(j.message || "Meta did not accept the post.");
  return { url: j.url };
}
