"use client";
import { ArrowUpRight, ChevronDown, ChevronRight, Mail, MapPin, Menu, MessageCircle, Moon, Phone, Sun, X } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { BrandMark } from "@/components/shell/sidebar";
import { Button, cn } from "@/components/ui";
import { BRAND_DEFAULTS } from "@/config/brand";
import { hasEmail, SITE, socialLinks, telHref, waHref } from "@/config/site";
import { FEE_CONFIGS } from "@/lib/site/fees";
import { SERVICES } from "@/lib/site/leads";
import { useStore } from "@/lib/store";
import { CALC_GROUPS, calcHref } from "./fee-calculators";
import { useScrolled } from "./use-browser";

const SOCIAL_LABEL: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn", youtube: "YouTube", x: "X" };
const NAV = [["#listing-check", "Listing check"], ["#checklist", "What you need"], ["#platform", "Dashboard"], ["#pricing", "Plans"], ["#contact", "Contact"]] as const;

/** One dropdown at a time: opens on hover or click, closes on leaving, Escape or clicking a link. */
type MenuId = "services" | "calcs" | null;
function useMenu() {
  const [open, setOpen] = React.useState<MenuId>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = (m: MenuId) => { if (timer.current) clearTimeout(timer.current); setOpen(m); };
  const hide = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(null), 140); };
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    const click = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("[data-menu]")) setOpen(null); };
    window.addEventListener("keydown", key); window.addEventListener("click", click);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("click", click); };
  }, []);
  return { open, show, hide, close: () => setOpen(null), toggle: (m: MenuId) => setOpen((o) => (o === m ? null : m)) };
}
type Menu = ReturnType<typeof useMenu>;

