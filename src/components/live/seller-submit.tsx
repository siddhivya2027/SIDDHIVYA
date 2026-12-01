"use client";
import { ImagePlus, Send, X } from "lucide-react";
import * as React from "react";
import { toast } from "@/components/shared";
import { Button, Field, Input, Modal, Select, Textarea } from "@/components/ui";
import { CATEGORY_GROUPS, CATEGORY_LABEL, FOOD_CATEGORIES } from "@/lib/launch/engine";
import { compressPhoto } from "@/lib/launch/media";
import type { LaunchProduct, Photo } from "@/lib/launch/types";
import { useStore } from "@/lib/store";

const MAX = 450_000;
async function shrink(f: File): Promise<Photo> {
  let ph = await compressPhoto(f, 1100, 0.8);
  if (ph.src.length > MAX) ph = await compressPhoto(f, 900, 0.7);
  if (ph.src.length > MAX) ph = await compressPhoto(f, 700, 0.6);
  if (ph.src.length > MAX) throw new Error("This photo is too large even after shrinking.");
  return ph;
}

/** Seller login: send a new product to the agency team (details + photos). The team prepares it and sends it back for approval. */
export function SellerSubmit({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [f, setF] = React.useState({ category: "non_food", name: "", size: "", price: "", mrp: "", stock: "", ingredients: "", story: "", shelf: "30", note: "" });
  const [photos, setPhotos] = React.useState<Photo[]>([]);
  const [busy, setBusy] = React.useState(false);
  const food = FOOD_CATEGORIES.includes(f.category as never);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const num = (s: string) => Number(s.replace(/[^\d.]/g, ""));
  const addPhotos = async (files: FileList | null) => {
    if (!files) return;
    const list = [...files].slice(0, 6 - photos.length);
    try { const out = await Promise.all(list.map(shrink)); setPhotos((p) => [...p, ...out].slice(0, 6)); }
    catch (e) { toast(e instanceof Error ? e.message : "Could not read the photo.", "error"); }
  };
  const send = async () => {
    if (f.name.trim().length < 2) return toast("Enter the product name.", "error");
    if (!(num(f.price) > 0) || !(num(f.mrp) > 0)) return toast("Enter the price and MRP.", "error");
    if (num(f.price) > num(f.mrp)) return toast("Price cannot be more than MRP.", "error");
    if (!photos.length) return toast("Add at least one photo (3 is best).", "error");
    setBusy(true);
    try {
      const r = await fetch("/api/v1/launch/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
        category: f.category, name: f.name, size: f.size || "1 piece", price: num(f.price), mrp: num(f.mrp), stock: Math.round(num(f.stock) || 0), ingredients: f.ingredients, story: f.story,
        shelfLifeDays: Math.max(1, Math.round(num(f.shelf) || 30)), note: f.note, photos: photos.map(({ src, w, h }) => ({ src, w, h })),
      }) });
      const j = (await r.json()) as { launch?: LaunchProduct; error?: string };
      if (!r.ok || !j.launch) { toast(j.error || "Could not send.", "error"); return; }
      const p = j.launch;
      useStore.setState((s) => ({ launches: [p, ...s.launches.filter((x) => x.id !== p.id)] }));
      toast("Sent to the team. You will get a message to approve it.");
      setF({ category: f.category, name: "", size: "", price: "", mrp: "", stock: "", ingredients: "", story: "", shelf: "30", note: "" }); setPhotos([]); onClose();
    } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onOpenChange={(o) => { if (!o) onClose(); }} title="Send a new product" description="Fill what you know and add clear photos. The team writes the listings for every app and sends it back for your approval." footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={busy} onClick={() => void send()}><Send />{busy ? "Sending…" : "Send to team"}</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Type of product"><Select value={f.category} onChange={set("category")}>{CATEGORY_GROUPS.map((g) => <optgroup key={g.label} label={g.label}>{g.items.map((k) => <option key={k} value={k}>{CATEGORY_LABEL[k]}</option>)}</optgroup>)}</Select></Field>
        <Field label="Product name"><Input value={f.name} onChange={set("name")} placeholder={food ? "Kaju Katli" : "Soft silk saree"} /></Field>
        <Field label={food ? "Pack size" : "Size / quantity"}><Input value={f.size} onChange={set("size")} placeholder={food ? "250 g" : "Free size / 1 piece / 100 ml"} /></Field>
        <Field label={food ? "Packs in stock" : "Pieces in stock"}><Input inputMode="numeric" value={f.stock} onChange={set("stock")} /></Field>
        <Field label="Selling price (Rs)"><Input inputMode="decimal" value={f.price} onChange={set("price")} /></Field>
        <Field label="MRP (Rs)"><Input inputMode="decimal" value={f.mrp} onChange={set("mrp")} /></Field>
        <Field label={food ? "Ingredients" : "Made of / material"} className="sm:col-span-2"><Input value={f.ingredients} onChange={set("ingredients")} placeholder={food ? "Cashew, sugar, ghee" : "Pure silk, zari border"} /></Field>
        <Field label="About the product (optional)" className="sm:col-span-2"><Textarea rows={2} value={f.story} onChange={set("story")} placeholder={food ? "Made fresh every morning in our shop…" : "Woven by hand in our family workshop…"} /></Field>
        {food && <Field label="Shelf life (days)"><Input inputMode="numeric" value={f.shelf} onChange={set("shelf")} /></Field>}
        <Field label="Note to the team (optional)"><Input value={f.note} onChange={set("note")} /></Field>
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-[12px] font-medium text-muted">Photos ({photos.length}/6) — front, close-up, label with MRP{food ? " & FSSAI" : ""}</p>
          <div className="flex flex-wrap gap-2">
            {photos.map((ph, i) => (
              <div key={ph.id} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ph.src} alt={`Photo ${i + 1}`} className="size-20 rounded-lg border border-line object-cover" />
                <button type="button" aria-label="Remove photo" onClick={() => setPhotos(photos.filter((x) => x.id !== ph.id))} className="absolute -top-1.5 -right-1.5 rounded-full bg-surface p-0.5 shadow"><X className="size-3.5" /></button>
              </div>
            ))}
            {photos.length < 6 && (
              <label className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line text-[11px] text-muted hover:border-accent">
                <ImagePlus className="size-5" />Add
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void addPhotos(e.target.files); e.target.value = ""; }} />
              </label>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
