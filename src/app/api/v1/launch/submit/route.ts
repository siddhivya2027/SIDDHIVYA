import type { Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { requireUser } from "@/server/auth";
import { audit, db } from "@/server/db";
import { sendTelegram } from "@/server/launch/notify";
import { CATEGORY_LABEL, newLaunch, writeFaq, writeListings } from "@/lib/launch/engine";
import type { LaunchProduct } from "@/lib/launch/types";

export const dynamic = "force-dynamic";

const MAX_PHOTO = 450_000; // characters of a data URL (~330 KB image) — photos are shrunk in the browser first
const photo = z.object({ src: z.string().max(MAX_PHOTO).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/), w: z.number().int().min(1).max(4000), h: z.number().int().min(1).max(4000) });
const schema = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.string().refine((c) => c in CATEGORY_LABEL).default("non_food"),
  size: z.string().trim().min(1).max(40),
  price: z.number().min(1).max(1_000_000),
  mrp: z.number().min(1).max(1_000_000),
  stock: z.number().int().min(0).max(1_000_000),
  ingredients: z.string().trim().max(600).default(""),
  story: z.string().trim().max(1200).default(""),
  shelfLifeDays: z.number().int().min(1).max(3650).default(30),
  note: z.string().trim().max(600).default(""),
  photos: z.array(photo).min(1).max(6),
});

/** A seller sends a new product from their own login. It lands with the team as a draft to complete and send back for approval. */
export async function POST(request: Request) {
  const u = await requireUser(request); if (u instanceof Response) return u;
  if (u.role !== "seller" || !u.clientId) return Response.json({ error: "Only a seller login uses this. The team adds products from One-Click Launch." }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: `Please check: ${parsed.error.issues.map((i) => i.path.join(".") || "form").join(", ")}` }, { status: 422 });
  const d = parsed.data;
  if (d.price > d.mrp) return Response.json({ error: "Selling price cannot be more than MRP." }, { status: 422 });
  const sellerDoc = await db().doc.findUnique({ where: { kind_id: { kind: "seller", id: u.clientId } } });
  const brand = ((sellerDoc?.data as { name?: string } | null)?.name ?? u.name).slice(0, 80);
  const id = `S${Date.now().toString(36)}${randomBytes(2).toString("hex")}`;
  const base = newLaunch(id, u.clientId, brand);
  const p0: LaunchProduct = {
    ...base, name: d.name, category: d.category as LaunchProduct["category"], size: d.size, price: d.price, mrp: d.mrp, stock: d.stock, ingredients: d.ingredients, story: d.story, shelfLifeDays: d.shelfLifeDays,
    photos: d.photos.map((ph, i) => ({ id: `${id}-p${i}`, ...ph })),
    submitted: { by: u.name, at: Date.now(), note: d.note },
    approval: { state: "not_sent", history: [{ at: Date.now(), kind: "submitted", by: u.name, note: d.note || undefined }] },
  };
  const p1 = { ...p0, listings: writeListings(p0) };
  const p: LaunchProduct = { ...p1, faq: writeFaq(p1) };
  await db().doc.create({ data: { kind: "launch", id, clientId: u.clientId, data: p as unknown as Prisma.InputJsonValue, updatedBy: u.email } });
  await audit(u.email, "launch.submitted_by_seller", id);
  await sendTelegram(`📦 New product from ${u.name} (${brand}): ${d.name} ${d.size}, Rs ${d.price}, ${d.stock} in stock, ${d.photos.length} photos.${d.note ? ` Note: ${d.note}` : ""} Open One-Click Launch to complete it.`).catch(() => null);
  return Response.json({ ok: true, launch: p });
}
