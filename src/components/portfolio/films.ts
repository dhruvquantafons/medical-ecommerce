import type { Clip } from '../motion/Film';
import type { CellScene } from '../motion/CellFilm';

/**
 * Background film for each home chapter. All of them are drawn cell films for now.
 * They are stone grey on purpose; the green belongs to the page around them.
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
  /** Shot: a pharmacist at the shelves. */
  medicines: { scene: { x: 0.34, y: 0.12, scale: 1.05, seed: 4.2, tint: [0.9, 0.903, 0.885] } },
  /** Shot: products being packed, or a delivery handover. */
  everyday: { scene: { x: 0.4, y: 0.14, scale: 1, seed: 8.9, tint: [0.9, 0.903, 0.885] } },
  /** Shot: ingredients or lab glassware, close up. */
  ingredients: { scene: { x: 0.36, y: 0.12, scale: 1.1, seed: 12.4, tint: [0.9, 0.903, 0.885] } },
  /** Shot: a pharmacy counter or a visit to a partner. */
  partners: { scene: { x: 0.38, y: 0.12, scale: 1, seed: 16.6, tint: [0.9, 0.903, 0.885] } },
} satisfies Record<string, ChapterFilm>;

export const filmFor = (name: keyof typeof FILMS): ChapterFilm => FILMS[name];
