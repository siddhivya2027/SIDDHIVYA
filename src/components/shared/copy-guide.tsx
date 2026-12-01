"use client";
import { CheckCircle2, ExternalLink } from "lucide-react";
import * as React from "react";
import { create } from "zustand";
import { toast } from "@/components/shared";
import { Button, Modal } from "@/components/ui";

/** Where a copied text should be pasted, shown in a popup right after copying. */
export interface PasteGuide { where: string; steps: string[]; link?: { label: string; href: string } }

const useGuide = create<{ g: (PasteGuide & { preview: string }) | null }>()(() => ({ g: null }));

/** Copies the text and opens the "Copied ✓ — now paste it here" popup. */
export async function copyWithGuide(text: string, guide: PasteGuide) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    toast("Copy failed — select the text and copy it by hand (Ctrl+C).", "error");
    return;
  }
  useGuide.setState({ g: { ...guide, preview: text.length > 220 ? `${text.slice(0, 220)}…` : text } });
}

/** Mounted once in the app shell. */
export function CopyGuideHost() {
  const g = useGuide((s) => s.g);
  const close = () => useGuide.setState({ g: null });
  return (
    <Modal open={!!g} onOpenChange={(o) => { if (!o) close(); }} title="Copied ✓ — now paste it" description={g ? `Paste it here: ${g.where}` : ""}
      footer={<>
        {g?.link && <a href={g.link.href} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-[13px] font-medium hover:bg-raised"><ExternalLink className="size-4" />{g.link.label}</a>}
        <Button variant="primary" onClick={close}><CheckCircle2 />Got it</Button>
      </>}>
      {g && (
        <div className="space-y-3 text-[13px]">
          <ol className="list-decimal space-y-1 pl-5">
            {g.steps.map((s) => <li key={s}>{s}</li>)}
            <li>Press <b>Ctrl + V</b> (on phone: long-press → <b>Paste</b>) to paste.</li>
          </ol>
          <div className="rounded-lg border border-line bg-raised p-3">
            <p className="mb-1 text-[11.5px] font-semibold text-faint uppercase">What you copied</p>
            <pre className="max-h-32 overflow-auto text-[12px] whitespace-pre-wrap">{g.preview}</pre>
          </div>
        </div>
      )}
    </Modal>
  );
}
