"use client";

import Form from "next/form";
import Link from "next/link";
import { ArrowRight, ArrowUp } from "lucide-react";
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { FLAPS, runPaperTear } from "@/lib/paper-tear";
import "./pushpin-tear-footer.css";

/**
 * A footer made as a torn poster: a violet sheet pinned over paper. When it scrolls in, the words
 * assemble, the pin drops and the sheet rips away from it; clicking the pin tears a new edge.
 * Content comes from SiteFooter. Colours for both themes are at the top of the CSS file.
 */
export interface FooterLink {
  label: string;
  href: string;
  icon?: ReactNode;
}
export interface FooterColumn {
  title: string;
  links: FooterLink[];
  cta: FooterLink;
}

interface PushpinTearFooterProps {
  brand: string;
  line: string;
  logo: ReactNode;
  /** Icon links beside "Back to top". `label` is read out. */
  icons: FooterLink[];
  status: FooterLink;
  columns: [FooterColumn, FooterColumn];
  links: FooterLink[];
  /** Small print under the wordmark. */
  children: ReactNode;
  /** No movement at all, for pages such as checkout. */
  calm?: boolean;
  seed?: number;
  className?: string;
}

const at = (i: number) => ({ "--i": i }) as CSSProperties;

/** Time in India, filled in by the browser so the server's HTML always matches. */
function Clock() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata" });
    const tick = () => {
      if (ref.current) ref.current.textContent = `India ${format.format(new Date())}`;
    };
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);
  return <span ref={ref} className="tpf-clock" title="Local time in India" />;
}

/** Glossy domed cap, waisted neck, flange and steel needle, shaded from the sheet's colour. */
function Pin({ id }: { id: string }) {
  const hi = "color-mix(in srgb, var(--sheet) 38%, #fff)";
  const mid = "color-mix(in srgb, var(--sheet) 88%, #fff)";
  const lo = "color-mix(in srgb, var(--sheet) 58%, #000)";
  const deep = "color-mix(in srgb, var(--sheet) 34%, #000)";
  const stops = (list: [number, string][]) => list.map(([o, c]) => <stop key={o} offset={o} style={{ stopColor: c }} />);
  return (
    <svg viewBox="0 0 100 200" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}s`}>{stops([[0, lo], [0.24, mid], [0.4, hi], [0.58, mid], [1, deep]])}</linearGradient>
        <radialGradient id={`${id}t`} cx=".38" cy=".3" r=".8">{stops([[0, hi], [0.55, mid], [1, lo]])}</radialGradient>
        <linearGradient id={`${id}n`}>{stops([[0, "#5b616b"], [0.4, "#f4f5f7"], [0.7, "#a3a9b2"], [1, "#4a4f57"]])}</linearGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" /></filter>
      </defs>
      <path d="M48.3 112h3.4l-.7 76-1 4-1-4z" fill={`url(#${id}n)`} />
      <path d="M28 103v6.5a22 7 0 0 0 44 0V103z" fill={`url(#${id}s)`} />
      <ellipse cx="50" cy="103" rx="22" ry="7" fill={`url(#${id}t)`} />
      <path d="M41.5 38c1.6 16 4.6 26 3 36-1.8 10-13 19-14.6 29h40.2c-1.6-10-12.8-19-14.6-29-1.6-10 1.4-20 3-36z" fill={`url(#${id}s)`} />
      <path d="M16 22v14a34 13 0 0 0 68 0V22z" fill={`url(#${id}s)`} />
      <ellipse cx="50" cy="22" rx="34" ry="13" fill={`url(#${id}t)`} />
      <ellipse cx="50" cy="22" rx="33" ry="12.3" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".8" />
      <ellipse cx="37" cy="17.5" rx="12" ry="4" fill="#fff" opacity=".7" filter={`url(#${id}b)`} />
      <path d="M45 50c.8 8 1.6 14 .8 22" stroke="#fff" strokeOpacity=".45" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Squiggle() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M3.5 15c1.8-3.2 3.6-3.2 5.4 0s3.6 3.2 5.4 0 3.6-3.2 5.4 0" />
    </svg>
  );
}

