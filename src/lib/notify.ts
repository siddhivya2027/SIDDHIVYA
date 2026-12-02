import { CH } from "./launch/channels";
import { eventLabel } from "./launch/history";
import { POST_LABEL } from "./launch/post-labels";
import type { AlertLog, LaunchProduct, ManualOrder } from "./launch/types";
import type { SiteLead } from "./store";

export interface Notice { id: string; at: number; title: string; body?: string; href: string; tone: "pos" | "warn" | "neg" | "accent" | "ai" }
const DAY = 86400000;

/**
 * Everything worth a notification, built from the saved data (so it is the same on every device):
 * approval steps, products sent by sellers, live / hand-marked posts, posts waiting for ads, low stock, hand orders,
 * Telegram alerts sent, and website leads. Sellers get only their own products and orders.
 */
export function buildNotices(d: {
  launches: LaunchProduct[]; manualOrders: ManualOrder[]; alertLog: AlertLog[]; siteLeads: SiteLead[];
  seller: boolean; clientId?: string; lowStockUnits: number; sellerName: (id: string) => string; now?: number;
}): Notice[] {
  const now = d.now ?? Date.now();
  const mine = (cid: string) => !d.seller || cid === d.clientId;
  const out: Notice[] = [];
  for (const p of d.launches.filter((x) => mine(x.clientId))) {
    const who = d.seller ? "" : ` · ${d.sellerName(p.clientId)}`;
    for (const e of p.approval.history ?? []) {
      const tone = e.kind === "approved" || e.kind === "live" ? "pos" : e.kind === "changes" ? "warn" : e.kind === "submitted" ? "ai" : "accent";
      const title = d.seller && e.kind === "sent" ? `Please check and approve: ${p.name}` : `${eventLabel(e)}: ${p.name}`;
      out.push({ id: `ap:${p.id}:${e.at}:${e.kind}`, at: e.at, title, body: [e.by, e.note && `“${e.note}”`, e.changes?.join(" · ")].filter(Boolean).join(" — ") + who, href: `/launch/${p.id}`, tone });
    }
    if (!d.seller) for (const post of p.posts ?? []) {
      if (post.ad.state === "todo") out.push({ id: `boost:${post.id}`, at: post.at, title: `Boost on Meta Ads: ${POST_LABEL[post.target]}`, body: `${p.name}${who} — waiting for ad money`, href: `/boost?launch=${p.id}&post=${post.id}`, tone: "warn" });
    }
    if (p.liveSince) {
      const sold = d.manualOrders.filter((o) => o.launchId === p.id).reduce((a, o) => a + o.qty, 0);
      const left = p.stock - sold;
      if (left <= d.lowStockUnits) out.push({ id: `stock:${p.id}:${Math.floor(now / DAY)}`, at: Math.floor(now / DAY) * DAY, title: `Low stock: ${Math.max(0, left)} left of ${p.name}`, body: who.replace(" · ", ""), href: d.seller ? `/launch/${p.id}` : "/channels", tone: "neg" });
    }
  }
  for (const o of d.manualOrders.filter((x) => mine(x.clientId))) {
    const p = d.launches.find((x) => x.id === o.launchId);
    out.push({ id: `order:${o.id}`, at: o.ts, title: `New order: ${p?.name ?? "product"} × ${o.qty}`, body: `${CH[o.channel]?.label ?? o.channel} · Rs ${o.sale}${d.seller ? "" : ` · ${d.sellerName(o.clientId)}`}`, href: "/orders", tone: "pos" });
  }
  if (!d.seller) {
    for (const a of d.alertLog) out.push({ id: `alert:${a.id}`, at: a.ts, title: a.status === "sent" ? "Telegram alert sent" : a.status === "failed" ? "Telegram alert failed" : "Telegram alert not sent (not set up)", body: a.text.split("\n")[0]?.slice(0, 120), href: "/alerts", tone: a.status === "sent" ? "accent" : "neg" });
    for (const l of d.siteLeads) out.push({ id: `lead:${l.id}`, at: l.ts, title: `Website ${l.kind === "signup" ? "sign-up" : l.kind === "enquiry" ? "enquiry" : "demo request"}: ${l.name}`, body: [l.agency, l.phone].filter(Boolean).join(" · "), href: "/leads", tone: "ai" });
  }
  return out.filter((n) => n.at > 0).sort((a, b) => b.at - a.at).slice(0, 150);
}
