"use client";

import type { CSSProperties, ReactNode } from 'react';
import { Film } from '../motion/Film';
import { Track } from '../motion/Track';
import { order } from '../motion/order';
import { ChapterContext } from './chapter-context';
import { filmFor, type FILMS } from './films';
import { Container } from './site';

/**
 * A full-screen film that stays still while its words scroll up over it, zooming in slightly and fading
 * back as they arrive (motion.css, "Film chapters"). No ancestor may have overflow hidden, auto or
 * scroll: that breaks the sticky stage.
 */
export function Chapter({ film, name, children }: { film: keyof typeof FILMS; name: string; children: ReactNode }) {
  const { clip, scene } = filmFor(film);
  // The name wraps between words on phones, so its longest word sets the limit there.
  const chars = Math.max(...name.split(' ').map(w => w.length));
  return (
    <Track kind="past" className="chapter">
      <div className="stage" aria-hidden="true">
        <Film clip={clip} scene={scene} />
        <div className="dim" />
      </div>
      <div className="over">
        <Container>
          <Track kind="enter">
            <p className="chapter-name rise font-display" style={{ ...order(0), '--chars': chars } as CSSProperties}>
              {name}
            </p>
          </Track>
        </Container>
        <ChapterContext value={true}>{children}</ChapterContext>
      </div>
    </Track>
  );
}
