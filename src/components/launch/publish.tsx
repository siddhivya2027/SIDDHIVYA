"use client";
import { CircleAlert, CircleCheck, Download, ExternalLink, Hand, RotateCcw, TriangleAlert, Upload } from "lucide-react";
import * as React from "react";
import { JobBadge } from "@/components/launch/bits";
import { Badge, Button, Card, CardHeader, Field, Input, Modal, Switch, cn } from "@/components/ui";
import { SITE } from "@/config/site";
import { fmtDateTime } from "@/lib/dates";
import { CH } from "@/lib/launch/channels";
import { blocking, readiness } from "@/lib/launch/engine";
import { downloadPhotos } from "@/lib/launch/files";
import { downloadChannelFiles, fetchChannelStatus, publishEverywhere, type ChannelStatus } from "@/lib/launch/publish-client";
import { markByHand, setJob, useSellers, useSetup } from "@/lib/launch/state";
import type { ChannelId, LaunchProduct } from "@/lib/launch/types";
import { useStore } from "@/lib/store";

export function useChannelStatus(clientId?: string, tick = 0) {
  const [st, setSt] = React.useState<ChannelStatus | null>(null);
  React.useEffect(() => { void fetchChannelStatus(clientId).then(setSt); }, [clientId, tick]);
  return st;
}

export function ChecksList({ p }: { p: LaunchProduct }) {
  const setup = useSetup(p.clientId);
  const checks = readiness(p, setup);
  return (
    <ul className="space-y-1.5">
      {checks.map((c, i) => (
        <li key={i} className={cn("flex gap-2 text-[12.5px]", c.level === "block" ? "text-neg" : c.level === "warn" ? "text-warn" : "text-pos")}>
          {c.level === "block" ? <CircleAlert className="mt-0.5 size-3.5 shrink-0" /> : c.level === "warn" ? <TriangleAlert className="mt-0.5 size-3.5 shrink-0" /> : <CircleCheck className="mt-0.5 size-3.5 shrink-0" />}
          <span>{c.text}</span>
        </li>
      ))}
    </ul>
  );
}

export function OneClickButton({ p, className }: { p: LaunchProduct; className?: string }) {
  const setup = useSetup(p.clientId);
  const sellers = useSellers();
  const simulate = useStore((s) => s.simulatePublish);
  const status = useChannelStatus(p.clientId);
  const [running, setRunning] = React.useState(false);
  const blocks = blocking(readiness(p, setup));
  const approved = p.approval.state === "approved";
  const on = p.listings.filter((l) => l.enabled).length;
  const city = sellers.find((c) => c.id === p.clientId)?.city ?? "";
  const [summary, setSummary] = React.useState<{ live: string[]; files: string[]; keys: string[]; failed: string[] } | null>(null);
  const go = async () => {
    setRunning(true);
    try {
      await publishEverywhere(p, { simulate: !!status?.demoMode && simulate, city, siteUrl: SITE.url });
      const after = useStore.getState().launches.find((x) => x.id === p.id);
      const pick = (st: string[]) => p.listings.filter((l) => l.enabled && st.includes(after?.jobs[l.channel]?.state ?? "")).map((l) => CH[l.channel].label);
      setSummary({ live: pick(["live", "demo_live"]), files: pick(["needs_upload"]), keys: pick(["needs_connection"]), failed: pick(["failed"]) });
    } finally { setRunning(false); }
  };
  const why = blocks.length ? `Fix ${blocks.length} thing${blocks.length > 1 ? "s" : ""} first` : !approved ? "Waiting for the seller's approval" : "";
  return (
    <div className={className}>
      <button type="button" onClick={go} disabled={!!why || running}
        className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#e0781e] via-accent to-[#c2337a] px-5 py-4 text-left text-white shadow-card transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-50">
        <span className="block text-[20px] font-extrabold tracking-tight">{running ? "Sending…" : "ONE CLICK"}</span>
        <span className="block text-[13px] opacity-95">{running ? "Each channel's answer appears below" : `Publish ${p.name || "this product"} to ${on} channel${on === 1 ? "" : "s"}`}</span>
      </button>
      {why && <p className="mt-1.5 text-center text-[12px] text-muted">{why}</p>}
      <Modal open={!!summary} onOpenChange={(o) => { if (!o) setSummary(null); }} title="ONE CLICK — what happened" description="Nothing was downloaded. Each app's next step is in step 9 below."
        footer={<Button variant="primary" onClick={() => { setSummary(null); document.getElementById("step-9")?.scrollIntoView({ behavior: "smooth" }); }}>Go to step 9</Button>}>
        {summary && (
          <ul className="space-y-2 text-[13.5px]">
            <li><b className="text-pos">Sent and live ({summary.live.length}):</b> {summary.live.join(", ") || "none yet"}</li>
            <li><b className="text-warn">Upload file ready ({summary.files.length}):</b> {summary.files.join(", ") || "none"} — press <b>Download file</b> on each, upload it in that app, then Mark uploaded.</li>
            <li><b className="text-neg">Not connected ({summary.keys.length}):</b> {summary.keys.join(", ") || "none"} — add the seller's keys in Channels &amp; stock, or use <b>Done by hand</b>.</li>
            {summary.failed.length > 0 && <li><b className="text-neg">Failed ({summary.failed.length}):</b> {summary.failed.join(", ")} — press Send again, or Done by hand.</li>}
          </ul>
        )}
      </Modal>
    </div>
  );
}

