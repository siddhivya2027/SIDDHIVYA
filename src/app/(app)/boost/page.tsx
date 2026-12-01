"use client";
import { CheckCircle2, Copy, ExternalLink, Megaphone, SkipForward } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { PageHeader, toast } from "@/components/shared";
import { copyWithGuide } from "@/components/shared/copy-guide";
import { Badge, Button, Card, CardHeader, EmptyState, Field, Input } from "@/components/ui";
import { fmtDateTime } from "@/lib/dates";
import { CATEGORY_WORD } from "@/lib/launch/engine";
import { POST_LABEL, setAd } from "@/lib/launch/social";
import { useSellers } from "@/lib/launch/state";
import type { LaunchProduct, SocialPost } from "@/lib/launch/types";
import { inr } from "@/lib/format";
import { useStore } from "@/lib/store";

const BOOST_STEPS = [
  "Open Meta Business Suite with the seller's Page (button below) → Content.",
  "Find this post / reel → press Boost.",
  "Goal: More messages (WhatsApp) or More website visits (Amazon/Flipkart link).",
  "Audience → Create new → paste the audience below (town + 25 km, age, interests).",
  "Budget per day and number of days → as below. Payment method: the seller's own card.",
  "Press Boost. Then come back here and press 'Ad started'.",
];

