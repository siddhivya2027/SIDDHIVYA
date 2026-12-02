"use client";
import { Bell, CheckCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useSellers } from "@/lib/launch/state";
import { isSellerLogin } from "@/lib/live/auth-client";
import { buildNotices, type Notice } from "@/lib/notify";
import { useStore } from "@/lib/store";

/** Which notifications each person has seen — kept in this browser, per login. */
const useSeen = create<{ seen: Record<string, Record<string, number>>; mark: (user: string, ids: string[]) => void }>()(
  persist((set) => ({ seen: {}, mark: (user, ids) => set((s) => {
    const mine = { ...(s.seen[user] ?? {}) };
    for (const id of ids) mine[id] = Date.now();
    // keep it small: drop entries older than 60 days
    for (const [k, t] of Object.entries(mine)) if (Date.now() - t > 60 * 86400000) delete mine[k];
    return { seen: { ...s.seen, [user]: mine } };
  }) }), { name: "sv-seen-notifications" }),
);

const DOT: Record<Notice["tone"], string> = { pos: "bg-pos", warn: "bg-warn", neg: "bg-neg", accent: "bg-accent", ai: "bg-ai" };
const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now"; if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
  return new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

/** Bell in the top bar on every page: unread count, "Not seen" / "All" tabs, mark one or all as seen. */
export function LiveBell() {
  const router = useRouter();
  const session = useStore((s) => s.session);
  const launches = useStore((s) => s.launches);
  const manualOrders = useStore((s) => s.manualOrders);
  const alertLog = useStore((s) => s.alertLog);
  const siteLeads = useStore((s) => s.siteLeads);
  const low = useStore((s) => s.alertRules.lowStockUnits);
  const sellers = useSellers();
  const user = session?.email ?? "me";
  const seenMap = useSeen((s) => s.seen[user]) ?? {};
  const mark = useSeen((s) => s.mark);
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState<"new" | "all">("new");
  const box = React.useRef<HTMLDivElement>(null);
  const seller = isSellerLogin(session);
  const notices = React.useMemo(() => buildNotices({ launches, manualOrders, alertLog, siteLeads, seller, clientId: session?.clientId ?? undefined, lowStockUnits: low, sellerName: (id) => sellers.find((c) => c.id === id)?.name ?? "seller" }), [launches, manualOrders, alertLog, siteLeads, seller, session?.clientId, low, sellers]);
  const unseen = notices.filter((n) => !seenMap[n.id]);
  const list = tab === "new" ? unseen : notices;

  React.useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div className="relative" ref={box}>
      <button type="button" onClick={() => { setOpen((o) => !o); setTab(unseen.length ? "new" : "all"); }} aria-label={`Notifications${unseen.length ? `, ${unseen.length} not seen` : ""}`} aria-expanded={open}
        className="relative flex size-9 items-center justify-center rounded-md text-muted hover:bg-raised hover:text-ink">
        <Bell className="size-[18px]" />
        {unseen.length > 0 && <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-neg px-1 text-[10px] font-bold text-white tnum">{unseen.length > 99 ? "99+" : unseen.length}</span>}
      </button>
      {open && (
        <div role="dialog" aria-label="Notifications" className="absolute top-11 right-0 z-50 flex max-h-[70dvh] w-[380px] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <p className="text-[14px] font-semibold">Notifications</p>
            <div className="ml-auto flex rounded-lg bg-raised p-0.5 text-[12px] font-medium">
              <button type="button" onClick={() => setTab("new")} className={`rounded-md px-2.5 py-1 ${tab === "new" ? "bg-surface shadow-sm" : "text-muted"}`}>Not seen ({unseen.length})</button>
              <button type="button" onClick={() => setTab("all")} className={`rounded-md px-2.5 py-1 ${tab === "all" ? "bg-surface shadow-sm" : "text-muted"}`}>All ({notices.length})</button>
            </div>
          </div>
          <ul className="scroll-thin flex-1 overflow-y-auto">
            {list.length === 0 && <li className="px-4 py-10 text-center text-[13px] text-muted">{tab === "new" ? "You have seen everything." : "Nothing yet."}</li>}
            {list.map((n) => {
              const isNew = !seenMap[n.id];
              return (
                <li key={n.id} className={`border-b border-line last:border-0 ${isNew ? "bg-accent-soft/40" : ""}`}>
                  <button type="button" onClick={() => { mark(user, [n.id]); setOpen(false); router.push(n.href); }} className="flex w-full gap-2.5 px-3 py-2.5 text-left hover:bg-raised">
                    <span className={`mt-1.5 size-2 shrink-0 rounded-full ${isNew ? DOT[n.tone] : "bg-line"}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[13px] leading-snug ${isNew ? "font-semibold" : "text-muted"}`}>{n.title}</span>
                      {n.body && <span className="block truncate text-[12px] text-faint">{n.body}</span>}
                      <span className="block text-[11px] text-faint">{ago(n.at)}{isNew ? " · not seen" : " · seen"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {unseen.length > 0 && (
            <button type="button" onClick={() => mark(user, unseen.map((n) => n.id))} className="flex items-center justify-center gap-1.5 border-t border-line py-2.5 text-[12.5px] font-semibold text-accent hover:bg-raised"><CheckCheck className="size-4" />Mark all as seen</button>
          )}
        </div>
      )}
    </div>
  );
}
