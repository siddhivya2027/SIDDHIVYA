import { test } from "node:test";
import assert from "node:assert/strict";
import { feeCategoryFor, isFood, profitOn, readiness, writeListings, CATEGORY_GROUPS, CATEGORY_LABEL } from "@/lib/launch/engine";
import { keywordPack } from "@/lib/launch/manual";
import { channelSheet } from "@/lib/launch/files";
import { isFoodBusiness } from "@/lib/launch/onboarding";
import { kaju, setup } from "./fixtures";

const saree = () => {
  const p = kaju({ category: "fashion", brand: "Kanchi Silks", name: "Soft silk saree", size: "5.5 m with blouse piece", ingredients: "Pure silk with zari border", shelfLifeDays: 0, price: 4200, mrp: 4800, cost: 2600, gstPct: 0.05 });
  return { ...p, listings: writeListings(p) };
};

test("C01 every product type has a label and sits in exactly one group", () => {
  const all = CATEGORY_GROUPS.flatMap((g) => g.items);
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual([...all].sort(), Object.keys(CATEGORY_LABEL).sort());
});

test("C02 a saree is not food: no FSSAI blocker, no best-before, 'Material' in the text", () => {
  const p = saree();
  assert.equal(isFood(p), false);
  const r = readiness(p, setup({ fssaiNumber: "", fssaiExpiry: "" }));
  assert.ok(!r.some((c) => /FSSAI/.test(c.text)), "no FSSAI check for clothes");
  const amz = p.listings.find((l) => l.channel === "amazon")!;
  assert.ok(!/best before/i.test(amz.description));
  assert.match(amz.description, /Material: Pure silk/);
});

test("C03 the right fee table is used per product type", () => {
  assert.equal(feeCategoryFor("fashion", "amazon"), "fashion");
  assert.equal(feeCategoryFor("sweets", "amazon"), "grocery");
  assert.equal(feeCategoryFor("beauty", "flipkart"), "beauty");
  assert.equal(feeCategoryFor("handicrafts", "amazon"), "home");
  assert.equal(feeCategoryFor("beauty", "blinkit"), "care");
  assert.equal(feeCategoryFor("electronics", "meesho"), "all");
  const p = saree();
  const f = profitOn(p, { channel: "amazon", price: p.price });
  assert.ok(f && f.profit > 0);
});

test("C04 quick-delivery apps warn for clothes; sheet leaves FSSAI and shelf life empty", () => {
  const p0 = saree();
  const p = { ...p0, listings: p0.listings.map((l) => ({ ...l, enabled: l.channel === "blinkit" || l.enabled })) };
  const r = readiness(p, setup());
  assert.ok(r.some((c) => c.channel === "blinkit" && /daily-need/.test(c.text)));
  const csv = channelSheet(p, "meesho", setup()).csv;
  assert.ok(!csv.includes("10019022001234"), "FSSAI not printed for a saree");
});

test("C05 local search words fit the product type", () => {
  const k = keywordPack({ ...saree(), areas: "Kanchipuram" });
  assert.ok(k.local.some((w) => /clothing shop in kanchipuram/.test(w)), k.local.join(" | "));
  assert.ok(!k.negative.includes("recipe"));
});

test("C06 food or not, from what the seller sells", () => {
  for (const [t, food] of [["Silk sarees", false], ["Indian sweets", true], ["Home made sweets", true], ["Home & kitchen", false], ["Hair oil", false], ["Spices & masalas", true], ["Handicrafts & gifts", false], ["", true]] as const)
    assert.equal(isFoodBusiness(t), food, t);
});
