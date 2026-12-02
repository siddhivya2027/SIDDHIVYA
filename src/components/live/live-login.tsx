"use client";
import { ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { BrandMark } from "@/components/shell/sidebar";
import { Button, Field, Input } from "@/components/ui";
import { BRAND_DEFAULTS } from "@/config/brand";
import { fetchMe, type Me } from "@/lib/live/auth-client";

type LoginAs = "seller" | "admin";

/** Live sign-in with a Seller / Super admin choice. The first visit after connecting the database creates the owner account. */
export function LiveLogin() {
  const router = useRouter();
  const [me, setMe] = React.useState<Me | null>(null);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState("");
  const [forgot, setForgot] = React.useState(false);
  const [as, setAs] = React.useState<LoginAs>("seller");
  React.useEffect(() => { const q = new URLSearchParams(window.location.search).get("as"); if (q === "admin" || q === "seller") setAs(q); }, []);
  React.useEffect(() => { void fetchMe().then((m) => { if (m.user) router.replace("/dashboard"); else setMe(m); }); }, [router]);
  const setup = !!me?.setupNeeded;
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await fetch(setup ? "/api/auth/setup" : "/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(setup ? { name, email, password } : { email, password }) });
      const j = (await r.json()) as { ok?: boolean; error?: string };
      if (!r.ok) throw new Error(j.error || "Could not sign in.");
      if (!setup) {
        // The password decides the account; the choice only checks the person picked the right door.
        const m = await fetchMe();
        const isSeller = m.user?.role === "seller";
        if (m.user && isSeller !== (as === "seller")) {
          setErr(isSeller ? "This is a seller account — opening the seller dashboard…" : "This is a team account — opening the team dashboard…");
          await new Promise((res) => setTimeout(res, 1400));
        }
      }
      window.location.href = "/dashboard";
    } catch (x) { setErr(x instanceof Error ? x.message : "Could not sign in."); } finally { setBusy(false); }
  };
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(90%_70%_at_0%_0%,var(--accent-soft),transparent_60%),radial-gradient(80%_60%_at_100%_100%,var(--ai-soft),transparent_60%)] bg-bg px-4">
      <form onSubmit={go} className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-card">
        <div className="flex items-center gap-2.5"><BrandMark size={34} /><div><p className="text-[17px] font-bold tracking-[0.08em]">{BRAND_DEFAULTS.productName}</p><p className="text-[12px] text-faint">{BRAND_DEFAULTS.tagline}</p></div></div>
        {!me ? <p className="mt-6 text-[13px] text-muted">Checking…</p> : !me.db ? (
          <p className="mt-6 rounded-lg bg-warn-soft p-3 text-[13px] text-warn">The database is not connected yet. In Vercel open the project → Storage → connect Neon, then redeploy.</p>
        ) : (
          <>
            {!setup && (
              <div className="mt-6 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Who is signing in">
                {([["seller", <Store key="s" className="size-5" />, "Seller", "Shop owner"], ["admin", <ShieldCheck key="a" className="size-5" />, "Super admin", "Agency team"]] as const).map(([k, icon, t, d]) => (
                  <button key={k} type="button" role="radio" aria-checked={as === k} onClick={() => { setAs(k); setErr(""); }}
                    className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition ${as === k ? "border-accent bg-accent-soft ring-2 ring-accent/30" : "border-line hover:bg-raised"}`}>
                    <span className={as === k ? "text-accent" : "text-muted"}>{icon}</span>
                    <span className="text-[14px] font-semibold">{t}</span>
                    <span className="text-[11.5px] text-muted">{d}</span>
                  </button>
                ))}
              </div>
            )}
            <h1 className="mt-5 text-[20px] font-semibold">{setup ? "Create the owner account" : as === "seller" ? "Seller sign in" : "Super admin / team sign in"}</h1>
            <p className="mt-1 text-[13px] text-muted">{setup ? "This is the first sign-in. The owner can add the team and seller logins afterwards." : as === "seller" ? "Use the email and password the agency sent you on WhatsApp." : "For Mr. Namachivayam, Mr. Britto and the agency team."}</p>
            <div className="mt-5 space-y-3">
              {setup && <Field label="Your name"><Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></Field>}
              <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></Field>
              <Field label={setup ? "Password (10+ characters)" : "Password"}><PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={setup ? "new-password" : "current-password"} required minLength={setup ? 10 : 1} /></Field>
            </div>
            {err && <p className="mt-3 text-[13px] text-neg">{err}</p>}
            <Button type="submit" variant="primary" className="mt-5 h-10 w-full" disabled={busy}>{setup ? <LockKeyhole /> : <ArrowRight />}{busy ? "Please wait…" : setup ? "Create owner account" : "Sign in"}</Button>
            {!setup && (as === "seller"
              ? <p className="mt-3 text-center text-[12.5px] text-muted">Forgot password? Message the agency on WhatsApp — they send a new one.</p>
              : <button type="button" onClick={() => setForgot(true)} className="mt-3 w-full text-center text-[12.5px] text-muted hover:text-ink">Forgot password?</button>)}
          </>
        )}
        {BRAND_DEFAULTS.poweredBy.name && <p className="mt-6 text-center text-[11.5px] text-faint">Technology by {BRAND_DEFAULTS.poweredBy.name}</p>}
      </form>
      {forgot && <ForgotPassword onClose={() => setForgot(false)} />}
    </main>
  );
}

/** Team and sellers: the owner gives a new password. Owner: uses the one-time OWNER_RESET_CODE set in Vercel. */
function ForgotPassword({ onClose }: { onClose: () => void }) {
  const [owner, setOwner] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [pw, setPw] = React.useState("");
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const reset = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const r = await fetch("/api/auth/reset-owner", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, code, password: pw }) });
      const j = (await r.json()) as { error?: string };
      setMsg(r.ok ? { ok: true, text: "Password changed. Sign in with the new password — then remove OWNER_RESET_CODE from Vercel and redeploy." } : { ok: false, text: j.error || "Could not reset." });
    } finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-card">
        <h2 className="text-[18px] font-semibold">Forgot password</h2>
        {!owner ? (
          <>
            <p className="mt-2 text-[13.5px] text-muted"><b>Team member or seller?</b> Ask the agency owner. They open <i>Team &amp; logins</i> → <i>New password</i> and send you a temporary password on WhatsApp.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={onClose}>Close</Button>
              <Button variant="ghost" onClick={() => setOwner(true)}>I am the owner</Button>
            </div>
          </>
        ) : (
          <form onSubmit={reset} className="mt-2 space-y-3">
            <p className="text-[13px] text-muted">Add <code>OWNER_RESET_CODE</code> (16+ characters) in Vercel → Settings → Environment Variables, redeploy, then enter it here.</p>
            <Field label="Owner email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></Field>
            <Field label="Reset code"><Input value={code} onChange={(e) => setCode(e.target.value)} required autoComplete="off" /></Field>
            <Field label="New password (10+ characters)"><PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} required minLength={10} autoComplete="new-password" /></Field>
            {msg && <p className={`text-[13px] ${msg.ok ? "text-pos" : "text-neg"}`}>{msg.text}</p>}
            <div className="flex gap-2"><Button type="button" onClick={onClose}>Close</Button><Button type="submit" variant="primary" disabled={busy}>{busy ? "Please wait…" : "Set new password"}</Button></div>
          </form>
        )}
      </div>
    </div>
  );
}

/** Password box with an eye button to show or hide what was typed. */
function PasswordInput(props: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [show, setShow] = React.useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className="pr-11" />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-faint hover:text-ink focus-visible:text-ink">
        {show ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
      </button>
    </div>
  );
}
