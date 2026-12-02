import { test } from "node:test";
import assert from "node:assert/strict";
import { buildNotices } from "@/lib/notify";
import { normalizeLead } from "@/lib/site/lead-normalize";
import { kaju } from "./fixtures";

test("N01 bell: team sees approval steps, posts to boost, orders and leads; seller sees only their own", () => {
  const a = { ...kaju(), id: "L1", clientId: "s1", approval: { state: "approved" as const, history: [{ at: 1000, kind: "sent" as const }, { at: 2000, kind: "approved" as const, by: "Shop Owner" }] },
    posts: [{ id: "p1", at: 3000, target: "ig_reel" as const, direct: false, ad: { state: "todo" as const } }] };
  const b = { ...kaju(), id: "L2", clientId: "s2", approval: { state: "sent" as const, history: [{ at: 1500, kind: "sent" as const }] } };
  const orders = [{ id: "o1", clientId: "s2", launchId: "L2", channel: "amazon" as const, ts: 4000, qty: 1, sale: 320, fees: 0, note: "", by: "x" }];
  const leads = [normalizeLead({ kind: "enquiry", name: "Buyer", reference: "ENQ-1", at: 5000 })];
  const base = { launches: [a, b], manualOrders: orders, alertLog: [], siteLeads: leads, lowStockUnits: 0, sellerName: (id: string) => id };
  const team = buildNotices({ ...base, seller: false });
  assert.deepEqual(team.map((n) => n.id.split(":")[0]), ["lead", "order", "boost", "ap", "ap", "ap"]);
  const s1 = buildNotices({ ...base, seller: true, clientId: "s1" });
  assert.ok(s1.every((n) => !n.id.includes("L2") && !n.id.startsWith("order") && !n.id.startsWith("lead") && !n.id.startsWith("boost")), JSON.stringify(s1));
  const s2 = buildNotices({ ...base, seller: true, clientId: "s2" });
  assert.equal(s2.find((n) => n.id.startsWith("ap:L2"))!.title, `Please check and approve: ${b.name}`);
});

test("N02 website leads saved by the server (no ts/alert) are shown safely — the /leads crash", () => {
  const l = normalizeLead({ kind: "enquiry", name: "Buyer", phone: "9", email: "r@x.in", interest: "Amazon", reference: "ENQ-9", at: 123 }, "ENQ-9");
  assert.equal(l.ts, 123); assert.equal(l.id, "ENQ-9"); assert.equal(l.alert, "not_sent"); assert.deepEqual(l.marketplaces, []);
  assert.equal(normalizeLead(null, "x").id, "x");
});