function MenuButton({ id, label, menu }: { id: Exclude<MenuId, null>; label: string; menu: Menu }) {
  const on = menu.open === id;
  return (
    <button type="button" onClick={() => menu.toggle(id)} aria-haspopup="true" aria-expanded={on}
      className={cn("flex h-15 items-center gap-1 text-[13.5px] font-medium whitespace-nowrap", on ? "text-ink" : "text-muted hover:text-ink")}>
      {label}<ChevronDown className={cn("size-3.5 transition-transform", on && "rotate-180")} />
    </button>
  );
}
const panel = (on: boolean) => cn("absolute top-full left-0 z-50 rounded-xl border border-line bg-surface shadow-card transition-all", on ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible translate-y-1 opacity-0");

function CalculatorsMenu({ menu }: { menu: Menu }) {
  const [group, setGroup] = React.useState(0);
  const on = menu.open === "calcs";
  return (
    <div data-menu className="relative" onMouseEnter={() => menu.show("calcs")} onMouseLeave={menu.hide}>
      <MenuButton id="calcs" label="Calculators" menu={menu} />
      <div className={cn(panel(on), "flex overflow-hidden")}>
        <ul className="w-56 border-r border-line bg-raised/50 p-1.5">
          {CALC_GROUPS.map((g, i) => (
            <li key={g.label}>
              <button type="button" onMouseEnter={() => setGroup(i)} onFocus={() => setGroup(i)} onClick={() => setGroup(i)}
                className={cn("flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-[13.5px]", group === i ? "bg-surface font-medium text-accent shadow-sm" : "text-muted hover:text-ink")}>
                {g.label}<ChevronRight className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <ul className="w-56 p-1.5">
          {CALC_GROUPS[group].ids.map((id) => (
            <li key={id}><a href={calcHref(id)} onClick={menu.close} className="block rounded-md px-3 py-2.5 text-[13.5px] hover:bg-accent hover:text-accent-ink focus:bg-accent focus:text-accent-ink focus:outline-none">{FEE_CONFIGS[id].name} fee calculator</a></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ServicesMenu({ menu }: { menu: Menu }) {
  const on = menu.open === "services";
  return (
    <div data-menu className="relative" onMouseEnter={() => menu.show("services")} onMouseLeave={menu.hide}>
      <MenuButton id="services" label="Services" menu={menu} />
      <div className={cn(panel(on), "w-72 p-1.5")}>
        {SERVICES.filter((s) => s !== "Something else").map((s) => <a key={s} href="#services" onClick={menu.close} className="block rounded-md px-3 py-2 text-[13.5px] hover:bg-raised">{s}</a>)}
      </div>
    </div>
  );
}

/** "Login" with a slowly moving rainbow ring. Inside, people choose Seller or Super admin / Team. */
export function RainbowLogin({ className }: { className?: string }) {
  return (
    <Link href="/login" className={cn("rainbow-ring relative h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold whitespace-nowrap", className)}>
      <span className="rainbow-text">Login</span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const menu = useMenu();
  const scrolled = useScrolled();
  return (
    <header className={cn("sticky top-0 z-40 transition-colors", scrolled ? "border-b border-line bg-bg/85 backdrop-blur-md" : "bg-transparent")}>
      <div className="mx-auto flex h-15 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={`${SITE.company} home`}>
          <BrandMark size={30} />
          <span className="leading-none"><span className="font-royal block text-[20px] tracking-[0.14em] text-gradient">{SITE.company}</span><span className="block text-[10.5px] tracking-wide text-faint">Marketplace growth agency</span></span>
        </Link>
        <nav className="ml-2 hidden items-center gap-4 lg:flex xl:gap-5" aria-label="Site">
          <ServicesMenu menu={menu} />
          <CalculatorsMenu menu={menu} />
          {NAV.map(([href, label], i) => <a key={href} href={href} className={cn("text-[13.5px] font-medium whitespace-nowrap text-muted hover:text-ink", i >= 3 && "hidden xl:inline")}>{label}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <RainbowLogin className="hidden items-center md:inline-flex" />
          <a href="#enquiry" className="btn-siddhi shimmer hidden h-9 items-center rounded-full px-4 text-[13px] font-semibold whitespace-nowrap text-accent-ink hover:brightness-110 sm:inline-flex">Free growth plan</a>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {open && (
        <nav className="max-h-[75vh] overflow-y-auto border-t border-line bg-surface px-4 py-3 lg:hidden" aria-label="Site mobile" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          <details className="group"><summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-2 py-2.5 text-[15px] font-medium">Services<ChevronDown className="size-4 group-open:rotate-180" /></summary>
            <ul className="pb-2 pl-3">{SERVICES.filter((s) => s !== "Something else").map((s) => <li key={s}><a href="#services" className="block px-2 py-1.5 text-[14px] text-muted">{s}</a></li>)}</ul></details>
          {CALC_GROUPS.map((g) => (
            <details key={g.label} className="group"><summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-2 py-2.5 text-[15px] font-medium">{g.label}<ChevronDown className="size-4 group-open:rotate-180" /></summary>
              <ul className="pb-2 pl-3">{g.ids.map((id) => <li key={id}><a href={calcHref(id)} className="block px-2 py-1.5 text-[14px] text-muted">{FEE_CONFIGS[id].name}</a></li>)}</ul></details>
          ))}
          {NAV.map(([href, label]) => <a key={href} href={href} className="block rounded-md px-2 py-2.5 text-[15px] font-medium">{label}</a>)}
          <RainbowLogin className="my-1 inline-flex w-fit" />
          <a href="#enquiry" className="mt-2 block rounded-md bg-accent px-2 py-2.5 text-center text-[15px] font-semibold text-accent-ink">Free growth plan</a>
        </nav>
      )}
    </header>
  );
}

function FootCol({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="min-w-0"><p className="text-[14px] font-semibold">{title}</p><ul className="mt-3 space-y-2 text-[13.5px] text-muted">{children}</ul></div>;
}
const FL = ({ href, children, ext }: { href: string; children: React.ReactNode; ext?: boolean }) => (
  <li><a href={href} {...(ext ? { target: "_blank", rel: "noreferrer" } : {})} className="inline-flex items-center gap-1 hover:text-ink"><ChevronRight className="size-3.5 shrink-0 text-faint" />{children}</a></li>
);

export function SiteFooter() {
  const socials = socialLinks();
  return (
    <footer id="contact" className="scroll-mt-16 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-14 pb-10 sm:px-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2"><BrandMark size={30} /><span className="leading-none"><span className="font-royal block text-[19px] tracking-[0.14em] text-gradient">{SITE.company}</span><span className="block text-[11px] text-faint">Marketplace growth agency</span></span></div>
          <p className="mt-3 text-[13.5px] text-muted">We grow online sellers on Amazon, Flipkart, Myntra, Meesho and Instagram — with a clear dashboard for every seller.</p>
          <a href="#enquiry" className="mt-4 inline-flex h-9 items-center rounded-md bg-accent px-3.5 text-[13px] font-semibold text-accent-ink">Free growth plan</a>
        </div>
        <FootCol title="Services">
          {SERVICES.filter((s) => s !== "Something else").map((s) => <FL key={s} href="#services">{s}</FL>)}
        </FootCol>
        <FootCol title="Free tools">
          <FL href="#listing-check">Listing quality check</FL>
          {CALC_GROUPS.flatMap((g) => g.ids).map((id) => <FL key={id} href={calcHref(id)}>{FEE_CONFIGS[id].name} fee calculator</FL>)}
        </FootCol>
        <FootCol title="For sellers">
          <FL href="#platform">Your seller dashboard</FL>
          <FL href="#pricing">Plans</FL>
          <FL href="#faq">Questions</FL>
          <FL href="/login?as=seller">Seller login</FL>
          <FL href="/login?as=admin">Super admin / team login</FL>
        </FootCol>
        <FootCol title="Contact">
          {SITE.contact.phones.map((p) => <li key={p}><a href={telHref(p)} className="inline-flex items-center gap-2 hover:text-ink"><Phone className="size-4 text-faint" />{p}</a></li>)}
          <li><a href={waHref()} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-ink"><MessageCircle className="size-4 text-faint" />WhatsApp {SITE.contact.phones[0]}</a></li>
          {hasEmail() && <li><a href={`mailto:${SITE.contact.email}`} className="inline-flex items-center gap-2 break-all hover:text-ink"><Mail className="size-4 shrink-0 text-faint" />{SITE.contact.email}</a></li>}
          {SITE.contact.whatsappChannel && <FL href={SITE.contact.whatsappChannel} ext>Join our WhatsApp channel</FL>}
        </FootCol>
        <FootCol title="Location">
          <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-faint" /><span>{SITE.location.address || SITE.location.city}</span></li>
          {SITE.location.mapUrl && <FL href={SITE.location.mapUrl} ext>Open in Google Maps</FL>}
        </FootCol>
        {socials.length > 0 && (
          <FootCol title="Follow us">
            <li className="flex flex-wrap gap-2">{socials.map(([k, u]) => <a key={k} href={u} target="_blank" rel="noreferrer me" className="inline-flex h-8 items-center gap-1 rounded-full border border-line px-3 text-[12.5px] hover:border-accent hover:text-accent">{SOCIAL_LABEL[k]}<ArrowUpRight className="size-3.5" /></a>)}</li>
          </FootCol>
        )}
        <FootCol title="Policies">
          <FL href="/privacy">Privacy policy</FL>
          <FL href="/refund-policy">Refund & cancellation policy</FL>
          <FL href="/terms">Terms and conditions</FL>
        </FootCol>
      </div>
      <div className="border-t border-line px-4 py-5 pb-24 text-center text-[12px] text-faint">
        <p>© {new Date().getFullYear()} {SITE.company}. All rights reserved.{BRAND_DEFAULTS.poweredBy.name && <> · Technology by <a href={BRAND_DEFAULTS.poweredBy.url} target="_blank" rel="noreferrer" className="hover:text-ink">{BRAND_DEFAULTS.poweredBy.name}</a></>}</p>
        <p className="mt-1">Amazon, Flipkart, Myntra, Meesho, JioMart, eBay, Etsy, Blinkit, Zepto, Swiggy Instamart and Meta are trademarks of their owners. We are not affiliated with or endorsed by them.</p>
      </div>
    </footer>
  );
}

/** Sun/moon switch. Every visit opens in light mode; this changes it for the current visit. */
function ThemeToggle() {
  const theme = useStore((s) => s.theme);
  const dark = theme === "dark";
  return (
    <button type="button" onClick={() => useStore.setState({ theme: dark ? "light" : "dark" })} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="flex size-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink">
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