function Boost() {
  const q = useSearchParams();
  const focus = q.get("post");
  const launches = useStore((s) => s.launches);
  const me = useStore((s) => s.session?.name ?? "Team");
  const sellers = useSellers();
  const all = launches.flatMap((p) => (p.posts ?? []).map((post) => ({ p, post }))).sort((a, b) => b.post.at - a.post.at);
  const todo = all.filter((x) => x.post.ad.state === "todo");
  const doneList = all.filter((x) => x.post.ad.state !== "todo");
  React.useEffect(() => { if (focus) document.getElementById(`post-${focus}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [focus]);

  return (
    <>
      <PageHeader title="Meta Ads — boost posts" description="Every reel, story and post made in SIDDHIVYA lands here. Each one must be boosted (or skipped with a reason), so no post is left without ad money." />
      <Card>
        <CardHeader title="Waiting to be boosted" subtitle={todo.length ? `${todo.length} post${todo.length === 1 ? "" : "s"}` : "Nothing waiting"} action={<Badge tone={todo.length ? "warn" : "pos"}>{todo.length ? "To do" : "All clear"}</Badge>} />
        {todo.length === 0 ? <div className="px-5 pb-5"><EmptyState icon={<Megaphone />} title="No posts waiting" body="Make a reel in Reel maker and post it — it will appear here to boost." action={<Link href="/studio/reel" className="text-[13px] font-medium text-accent">Open Reel maker</Link>} /></div> : (
          <div className="divide-y divide-line">
            {todo.map(({ p, post }) => <BoostRow key={post.id} p={p} post={post} me={me} city={sellers.find((c) => c.id === p.clientId)?.city ?? ""} seller={sellers.find((c) => c.id === p.clientId)?.name ?? ""} focus={post.id === focus} />)}
          </div>
        )}
      </Card>
      <Card className="mt-4">
        <CardHeader title="Boosted or skipped" />
        {doneList.length === 0 ? <p className="px-5 pb-5 text-[13px] text-muted">None yet.</p> : (
          <ul className="divide-y divide-line px-5 pb-3">
            {doneList.map(({ p, post }) => (
              <li key={post.id} className={`py-2.5 text-[13px] ${post.ad.state === "started" ? "" : "text-muted"}`}>
                <b>{POST_LABEL[post.target]}</b> · {p.name} · {post.ad.state === "started" ? <Badge tone="pos">Ad running</Badge> : <Badge tone="neutral">Skipped</Badge>}
                <span className="ml-2 text-[12px] text-faint">{post.ad.state === "started" && post.ad.budget ? `${inr(post.ad.budget)}/day × ${post.ad.days} days · ` : ""}{post.ad.at ? fmtDateTime(post.ad.at) : ""}{post.ad.by ? ` · ${post.ad.by}` : ""}{post.ad.note ? ` · “${post.ad.note}”` : ""}</span>
                {post.url && <a href={post.url} target="_blank" rel="noreferrer" className="ml-2 text-[12px] text-accent">Open post</a>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function BoostRow({ p, post, me, city, seller, focus }: { p: LaunchProduct; post: SocialPost; me: string; city: string; seller: string; focus: boolean }) {
  const metaShare = p.ads?.split?.meta ?? 0.5;
  const [budget, setBudget] = React.useState(String(Math.max(100, Math.round((p.ads?.dailyBudget ?? 500) * metaShare))));
  const [days, setDays] = React.useState(String(p.ads?.days ?? 7));
  const [reason, setReason] = React.useState("");
  const town = (p.areas ?? "").split(/[,\n]/)[0]?.trim() || city || "the seller's town";
  const audience = `Location: ${town} + 25 km\nAge: 22–55 · All genders\nInterests: ${CATEGORY_WORD[p.category] ?? "shopping"}, gifting, festivals, online shopping\nLanguage: Tamil, English`;
  const details = `Post: ${POST_LABEL[post.target]} — ${p.name}${post.url ? ` (${post.url})` : ""}\nBudget: Rs ${budget} per day for ${days} days (total Rs ${Number(budget) * Number(days)})\n${audience}`;
  const start = () => {
    if (!(Number(budget) >= 50) || !(Number(days) >= 1)) { toast("Enter the budget per day (Rs 50 or more) and days.", "error"); return; }
    setAd(p.id, post.id, { state: "started", budget: Number(budget), days: Number(days), at: Date.now(), by: me });
    toast("Saved — ad running.");
  };
  const skip = () => {
    if (reason.trim().length < 3) { toast("Write why this post is not boosted (e.g. seller said no budget this week).", "error"); return; }
    setAd(p.id, post.id, { state: "skipped", at: Date.now(), by: me, note: reason.trim() });
  };
  return (
    <div id={`post-${post.id}`} className={`grid gap-4 px-5 py-4 lg:grid-cols-[1fr_360px] ${focus ? "bg-accent-soft/50" : ""}`}>
      <div className="space-y-2 text-[13px]">
        <p className="text-[14px] font-semibold">{POST_LABEL[post.target]} · {p.name} <span className="font-normal text-muted">· {seller}</span></p>
        <p className="text-[12px] text-faint">Posted {fmtDateTime(post.at)}{post.by ? ` by ${post.by}` : ""} · {post.direct ? "by SIDDHIVYA" : "by hand"}{post.url ? <> · <a href={post.url} target="_blank" rel="noreferrer" className="text-accent">open post</a></> : null}</p>
        <ol className="list-decimal space-y-0.5 pl-5 text-[12.5px]">{BOOST_STEPS.map((s) => <li key={s}>{s}</li>)}</ol>
        <pre className="rounded-lg border border-line bg-raised p-2.5 text-[12px] whitespace-pre-wrap">{audience}</pre>
      </div>
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Field label="Budget per day (Rs)"><Input inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ""))} /></Field>
          <Field label="Days"><Input inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/[^\d]/g, ""))} /></Field>
        </div>
        <p className="text-[12px] text-muted">Total: {inr(Number(budget || 0) * Number(days || 0))}</p>
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={() => void copyWithGuide(details, { where: "Meta Business Suite → the post → Boost", steps: BOOST_STEPS.slice(0, 5), link: { label: "Open Meta Business Suite", href: "https://business.facebook.com/latest/content_management" } })}><Copy />Copy ad details</Button>
          <a href="https://business.facebook.com/latest/content_management" target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-line text-[13px] font-medium hover:bg-raised"><ExternalLink className="size-4" />Open Meta</a>
        </div>
        <Button variant="primary" className="w-full" onClick={start}><CheckCircle2 />Ad started</Button>
        <div className="flex gap-2"><Input className="h-8 text-[12.5px]" placeholder="Or: reason for not boosting" value={reason} onChange={(e) => setReason(e.target.value)} /><Button size="sm" variant="ghost" onClick={skip}><SkipForward />Skip</Button></div>
      </div>
    </div>
  );
}

export default function BoostPage() {
  return <React.Suspense fallback={null}><Boost /></React.Suspense>;
}
