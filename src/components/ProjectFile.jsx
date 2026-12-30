import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { animate, useReducedMotion } from 'motion/react'

import asset from '../asset'
import './ProjectFile.css'

/*
  An opened project file — the SAME file the whole way through.

  Open:
    1. It starts as an exact copy of the folder in the stack, placed right
       over it (same colour, same tab, same spot), lying sideways, with the
       folders in front still covering its lower part.
    2. It slides up out of the stack (its card comes with it).
    3. It comes forward and turns upright; the card tucks inside.
    4. The cover opens like a book.
  Pages are loose sheets: each one lifts and flips over onto the other pile.
  Close (click outside / Esc): the cover shuts on whatever page you're on,
  carrying the left-hand pile with it, and the file goes back the same way
  it came.

  Wide screens show a two-page spread; narrow screens one page at a time.
  Everything that moves is a transform or opacity, so it stays smooth.
*/

const PAPER_EASE = [0.65, 0, 0.35, 1]
const SETTLE_EASE = [0.22, 1, 0.36, 1]
const SINGLE_PAGE_QUERY = '(max-width: 760px)'

// Small resting tilts, so the loose sheets never line up perfectly
const TILTS = [0.6, -0.5, 0.9, -0.3, 0.4, -0.8]
const tiltRight = (i) => TILTS[i % TILTS.length]
const tiltLeft = (i) => -TILTS[(i + 2) % TILTS.length]

// The folder tab outline (same as the stack's), viewBox 260 x 62
const TAB_PATH = [
  ['M', 0, 62], ['L', 0, 60],
  ['C', 20, 60, 28, 54, 34, 42], ['L', 46, 16], ['C', 51, 5, 58, 0, 70, 0],
  ['L', 190, 0], ['C', 202, 0, 209, 5, 214, 16], ['L', 226, 42],
  ['C', 232, 54, 240, 60, 260, 60], ['L', 260, 62]
]

