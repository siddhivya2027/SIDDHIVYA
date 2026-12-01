"use client";
import * as React from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEMO_NOTICE } from "@/config/brand";
import { useStore } from "@/lib/store";
import { Tip, cn } from "../ui";
import { LIVE } from "@/lib/live/mode";
import { liveNav, NAV } from "./nav";

/** SIDDHIVYA lotus mark: three petals rising from a base line — growth from a steady root. */
/** SIDDHIVYA lotus — three petals opening on a shelf (logo option 01). */
export function BrandMark({ size = 28 }: { size?: number }) {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden className="shrink-0">
      <defs>
        <linearGradient id={`lotus-${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#a8306c" />
          <stop offset=".55" stopColor="#c2510c" />
          <stop offset="1" stopColor="#f5a742" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="30" fill={`url(#lotus-${id})`} />
      <g fill="#fff">
        <path d="M60 22c9 10 13 22 13 34s-5 22-13 28c-8-6-13-16-13-28s4-24 13-34z" />
        <path d="M30 44c12 1 22 7 28 17 4 7 5 15 2 23-11-1-21-6-27-15-5-8-6-17-3-25z" opacity=".85" />
        <path d="M90 44c-12 1-22 7-28 17-4 7-5 15-2 23 11-1 21-6 27-15 5-8 6-17 3-25z" opacity=".85" />
        <rect x="28" y="88" width="64" height="7" rx="3.5" opacity=".9" />
      </g>
    </svg>
  );
}

export function Sidebar({ mobile, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  const brand = useStore((s) => s.brand);
  const collapsedPref = useStore((s) => s.sidebarCollapsed);
  const set = useStore((s) => s.set);
  const collapsed = !mobile && collapsedPref;
  const sellerLogin = useStore((s) => !!s.session?.live && s.session.role === "viewer");
  const nav = LIVE ? liveNav(sellerLogin) : NAV;
  // The most specific menu entry wins (so /studio/reel lights "Reel maker", not "Creative Studio").
  const bestMatch = nav.flatMap((g) => g.items).filter((i) => path === i.href || path.startsWith(i.href + "/")).sort((x, y) => y.href.length - x.href.length)[0]?.href;
  return (
    <aside className={cn("flex h-full shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200", mobile ? "w-full border-0" : collapsed ? "w-[60px]" : "w-[236px]")}>
      <div className={cn("flex h-14 items-center gap-2.5 border-b border-line", collapsed ? "justify-center px-0" : "px-4")}>
        <BrandMark />
        {!collapsed && (
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[14px] font-semibold tracking-tight">{brand.productName}</p>
            <p className="truncate text-[11px] text-faint">{brand.tagline}</p>
          </div>
        )}
      </div>
      <nav className="scroll-thin flex-1 overflow-y-auto px-2 py-3" aria-label="Main">
        {nav.map((g) => (
          <div key={g.group} className="mb-4">
            {!collapsed ? <p className="mb-1 px-2 text-[11.5px] font-medium text-faint">{g.group}</p> : <div className="mx-2 mb-2 h-px bg-line" />}
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const active = it.href === bestMatch;
                const link = (
                  <Link href={it.href} onClick={onNavigate} aria-current={active ? "page" : undefined}
                    className={cn("flex h-8 items-center gap-2.5 rounded-md text-[13px] transition-colors", collapsed ? "justify-center px-0" : "px-2", active ? "bg-accent-soft font-medium text-accent" : "text-muted hover:bg-raised hover:text-ink")}>
                    <it.icon className="size-4 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
                    {!collapsed && <span className="truncate">{it.label}</span>}
                    {!collapsed && it.badge && <span className="ml-auto rounded bg-raised px-1.5 py-px text-[10.5px] text-faint">{it.badge}</span>}
                  </Link>
                );
                return <li key={it.href}>{collapsed ? <Tip text={it.label}>{link}</Tip> : link}</li>;
              })}
            </ul>
          </div>
        ))}
      </nav>
      {!collapsed && !LIVE && (
        <div className="mx-3 mb-3 rounded-lg border border-line bg-raised/60 px-3 py-2.5">
          <p className="text-[11px] font-semibold tracking-wide text-accent">DEMO ENVIRONMENT</p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{DEMO_NOTICE}</p>
        </div>
      )}
      {!mobile && (
        <button type="button" onClick={() => set({ sidebarCollapsed: !collapsedPref })} className={cn("flex h-10 items-center gap-2 border-t border-line text-[12.5px] text-muted hover:text-ink", collapsed ? "justify-center" : "px-4")} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}>
          {collapsed ? <PanelLeftOpen className="size-4" /> : <><PanelLeftClose className="size-4" />Collapse</>}
        </button>
      )}
    </aside>
  );
}
