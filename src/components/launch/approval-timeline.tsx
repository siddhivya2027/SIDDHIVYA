"use client";
import { Check, Inbox, PencilLine, Rocket, Send } from "lucide-react";
import * as React from "react";
import { fmtDateTime } from "@/lib/dates";
import { EVENT_LABEL } from "@/lib/launch/history";
import type { ApprovalEvent, LaunchProduct } from "@/lib/launch/types";

const ICON: Record<ApprovalEvent["kind"], React.ReactNode> = {
  submitted: <Inbox className="size-3.5" />, sent: <Send className="size-3.5" />, approved: <Check className="size-3.5" />,
  changes: <PencilLine className="size-3.5" />, live: <Rocket className="size-3.5" />,
};
const TONE: Record<ApprovalEvent["kind"], string> = {
  submitted: "bg-ai-soft text-ai", sent: "bg-accent-soft text-accent", approved: "bg-pos-soft text-pos", changes: "bg-warn-soft text-warn", live: "bg-pos-soft text-pos",
};

/** Every step of the approval so far, newest first — not only the last decision. */
export function ApprovalTimeline({ p, title = "All updates so far" }: { p: LaunchProduct; title?: string }) {
  const h = [...(p.approval.history ?? [])].reverse();
  // Older products saved before the history existed: show what we know.
  if (!h.length && p.approval.decidedAt) h.push({ at: p.approval.decidedAt, kind: p.approval.state === "changes" ? "changes" : "approved", by: p.approval.by, note: p.approval.note, receipt: p.approval.receipt });
  if (!h.length && p.approval.sentAt) h.push({ at: p.approval.sentAt, kind: "sent" });
  if (!h.length) return null;
  return (
    <div>
      <p className="mb-2 text-[12px] font-semibold tracking-wide text-faint uppercase">{title} ({h.length})</p>
      <ol className="relative space-y-3 border-l border-line pl-5">
        {h.map((e, i) => (
          <li key={`${e.at}-${i}`} className="relative">
            <span className={`absolute top-0 -left-[30px] flex size-5 items-center justify-center rounded-full ring-4 ring-surface ${TONE[e.kind]}`}>{ICON[e.kind]}</span>
            <p className="text-[13px]"><b>{EVENT_LABEL[e.kind]}</b>{e.by ? <span className="text-muted"> · {e.by}</span> : null}{i === 0 && <span className="ml-1.5 rounded bg-raised px-1.5 py-0.5 text-[10.5px] font-semibold text-muted">LATEST</span>}</p>
            <p className="text-[11.5px] text-faint">{fmtDateTime(e.at)}{e.receipt ? ` · code ${e.receipt}` : ""}</p>
            {e.note && <p className="mt-0.5 text-[12.5px]">“{e.note}”</p>}
            {e.changes && e.changes.length > 0 && (
              <ul className="mt-1 list-disc pl-4 text-[12.5px] text-muted">{e.changes.map((c) => <li key={c}>{c}</li>)}</ul>
            )}
            {e.kind === "sent" && e.changes && e.changes.length === 0 && i < h.length - 1 && <p className="mt-0.5 text-[12px] text-faint">No price changes since the last send.</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}
