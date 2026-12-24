import type { CSSProperties } from 'react';
import { Track } from '../motion/Track';
import { Container } from './site';

/** One large sentence whose words light up in turn as it is scrolled. */
export function Statement({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <section className="relative py-28 md:py-44">
      <Container>
        <Track
          kind="read"
          as="p"
          className="max-w-[24ch] font-display text-[34px] leading-[1.14] font-medium tracking-[-0.035em] text-foreground sm:text-[46px] lg:text-[64px] lg:leading-[1.08] lg:tracking-[-0.042em]"
          style={{ '--n': words.length } as CSSProperties}
        >
          {words.map((w, i) => (
            <span key={i} className="lit-word" style={{ '--i': i } as CSSProperties}>
              {w}{' '}
            </span>
          ))}
        </Track>
      </Container>
    </section>
  );
}