export function PushpinTearFooter({ brand, line, logo, icons, status, columns, links, children, calm = false, seed = 7, className = "" }: PushpinTearFooterProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (root.current) return runPaperTear(root.current, { seed, calm });
  }, [seed, calm]);

  const toTop = () => {
    const still = calm || matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
  };

  return (
    <footer ref={root} className={`tpf ${className}`} data-calm={calm || undefined}>
      <svg className="tpf-stage" data-tear="stage" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}l`} x1="0" y1="0" x2=".35" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".1" />
            <stop offset=".55" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#0c0430" stopOpacity=".2" />
          </linearGradient>
          <pattern id={`${id}g`} width="160" height="160" patternUnits="userSpaceOnUse">
            <image data-tear="grain" width="160" height="160" />
          </pattern>
          <filter id={`${id}d`} x="-5%" y="-5%" width="110%" height="120%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#140c34" floodOpacity=".32" />
          </filter>
          <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="-2" dy="4" stdDeviation="4" floodColor="#140c34" floodOpacity=".28" />
          </filter>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <linearGradient key={k} id={`${id}fg${k}`} data-tear="flap-shade" gradientUnits="userSpaceOnUse">
              <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--flap) 66%, #2a1f66)" }} />
              <stop offset=".5" style={{ stopColor: "color-mix(in srgb, var(--flap) 92%, #2a1f66)" }} />
              <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--flap) 60%, #fff)" }} />
            </linearGradient>
          ))}
          <path id={`${id}s`} data-tear="sheet" />
        </defs>
        <rect className="s-paper" width="100%" height="100%" />
        <rect width="100%" height="100%" fill={`url(#${id}g)`} opacity=".22" />
        <g filter={`url(#${id}d)`}>
          <path className="s-rim" data-tear="rim" />
          <use href={`#${id}s`} className="s-sheet" />
        </g>
        <use href={`#${id}s`} fill={`url(#${id}l)`} />
        <use href={`#${id}s`} fill={`url(#${id}g)`} opacity=".3" />
        <g filter={`url(#${id}f)`}>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <path key={k} data-tear="flap" fill={`url(#${id}fg${k})`} />
          ))}
        </g>
      </svg>

      <div className="tpf-sheet">
        <div className="tpf-top tpf-in" style={at(0)}>
          <div className="flex">
            <button type="button" className="tpf-icon" onClick={toTop} aria-label="Back to top" title="Back to top">
              <ArrowUp size={20} aria-hidden="true" />
            </button>
            {icons.map((l) => (
              <Link key={l.href} href={l.href} className="tpf-icon" aria-label={l.label} title={l.label}>{l.icon}</Link>
            ))}
          </div>
          {logo}
          <Clock />
        </div>

        <div className="tpf-body-grid">
          <div className="tpf-mid" data-keep>
            <div className="tpf-mid-in tpf-in" style={at(2)}>
              <label htmlFor={`${id}q`}>Find a product or ingredient</label>
              <Form action="/search" role="search" className="tpf-pill">
                <input id={`${id}q`} name="q" type="text" placeholder="What are you looking for?" required autoComplete="off" />
                <button type="submit" className="tpf-knob" aria-label="Search"><ArrowRight size={20} aria-hidden="true" /></button>
              </Form>
              <Link href={status.href} className="tpf-status"><i className="tpf-live" aria-hidden="true" /><span>{status.label}</span></Link>
            </div>
          </div>
          {columns.map((c, i) => (
            <nav key={c.title} className={`tpf-col ${i ? "r" : "l"}`} data-keep aria-label={c.title}>
              <div className="tpf-in" style={at(3 + i)}>
                <h2>{c.title}<Squiggle /></h2>
                <ul>{c.links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
                <Link href={c.cta.href} className="tpf-big">{c.cta.label}</Link>
              </div>
            </nav>
          ))}
        </div>
      </div>

      <button type="button" className="tpf-pin" data-tear="pin" aria-label="Pull the pin to tear a new edge" title="Pull the pin">
        <span className="tpf-shadow" aria-hidden="true" />
        <span className="tpf-tilt"><span className="tpf-drop"><span className="tpf-pin-body"><Pin id={`${id}p`} /></span></span></span>
      </button>

      <div className="tpf-paper" data-tear="paper">
        <div className="tpf-print">
          <div className="tpf-brand">
            <p className="tpf-out" style={at(0)}>{line}</p>
            <Link href="/" className="tpf-word" aria-label={`${brand}, home`}><span>{brand}</span></Link>
          </div>
          <div className="tpf-links tpf-out" style={at(1)}>
            {links.map((l) => <Link key={l.href} href={l.href}>{l.icon}<span>{l.label}</span></Link>)}
          </div>
        </div>
        <div className="tpf-base tpf-out" style={at(2)}>{children}</div>
      </div>
    </footer>
  );
}
