"use client";
import { ArrowRight, MessageCircle, Send, X } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { IQAvatar } from "@/components/site/iq-chat";
import { SITE } from "@/config/site";
import { findAnswers, starters, type HelpAnswer, type Who } from "@/lib/help/answers";
import { isSellerLogin } from "@/lib/live/auth-client";
import { LIVE } from "@/lib/live/mode";
import { useStore } from "@/lib/store";

type Msg = { from: "me"; text: string } | { from: "bot"; answers: HelpAnswer[]; text?: string };

/** "Ask Siddhi" inside the software: answers about how to use SIDDHIVYA, for sellers and the team. Free — no AI service. */
export function HelpBot() {
  const session = useStore((s) => s.session);
  const who: Who = LIVE && isSellerLogin(session) ? "seller" : "team";
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [msgs, setMsgs] = React.useState<Msg[]>([]);
  const end = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, open]);

  const ask = (q: string) => {
    const t = q.trim(); if (!t) return;
    const found = findAnswers(t, who);
    const reply: Msg[] = found.length
      ? [{ from: "bot", answers: found.slice(0, 1) }, ...(found.length > 1 ? [{ from: "bot" as const, answers: [], text: `Also see: ${found.slice(1).map((f) => `“${f.q}”`).join(" · ")}` }] : [])]
      : [{ from: "bot", answers: [], text: "I don't have an answer for that yet. Try other words (e.g. 'add product', 'money', 'approve', 'reel'), or message the team on WhatsApp." }];
    setMsgs((m) => [...m, { from: "me", text: t }, ...reply]);
    setText("");
  };
  const first = session?.name?.split(" ")[0] ?? "";

  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close help" : "Ask Siddhi — help"} title="Ask Siddhi — how to use SIDDHIVYA"
        className="fixed right-5 bottom-5 z-40 flex size-14 items-center justify-center rounded-full bg-surface shadow-xl ring-1 ring-line transition hover:-translate-y-0.5">
        {open ? <X className="size-6" /> : <IQAvatar size={44} />}
      </button>
      {open && (
        <div role="dialog" aria-label="Ask Siddhi" style={{ width: "min(380px, calc(100vw - 2.5rem))", height: "min(560px, 75dvh)" }} className="fixed right-5 bottom-24 z-40 flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl">
          <div className="flex items-center gap-2.5 border-b border-line bg-gradient-to-r from-accent-soft to-ai-soft px-4 py-3">
            <IQAvatar size={34} />
            <div className="min-w-0 flex-1"><p className="text-[14px] font-bold">Ask Siddhi</p><p className="text-[11.5px] text-muted">{who === "seller" ? "Help for your shop" : "Help for the team"} · how to use SIDDHIVYA</p></div>
          </div>
          <div className="scroll-thin flex-1 space-y-3 overflow-y-auto px-4 py-3 text-[13px]">
            <div className="rounded-xl bg-raised px-3 py-2">Hi{first ? ` ${first}` : ""}! Ask me anything about this app — or tap a question:</div>
            <div className="flex flex-wrap gap-1.5">
              {starters(who).map((s) => <button key={s.id} type="button" onClick={() => ask(s.q)} className="rounded-full border border-line px-2.5 py-1 text-left text-[12px] hover:bg-raised">{s.q}</button>)}
            </div>
            {msgs.map((m, i) => m.from === "me"
              ? <div key={i} className="ml-auto w-fit max-w-[85%] rounded-xl bg-accent px-3 py-2 text-accent-ink">{m.text}</div>
              : (
                <div key={i} className="max-w-[92%] space-y-2 rounded-xl bg-raised px-3 py-2">
                  {m.text && <p>{m.text}</p>}
                  {m.answers.map((a) => (
                    <div key={a.id}>
                      <p className="font-semibold">{a.q}</p>
                      <ol className="mt-1 list-decimal space-y-1 pl-4">{a.a.map((x) => <li key={x}>{x}</li>)}</ol>
                      {a.link && <Link href={a.link.href} onClick={() => setOpen(false)} className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-accent">{a.link.label}<ArrowRight className="size-3.5" /></Link>}
                    </div>
                  ))}
                </div>
              ))}
            <div ref={end} />
          </div>
          <form className="flex gap-2 border-t border-line p-2.5" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your question…" aria-label="Your question" className="h-9 flex-1 rounded-lg border border-line bg-surface px-3 text-[13px] outline-none focus:border-accent" />
            <button type="submit" aria-label="Ask" className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-ink"><Send className="size-4" /></button>
          </form>
          <a href={`https://wa.me/${SITE.contact.whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border-t border-line py-2 text-[12px] font-medium text-muted hover:text-ink"><MessageCircle className="size-3.5" />Still stuck? WhatsApp the team</a>
        </div>
      )}
    </>
  );
}
