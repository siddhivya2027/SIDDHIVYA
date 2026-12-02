"use client";
import { CheckCircle2, Copy, Download, ExternalLink, Megaphone, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "@/components/shared";
import { copyWithGuide } from "@/components/shared/copy-guide";
import { Badge, Button, Field, Input, Modal } from "@/components/ui";
import { captionOf, handSteps, isVideo, POST_LABEL, postPhoto, postVideo, recordPost } from "@/lib/launch/social";
import type { LaunchProduct, PostTarget } from "@/lib/launch/types";
import { useStore } from "@/lib/store";

const IG: PostTarget[] = ["ig_reel", "ig_story", "ig_post"];
const FB: PostTarget[] = ["fb_reel", "fb_story", "fb_post"];
const SHORT: Record<PostTarget, string> = { ig_reel: "Reel", ig_story: "Story", ig_post: "Post (photo)", fb_reel: "Reel", fb_story: "Story", fb_post: "Post (photo)" };

/** Under the recorded reel: post straight to Instagram / Facebook, or step by step; then Meta Ads is a must. */
export function SocialPostPanel({ p, video }: { p: LaunchProduct | undefined; video: { blob: Blob; url: string; ext: string } | null }) {
  const router = useRouter();
  const me = useStore((s) => s.session?.name ?? "Team");
  const [busy, setBusy] = React.useState<PostTarget | null>(null);
  const [progress, setProgress] = React.useState("");
  const [hand, setHand] = React.useState<{ t: PostTarget; why: string } | null>(null);
  const [link, setLink] = React.useState("");
  const [gate, setGate] = React.useState<{ postId: string; t: PostTarget } | null>(null);
  const done = new Set((p?.posts ?? []).map((x) => x.target));

  const go = async (t: PostTarget) => {
    if (!p) { toast("Pick the product first (top of the page), so the post is saved and the seller's own Meta account is used.", "error"); return; }
    if (p.approval.state !== "approved") { toast("The seller has not approved this product yet. Send it for approval first — nothing goes live before that.", "error"); return; }
    if (isVideo(t) && !video) { toast("Record the video first.", "error"); return; }
    if (!isVideo(t) && !p.photos.length) { toast("This product has no photo for a post.", "error"); return; }
    setBusy(t); setProgress("");
    try {
      const r = isVideo(t)
        ? await postVideo(video!.blob, t as "ig_reel", p.clientId, captionOf(p, t), `${p.name} ${POST_LABEL[t]}`, setProgress)
        : await postPhoto(p, t as "ig_post");
      if ("needsConnection" in r) { setHand({ t, why: r.message }); return; }
      const postId = recordPost(p.id, t, { url: r.url, by: me, direct: true });
      toast(`${POST_LABEL[t]} posted.`);
      setGate({ postId, t });
    } catch (e) {
      setHand({ t, why: `Meta did not accept it: ${e instanceof Error ? e.message : "unknown error"}. Post it by hand for now.` });
    } finally { setBusy(null); setProgress(""); }
  };

  const markPosted = () => {
    if (!p || !hand) return;
    const url = link.trim();
    if (!/^https:\/\/(www\.|m\.|business\.)?(instagram|facebook)\.com\//i.test(url) && !/^https:\/\/fb\.watch\//i.test(url)) {
      toast("Paste the link of the post (from Instagram/Facebook → ⋯ → Copy link). It proves the post is really up.", "error"); return;
    }
    const postId = recordPost(p.id, hand.t, { url, by: me, direct: false });
    setHand(null); setLink("");
    setGate({ postId, t: hand.t });
  };

  const row = (title: string, icon: React.ReactNode, list: PostTarget[], color: string) => (
    <div>
      <p className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color }}>{icon}{title}</p>
      <div className="grid grid-cols-3 gap-1.5">
        {list.map((t) => (
          <button key={t} type="button" onClick={() => void go(t)} disabled={!!busy || (isVideo(t) && !video)}
            className={`relative flex h-10 items-center justify-center gap-1 rounded-lg border text-[12.5px] font-semibold transition disabled:opacity-50 ${done.has(t) ? "border-pos/50 bg-pos-soft text-pos" : "border-line bg-surface hover:bg-raised"}`}>
            {done.has(t) && <CheckCircle2 className="size-3.5" />}{busy === t ? "…" : SHORT[t]}
          </button>
        ))}
      </div>
    </div>
  );

  const steps = hand ? handSteps(hand.t) : null;
  const photo = p?.photos[0]?.src;
  return (
    <div className="mt-4 space-y-3 rounded-xl border border-line p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[13.5px] font-bold"><Send className="size-4 text-accent" />Post it now</p>
        {video?.ext === "webm" && <Badge tone="warn">WebM — Meta needs MP4</Badge>}
      </div>
      {!p && <p className="text-[12px] text-warn">Pick the product at the top first — the seller's own Instagram / Facebook will be used.</p>}
      {p && p.approval.state !== "approved" && <p className="text-[12px] text-warn">Waiting for the seller's approval — posting opens once they approve.</p>}
      {row("Instagram", <span className="size-2.5 rounded-full bg-[#c13584]" />, IG, "#c13584")}
      {row("Facebook", <span className="size-2.5 rounded-full bg-[#1877f2]" />, FB, "#1877f2")}
      {busy && <p className="text-[12px] text-muted">{progress || "Sending…"}</p>}
      <p className="text-[11.5px] text-faint">With the seller's Meta keys, SIDDHIVYA posts it. Without keys you post it yourself and press "Mark posted" — it then shows as "marked by hand". Reel and Story use the video. Post uses the product's first photo with the caption. Green = already posted for this product. After every post you move it to Meta Ads.</p>

      <Modal open={!!hand} onOpenChange={(o) => { if (!o) setHand(null); }} title={hand ? `${POST_LABEL[hand.t]} — step by step` : ""} description={hand?.why}
        footer={<Button variant="primary" onClick={markPosted}><CheckCircle2 />I posted it — mark posted</Button>}>
        {hand && steps && p && (
          <div className="space-y-3 text-[13px]">
            <div className="grid gap-2 sm:grid-cols-3">
              <Button onClick={() => void copyWithGuide(captionOf(p, hand.t), { where: `${POST_LABEL[hand.t]} → caption box`, steps: steps.steps })}><Copy />1 · Copy caption</Button>
              {isVideo(hand.t)
                ? video && <a href={video.url} download={`${(p.name || "reel").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-reel.${video.ext}`} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-line text-[13px] font-medium hover:bg-raised"><Download className="size-4" />2 · Download video</a>
                : photo && <a href={photo} download={`${(p.name || "product").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-line text-[13px] font-medium hover:bg-raised"><Download className="size-4" />2 · Download photo</a>}
              <a href={steps.open.href} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-line text-[13px] font-medium hover:bg-raised"><ExternalLink className="size-4" />3 · {steps.open.label}</a>
            </div>
            <ol className="list-decimal space-y-1 pl-5">{steps.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <Field label="Link of the post (needed) — after sharing: ⋯ → Copy link"><Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.instagram.com/reel/…" /></Field>
          </div>
        )}
      </Modal>

      {/* Must-do: every post goes to Meta Ads. No close button, no outside click. */}
      <Modal open={!!gate} onOpenChange={() => { /* stays open until moved to Meta Ads */ }} title="Posted ✓ — now move it to Meta Ads" description="This step is required: a post with no ad money reaches very few buyers. Set the daily budget and boost it."
        footer={<Button variant="primary" onClick={() => { if (gate && p) router.push(`/boost?launch=${p.id}&post=${gate.postId}`); setGate(null); }}><Megaphone />Move to Meta Ads</Button>}>
        {gate && <p className="text-[13px]">{POST_LABEL[gate.t]} for <b>{p?.name}</b> is saved. Next: Meta Ads → choose budget and days → boost.</p>}
      </Modal>
    </div>
  );
}
