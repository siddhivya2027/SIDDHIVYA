"use client";
import { AlertTriangle, ArrowRight, CheckCircle2, ClipboardCheck, Hand, Inbox, PackageCheck, RefreshCw, Rocket, ShieldCheck, Wallet } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { MetricCard, PageHeader } from "@/components/shared";
import { Badge, Button, Card, CardHeader, EmptyState, Select } from "@/components/ui";
import { SITE } from "@/config/site";
import { fmtDateTime } from "@/lib/dates";
import { inr } from "@/lib/format";
import { CH, CHANNELS } from "@/lib/launch/channels";
import { salesHealth } from "@/lib/launch/manual";
import { checklistStatus, doneCount, isFoodBusiness, SELLER_CHECKLIST } from "@/lib/launch/onboarding";
import { manualToOrders, sampleOrders, unitsSold, type Order } from "@/lib/launch/orders";
import { emptySetup, useSellers } from "@/lib/launch/state";
import { isSellerLogin } from "@/lib/live/auth-client";
import { LIVE } from "@/lib/live/mode";
import { useLiveOrders } from "@/lib/live/orders";
import { useStore } from "@/lib/store";
import { eventLabel } from "@/lib/launch/history";
import type { ApprovalEvent } from "@/lib/launch/types";
import { fmtDateTime as when } from "@/lib/dates";
import { Building2, Pencil } from "lucide-react";

const DAY = 86400000;
const dayKey = (ts: number) => new Date(ts).toDateString();