function useSinglePage() {
  const [single, setSingle] = useState(
    () => window.matchMedia(SINGLE_PAGE_QUERY).matches
  )
  useEffect(() => {
    const media = window.matchMedia(SINGLE_PAGE_QUERY)
    const update = () => setSingle(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return single
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/* ---------- clip-path that keeps the file "behind" the folders in front ----------
   Everything above the front folders' line is shown; below it is hidden,
   except where shapes in front (the next tab, cards) need holes cut out
   so they stay on top. `drop` moves the whole mask down to reveal. */

// Keep only the part of a (convex) shape that's above the line
function clipAbove(points, line) {
  const out = []
  for (let k = 0; k < points.length; k += 1) {
    const a = points[k]
    const b = points[(k + 1) % points.length]
    const aIn = a[1] <= line
    const bIn = b[1] <= line
    if (aIn) out.push(a)
    if (aIn !== bIn) {
      const f = (line - a[1]) / (b[1] - a[1])
      out.push([a[0] + f * (b[0] - a[0]), line])
    }
  }
  return out
}

function maskPath(geo, drop) {
  if (!geo.line) return 'none'
  const big = 20000
  let d = `M${-big} ${-big} H${big} V${geo.line + drop} H${-big} Z`

  for (const hole of geo.holes) {
    if (hole.type === 'tab') {
      const { x, y, w, h } = hole
      const px = (v) => (x + (v * w) / 260).toFixed(1)
      const py = (v) => (y + (Math.min(v, 62) * h) / 62 + drop).toFixed(1)
      d += ' ' + TAB_PATH.map(([cmd, ...n]) => {
        const pts = []
        for (let k = 0; k < n.length; k += 2) pts.push(`${px(n[k])} ${py(n[k + 1])}`)
        return cmd + pts.join(' ')
      }).join(' ') + ' Z'
    } else {
      const points = clipAbove(hole.points, geo.line)
      if (points.length < 3) continue
      d += ' M' + points.map(([px, py]) => `${px.toFixed(1)} ${(py + drop).toFixed(1)}`).join(' L') + ' Z'
    }
  }
  return `path(evenodd, '${d}')`
}

/* ---------- pieces of paper ---------- */

function ClipWire({ className }) {
  return (
    <svg className={className} viewBox="0 0 30 90" aria-hidden="true">
      <path
        d="M9 26 V70 a7 7 0 0 0 14 0 V12 a10 10 0 0 0 -20 0 V64"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Photo held to the top edge of the folder by a paper clip
function ClippedPhoto({ project, onZoom }) {
  // Screenshots: printed out and clipped straight onto the folder,
  // overlapping a little, each with its own paper clip. Hover lifts and
  // straightens one (its clip comes with it); a click shows it enlarged.
  if (project.photos?.length) {
    return (
      <div className="file-shots">
        {project.photos.slice(0, 2).map((src, i) => {
          const alt = project.photoAlts?.[i] ?? ''
          return (
            <figure key={src} className={`file-shot file-shot--${i + 1}`}>
              <button
                type="button"
                className="file-shot-print"
                aria-label={`Enlarge screenshot${alt ? `: ${alt}` : ''}`}
                aria-haspopup="dialog"
                onClick={(event) => onZoom?.(event, { src, alt })}
              >
                <img src={asset(src)} alt="" draggable={false} />
              </button>
              <ClipWire className="file-clip file-shot-clip" />
            </figure>
          )
        })}
      </div>
    )
  }

  return (
    <figure className="file-photo">
      <div className="file-photo-picture">
        {project.image ? (
          <img src={asset(project.image)} alt="" draggable={false} />
        ) : (
          <span className="file-photo-placeholder">project image</span>
        )}
      </div>
      {project.caption && <figcaption className="file-photo-caption">{project.caption}</figcaption>}
      <ClipWire className="file-clip" />
    </figure>
  )
}

function StickyNote({ text, variant }) {
  // A note written as a list: first line on top, "- " lines as bullets
  if (variant === 'list') {
    const [heading, ...lines] = text.split('\n')
    return (
      <div className="file-sticky file-sticky--list">
        <span className="file-sticky-tape" aria-hidden="true" />
        <p className="file-sticky-heading">{heading}</p>
        <ul>
          {lines.map((line) => (
            <li key={line}>{line.replace(/^-\s*/, '')}</li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <p className={`file-sticky${variant ? ` file-sticky--${variant}` : ''}`}>
      <span className="file-sticky-tape" aria-hidden="true" />
      {text}
    </p>
  )
}

// Inside of the cover (left on wide screens, first sheet on phones)
function Intro({ project, onZoom }) {
  return (
    <div className="file-intro">
      <ClippedPhoto project={project} onZoom={onZoom} />
      <StickyNote text={project.note} variant={project.noteStyle} />
    </div>
  )
}

// "Parents needed **context**" → Parents needed <strong>context</strong>
function Marked({ text }) {
  return text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))
}

// Little line icons for the feature list
function FeatureIcon({ name }) {
  const shapes = {
    chat: <path d="M5 11.5a7 6.5 0 1 1 3.6 5.7L5 18.5l1-3.4A6.2 6.2 0 0 1 5 11.5Z" />,
    shield: (
      <>
        <path d="M12 3.5 19 6v5.5c0 4.2-3 7.4-7 9-4-1.6-7-4.8-7-9V6Z" />
        <path d="m8.8 12 2.2 2.2 4.2-4.4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
    grid: (
      <>
        <circle cx="8" cy="8" r="3" />
        <circle cx="16" cy="8" r="3" />
        <circle cx="8" cy="16" r="3" />
        <circle cx="16" cy="16" r="3" />
      </>
    ),
    clipboard: (
      <>
        <path d="M9 5H7a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 7 20h10a1.5 1.5 0 0 0 1.5-1.5v-12A1.5 1.5 0 0 0 17 5h-2" />
        <rect x="9" y="3.5" width="6" height="3" rx="1" />
        <path d="m9.5 16 1-3 4-4 2 2-4 4Z" />
      </>
    ),
    pin: (
      <>
        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {shapes[name] ?? shapes.chat}
    </svg>
  )
}

// "4 in 11" → 4 <small>in</small> 11
function StatValue({ value }) {
  const parts = String(value).split(/ (in|of) /)
  if (parts.length !== 3) return value
  return (
    <>
      {parts[0]}
      <small> {parts[1]} </small>
      {parts[2]}
    </>
  )
}

// An up arrow drawn in green marker: "increased"
function MarkerArrow() {
  return (
    <svg className="file-stat-rise" viewBox="0 0 20 34" aria-hidden="true">
      <path d="M10.4 31.5c-.3-6.8-.1-15.6.3-26.6" />
      <path d="M3.2 12.6c2.6-2.9 4.6-5.6 7.3-9.1 2 3 4 5.9 6.6 8.6" />
    </svg>
  )
}

function Stats({ stats }) {
  // With units, each number reads as a ledger row: "8/11 families ↑ communication"
  const ledger = stats.some((stat) => stat.unit)

  return (
    <dl className={`file-stats${ledger ? ' file-stats--annotated' : ''}`}>
      {stats.map((stat) => {
        const wide = stat.wide ? ' file-stat--wide' : ''
        if (!ledger) {
          return (
            <div key={stat.value} className={`file-stat${wide}`}>
              <dt>
                <StatValue value={stat.value} />
              </dt>
              <dd>{stat.label}</dd>
            </div>
          )
        }
        return (
          <div key={stat.value} className={`file-stat${wide}`}>
            <dt>
              <span className="file-stat-num">
                <StatValue value={stat.value} />
              </span>
              {stat.unit && <span className="file-stat-unit"> {stat.unit}</span>}
            </dt>
            <dd className={stat.rise ? 'file-stat-label file-stat-label--rise' : 'file-stat-label'}>
              {stat.rise && <MarkerArrow />}
              <span>
                {stat.rise && <span className="sr-only">increased </span>}
                {stat.label}
                {stat.sub && <span className="file-stat-sub">{stat.sub}</span>}
              </span>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

// A matte-gold bulldog clip, drawn lying on its side: the tab (with its
// hole) points left, out of the file; the jaw grips the paper's edge
function BulldogClip() {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="file-clip-gold" viewBox="0 0 70 100" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-jaw`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e9cf" />
          <stop offset="0.35" stopColor="#e2d2a8" />
          <stop offset="0.75" stopColor="#cdb98a" />
          <stop offset="1" stopColor="#b29d6e" />
        </linearGradient>
        <linearGradient id={`${id}-tab`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9b584" />
          <stop offset="0.3" stopColor="#ede1bf" />
          <stop offset="0.65" stopColor="#dccb9f" />
          <stop offset="1" stopColor="#bba676" />
        </linearGradient>
        <mask id={`${id}-hole`}>
          <rect width="100" height="70" fill="#fff" />
          <circle cx="50" cy="12.5" r="5.2" fill="#000" />
        </mask>
      </defs>
      {/* drawn upright (100 x 70), then turned onto its side */}
      <g transform="translate(0 100) rotate(-90)">
        <g mask={`url(#${id}-hole)`}>
          <path
            fill={`url(#${id}-tab)`}
            d="M28 44 L28 33 C28 28 32 25 37 24 L37 13 C37 5 43 1 50 1 C57 1 63 5 63 13 L63 24 C68 25 72 28 72 33 L72 44 Z"
          />
          <circle cx="50" cy="12.5" r="6.4" fill="none" stroke="rgba(120, 100, 60, 0.35)" strokeWidth="1" />
        </g>
        {/* hinge pins */}
        <rect x="23.5" y="29" width="5.5" height="6.5" rx="1.6" fill="#b8a372" />
        <rect x="71" y="29" width="5.5" height="6.5" rx="1.6" fill="#b8a372" />
        {/* the jaw */}
        <path
          fill={`url(#${id}-jaw)`}
          d="M4 47 C4 42 7 39.5 12 39.5 L88 39.5 C93 39.5 96 42 96 47 L96 60 C96 63 94 65 91 65 L9 65 C6 65 4 63 4 60 Z"
        />
        <path d="M7 58.5 L93 58.5" stroke="rgba(110, 90, 50, 0.35)" strokeWidth="1" />
        <path d="M10 43 L90 43" stroke="rgba(255, 255, 255, 0.55)" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  )
}

// A long strip of ruled notepaper, clipped at the file's left edge with a
// gold bulldog clip and hanging a little crooked, the way a real note does.
function ClippedStrip({ strip }) {
  return (
    <div className="file-strip">
      <div className="file-strip-sheet">
        <p className="file-strip-title">{strip.title}</p>
        {strip.groups.map((group) => (
          <div key={group.label} className="file-strip-group">
            <p className="file-strip-label">{group.label}</p>
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <span className="file-strip-clip" aria-hidden="true">
        <BulldogClip />
      </span>
    </div>
  )
}

// A photo taped onto the page
function TapedPhoto({ image }) {
  return (
    <figure className="file-page-photo">
      <img src={asset(image.src)} alt={image.alt ?? ''} draggable={false} />
      <span className="file-page-photo-tape" aria-hidden="true" />
    </figure>
  )
}

function fraction(value) {
  const [a, b] = String(value).split('/').map(Number)
  return b ? Math.min(1, a / b) : 1
}

/* ---------- drawn pieces for "blocks" pages ---------- */

// Little phone mock-ups for the feature list
function PhoneArt({ art }) {
  const screens = {
    timer: (
      <>
        <rect x="5" y="5" width="30" height="60" rx="5" fill="#f6d6d6" />
        <rect x="8" y="14" width="24" height="24" rx="3" fill="#fffaf5" />
        <text x="20" y="25" textAnchor="middle" fontSize="6.4" fontWeight="700" fill="#54110f">29:55</text>
        <rect x="11" y="29" width="18" height="1.6" rx="0.8" fill="#54110f" />
        <rect x="11" y="33" width="18" height="2.6" rx="1.3" fill="#f39fa9" opacity="0.6" />
      </>
    ),
    dashboard: (
      <>
        <rect x="5" y="5" width="30" height="60" rx="5" fill="#f7e4d7" />
        <rect x="8" y="10" width="24" height="15" rx="2.5" fill="#fffaf5" />
        <g fill="#54110f">
          <rect x="11" y="18" width="2.4" height="5" rx="0.6" />
          <rect x="15" y="14" width="2.4" height="9" rx="0.6" />
          <rect x="19" y="16" width="2.4" height="7" rx="0.6" />
          <rect x="23" y="12.5" width="2.4" height="10.5" rx="0.6" />
          <rect x="27" y="17" width="2.4" height="6" rx="0.6" />
        </g>
        <rect x="8" y="28" width="11" height="10" rx="2" fill="#fffaf5" />
        <rect x="21" y="28" width="11" height="10" rx="2" fill="#fffaf5" />
        <rect x="8" y="41" width="24" height="13" rx="2" fill="#f39fa9" opacity="0.75" />
      </>
    ),
    nudge: (
      <>
        <rect x="5" y="5" width="30" height="60" rx="5" fill="#efd8cc" />
        <rect x="9" y="14" width="18" height="1.8" rx="0.9" fill="#30160f" opacity="0.6" />
        <rect x="9" y="18" width="20" height="1.8" rx="0.9" fill="#30160f" opacity="0.6" />
        <rect x="9" y="22" width="12" height="1.8" rx="0.9" fill="#30160f" opacity="0.6" />
        <rect x="9" y="30" width="22" height="11" rx="3" fill="#fffaf5" />
        <rect x="19" y="46" width="12" height="4" rx="2" fill="#54110f" />
      </>
    )
  }
  return (
    <svg className="file-phone-art" viewBox="0 0 40 70" aria-hidden="true">
      <rect x="1" y="1" width="38" height="68" rx="8" fill="#30160f" />
      {screens[art] ?? screens.timer}
    </svg>
  )
}

// Many paper sketches → one prototype
function Sketches({ from, to }) {
  const sheet = (x, r, accent) => (
    <g key={x} transform={`translate(${x} 10) rotate(${r} 17 22)`}>
      <rect width="34" height="44" fill="#fffaf5" stroke="#30160f" strokeOpacity="0.35" strokeWidth="0.6" />
      <path d="M5 7h18M5 11h12" stroke={accent} strokeWidth="1.1" />
      <rect x="5" y="16" width="24" height="10" fill="none" stroke={accent} strokeWidth="1.1" />
      <rect x="5" y="29" width="10" height="9" fill="none" stroke={accent} strokeWidth="1.1" />
      <rect x="18" y="29" width="11" height="9" fill="none" stroke={accent} strokeWidth="1.1" />
    </g>
  )
  return (
    <svg className="file-sketches" viewBox="0 0 200 74" role="img" aria-label={`${from} turned into ${to}`}>
      {sheet(2, -4, '#54110f')}
      {sheet(24, 3, '#c97f88')}
      {sheet(46, -2, '#54110f')}
      {sheet(68, 4, '#c97f88')}
      <path d="M112 34h20m-5 -4 5 4 -5 4" fill="none" stroke="#30160f" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(142 6)">
        <rect width="52" height="54" fill="#fffaf5" stroke="#30160f" strokeOpacity="0.5" strokeWidth="0.8" />
        <g fill="none" stroke="#54110f" strokeWidth="1">
          <rect x="5" y="5" width="42" height="11" />
          <rect x="5" y="20" width="19.5" height="12" />
          <rect x="27.5" y="20" width="19.5" height="12" />
          <rect x="5" y="36" width="42" height="13" />
        </g>
      </g>
      <text x="56" y="71" textAnchor="middle">{from}</text>
      <text x="168" y="71" textAnchor="middle">{to}</text>
    </svg>
  )
}

// Framework on top, platforms in the middle, backend underneath
function Stack({ top, middle, bottom }) {
  const w = 200
  const boxW = 58
  const gap = (w - boxW * middle.length) / (middle.length + 1)
  const xs = middle.map((_, i) => gap + i * (boxW + gap))
  const mids = xs.map((x) => x + boxW / 2)
  return (
    <svg className="file-stack" viewBox="0 0 200 80" role="img" aria-label={`${top} → ${middle.join(', ')} → ${bottom}`}>
      <g fill="none" stroke="#30160f" strokeOpacity="0.45" strokeWidth="0.8">
        <path d={`M100 19V24M${mids[0]} 24H${mids[mids.length - 1]}${mids.map((m) => `M${m} 24V30`).join('')}`} />
        <path d={`${mids.map((m) => `M${m} 48V54`).join('')}M${mids[0]} 54H${mids[mids.length - 1]}M100 54V60`} />
      </g>
      <rect x="55" y="1" width="90" height="18" rx="3" fill="#f6d6d6" stroke="#30160f" strokeOpacity="0.35" strokeWidth="0.7" />
      <text x="100" y="12.5" textAnchor="middle" fontWeight="700">{top}</text>
      {middle.map((name, i) => (
        <g key={name}>
          <rect x={xs[i]} y="30" width={boxW} height="18" rx="3" fill="#fffaf5" stroke="#30160f" strokeOpacity="0.35" strokeWidth="0.7" />
          <text x={mids[i]} y="41.5" textAnchor="middle">{name}</text>
        </g>
      ))}
      <rect x="45" y="60" width="110" height="18" rx="3" fill="#54110f" />
      <text x="100" y="71.5" textAnchor="middle" fontWeight="700" fill="#f7e4d7">{bottom}</text>
    </svg>
  )
}

function Block({ block }) {
  switch (block.type) {
    case 'text':
      return (
        <p className="file-page-text">
          <Marked text={block.text} />
        </p>
      )
    case 'rule':
      return <hr className="file-rule" />
    case 'tagline':
      return <p className="file-page-tagline">{block.text}</p>
    case 'facts':
      return (
        <dl className="file-facts">
          {block.items.map(([name, value]) => (
            <div key={name}>
              <dt>{name}:</dt> <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )
    case 'flow':
      return (
        <div className="file-flow">
          {block.label && <p className="file-flow-label">{block.label}</p>}
          <ol>
            {block.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      )
    case 'features':
      return (
        <ul className="file-features">
          {block.items.map((feature) => (
            <li key={feature.title}>
              <span className="file-feature-icon">
                <FeatureIcon name={feature.icon} />
              </span>
              <span>
                <strong>{feature.title}</strong>
                <span className="file-feature-text">{feature.text}</span>
              </span>
            </li>
          ))}
        </ul>
      )
    case 'subheading':
      return <h4 className="file-page-subheading">{block.text}</h4>
    case 'stats':
      return (
        <dl className="file-stats file-stats--row" style={{ gridTemplateColumns: `repeat(${block.items.length}, 1fr)` }}>
          {block.items.map((stat) => (
            <div key={stat.label} className="file-stat">
              <dt>{stat.value}</dt>
              <dd>{stat.label}</dd>
            </div>
          ))}
        </dl>
      )
    case 'equation':
      return (
        <div className="file-equation">
          {block.parts.map((part, i) => (
            <div key={part.label}>
              {i > 0 && <p className="file-equation-op" aria-hidden="true">+</p>}
              <p className="file-equation-label">{part.label}</p>
              <p className="file-equation-text">{part.text}</p>
            </div>
          ))}
          <p className="file-equation-op" aria-hidden="true">↓</p>
          <p className="file-equation-result">{block.result}</p>
        </div>
      )
    case 'sketches':
      return <Sketches from={block.from} to={block.to} />
    case 'phones':
      return (
        <ul className="file-phones">
          {block.items.map((item) => (
            <li key={item.title}>
              <PhoneArt art={item.art} />
              <span>
                <strong>{item.title}</strong>
                <span className="file-feature-text">{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
      )
    case 'stack':
      return <Stack top={block.top} middle={block.middle} bottom={block.bottom} />
    case 'points':
      return (
        <ul className="file-points">
          {block.items.map((point) => (
            <li key={point}>
              <Marked text={point} />
            </li>
          ))}
        </ul>
      )
    case 'percents':
      return (
        <ul className="file-percents">
          {block.items.map((item) => {
            // 60 → "60%"; "4.83/5" stays as written and fills 4.83 out of 5
            const rating = typeof item.value === 'string'
            const filled = rating ? fraction(item.value) * 100 : item.value
            return (
              <li key={item.label}>
                <span className="file-percent-label">{item.label}</span>
                <span className="file-percent-value">{rating ? item.value : `${item.value}%`}</span>
                <span className="file-bar-track" aria-hidden="true">
                  <span style={{ width: `${filled}%` }} />
                </span>
              </li>
            )
          })}
        </ul>
      )
    case 'quote':
      return (
        <blockquote className="file-quote file-quote--note">
          <p>“{block.text}”</p>
          <footer>— {block.by}</footer>
        </blockquote>
      )
    case 'callout':
      return <p className="file-callout">{block.text}</p>
    default:
      return null
  }
}

// "page 2 / 5" along the bottom, or (project.pageNumbers: 'top') just the
// number in the page's outer top corner: right on a right-hand page, left
// on a left-hand one
function PageNumber({ number, total, project, side, at }) {
  const top = project.pageNumbers === 'top'
  if (top !== (at === 'top')) return null
  if (top) {
    return (
      <p className={`file-page-number file-page-number--top file-page-number--${side}`}>
        <span className="sr-only">page </span>
        {number}
      </p>
    )
  }
  return (
    <p className="file-page-number">
      page {number} / {total}
    </p>
  )
}

function Kicker({ page, number }) {
  if (page.kicker === false) return null
  return (
    <p className="file-page-kicker">
      {String(number).padStart(2, '0')} — {page.label}
    </p>
  )
}

function Page({ page, number, total, project, guard, side = 'right' }) {
  const numbers = { number, total, project, side }
  if (page.blocks) {
    return (
      <article className="file-page-content file-page-content--rich file-page-content--blocks">
        <PageNumber {...numbers} at="top" />
        <Kicker page={page} number={number} />
        <h3 className="file-page-title">{page.title ?? project.title}</h3>
        {page.blocks.map((block, i) => (
          <Block key={i} block={block} />
        ))}
        <footer className="file-page-foot">
          {page.skills && <p className="file-skills">{page.skills.join(' · ')}</p>}
          <PageNumber {...numbers} at="bottom" />
        </footer>
      </article>
    )
  }

  const rich = page.stats || page.facts || page.image || page.features || page.bars || page.findings || page.strip
  // On a page with a clipped strip these sit in the column beside it
  const findings = (
    <>
      {page.subheading && <h4 className="file-page-subheading">{page.subheading}</h4>}
      {page.points && (
        <ul
          className={`file-points${
            // all labelled ({ label, text }): set side by side to compare
            page.points.every((point) => typeof point === 'object') ? ' file-points--compare' : ''
          }`}
        >
          {page.points.map((point) =>
            typeof point === 'string' ? (
              <li key={point}>
                <Marked text={point} />
              </li>
            ) : (
              // { label: 'Parents', text: '…' }: the label on its own line
              <li key={point.label} className="file-point--labelled">
                <strong className="file-point-label">{point.label}</strong>
                <span className="file-point-text">{point.text}</span>
              </li>
            )
          )}
        </ul>
      )}
    </>
  )
  const facts = page.facts && (
    <dl className="file-facts">
      {page.facts.map(([name, value]) => (
        <div key={name}>
          <dt>{name}:</dt> <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )

  return (
    <article className={`file-page-content${rich ? ' file-page-content--rich' : ''}`}>
      <PageNumber {...numbers} at="top" />
      <Kicker page={page} number={number} />
      <h3 className="file-page-title">{page.title ?? project.title}</h3>
      {page.tagline && <p className="file-page-tagline">{page.tagline}</p>}
      {(page.text ?? []).map((paragraph, i) => (
        <p key={i} className="file-page-text">
          <Marked text={paragraph} />
        </p>
      ))}

      {/* Numbers + photo side by side, or numbers on their own; with a
          clipped strip, the strip hangs where the numbers would be */}
      {page.image && page.strip && !page.stats ? (
        // the strip on the left; the photo, findings and methods beside it
        <div className="file-page-row file-page-row--strip">
          <div className="file-strip-spot">
            <ClippedStrip strip={page.strip} />
          </div>
          <div className="file-strip-side">
            <TapedPhoto image={page.image} />
            {findings}
            {facts}
          </div>
        </div>
      ) : page.image && page.stats ? (
        <div className="file-page-row">
          <Stats stats={page.stats} />
          <TapedPhoto image={page.image} />
        </div>
      ) : (
        <>
          {page.stats && <Stats stats={page.stats} />}
          {page.statsSource && (
            // Each "·" part stays on one line, so "post-study" never splits
            <p className="file-stats-source">
              {page.statsSource.split(' · ').map((part, i) => (
                <span key={part}>
                  {i > 0 && ' · '}
                  <span className="file-stats-source-part">{part}</span>
                </span>
              ))}
            </p>
          )}
          {page.image && <TapedPhoto image={page.image} />}
        </>
      )}

      {!page.strip && findings}

      {page.features && (
        <ul className="file-features">
          {page.features.map((feature) => (
            <li key={feature.title}>
              <span className="file-feature-icon">
                <FeatureIcon name={feature.icon} />
              </span>
              <span>
                <strong>{feature.title}</strong>
                <span className="file-feature-text">{feature.text}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {page.bars && (
        <ul className="file-bars">
          {page.bars.map((bar) => (
            <li key={bar.label}>
              <span className="file-bar-value">
                {bar.value} <small>{bar.unit}</small>
              </span>
              <span className="file-bar-track" aria-hidden="true">
                <span style={{ width: `${fraction(bar.value) * 100}%` }} />
              </span>
              <span className="file-bar-label">{bar.label}</span>
            </li>
          ))}
        </ul>
      )}

      {page.findings && (
        <ul className="file-findings">
          {page.findings.map((finding) => (
            <li key={finding.action}>
              <span className="file-finding-value">{finding.value}</span>
              <span>
                <span className="file-finding-context">{finding.context}</span>
                <strong>{finding.action}</strong>
              </span>
            </li>
          ))}
        </ul>
      )}

      {page.closing && (
        <p className="file-page-closing">
          <Marked text={page.closing} />
        </p>
      )}

      {page.quote && (
        <blockquote className="file-quote">
          <p>“{page.quote.text}”</p>
          <footer>— {page.quote.by}</footer>
        </blockquote>
      )}

      {page.callout && <p className="file-callout">{page.callout}</p>}

      {!page.strip && facts}

      <footer className="file-page-foot">
        {page.skills && <p className="file-skills">{page.skills.join(' · ')}</p>}
        <PageNumber {...numbers} at="bottom" />
      </footer>
    </article>
  )
}

function BlankBack() {
  return <div className="file-page-blank" />
}

/* ---------- the file ---------- */

export default function ProjectFile({ project, measure, cardEl, onReady, onClosed }) {
  const single = useSinglePage()
  const reduceMotion = useReducedMotion()
  const t = (seconds) => (reduceMotion ? 0 : seconds)

  const overlayRef = useRef(null)
  const backdropRef = useRef(null)
  const stageRef = useRef(null)
  const bookRef = useRef(null)
  const rightRef = useRef(null)
  const coverRef = useRef(null)
  const coverTextRef = useRef(null)
  const leafRefs = useRef([])

  const phase = useRef('opening') // opening | open | closing
  const flipped = useRef(0)
  const lift = useRef(300) // z-index for whatever is moving right now
  const started = useRef(false)
  const swipe = useRef({ x: 0, used: false })
  const [isOpen, setIsOpen] = useState(false)

  // A screenshot shown enlarged: { src, alt, from } (from = what to refocus)
  const [zoom, setZoom] = useState(null)
  const zoomRef = useRef(null)

  // True (once) if the tap that just ended was really a swipe: the swipe
  // already turned the page, so the tap shouldn't also do something
  function wasSwipe() {
    if (!swipe.current.used) return false
    swipe.current.used = false
    return true
  }

  function openZoom(event, shot) {
    event.stopPropagation()
    if (wasSwipe() || phase.current !== 'open') return
    setZoom({ ...shot, from: event.currentTarget })
  }

  function closeZoom() {
    const from = zoom?.from
    setZoom(null)
    from?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (zoom) zoomRef.current?.focus({ preventScroll: true })
  }, [zoom])

  // Tab size/position on the file, matched to the stack tab (set on open)
  const [tab, setTab] = useState(null)

  // What's printed on each leaf
  const pages = project.pages
  const total = pages.length
  const leaves = []
  if (single) {
    leaves.push({ front: <Intro project={project} onZoom={openZoom} />, back: <BlankBack />, intro: true })
    pages.forEach((page, i) =>
      leaves.push({
        front: <Page page={page} number={i + 1} total={total} project={project} guard={wasSwipe} />,
        back: <BlankBack />
      })
    )
  } else {
    for (let i = 0; i < total; i += 2) {
      leaves.push({
        front: <Page page={pages[i]} number={i + 1} total={total} project={project} guard={wasSwipe} />,
        back: pages[i + 1] ? (
          <Page page={pages[i + 1]} number={i + 2} total={total} project={project} guard={wasSwipe} side="left" />
        ) : (
          <BlankBack />
        )
      })
    }
  }

  /* ----- stacking order ----- */

  function restingZ(i) {
    return i < flipped.current ? 200 + i : 100 - i
  }

  function shades(el) {
    return [...el.querySelectorAll('.file-face-shade')]
  }

  /* ----- geometry ----- */

  // Sizes of the closed file when upright and centred
  function bookSize() {
    const book = bookRef.current
    const width = book.offsetWidth
    return {
      pageW: single ? width : width / 2,
      pageH: book.offsetHeight,
      closedX: single ? 0 : -width / 4
    }
  }

  // A sideways pose whose top edge (tab excluded) is at `top`
  function sidewaysPose(size, top, scale) {
    const vh = window.innerHeight
    return {
      x: size.closedX,
      y: top + (size.pageW * scale) / 2 - vh / 2,
      rotate: -90,
      scale
    }
  }

  // Lying sideways exactly over its folder in the stack
  function stackPose(geo, size) {
    return sidewaysPose(size, geo.top + geo.tab.height, geo.width / size.pageH)
  }

  // Pulled up out of the stack: high on the screen and small enough that
  // it's completely clear of the folders in front (so nothing has to be
  // cut out of it any more)
  function pulledPose(geo, size) {
    const vh = window.innerHeight
    const top = vh * 0.08
    const room = geo.line ? geo.line - 14 - top : Infinity
    const scale = Math.max(0.3, Math.min(1, room / size.pageW))
    return sidewaysPose(size, top, scale)
  }

  function clearMask() {
    stageRef.current.style.clipPath = 'none'
    stageRef.current.style.webkitClipPath = 'none'
  }

  /* ----- page flips (loose sheets) ----- */

  async function flipLeaf(i, forward, duration = 0.85) {
    const leaf = leafRefs.current[i]
    if (!leaf) return
    leaf.style.visibility = 'visible'
    leaf.style.zIndex = ++lift.current
    await Promise.all([
      animate(
        leaf,
        {
          rotateY: forward ? -180 : 0,
          rotate: forward ? tiltLeft(i) : tiltRight(i),
          z: [0, 70, 0]
        },
        { duration: t(duration), ease: PAPER_EASE }
      ),
      ...shades(leaf).map((shade) =>
        animate(shade, { opacity: [0, 0.22, 0] }, { duration: t(duration) })
      )
    ])
    leaf.style.zIndex = restingZ(i)
    // On phones a turned page would hang off the left edge, so it's hidden
    if (single && i < flipped.current) leaf.style.visibility = 'hidden'
  }

  function next() {
    if (phase.current !== 'open' || flipped.current >= leaves.length) return
    const i = flipped.current
    flipped.current += 1
    flipLeaf(i, true)
  }

  function previous() {
    if (phase.current !== 'open' || flipped.current <= 0) return
    flipped.current -= 1
    flipLeaf(flipped.current, false)
  }

  /* ----- mask helpers ----- */

  function setMask(geo, drop) {
    const value = maskPath(geo, drop)
    stageRef.current.style.clipPath = value
    stageRef.current.style.webkitClipPath = value
  }

  /* ----- open ----- */

  useLayoutEffect(() => {
    if (started.current) return
    started.current = true

    const geo = measure()
    const size = bookSize()
    const s = geo.width / size.pageH

    // Tab on the file: same place, length, thickness and lettering as the
    // stack tab, in the file's own (unscaled) units
    setTab({
      start: geo.tab.left / s,
      length: geo.tab.width / s,
      thick: geo.tab.height / s,
      font: geo.labelFont / s
    })

    // Everything starts exactly over the folder in the stack
    animate(bookRef.current, stackPose(geo, size), { duration: 0 })
    animate(backdropRef.current, { opacity: 0 }, { duration: 0 })
    animate(coverTextRef.current, { opacity: 0 }, { duration: 0 })
    setMask(geo, 0)
    // Stay invisible until the pose above has been applied, then take
    // over from the folder in the stack
    stageRef.current.style.visibility = 'hidden'
    leafRefs.current.forEach((leaf, i) => {
      if (!leaf) return
      leaf.style.zIndex = restingZ(i)
      animate(leaf, { rotate: tiltRight(i) }, { duration: 0 })
    })
    coverRef.current.style.zIndex = 400

    async function open() {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      stageRef.current.style.visibility = 'visible'
      onReady()

      // 1. Slide up out of the stack (the folders in front still cover
      //    its lower part); its card rises with it and slips inside
      const pulled = pulledPose(geo, size)
      const rise = geo.top + geo.tab.height - window.innerHeight * 0.08
      await Promise.all([
        animate(bookRef.current, pulled, { duration: t(0.75), ease: [0.45, 0, 0.25, 1] }),
        cardEl &&
          animate(
            cardEl,
            { y: -rise * 0.8, opacity: [1, 1, 0] },
            { duration: t(0.75), ease: [0.45, 0, 0.25, 1] }
          )
      ])

      // 2. Clear of the stack: come forward and turn upright
      clearMask()
      await Promise.all([
        animate(
          bookRef.current,
          { x: size.closedX, y: 0, rotate: 0, scale: 1 },
          { duration: t(0.95), ease: SETTLE_EASE }
        ),
        animate(backdropRef.current, { opacity: 1 }, { duration: t(0.6) }),
        animate(coverTextRef.current, { opacity: 1 }, { duration: t(0.4), delay: t(0.4) })
      ])

      await wait(reduceMotion ? 0 : 180)

      // 3. Open the cover
      const cover = coverRef.current
      cover.style.zIndex = 500
      await Promise.all([
        animate(cover, { rotateY: -180 }, { duration: t(1.15), ease: PAPER_EASE }),
        ...shades(cover).map((shade) =>
          animate(shade, { opacity: [0, 0.3, 0] }, { duration: t(1.15) })
        ),
        animate(bookRef.current, { x: 0 }, { duration: t(1.15), ease: PAPER_EASE })
      ])
      cover.style.zIndex = 150
      if (single) cover.style.visibility = 'hidden'

      phase.current = 'open'
      setIsOpen(true)
    }
    open()
    // Runs once on mount; the guard above covers React's double-run in dev
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ----- close: shut on the current page, then go back ----- */

  async function close() {
    if (phase.current !== 'open') return
    phase.current = 'closing'
    setIsOpen(false)

    const size = bookSize()
    const cover = coverRef.current
    const carried = flipped.current // sheets lying on the left pile
    const duration = t(0.95)

    // 1. The cover swings shut, carrying the left-hand pile with it
    cover.style.visibility = 'visible'
    for (let i = 0; i < carried; i += 1) {
      leafRefs.current[i].style.visibility = 'visible'
    }
    // Left side: pile on top of the cover. Past halfway, it lands on the
    // right upside-down: cover on top, then the carried sheets.
    setTimeout(() => {
      cover.style.zIndex = 600
      for (let i = 0; i < carried; i += 1) {
        leafRefs.current[i].style.zIndex = 590 - i
      }
    }, duration * 500)

    await Promise.all([
      animate(cover, { rotateY: 0 }, { duration, ease: PAPER_EASE }),
      ...shades(cover).map((shade) =>
        animate(shade, { opacity: [0, 0.3, 0] }, { duration })
      ),
      ...Array.from({ length: carried }, (_, i) =>
        animate(leafRefs.current[i], { rotateY: 0 }, { duration, ease: PAPER_EASE })
      ),
      animate(bookRef.current, { x: size.closedX }, { duration, ease: PAPER_EASE })
    ])

    // 2. Turn sideways, high above its slot in the stack
    const geo = measure()
    await Promise.all([
      animate(bookRef.current, pulledPose(geo, size), {
        duration: t(0.85),
        ease: SETTLE_EASE
      }),
      animate(backdropRef.current, { opacity: 0 }, { duration: t(0.6), delay: t(0.2) }),
      animate(coverTextRef.current, { opacity: 0 }, { duration: t(0.3) })
    ])

    // 3. Slide back down into its slot, behind the folders in front
    setMask(geo, 0)
    await Promise.all([
      animate(bookRef.current, stackPose(geo, size), {
        duration: t(0.7),
        ease: [0.45, 0, 0.25, 1]
      }),
      cardEl &&
        animate(
          cardEl,
          { y: 0, opacity: [0, 1, 1] },
          { duration: t(0.7), ease: [0.45, 0, 0.25, 1] }
        )
    ])

    onClosed()
  }

  /* ----- keyboard, and no page scrolling while a file is out -----
     (Scrolling is blocked at the input instead of hiding the page's
     scrollbar, which would nudge the scroll-linked animations.) */

  useEffect(() => {
    const scrollKeys = [' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown']
    function onKey(event) {
      // An enlarged screenshot takes the keys until it's put back
      if (zoom) {
        if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          closeZoom()
        } else if (scrollKeys.includes(event.key)) event.preventDefault()
        return
      }
      // Arrow keys on a focused number or screenshot still turn pages;
      // Enter / Space on them are theirs
      if (event.key === 'Escape') close()
      else if (event.key === 'ArrowRight') next()
      else if (event.key === 'ArrowLeft') previous()
      else if (event.key === ' ' && event.target.closest?.('button')) return
      else if (scrollKeys.includes(event.key)) event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    const overlay = overlayRef.current
    const block = (event) => event.preventDefault()
    overlay.addEventListener('wheel', block, { passive: false })
    overlay.addEventListener('touchmove', block, { passive: false })
    return () => {
      overlay.removeEventListener('wheel', block)
      overlay.removeEventListener('touchmove', block)
    }
  }, [])

  /* ----- clicks / taps / swipes ----- */

  function onBookClick(event) {
    event.stopPropagation()
    if (swipe.current.used) {
      swipe.current.used = false
      return
    }
    const rect = rightRef.current.getBoundingClientRect()
    const split = single ? rect.left + rect.width / 2 : rect.left
    if (event.clientX >= split) next()
    else previous()
  }

  function onPointerDown(event) {
    swipe.current = { x: event.clientX, used: false }
  }

  function onPointerUp(event) {
    const dx = event.clientX - swipe.current.x
    if (Math.abs(dx) > 45) {
      swipe.current.used = true
      if (dx < 0) next()
      else previous()
    }
  }

  const tabStyle = tab && {
    '--tab-start': `${tab.start}px`,
    '--tab-length': `${tab.length}px`,
    '--tab-thick': `${tab.thick}px`,
    '--tab-font': `${tab.font}px`
  }

  return createPortal(
    <div
      ref={overlayRef}
      className={`file-overlay file--${project.tone}${single ? ' file--single' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} project file`}
    >
      <div
        ref={backdropRef}
        className="file-backdrop"
        onClick={close}
        aria-hidden="true"
      />

      <div ref={stageRef} className="file-stage">
        <div
          ref={bookRef}
          className="file-book"
          // Turn/grow around the closed file's middle (right half on wide screens)
          style={{ transformOrigin: single ? '50% 50%' : '75% 50%', ...tabStyle }}
          onClick={onBookClick}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
        >
          <div ref={rightRef} className="file-right">
            {/* Back cover */}
            <div className="file-board" />

            {/* Loose sheets sticking out of the file (the same ones the
                folder shows in the stack) */}
            <div className="file-sheets" aria-hidden="true">
              {project.sheets.map((sheet, i) => (
                <span
                  key={i}
                  className="file-sheet"
                  style={{
                    top: `${sheet.top}%`,
                    bottom: `${sheet.bottom}%`,
                    left: `${sheet.left}%`,
                    right: `${sheet.right}%`,
                    rotate: `${sheet.rotate}deg`,
                    backgroundColor: sheet.shade
                  }}
                />
              ))}
            </div>

            {/* Note on the last sheet, for whoever reaches the end */}
            {project.end ? (
              <div className="file-end file-end--links">
                <p className="file-end-title">{project.end.title}</p>
                {project.end.text && <p className="file-end-text">{project.end.text}</p>}
                {project.end.links?.map((link) =>
                  link.url ? (
                    <a
                      key={link.label}
                      className="file-end-link"
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      // a link, not a page turn
                      onClick={(event) => event.stopPropagation()}
                      onPointerDown={(event) => event.stopPropagation()}
                      onPointerUp={(event) => event.stopPropagation()}
                    >
                      {link.label} <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <span key={link.label} className="file-end-link is-soon">
                      {link.label} <small>link coming soon</small>
                    </span>
                  )
                )}
                <span className="file-end-hint">click anywhere outside to close</span>
              </div>
            ) : (
              <p className="file-end">
                that’s all for now ♡
                <span>click anywhere outside to close</span>
              </p>
            )}

            {leaves.map((leaf, i) => (
              <div
                key={`${single}-${i}`}
                ref={(el) => (leafRefs.current[i] = el)}
                className={`file-leaf${leaf.intro ? ' file-leaf--intro' : ''}`}
              >
                <div className="file-face file-face--front">
                  {leaf.front}
                  <span className="file-face-shade" />
                </div>
                <div className="file-face file-face--back">
                  {leaf.back}
                  <span className="file-face-shade" />
                </div>
              </div>
            ))}

            {/* Front cover: outside when shut, inside (photo + note) when open */}
            <div ref={coverRef} className="file-cover">
              <div className="file-face file-cover-outside">
                <span className="file-tab file-tab--outside" aria-hidden="true">
                  <span className="file-tab-shape">
                    <span className="file-tab-label">{project.tab ?? project.title}</span>
                  </span>
                </span>
                <div ref={coverTextRef}>
                  <p className="file-cover-number">
                    ({String(project.number).padStart(2, '0')})
                  </p>
                  <h2 className="file-cover-title">{project.title}</h2>
                </div>
                <span className="file-face-shade" />
              </div>
              <div className="file-face file-cover-inside">
                <span className="file-tab file-tab--inside" aria-hidden="true">
                  <span className="file-tab-shape">
                    <span className="file-tab-label">
                      {project.tab ?? project.title} ({String(project.number).padStart(2, '0')})
                    </span>
                  </span>
                </span>
                {!single && <Intro project={project} onZoom={openZoom} />}
                <span className="file-face-shade" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {zoom && (
        <div
          ref={zoomRef}
          className="file-zoom"
          role="dialog"
          aria-modal="true"
          aria-label={zoom.alt ? `Enlarged screenshot: ${zoom.alt}` : 'Enlarged screenshot'}
          tabIndex={-1}
          onClick={closeZoom}
        >
          <figure className="file-zoom-print">
            <img src={asset(zoom.src)} alt={zoom.alt} draggable={false} />
          </figure>
          <p className="file-zoom-hint">{single ? 'tap' : 'click'} anywhere to put it back</p>
        </div>
      )}

      {isOpen && !zoom && (
        <p className="file-hint" aria-live="polite">
          {single
            ? 'tap or swipe to turn · tap outside to close'
            : 'click a page to turn it · click outside to close'}
        </p>
      )}

      <button type="button" className="sr-only" onClick={close}>
        Close {project.title}
      </button>
    </div>,
    document.body
  )
}
