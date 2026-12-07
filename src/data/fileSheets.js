/*
  The loose sheets of paper sticking out of each file.

  Every file gets its own little mess of pages — a different number of
  sheets, sticking out by different amounts, at different spots, at
  different tilts — so the stack looks natural. It's "random" but fixed
  per file (seeded by its position), so it looks the same on every visit.

  Measured on the file standing upright (closed), in % of its size:
    top / bottom – % of the file's height (negative = sticks out past it)
    left / right – % of the file's width  (negative = sticks out past it)
    rotate       – a small tilt in degrees
    shade        – paper colour

  The open file uses these as-is. The folder in the stack draws the same
  sheets turned sideways (the file's right edge is the folder's top edge),
  so when a file is pulled out its papers are already where they were.

  A project can set its own `sheets` in projects.js to override this.
*/

// Width ÷ height of a file (the pages are 0.74 as wide as they are tall)
export const FILE_ASPECT = 0.74

// Mixed paper: bright white, cream, a little aged
const PAPER_SHADES = ['#fbf6ec', '#fffdf8', '#f4ead6', '#f8f1e4', '#efe4cf']

// Small seeded random number generator (same seed → same numbers)
function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeSheets(index) {
  const random = seeded(index * 7919 + 13)
  const between = (min, max) => min + random() * (max - min)

  const count = 2 + Math.floor(random() * 3) // 2, 3 or 4 sheets
  const sheets = []

  for (let i = 0; i < count; i += 1) {
    // Where the sheet starts and ends along the file's height
    // (only a little past the top, so in the stack they stay inside the box)
    const top = random() < 0.35 ? between(-1.3, -0.4) : between(1, 22)
    const length = between(52, 96 - Math.max(top, 0))
    const bottom = Math.max(0.8, 100 - top - length)

    sheets.push({
      top: +top.toFixed(2),
      bottom: +bottom.toFixed(2),
      left: +between(2, 6).toFixed(2),
      right: -+between(0.6, 4.6).toFixed(2), // how far it sticks out
      rotate: +between(-1.6, 1.6).toFixed(2),
      shade: PAPER_SHADES[Math.floor(random() * PAPER_SHADES.length)]
    })
  }

  // Sheets that stick out further go underneath, so every edge shows
  return sheets.sort((a, b) => a.right - b.right)
}