export function PublishCard({ p }: { p: LaunchProduct }) {
  const status = useChannelStatus(p.clientId);
  const simulate = useStore((s) => s.simulatePublish);
  const sellers = useSellers();
  const city = sellers.find((c) => c.id === p.clientId)?.city ?? "";
  const on = p.listings.filter((l) => l.enabled);
  const retry = (ch: ChannelId) => publishEverywhere(p, { simulate: !!status?.demoMode && simulate, city, siteUrl: SITE.url, only: [ch] });
  const session = useStore((s) => s.session);
  const [hand, setHand] = React.useState<ChannelId | null>(null);
  const [handUrl, setHandUrl] = React.useState("");
  const [handNote, setHandNote] = React.useState("");
  const saveHand = () => { if (!hand) return; markByHand(p.id, hand, session?.name ?? "Team", handUrl.trim(), handNote.trim()); setHand(null); setHandUrl(""); setHandNote(""); };
  const mark = (ch: ChannelId, state: "uploaded" | "live") => setJob(p.id, { channel: ch, state, message: state === "uploaded" ? "Uploaded in the portal by the team — waiting for the app's own approval." : "Confirmed live by the team.", ts: Date.now() });
  return (
    <Card id="step-9">
      <CardHeader title="9 · ONE CLICK — publish everywhere" subtitle="Connected apps are sent directly. Apps with no connection (Meesho, Blinkit, Zepto, Instamart, Google) get an upload file — press Download file on that row; nothing downloads by itself." action={
        status?.demoMode ? <label className="flex items-center gap-2 text-[12.5px] text-muted"><Switch checked={simulate} onCheckedChange={(v) => useStore.setState({ simulatePublish: v })} label="Show unconnected channels as demo" />Demo: show unconnected channels as &quot;Demo live&quot;</label> : null
      } />
      <div className="grid gap-5 px-5 pb-5 lg:grid-cols-[320px_1fr]">
        <div className="space-y-4">
          <OneClickButton p={p} />
          <div><p className="mb-2 text-[12px] font-semibold text-faint uppercase">Before selling</p><ChecksList p={p} /></div>
        </div>
        <div className="divide-y divide-line rounded-xl border border-line">
          {on.length === 0 && <p className="px-4 py-6 text-center text-[13px] text-muted">No channels switched on.</p>}
          {on.map((l) => {
            const info = CH[l.channel];
            const j = p.jobs[l.channel];
            const env = status?.channels[l.channel];
            return (
              <div key={l.channel} className={cn("flex flex-wrap items-start gap-3 px-4 py-3 transition-colors", j?.state === "live" || j?.state === "demo_live" ? "border-l-4 border-l-pos bg-pos-soft/70" : j?.state === "uploaded" || j?.state === "needs_upload" ? "border-l-4 border-l-warn bg-warn-soft/50" : j?.state === "failed" || j?.state === "needs_connection" ? "border-l-4 border-l-neg bg-neg-soft/40" : "")}>
                <span className="mt-1 size-2.5 shrink-0 rounded-full" style={{ background: info.color }} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold">{info.label}
                    {info.delivery === "api" ? <Badge tone={env?.configured ? "pos" : "neutral"}>{env ? (env.configured ? "Connected" : "Keys not added") : "Direct"}</Badge> : <Badge tone="warn">Upload file</Badge>}
                    {j && <JobBadge state={j.state} manual={j.manual} />}
                    {j?.manual && <Badge tone="ai">By hand</Badge>}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-muted">{j ? j.message : info.how}</p>
                  {j && <p className="mt-0.5 text-[11.5px] text-faint">{fmtDateTime(j.ts)}</p>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {j?.url && <a href={j.url} target="_blank" rel="noreferrer" className="inline-flex h-7 items-center gap-1 rounded-md border border-line px-2.5 text-[12.5px] font-medium hover:bg-raised"><ExternalLink className="size-3.5" />Open</a>}
                  {(j?.state === "needs_upload" || j?.state === "uploaded") && CH[l.channel].delivery === "sheet" && <Button size="sm" onClick={() => downloadChannelFiles(p, l.channel, { city, siteUrl: SITE.url })}><Download />Download file</Button>}
                  {(j?.state === "needs_upload" || j?.state === "uploaded") && CH[l.channel].delivery === "sheet" && l.channel !== "google" && <Button size="sm" variant="ghost" onClick={() => downloadPhotos(p)}><Download />Photos</Button>}
                  {j?.state === "needs_upload" && <Button size="sm" onClick={() => mark(l.channel, "uploaded")}><Upload />Mark uploaded</Button>}
                  {j?.state === "uploaded" && <Button size="sm" onClick={() => mark(l.channel, "live")}>Mark live</Button>}
                  {j?.state !== "live" && <Button size="sm" variant="ghost" onClick={() => setHand(l.channel)}><Hand />Done by hand</Button>}
                  {j && j.state !== "sending" && CH[l.channel].delivery !== "sheet" && <Button size="sm" variant="ghost" onClick={() => void retry(l.channel)}><RotateCcw />Send again</Button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Modal open={!!hand} onOpenChange={(o) => { if (!o) setHand(null); }} title={hand ? `${CH[hand].label}: done by hand` : ""} description="Use this when the automatic send failed or the app has no API — the team listed or posted it in the app's own portal." footer={<><Button onClick={() => setHand(null)}>Cancel</Button><Button variant="primary" onClick={saveHand}><Hand />Mark live (by hand)</Button></>}>
        <div className="space-y-3">
          <Field label="Link to the live listing or post (optional)"><Input value={handUrl} onChange={(e) => setHandUrl(e.target.value)} placeholder="https://www.amazon.in/dp/…" /></Field>
          <Field label="Note (optional)"><Input value={handNote} onChange={(e) => setHandNote(e.target.value)} placeholder="Listed via Seller Central, ASIN B0…" /></Field>
        </div>
      </Modal>
    </Card>
  );
}
