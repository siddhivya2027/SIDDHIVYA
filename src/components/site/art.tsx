"use client";
/**
 * Hand-drawn style SVG scenes used as card backgrounds on the website.
 * One scene per service / checklist item, each placed at a different angle and corner,
 * coloured with the brand variables so they work in light and dark mode. No photos to download.
 */
import * as React from "react";

export type Scene =
  | "shop" | "listing" | "megaphone" | "social" | "camera" | "search" | "door" | "report"
  | "receipt" | "idcard" | "bank" | "food" | "phone" | "pin" | "photos" | "key";

type Place = { pos: "tr" | "br" | "bl" | "tl" | "r" | "mid" | "midl"; rotate: number; size: number; flip?: boolean };

function G({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--g-light, #ffd59a)" /><stop offset=".55" stopColor="var(--accent)" /><stop offset="1" stopColor="var(--ai)" /></linearGradient>
      <linearGradient id={`${id}b`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="var(--ai)" stopOpacity=".9" /><stop offset="1" stopColor="var(--accent)" stopOpacity=".6" /></linearGradient>
      <radialGradient id={`${id}c`}><stop offset="0" stopColor="var(--accent)" stopOpacity=".35" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></radialGradient>
    </defs>
  );
}

/** The drawings. Strokes use the ink colour lightly; fills use the brand gradient. */
function draw(s: Scene, id: string) {
  const A = `url(#${id}a)`, B = `url(#${id}b)`, C = `url(#${id}c)`;
  const ink = "var(--ink)";
  switch (s) {
    case "shop": return (<g>
      <circle cx="100" cy="90" r="70" fill={C} />
      <rect x="45" y="70" width="110" height="70" rx="8" fill="var(--surface)" stroke={ink} strokeOpacity=".15" />
      <path d="M40 70 l12-30 h96 l12 30z" fill={A} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${40 + i * 24} 70 q12 16 24 0`} fill={i % 2 ? "var(--surface)" : B} />)}
      <rect x="62" y="92" width="30" height="48" rx="4" fill={B} opacity=".8" />
      <rect x="104" y="92" width="34" height="24" rx="4" fill={A} opacity=".5" />
      <rect x="150" y="112" width="26" height="22" rx="3" fill={A} transform="rotate(-8 163 123)" />
      <rect x="20" y="118" width="22" height="18" rx="3" fill={B} transform="rotate(10 31 127)" />
    </g>);
    case "listing": return (<g>
      <circle cx="110" cy="80" r="70" fill={C} />
      {[2, 1, 0].map((i) => (
        <g key={i} transform={`translate(${40 + i * 16} ${30 + i * 14}) rotate(${-8 + i * 6})`}>
          <rect width="96" height="104" rx="10" fill="var(--surface)" stroke={ink} strokeOpacity=".12" />
          <rect x="10" y="10" width="76" height="44" rx="6" fill={i === 0 ? A : B} opacity={i === 0 ? 1 : .55} />
          <rect x="10" y="62" width="60" height="6" rx="3" fill={ink} opacity=".25" />
          <rect x="10" y="74" width="44" height="6" rx="3" fill={ink} opacity=".15" />
          {i === 0 && [0, 1, 2, 3, 4].map((k) => <path key={k} d="M0-5 1.5-1.5 5-1 2.3 1.2 3 5 0 3 -3 5 -2.3 1.2 -5 -1 -1.5 -1.5z" transform={`translate(${16 + k * 12} 92)`} fill="var(--accent)" />)}
        </g>
      ))}
    </g>);
    case "megaphone": return (<g>
      <circle cx="100" cy="85" r="72" fill={C} />
      <path d="M50 70 l70-34 v96 l-70-34z" fill={A} />
      <rect x="34" y="66" width="20" height="36" rx="6" fill={B} />
      <path d="M58 104 l10 30 h14 l-8-28z" fill={B} opacity=".8" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${134 + i * 14} ${60 - i * 8} q${18 + i * 6} ${24 + i * 8} 0 ${50 + i * 16}`} fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" opacity={0.8 - i * 0.22} />)}
    </g>);
    case "social": return (<g>
      <circle cx="96" cy="82" r="72" fill={C} />
      <rect x="62" y="18" width="70" height="128" rx="16" fill="var(--surface)" stroke={ink} strokeOpacity=".15" />
      <rect x="70" y="32" width="54" height="54" rx="8" fill={A} />
      <rect x="70" y="94" width="40" height="6" rx="3" fill={ink} opacity=".2" />
      <rect x="70" y="106" width="28" height="6" rx="3" fill={ink} opacity=".12" />
      {[[150, 40, 14], [162, 84, 10], [40, 58, 11], [34, 112, 8]].map(([x, y, r], i) => <path key={i} d={`M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .5} ${y - r * 1.3} ${x} ${y - r * .3} C${x + r * .5} ${y - r * 1.3} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}z`} fill={i % 2 ? B : "var(--accent)"} />)}
    </g>);
    case "camera": return (<g>
      <circle cx="100" cy="86" r="72" fill={C} />
      <rect x="36" y="52" width="128" height="86" rx="16" fill={A} />
      <rect x="70" y="38" width="42" height="20" rx="6" fill={B} />
      <circle cx="100" cy="95" r="32" fill="var(--surface)" />
      <circle cx="100" cy="95" r="22" fill={B} />
      {[0, 60, 120, 180, 240, 300].map((r) => <path key={r} d="M100 95 l0-22 l12 6z" fill="var(--surface)" opacity=".35" transform={`rotate(${r} 100 95)`} />)}
      <circle cx="142" cy="66" r="5" fill="var(--surface)" />
    </g>);
    case "search": return (<g>
      <circle cx="96" cy="80" r="72" fill={C} />
      <ellipse cx="90" cy="78" rx="78" ry="26" fill="none" stroke="var(--ai)" strokeOpacity=".45" strokeDasharray="4 6" transform="rotate(-18 90 78)" />
      <circle cx="88" cy="74" r="38" fill="var(--surface)" />
      <circle cx="88" cy="74" r="38" fill="none" stroke={A} strokeWidth="10" />
      <path d="M116 102 l34 34" stroke={B} strokeWidth="16" strokeLinecap="round" />
      <path d="M72 66 q16-16 32 0" fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" opacity=".6" />
      <circle cx="160" cy="40" r="6" fill="var(--accent)" /><circle cx="24" cy="110" r="5" fill="var(--ai)" />
    </g>);
    case "door": return (<g>
      <circle cx="100" cy="84" r="72" fill={C} />
      <rect x="62" y="24" width="76" height="124" rx="8" fill={A} />
      <rect x="72" y="34" width="56" height="104" rx="4" fill="var(--surface)" opacity=".92" />
      <circle cx="118" cy="88" r="5" fill={B} />
      <path d="M30 140 l18-30 18 30z" fill={B} opacity=".55" />
      <path d="M150 52 l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="var(--accent)" />
    </g>);
    case "report": return (<g>
      <circle cx="100" cy="86" r="72" fill={C} />
      <rect x="46" y="26" width="98" height="122" rx="10" fill="var(--surface)" stroke={ink} strokeOpacity=".15" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 20} y={120 - (20 + i * 18)} width="12" height={20 + i * 18} rx="3" fill={i % 2 ? B : A} />)}
      <path d="M58 92 l24-14 20 8 32-28" fill="none" stroke="var(--ai)" strokeWidth="4" strokeLinecap="round" />
      <rect x="60" y="36" width="50" height="6" rx="3" fill={ink} opacity=".25" />
      <path d="M150 120 l22-22 m0 0 h-12 m12 0 v12" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" fill="none" />
    </g>);
    case "receipt": return (<g>
      <circle cx="100" cy="82" r="72" fill={C} />
      <path d="M58 18 h84 v128 l-10-8-10 8-11-8-11 8-11-8-11 8-10-8-10 8z" fill="var(--surface)" stroke={ink} strokeOpacity=".15" />
      <rect x="70" y="32" width="60" height="16" rx="4" fill={A} />
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x="70" y={60 + i * 14} width="34" height="5" rx="2.5" fill={ink} opacity=".2" /><rect x="112" y={60 + i * 14} width="18" height="5" rx="2.5" fill={ink} opacity=".3" /></g>)}
      <circle cx="146" cy="120" r="20" fill={B} /><text x="146" y="127" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--surface)">%</text>
    </g>);
    case "idcard": return (<g>
      <circle cx="100" cy="82" r="72" fill={C} />
      <g transform="rotate(-8 100 84)">
        <rect x="28" y="42" width="144" height="88" rx="12" fill={A} />
        <rect x="28" y="42" width="144" height="22" rx="12" fill={B} />
        <circle cx="64" cy="96" r="18" fill="var(--surface)" opacity=".92" />
        <circle cx="64" cy="91" r="7" fill={B} /><path d="M52 108 q12-14 24 0" fill={B} />
        <rect x="92" y="82" width="64" height="7" rx="3.5" fill="var(--surface)" opacity=".85" />
        <rect x="92" y="96" width="44" height="7" rx="3.5" fill="var(--surface)" opacity=".6" />
        <rect x="92" y="110" width="54" height="7" rx="3.5" fill="var(--surface)" opacity=".6" />
      </g>
    </g>);
    case "bank": return (<g>
      <circle cx="100" cy="84" r="72" fill={C} />
      <path d="M36 62 l64-36 64 36z" fill={A} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={50 + i * 28} y="68" width="14" height="56" rx="3" fill={i % 2 ? B : A} opacity=".85" />)}
      <rect x="32" y="126" width="136" height="12" rx="4" fill={B} />
      <circle cx="160" cy="40" r="16" fill="var(--accent)" /><text x="160" y="46" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--surface)">₹</text>
    </g>);
    case "food": return (<g>
      <circle cx="100" cy="86" r="72" fill={C} />
      <ellipse cx="100" cy="112" rx="70" ry="18" fill={B} opacity=".5" />
      {[[70, 92], [100, 82], [130, 92], [85, 104], [115, 104]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 14} l14 14 -14 14 -14-14z`} fill={i % 2 ? A : "var(--accent)"} stroke="var(--surface)" strokeWidth="2" />)}
      <path d="M150 30 q-24 16-14 44 q26-10 14-44z" fill="var(--pos)" opacity=".8" />
      <circle cx="44" cy="44" r="16" fill="var(--surface)" stroke="var(--pos)" strokeWidth="3" /><path d="M37 44 l5 5 9-10" stroke="var(--pos)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>);
    case "phone": return (<g>
      <circle cx="100" cy="82" r="72" fill={C} />
      <g transform="rotate(12 100 84)">
        <rect x="64" y="20" width="72" height="130" rx="16" fill={A} />
        <rect x="70" y="30" width="60" height="104" rx="9" fill="var(--surface)" opacity=".95" />
        <rect x="80" y="46" width="40" height="40" rx="20" fill={B} opacity=".8" />
        <path d="M92 66 l6 6 12-14" stroke="var(--surface)" strokeWidth="4" fill="none" strokeLinecap="round" />
        <rect x="80" y="96" width="40" height="6" rx="3" fill={ink} opacity=".2" />
        <rect x="86" y="108" width="28" height="6" rx="3" fill={ink} opacity=".12" />
      </g>
      <rect x="18" y="104" width="54" height="30" rx="10" fill="var(--surface)" stroke={ink} strokeOpacity=".15" /><text x="45" y="124" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--accent)">OTP</text>
    </g>);
    case "pin": return (<g>
      <circle cx="100" cy="86" r="72" fill={C} />
      <path d="M24 120 l44-18 40 16 44-20 24 10 v34 h-152z" fill={B} opacity=".35" />
      <path d="M40 124 q30-30 60-10 t70-12" fill="none" stroke="var(--accent)" strokeWidth="4" strokeDasharray="6 7" strokeLinecap="round" />
      <path d="M100 116 c-26-28-34-42-34-58 a34 34 0 0 1 68 0 c0 16-8 30-34 58z" fill={A} />
      <circle cx="100" cy="58" r="13" fill="var(--surface)" />
    </g>);
    case "photos": return (<g>
      <circle cx="100" cy="84" r="72" fill={C} />
      {[[-12, 34, 40, B], [8, 70, 34, A], [-2, 52, 52, "var(--surface)"]].map(([r, x, y, f], i) => (
        <g key={i} transform={`rotate(${r} ${(x as number) + 40} ${(y as number) + 40})`}>
          <rect x={x as number} y={y as number} width="80" height="80" rx="8" fill="var(--surface)" stroke={ink} strokeOpacity=".15" />
          <rect x={(x as number) + 6} y={(y as number) + 6} width="68" height="54" rx="5" fill={f as string} opacity={i === 2 ? 1 : .85} />
          {i === 2 && <><circle cx={(x as number) + 22} cy={(y as number) + 22} r="7" fill="var(--g-light, #ffd59a)" /><path d={`M${(x as number) + 6} ${(y as number) + 56} l22-20 16 12 14-10 16 18z`} fill={A} /></>}
        </g>
      ))}
    </g>);
    case "key": return (<g>
      <circle cx="100" cy="82" r="72" fill={C} />
      <g transform="rotate(-30 100 84)">
        <circle cx="64" cy="84" r="30" fill={A} /><circle cx="64" cy="84" r="12" fill="var(--surface)" />
        <rect x="90" y="78" width="82" height="13" rx="6" fill={B} />
        <rect x="146" y="90" width="10" height="18" rx="3" fill={B} /><rect x="160" y="90" width="10" height="12" rx="3" fill={B} />
      </g>
      <circle cx="150" cy="36" r="18" fill="var(--surface)" stroke="var(--pos)" strokeWidth="3" /><path d="M142 36 l6 6 10-12" stroke="var(--pos)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>);
  }
}

const POS: Record<Place["pos"], React.CSSProperties> = {
  tr: { top: "-6%", right: "-8%" }, br: { bottom: "-10%", right: "-6%" }, bl: { bottom: "-10%", left: "-8%" }, tl: { top: "-8%", left: "-6%" }, r: { top: "18%", right: "-10%" },
  mid: { top: "2%", right: "10%" }, midl: { top: "3%", left: "30%" },
};

/** A scene placed in a corner of its card, tilted. `strength` sets how strong it shows (keep text readable). */
export function CardArt({ scene, place, strength = 0.9, className }: { scene: Scene; place: Place; strength?: number; className?: string }) {
  const id = React.useId().replace(/[:]/g, "");
  return (
    <svg viewBox="0 0 200 170" aria-hidden className={`card-art pointer-events-none absolute ${className ?? ""}`}
      style={{ ...POS[place.pos], width: `${place.size}%`, opacity: strength, transform: `rotate(${place.rotate}deg)${place.flip ? " scaleX(-1)" : ""}` }}>
      <G id={id} />
      {draw(scene, id)}
    </svg>
  );
}

/** Different corner + angle for each card so no two look alike. */
export const SERVICE_PLACES: Place[] = [
  { pos: "mid", rotate: -6, size: 50 }, { pos: "midl", rotate: 8, size: 48, flip: true }, { pos: "mid", rotate: 10, size: 46 }, { pos: "midl", rotate: -10, size: 46 },
  { pos: "mid", rotate: 4, size: 52, flip: true }, { pos: "midl", rotate: -4, size: 48 }, { pos: "mid", rotate: -12, size: 46 }, { pos: "midl", rotate: 12, size: 48, flip: true },
];
export const PLACES: Place[] = [
  { pos: "tr", rotate: -8, size: 66 }, { pos: "r", rotate: 10, size: 60, flip: true }, { pos: "tr", rotate: 14, size: 62 }, { pos: "r", rotate: -12, size: 64 },
  { pos: "tr", rotate: 6, size: 64, flip: true }, { pos: "r", rotate: 8, size: 62 }, { pos: "tr", rotate: -16, size: 60 }, { pos: "r", rotate: -6, size: 64, flip: true },
];
