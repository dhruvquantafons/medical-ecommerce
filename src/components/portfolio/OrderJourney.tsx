"use client";

import { useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Track } from '../motion/Track';
import { order } from '../motion/order';
import { Container } from './site';
import { ActionButton } from './kit';

/*
  "How your order reaches you". Every line describes what the store actually does (cart, checkout,
  the prescription check in admin, Shiprocket courier and tracking).
  TODO(owner): say who checks prescriptions (for example a registered pharmacist) once confirmed.
*/
const STEPS = [
  { title: 'Choose your products', body: 'Browse the range and add what you need. The cart shows the full bill before you order.' },
  { title: 'Add your prescription', body: 'Only for products marked Prescription. Upload a photo or PDF at checkout.' },
  { title: 'We check it', body: 'An order that needs a prescription is not packed until the prescription is approved.' },
  { title: 'Your order is packed', body: 'A courier is assigned, and the tracking number appears on your order page.' },
  { title: 'Delivered to your door', body: 'Follow the parcel from your order page until it arrives.' },
];

// Must match the media query for .journey in motion.css.
const PINNED = '(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)';
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(PINNED);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

const d = (n: number) => ({ '--d': n }) as CSSProperties;

export function OrderJourney({ photos }: { photos: string[] }) {
  const pinned = useSyncExternalStore(subscribe, () => window.matchMedia(PINNED).matches, () => false);
  const [step, setStep] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);

  const go = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / STEPS.length) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="pf-journey-title" className="relative">
      <div ref={wrap}>
        <Track
          kind="pinned"
          className="journey"
          onProgress={p => {
            const next = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length));
            setStep(s => (s === next ? s : next));
          }}
        >
          <div className="journey-pin py-20 lg:py-0">
            <Container>
              <div className="journey-grid">
                <div>
                  <h2 id="pf-journey-title" className="max-w-[14ch] text-[40px] leading-[1.02] tracking-[-0.04em] md:text-[56px]">
                    How your order reaches you
                  </h2>
                  <div className="journey-list mt-10">
                    <span className="journey-rail" aria-hidden="true" />
                    <ol className="space-y-8 lg:space-y-0">
                      {STEPS.map((s, i) => {
                        const on = !pinned || i === step;
                        const text = (
                          <span className="flex gap-5">
                            <span className="journey-num grid size-11 shrink-0 place-items-center rounded-full bg-wash font-mono text-[15px] font-medium text-primary" aria-hidden="true">
                              {i + 1}
                            </span>
                            <span>
                              <span className={cn('block font-display text-[22px] leading-tight font-semibold tracking-[-0.025em] transition-colors duration-300', on ? 'text-foreground' : 'text-subtle')}>
                                {s.title}
                              </span>
                              <span className={cn('mt-1.5 block max-w-[46ch] text-[16px] leading-[1.55] transition-colors duration-300', on ? 'text-muted-foreground' : 'text-subtle')}>{s.body}</span>
                            </span>
                          </span>
                        );
                        return (
                          <li key={s.title}>
                            {pinned ? (
                              <button type="button" onClick={() => go(i)} aria-current={i === step ? 'step' : undefined} className="journey-step block w-full cursor-pointer rounded-lg text-left">
                                {text}
                              </button>
                            ) : (
                              <Track kind="enter">
                                <div className="journey-step rise" style={order(0)}>{text}</div>
                              </Track>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                  <div className="mt-8 lg:pl-9">
                    <ActionButton asChild size="lg" arrow>
                      <Link href="/shop">Shop the range</Link>
                    </ActionButton>
                  </div>
                </div>

                <div className="journey-panel" aria-hidden="true">
                  <div className="relative aspect-square max-h-[74vh] w-full overflow-hidden rounded-[36px] border border-border bg-tint">
                    <Scenes step={step} photos={photos} />
                  </div>
                </div>
              </div>
            </Container>
          </div>
        </Track>
      </div>
    </section>
  );
}

function Scenes({ step, photos }: { step: number; photos: string[] }) {
  const stroke = { fill: 'none', stroke: 'var(--color-primary)', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round', pathLength: 1, className: 'ink' } as const;
  const draw = (i: number, children: ReactNode) => (
    <div className="scene" data-on={step === i}>
      <svg viewBox="0 0 400 400" className="size-[82%]">{children}</svg>
    </div>
  );
  return (
    <>
      <div className="scene" data-on={step === 0}>
        <div className="relative size-[82%]">
          {photos.slice(0, 3).map((src, i) => (
            <div
              key={src}
              className="vesicle"
              style={[{ width: '58%', left: '2%', top: '4%' }, { width: '44%', right: '0', top: '32%' }, { width: '40%', left: '18%', bottom: '0' }][i]}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" />
            </div>
          ))}
        </div>
      </div>

      {/* Prescription sheet sliding into the frame of a phone. */}
      {draw(1, <>
        <rect x="112" y="40" width="176" height="320" rx="30" fill="var(--color-card)" />
        <rect x="112" y="40" width="176" height="320" rx="30" {...stroke} />
        <g className="pop" style={d(2)}>
          <rect x="140" y="92" width="120" height="156" rx="12" fill="var(--color-wash)" />
          <text x="156" y="132" fontSize="30" fontWeight="600" fill="var(--color-primary)">Rx</text>
        </g>
        <path d="M156 158h88M156 182h88M156 206h54" {...stroke} style={d(4)} />
        <g className="pop" style={d(5)}>
          <circle cx="200" cy="300" r="28" fill="var(--color-primary)" />
          <path d="M200 312v-24m-10 10 10-10 10 10" fill="none" stroke="var(--color-primary-foreground)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </>)}

      {/* The same sheet, checked line by line. */}
      {draw(2, <>
        <rect x="80" y="44" width="220" height="300" rx="20" fill="var(--color-card)" />
        <rect x="80" y="44" width="220" height="300" rx="20" {...stroke} />
        <text x="108" y="100" fontSize="38" fontWeight="600" fill="var(--color-primary)">Rx</text>
        {[146, 194, 242].map((y, i) => (
          <g key={y}>
            <path d={`M148 ${y}h${[118, 92, 106][i]}`} {...stroke} stroke="var(--color-line-strong)" style={d(i)} />
            <path d={`M106 ${y}l8 8 14-16`} {...stroke} style={d(i + 2)} />
          </g>
        ))}
        <g className="pop" style={d(6)}>
          <circle cx="296" cy="308" r="46" fill="var(--color-primary)" />
          <path d="M276 309l14 14 27-30" fill="none" stroke="var(--color-primary-foreground)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </>)}

      {/* Parcel. */}
      {draw(3, <>
        <path d="M200 90 330 150V280L200 344 70 280V150Z" fill="var(--color-card)" />
        <path d="M70 150 200 210V344L70 280Z" fill="var(--color-wash)" />
        <path d="M200 90 330 150V280L200 344 70 280V150Z" {...stroke} />
        <path d="M70 150 200 210 330 150M200 210V344" {...stroke} style={d(2)} />
        <path d="M135 120 265 180V222" {...stroke} style={d(4)} />
        <g className="pop" style={d(5)}>
          <rect x="222" y="246" width="82" height="46" rx="7" fill="var(--color-primary)" transform="skewY(-26)" style={{ transformOrigin: '263px 269px' }} />
        </g>
      </>)}

      {/* Route to a front door. */}
      {draw(4, <>
        <path d="M40 330C110 330 92 236 160 236S196 330 250 318" {...stroke} stroke="var(--color-line-strong)" strokeWidth={5} />
        <path d="M212 318V152l70-56 70 56v166Z" fill="var(--color-card)" />
        <path d="M212 318V152l70-56 70 56v166Z" {...stroke} style={d(1)} />
        <path d="M258 318v-86h48v86" {...stroke} style={d(3)} />
        <g className="pop" style={d(5)}>
          <rect x="176" y="272" width="58" height="48" rx="7" fill="var(--color-primary)" />
          <path d="M176 288h58M205 272v16" stroke="var(--color-primary-foreground)" strokeWidth="3" />
        </g>
        <g className="pop" style={d(0)}><circle cx="40" cy="330" r="10" fill="var(--color-primary)" /></g>
      </>)}
    </>
  );
}
