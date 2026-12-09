// Bar positions for a barcode that's always the same for the same text
export function makeBars(text) {
  let seed = 0
  for (const char of text) seed = (seed * 31 + char.charCodeAt(0)) >>> 0
  const next = () => {
    seed = (seed * 1103515245 + 12345) >>> 0
    return seed / 4294967296
  }

  const bars = []
  let y = 0
  while (y < 96) {
    const thick = 0.8 + Math.floor(next() * 3) * 0.9
    bars.push({ y, thick })
    y += thick + 0.9 + Math.floor(next() * 2) * 0.9
  }
  return bars
}
