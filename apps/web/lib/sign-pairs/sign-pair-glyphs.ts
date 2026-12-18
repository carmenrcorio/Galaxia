/** Plain-text presentation for zodiac glyphs (avoid color emoji presentation). */
export function signPairGlyphText(glyph: string): string {
  return `${glyph}\uFE0E`;
}