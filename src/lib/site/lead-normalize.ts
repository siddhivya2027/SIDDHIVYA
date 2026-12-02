import type { SiteLead } from "@/lib/store";

/** Leads saved by the server use slightly different names (at, no alert on older ones) — make every lead safe to show. */
export function normalizeLead(raw: unknown, fallbackId = ""): SiteLead {
  const r = (raw ?? {}) as Record<string, unknown>;
  const str = (v: unknown) => (v == null ? "" : String(v));
  const kind = r.kind === "signup" || r.kind === "enquiry" ? r.kind : "demo";
  const alert = ["sent", "pending_configuration", "failed", "not_sent"].includes(str(r.alert)) ? (r.alert as SiteLead["alert"]) : "not_sent";
  return {
    id: str(r.id || r.reference || fallbackId), ts: Number(r.ts ?? r.at ?? 0) || 0, kind, reference: str(r.reference || r.id || fallbackId),
    name: str(r.name), agency: str(r.agency), email: str(r.email), phone: str(r.phone), sellers: str(r.sellers),
    marketplaces: Array.isArray(r.marketplaces) ? r.marketplaces.map(str) : [], alert, interest: r.interest ? str(r.interest) : undefined, message: r.message ? str(r.message) : undefined,
  };
}