/** The real dashboard: every number here comes from saved products and orders (live + typed by hand). */
export default function DashboardPage() {
  const session = useStore((s) => s.session);
  const sellerLogin = LIVE && isSellerLogin(session);
  const sellers = useSellers();
  const [seller, setSeller] = React.useState(sellerLogin && session?.clientId ? session.clientId : "all");
  const scope = (id: string) => seller === "all" || id === seller;

  const launchesAll = useStore((s) => s.launches);
  const manualAll = useStore((s) => s.manualOrders);
  const settlementsAll = useStore((s) => s.settlements);
  const setup = useStore((s) => s.sellerSetup);
  const rules = useStore((s) => s.alertRules);
  const live = useLiveOrders(seller === "all" ? undefined : seller);

  const products = launchesAll.filter((l) => scope(l.clientId));
  const settlements = settlementsAll.filter((s) => scope(s.clientId));
  const orders: Order[] = React.useMemo(() => {
    const hand = manualToOrders(manualAll.filter((m) => scope(m.clientId)));
    const auto = LIVE ? live.orders : products.flatMap((p) => sampleOrders(p));
    return [...hand, ...auto].sort((a, b) => b.ts - a.ts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manualAll, live.orders, products, seller]);

  const now = Date.now();
  const last30 = orders.filter((o) => o.ts >= now - 30 * DAY);
  const prev30 = orders.filter((o) => o.ts < now - 30 * DAY && o.ts >= now - 60 * DAY);
  const sales30 = last30.reduce((a, o) => a + o.sale, 0);
  const salesPrev = prev30.reduce((a, o) => a + o.sale, 0);
  const paid = orders.filter((o) => o.payoutOn <= now).reduce((a, o) => a + o.payout, 0) + settlements.reduce((a, o) => a + o.payout, 0);
  const onTheWay = orders.filter((o) => o.payoutOn > now).reduce((a, o) => a + o.payout, 0);
  const delta = salesPrev > 0 ? (sales30 - salesPrev) / salesPrev : null;

  // Last 14 days, one bar per day
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(now - (13 - i) * DAY); return { key: d.toDateString(), label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), sale: 0, count: 0 }; });
  for (const o of orders) { const d = days.find((x) => x.key === dayKey(o.ts)); if (d) { d.sale += o.sale; d.count += 1; } }
  const maxDay = Math.max(1, ...days.map((d) => d.sale));

  const byChannel = CHANNELS.map((c) => ({ c, sale: last30.filter((o) => o.channel === c.id).reduce((a, o) => a + o.sale, 0), count: last30.filter((o) => o.channel === c.id).length })).filter((r) => r.count > 0).sort((a, b) => b.sale - a.sale);
  const totalCh = byChannel.reduce((a, r) => a + r.sale, 0) || 1;

  const liveCount = products.filter((p) => p.liveSince).length;
  const waitingApproval = products.filter((p) => p.approval.state === "sent");
  const changes = products.filter((p) => p.approval.state === "changes");
  const fromSeller = products.filter((p) => p.submitted && !p.liveSince);
  const failed = products.flatMap((p) => Object.values(p.jobs).filter((j) => j && (j.state === "failed" || j.state === "needs_connection")).map((j) => ({ p, j: j! })));
  const lowStock = products.filter((p) => p.liveSince).map((p) => ({ p, left: p.stock - unitsSold(orders, p.id) })).filter((x) => x.left <= rules.lowStockUnits);
  const slow = products.map((p) => ({ p, h: salesHealth(p, orders.filter((o) => o.launchId === p.id)) })).filter((x) => x.h.verdict === "slow");
  const checklists = sellerLogin ? [] : sellers.filter((c) => scope(c.id)).map((c) => {
    const cs = checklistStatus(setup[c.id] ?? emptySetup(), { email: c.contact.email, maxPhotos: Math.max(0, ...launchesAll.filter((l) => l.clientId === c.id).map((l) => l.photos.length)), agencyPhones: SITE.contact.phones, isFood: isFoodBusiness(c.industry) });
    return { c, n: doneCount(cs) };
  }).filter((x) => x.n < SELLER_CHECKLIST.length);
  const sellerName = (id: string) => sellers.find((c) => c.id === id)?.name ?? id;

  type Todo = { tone: "neg" | "warn" | "accent" | "ai"; icon: React.ReactNode; text: string; href: string };
  const todo: Todo[] = [
    ...lowStock.map((x) => ({ tone: "neg" as const, icon: <AlertTriangle />, text: `Low stock: only ${Math.max(0, x.left)} left of ${x.p.name}`, href: "/orders" })),
    ...(sellerLogin
      ? waitingApproval.map((p) => ({ tone: "accent" as const, icon: <PackageCheck />, text: `Please check and approve: ${p.name}`, href: `/launch/${p.id}` }))
      : waitingApproval.map((p) => ({ tone: "warn" as const, icon: <PackageCheck />, text: `Waiting for ${sellerName(p.clientId)} to approve: ${p.name}`, href: `/launch/${p.id}` }))),
    ...changes.map((p) => ({ tone: "warn" as const, icon: <PackageCheck />, text: `Changes asked on ${p.name}${p.approval.note ? ` — “${p.approval.note}”` : ""}`, href: `/launch/${p.id}` })),
    ...(sellerLogin ? [] : fromSeller.map((p) => ({ tone: "ai" as const, icon: <Inbox />, text: `New product sent by ${sellerName(p.clientId)}: ${p.name} — complete it`, href: `/launch/${p.id}` }))),
    ...(sellerLogin ? [] : slow.map((x) => ({ tone: "warn" as const, icon: <Hand />, text: `Customers not coming for ${x.p.name} (${x.h.orders7} orders in 7 days) — do the manual steps`, href: "/manual" }))),
    ...(sellerLogin ? [] : failed.map(({ p, j }) => ({ tone: "neg" as const, icon: <RefreshCw />, text: `${CH[j.channel]?.label ?? j.channel}: ${p.name} — ${j.message || "not sent"}`, href: `/launch/${p.id}` }))),
    ...checklists.map((x) => ({ tone: "warn" as const, icon: <ClipboardCheck />, text: `${x.c.name}: seller checklist ${x.n}/${SELLER_CHECKLIST.length} — documents missing`, href: "/sellers" })),
  ];

  const hello = sellerLogin ? `Welcome${session?.name ? `, ${session.name.split(" ")[0]}` : ""}` : "Dashboard";

  return (
    <>
      <PageHeader title={hello} description={sellerLogin ? "Your shop at a glance: sales, money, and anything that needs you." : LIVE ? "Real numbers from saved products and orders (from the apps and typed by hand). Nothing here is sample data." : "Demo mode: orders below are sample orders for products sent live."} actions={
        <>
          {!sellerLogin && <Select aria-label="Seller" value={seller} onChange={(e) => setSeller(e.target.value)} className="w-48"><option value="all">All sellers</option>{sellers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>}
          {LIVE && <Button onClick={() => live.reload()}><RefreshCw />Refresh</Button>}
        </>
      } />

      {seller !== "all" && <SellerDetails clientId={seller} canEdit={!sellerLogin} />}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Sales, last 30 days" value={inr(sales30)} delta={delta} goodWhen="up" hint="Price buyers paid, incl. GST" />
        <MetricCard label="Orders, last 30 days" value={String(last30.length)} hint={`${last30.reduce((a, o) => a + o.qty, 0)} packs`} />
        <MetricCard label="Money already paid" value={inr(paid)} hint="Reached the seller's bank" />
        <MetricCard label="Money on the way" value={inr(onTheWay)} hint="Apps will pay after their waiting days" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Sales, last 14 days" subtitle={`${days.reduce((a, d) => a + d.count, 0)} orders`} />
          <div className="px-5 pb-5">
            {orders.length === 0 ? <p className="py-10 text-center text-[13px] text-muted">No orders yet. They appear here as soon as the first order comes in, or when you add one by hand.</p> : (
              <div className="flex h-44 items-end gap-1.5" role="img" aria-label="Sales per day for the last 14 days">
                {days.map((d) => (
                  <div key={d.key} className="group relative flex h-full flex-1 flex-col justify-end">
                    <div className="rounded-t-md bg-gradient-to-t from-accent/70 to-accent transition-all group-hover:from-ai/70 group-hover:to-ai" style={{ height: `${Math.max(d.sale ? 4 : 1, (d.sale / maxDay) * 100)}%` }} />
                    <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded-md bg-ink px-1.5 py-0.5 text-[11px] whitespace-nowrap text-bg group-hover:block">{inr(d.sale)} · {d.count}</span>
                    <span className="mt-1 text-center text-[10px] text-faint">{d.label.split(" ")[0]}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
        <Card>
          <CardHeader title="Where sales come from" subtitle="Last 30 days" />
          <div className="space-y-3 px-5 pb-5">
            {byChannel.length === 0 ? <p className="text-[13px] text-muted">No sales yet.</p> : byChannel.map((r) => (
              <div key={r.c.id}>
                <div className="flex justify-between text-[13px]"><span className="font-medium">{r.c.label}</span><span className="tnum text-muted">{inr(r.sale)} · {Math.round((r.sale / totalCh) * 100)}%</span></div>
                <div className="mt-1 h-2 rounded-full bg-raised"><div className="h-2 rounded-full" style={{ width: `${(r.sale / totalCh) * 100}%`, background: r.c.color }} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Needs attention" subtitle={todo.length ? `${todo.length} thing${todo.length === 1 ? "" : "s"} to do` : "All clear"} />
          <ul className="divide-y divide-line px-2 pb-2">
            {todo.length === 0 && <li><EmptyState icon={<CheckCircle2 />} title="Nothing waiting" body="No low stock, no pending approvals, no failed uploads." /></li>}
            {todo.slice(0, 12).map((t, i) => (
              <li key={i}><Link href={t.href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-raised"><Badge tone={t.tone}>{t.icon}</Badge><span className="flex-1 text-[13.5px]">{t.text}</span><ArrowRight className="size-4 text-faint" /></Link></li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Products" />
          <div className="grid grid-cols-2 gap-2 px-5 pb-5">
            {[
              { l: "All products", v: products.length, i: <Rocket className="size-4" /> },
              { l: "Live on apps", v: liveCount, i: <CheckCircle2 className="size-4" /> },
              { l: "Waiting approval", v: waitingApproval.length, i: <ShieldCheck className="size-4" /> },
              { l: "Sent by seller", v: fromSeller.length, i: <Inbox className="size-4" /> },
            ].map((x) => <div key={x.l} className="rounded-lg border border-line p-3"><div className="flex items-center gap-1.5 text-[12px] text-muted">{x.i}{x.l}</div><p className="mt-1 text-[22px] font-semibold tnum">{x.v}</p></div>)}
            <Link href="/launch" className="col-span-2 mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent-soft py-2 text-[13px] font-semibold text-accent hover:brightness-95">{sellerLogin ? "My products" : "Open One-Click Launch"}<ArrowRight className="size-4" /></Link>
          </div>
        </Card>
      </div>

      <RecentUpdates products={products} sellerName={sellerName} showSeller={!sellerLogin} />

      <Card className="mt-4">
        <CardHeader title="Latest orders" action={<Link href="/orders" className="inline-flex items-center gap-1 text-[13px] font-semibold text-accent"><Wallet className="size-4" />Orders & money</Link>} />
        {orders.length === 0 ? <p className="px-5 pb-5 text-[13px] text-muted">No orders yet.</p> : (
          <div className="overflow-x-auto px-5 pb-4">
            <table className="w-full text-[13px]">
              <thead><tr className="text-left text-[12px] text-muted"><th className="py-2 font-medium">When</th><th className="font-medium">Product</th><th className="font-medium">App</th>{!sellerLogin && <th className="font-medium">Seller</th>}<th className="text-right font-medium">Sale</th><th className="text-right font-medium">To bank</th></tr></thead>
              <tbody className="divide-y divide-line">
                {orders.slice(0, 8).map((o) => (
                  <tr key={o.id}><td className="py-2 whitespace-nowrap text-muted">{fmtDateTime(o.ts)}</td><td>{products.find((p) => p.id === o.launchId)?.name ?? "—"} × {o.qty}</td><td>{CH[o.channel]?.label ?? o.channel}</td>{!sellerLogin && <td className="text-muted">{sellerName(o.clientId)}</td>}<td className="text-right tnum">{inr(o.sale)}</td><td className="text-right tnum">{inr(o.payout)}<span className="ml-1 text-[11px] text-faint">{o.payoutOn <= now ? "paid" : "on the way"}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

/** Who the seller is — shown to the seller (their own) and to the team when one seller is picked. */
function SellerDetails({ clientId, canEdit }: { clientId: string; canEdit: boolean }) {
  const c = useSellers().find((x) => x.id === clientId);
  const st = useStore((s) => s.sellerSetup[clientId]);
  if (!c) return null;
  const food = isFoodBusiness(c.industry);
  const ph = (n?: string) => (n ? `+${n.replace(/^\+/, "")}` : "");
  const rows: [string, string, boolean?][] = [
    ["Business / company", c.name],
    ["Owner", c.contact.name],
    ["WhatsApp", ph(st?.phone)],
    ["Social media number", ph(st?.socialPhone) || (st?.phone ? `${ph(st.phone)} (same as WhatsApp)` : "")],
    ["Email (login)", c.contact.email],
    ["Town", c.city],
    ["Sells", c.industry],
    ["GST number", st?.gstin ?? "", true],
    ...(food ? [["FSSAI number", st?.fssaiNumber ? `${st.fssaiNumber}${st.fssaiExpiry ? ` · valid till ${new Date(st.fssaiExpiry).toLocaleDateString("en-IN")}` : ""}` : "", true] as [string, string, boolean]] : []),
  ];
  return (
    <Card className="mb-4">
      <CardHeader title={<span className="inline-flex items-center gap-2"><Building2 className="size-4 text-accent" />Seller details</span>} subtitle={canEdit ? "From Sellers and Channels & stock." : "If anything is wrong, tell the team on WhatsApp and they will correct it."}
        action={canEdit ? <Link href="/sellers" className="inline-flex items-center gap-1 text-[13px] font-semibold text-accent"><Pencil className="size-3.5" />Edit</Link> : undefined} />
      <dl className="grid gap-x-6 gap-y-3 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(([k, v, need]) => (
          <div key={k} className="min-w-0">
            <dt className="text-[11.5px] font-semibold tracking-wide text-faint uppercase">{k}</dt>
            <dd className={`mt-0.5 truncate text-[13.5px] ${v ? "font-medium" : need ? "text-warn" : "text-faint"}`}>{v || (need ? "Missing — needed to sell" : "—")}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** Every approval step on every product, newest first. */
function RecentUpdates({ products, sellerName, showSeller }: { products: { id: string; name: string; clientId: string; approval: { history?: { at: number; kind: ApprovalEvent["kind"]; by?: string; note?: string; changes?: string[] }[] } }[]; sellerName: (id: string) => string; showSeller: boolean }) {
  const items = products.flatMap((p) => (p.approval.history ?? []).map((e) => ({ p, e }))).sort((a, b) => b.e.at - a.e.at).slice(0, 10);
  return (
    <Card className="mt-4">
      <CardHeader title="All updates on products" subtitle="Every step — sent, changes asked, sent again, approved, live — not only the last one." />
      {items.length === 0 ? <p className="px-5 pb-5 text-[13px] text-muted">No updates yet.</p> : (
        <ul className="divide-y divide-line px-5 pb-3">
          {items.map(({ p, e }, i) => (
            <li key={`${p.id}-${e.at}-${i}`} className="py-2.5 text-[13px]">
              <Link href={`/launch/${p.id}`} className="hover:underline"><b>{eventLabel(e)}</b> · {p.name}{showSeller ? <span className="text-muted"> · {sellerName(p.clientId)}</span> : null}</Link>
              <p className="text-[11.5px] text-faint">{when(e.at)}{e.by ? ` · ${e.by}` : ""}</p>
              {e.note && <p className="text-[12.5px]">“{e.note}”</p>}
              {e.changes && e.changes.length > 0 && <p className="text-[12.5px] text-muted">{e.changes.join(" · ")}</p>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
