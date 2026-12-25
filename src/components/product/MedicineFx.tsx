import type { CSSProperties } from "react";

type Piece = "capsule" | "tablet" | "drop" | "vial";

/** The kind of piece that suits a dosage form ("Tablet", "syrup", "Injectable"…). */
function pieceFor(form: string): Piece {
  const f = form.toLowerCase();
  if (/inject|ampoule|vial|infusion/.test(f)) return "vial";
  if (/syrup|drop|liquid|cream|gel|bottle|topical|ointment|suspension|solution|oil/.test(f)) return "drop";
  if (/tablet|powder/.test(f)) return "tablet";
  return "capsule";
}

/** Where each piece comes to rest (% of the stage from its centre), its turn, size and place in the order. */
const SPOTS = [
  { x: -42, y: -17, r: -38, s: 1 },
  { x: 43, y: -25, r: 32, s: 0.8 },
  { x: -43, y: 17, r: 24, s: 0.72 },
  { x: 43, y: 12, r: -24, s: 1.05 },
  { x: -27, y: -34, r: 62, s: 0.62 },
  { x: 29, y: 32, r: 48, s: 0.7 },
];

/**
 * Hover art for a medicine's photo: light follows the pointer and a few capsules, tablets, drops or ampoules
 * (by dosage form) come out from behind the pack. Decoration only. Place it inside a .stage-tile, after the photo,
 * within an element marked data-med. Styles: src/app/medicine.css; pointer: MedicinePointer.
 */
export function MedicineFx({ form }: { form: string }) {
  const piece = pieceFor(form);
  return (
    <span className="med-fx" aria-hidden>
      <span className="med-light" />
      {SPOTS.map((p, i) => (
        <span key={i} className="med-piece" style={{ "--x": p.x, "--y": p.y, "--r": `${p.r}deg`, "--s": p.s, "--i": i } as CSSProperties}>
          <i className={`med-${piece}`} data-alt={i % 2 ? "" : undefined} />
        </span>
      ))}
    </span>
  );
}
