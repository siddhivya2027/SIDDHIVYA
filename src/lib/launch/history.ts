import type { Approval, ApprovalEvent, ChannelId, LaunchProduct } from "./types";

const MAX = 40;

/** Price on every switched-on app, saved with each "sent for approval" so the next send can say what changed. */
export function priceSnapshot(p: LaunchProduct): Partial<Record<ChannelId, number>> {
  const out: Partial<Record<ChannelId, number>> = {};
  for (const l of p.listings) if (l.enabled && l.price) out[l.channel] = l.price;
  return out;
}

/** Plain-words list of what changed since the last time the product was sent to the seller. */
export function changesSince(p: LaunchProduct, labels: Partial<Record<ChannelId, string>>): string[] {
  const last = [...(p.approval.history ?? [])].reverse().find((e) => e.kind === "sent" && e.prices);
  if (!last?.prices) return [];
  const now = priceSnapshot(p);
  const out: string[] = [];
  const name = (c: ChannelId) => labels[c] ?? c;
  for (const c of Object.keys(now) as ChannelId[]) {
    const a = last.prices[c], b = now[c];
    if (a == null) out.push(`${name(c)} added at Rs ${b}`);
    else if (a !== b) out.push(`${name(c)} price Rs ${a} → Rs ${b}`);
  }
  for (const c of Object.keys(last.prices) as ChannelId[]) if (now[c] == null) out.push(`${name(c)} removed`);
  return out;
}

/** Adds one step to the approval history (newest last, keeps the last 40). */
export function withEvent(a: Approval, e: Omit<ApprovalEvent, "at"> & { at?: number }): Approval {
  const ev: ApprovalEvent = { at: e.at ?? Date.now(), ...e };
  return { ...a, history: [...(a.history ?? []), ev].slice(-MAX) };
}

export const EVENT_LABEL: Record<ApprovalEvent["kind"], string> = {
  submitted: "Seller sent the product",
  sent: "Team sent it for approval",
  approved: "Approved",
  changes: "Changes asked",
  live: "Sent live",
};

/** Title for one step; a post someone only marked as done is never called "Sent live". */
export const eventLabel = (e: Pick<ApprovalEvent, "kind" | "note">) => (e.kind === "live" && /by hand/i.test(e.note ?? "") ? "Marked live by hand" : EVENT_LABEL[e.kind]);
