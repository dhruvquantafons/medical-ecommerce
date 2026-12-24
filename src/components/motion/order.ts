import type { CSSProperties } from "react";

/** Order of an item inside a Track, for the staggered .rise reveal. Usable from server and client. */
export const order = (i: number) => ({ "--i": i }) as CSSProperties;
