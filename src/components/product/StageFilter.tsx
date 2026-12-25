/**
 * Defines the filter behind .stage-photo (stage.css). Studio photos come on white, grey or pale blue
 * backdrops; this takes the colour out of pale areas only, so every pack stands on the same grey stage.
 * Strong colours, which is everything printed on a pack, are left alone. Render once per layout.
 */
export function StageFilter() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <filter id="stage-neutral" colorInterpolationFilters="sRGB">
        {/* Grey version, opaque only where red and blue are both high. */}
        <feColorMatrix values=".3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  3 0 3 0 -4" result="grey" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="grey" />
        </feMerge>
      </filter>
    </svg>
  );
}
