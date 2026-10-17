/** Supersampled render -> one output frame with STRAIGHT alpha, ready for any
 *  transparent video or image format.
 *
 *  Edges are antialiased by rendering at `ss` times the size and averaging.
 *  The average is taken in PREMULTIPLIED space and then unpremultiplied: an
 *  edge pixel half covered by #FF2E9A comes out #FF2E9A at alpha 128. Averaging
 *  straight RGB against the transparent black background instead gives
 *  #801749 at alpha 128 — the dark fringe that rings a logo on every overlay.
 *  PNG, ProRes 4444 and VP9-alpha all store straight alpha, so that is what
 *  this returns.
 *
 *  Input rows are bottom-up (as gl.readPixels returns them); output rows are
 *  top-down (as every image and video format stores them). */
export function resolveFrame(src: Uint8Array | Uint8ClampedArray, w: number, h: number, ss: number): Uint8ClampedArray {
  const W = w * ss;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const sy0 = (h - 1 - y) * ss; // bottom-up source block for top-down row y
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let j = 0; j < ss; j++) {
        let p = ((sy0 + j) * W + x * ss) * 4;
        for (let i = 0; i < ss; i++, p += 4) {
          const al = src[p + 3];
          r += src[p] * al;
          g += src[p + 1] * al;
          b += src[p + 2] * al;
          a += al;
        }
      }
      const o = (y * w + x) * 4;
      if (a > 0) {
        out[o] = Math.round(r / a);
        out[o + 1] = Math.round(g / a);
        out[o + 2] = Math.round(b / a);
      }
      out[o + 3] = Math.round(a / (ss * ss));
    }
  }
  return out;
}

type RGB3 = readonly [number, number, number];

/** Flat backgrounds for a chroma-key export, for editors that drop alpha
 *  (CapCut on iPhone shows ProRes 4444 and HEVC-with-alpha on black). In order
 *  of preference: pure green keyed WORST around white and silver in our tests
 *  (2026-10-16), so magenta leads; green and blue cover logos that use it. */
export const KEY_COLOURS: { name: string; rgb: RGB3 }[] = [
  { name: "magenta", rgb: [255, 0, 255] },
  { name: "green", rgb: [0, 255, 0] },
  { name: "blue", rgb: [0, 0, 255] },
];

/** BT.709 Cb/Cr of 0..255 RGB: the plane a chroma keyer separates colours in. */
function chroma([r, g, b]: RGB3): [number, number] {
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return [(b - y) / 1.8556, (r - y) / 1.5748];
}

/** The key colour farthest in chroma from every logo colour. A later colour has
 *  to be clearly farther (20 of +-128) to beat an earlier one, so a white,
 *  black or grey logo, equally far from magenta and green, gets magenta. */
export function keyColourFor(hexes: string[]): { name: string; rgb: RGB3 } {
  const logo = hexes.map((h) => chroma([parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]));
  let best = KEY_COLOURS[0], bestD = -Infinity;
  for (const k of KEY_COLOURS) {
    const [kb, kr] = chroma(k.rgb);
    const d = Math.min(Infinity, ...logo.map(([b, r]) => Math.hypot(kb - b, kr - r)));
    if (d > bestD + 20) { best = k; bestD = d; }
  }
  return best;
}

/** A straight-alpha frame composited over a flat colour, for formats with no
 *  alpha: P = a*C + (1-a)*K on the stored values, once, before any chroma
 *  subsampling. Straight alpha is what makes this exact (resolveFrame). */
export function flattenOver(rgba: Uint8Array | Uint8ClampedArray, key: RGB3): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rgba.length);
  for (let p = 0; p < rgba.length; p += 4) {
    const a = rgba[p + 3] / 255;
    out[p] = rgba[p] * a + key[0] * (1 - a);
    out[p + 1] = rgba[p + 1] * a + key[1] * (1 - a);
    out[p + 2] = rgba[p + 2] * a + key[2] * (1 - a);
    out[p + 3] = 255;
  }
  return out;
}
