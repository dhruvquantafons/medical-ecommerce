import type { Clip } from '../motion/Film';
import type { CellScene } from '../motion/CellFilm';

/**
 * Background film for each home chapter. All of them are drawn cell films for now.
 * TODO(owner): supply real footage, put it in public/films/ and add `clip` to the chapter, e.g.
 *   clip: { src: '/films/medicines.mp4', srcPhone: '/films/medicines-phone.mp4', poster: '/films/medicines.webp' }
 * Each clip: 1920x1080 H.264 MP4 with faststart, 8 to 12 seconds, silent, clean loop, about 3 MB, no
 * on-screen text and no readable patient details. Suggested shots are noted beside each chapter.
 */
interface ChapterFilm {
  scene: CellScene;
  clip?: Clip;
}

export const FILMS = {
  /** Shot: the packs on a clean bench, slow push in, empty space on the left for the headline. */
  hero: { scene: { x: 0.52, y: 0.02, scale: 1.12, seed: 1.7, tint: [0.72, 0.94, 0.95] } },
  /** Shot: a pharmacist at the shelves. */
  medicines: { scene: { x: 0.34, y: 0.12, scale: 1.05, seed: 4.2, tint: [0.8, 0.86, 1] } },
  /** Shot: products being packed, or a delivery handover. */
  everyday: { scene: { x: 0.4, y: 0.14, scale: 1, seed: 8.9, tint: [0.8, 0.95, 0.88] } },
  /** Shot: ingredients or lab glassware, close up. */
  ingredients: { scene: { x: 0.36, y: 0.12, scale: 1.1, seed: 12.4, tint: [0.78, 0.95, 0.93] } },
  /** Shot: a pharmacy counter or a visit to a partner. */
  partners: { scene: { x: 0.38, y: 0.12, scale: 1, seed: 16.6, tint: [0.72, 0.94, 0.95] } },
} satisfies Record<string, ChapterFilm>;

export const filmFor = (name: keyof typeof FILMS): ChapterFilm => FILMS[name];
