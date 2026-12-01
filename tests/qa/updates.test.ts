import { test } from "node:test";
import assert from "node:assert/strict";
import { findAnswers, HELP } from "@/lib/help/answers";
import { changesSince, priceSnapshot, withEvent } from "@/lib/launch/history";
import { directSale } from "@/lib/launch/engine";
import { safeUploadUrl } from "@/server/launch/social-video";
import { kaju } from "./fixtures";

test("H01 approval history keeps every step and says what the team changed", () => {
  let p = kaju();
  p = { ...p, approval: withEvent({ state: "sent" }, { kind: "sent", prices: priceSnapshot(p) }) };
  p = { ...p, approval: withEvent({ ...p.approval, state: "changes" }, { kind: "changes", note: "Amazon 300 please" }) };
  p = { ...p, listings: p.listings.map((l) => (l.channel === "amazon" ? { ...l, price: 300 } : l)) };
  const ch = changesSince(p, { amazon: "Amazon" });
  assert.deepEqual(ch, ["Amazon price Rs 320 → Rs 300"]);
  p = { ...p, approval: withEvent({ ...p.approval, state: "sent" }, { kind: "sent", prices: priceSnapshot(p), changes: ch }) };
  p = { ...p, approval: withEvent({ ...p.approval, state: "approved" }, { kind: "approved" }) };
  assert.deepEqual(p.approval.history!.map((e) => e.kind), ["sent", "changes", "sent", "approved"]);
  assert.equal(p.approval.history![1].note, "Amazon 300 please");
});

test("H02 Facebook/Instagram/WhatsApp have no app fee: seller keeps price minus GST minus cost", () => {
  const f = directSale({ cost: 150, gstPct: 0.05 }, 315);
  assert.equal(f.payout, 315);
  assert.equal(f.profit, 150);
});

test("H03 help bot answers the questions BOSS asked, for the right login", () => {
  const top = (q: string, who: "team" | "seller") => findAnswers(q, who)[0]?.id;
  assert.equal(top("where is the button to push manually", "team"), "t-manual");
  assert.equal(top("how to post reel on instagram", "team"), "t-reel");
  assert.equal(top("whatsapp offers which seller", "team"), "t-wa-offers");
  assert.equal(top("how to upload new product", "seller"), "s-new");
  assert.equal(top("when will i get money", "seller"), "s-money");
  assert.equal(top("where to paste copied text", "team"), "t-copy");
  assert.deepEqual(findAnswers("xyz blah", "team"), []);
  assert.ok(findAnswers("how to add seller login", "seller").every((h) => h.who !== "team"), "sellers never get team-only answers");
  assert.equal(new Set(HELP.map((h) => h.id)).size, HELP.length);
});

test("H04 video pieces go only to Meta's upload host", () => {
  assert.equal(safeUploadUrl("https://rupload.facebook.com/ig-api-upload/v23.0/123"), true);
  assert.equal(safeUploadUrl("https://evil.example.com/x"), false);
  assert.equal(safeUploadUrl("http://rupload.facebook.com/x"), false);
});
