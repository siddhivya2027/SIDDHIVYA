import { ImageResponse } from "next/og";
import { SITE } from "@/config/site";

export const alt = `${SITE.company} — marketplace growth agency for Amazon, Flipkart, Myntra and Meesho sellers`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The preview card shown when the site is shared on WhatsApp, LinkedIn, Facebook or X. */
export default function OpengraphImage() {
  const contact = [SITE.contact.email, ...SITE.contact.phones].filter(Boolean).join(" · ");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "radial-gradient(900px 500px at 0% 0%, #5a1e46 0%, transparent 70%), radial-gradient(800px 500px at 100% 100%, #7a3a0e 0%, transparent 70%), #0f0a14", color: "#fbf3ea", fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="64" height="64" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#a8306c" /><stop offset=".55" stopColor="#c2510c" /><stop offset="1" stopColor="#f5a742" /></linearGradient></defs><rect width="120" height="120" rx="30" fill="url(#g)" /><path d="M60 22c9 10 13 22 13 34s-5 22-13 28c-8-6-13-16-13-28s4-24 13-34z" fill="#fff" /><path d="M30 44c12 1 22 7 28 17 4 7 5 15 2 23-11-1-21-6-27-15-5-8-6-17-3-25z" fill="#fff" fillOpacity=".85" /><path d="M90 44c-12 1-22 7-28 17-4 7-5 15-2 23 11-1 21-6 27-15 5-8 6-17 3-25z" fill="#fff" fillOpacity=".85" /><rect x="28" y="88" width="64" height="7" rx="3.5" fill="#fff" /></svg>
          <div style={{ display: "flex", flexDirection: "column" }}><span style={{ fontSize: 38, letterSpacing: 6, color: "#f5a742" }}>{SITE.company}</span><span style={{ fontSize: 22, opacity: 0.8 }}>Marketplace growth agency</span></div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 72, lineHeight: 1.05 }}>Grow your sales on every marketplace.</span>
          <span style={{ fontSize: 30, opacity: 0.85, fontFamily: "sans-serif" }}>Listings · Ads · Photos & videos · Social media · Seller dashboard</span>
        </div>
        <span style={{ fontSize: 24, opacity: 0.8, fontFamily: "sans-serif" }}>{contact}</span>
      </div>
    ),
    size,
  );
}
