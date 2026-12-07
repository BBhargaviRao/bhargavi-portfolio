import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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
function ClippedPhoto({ project }) {
  // Screenshots: printed out and clipped straight onto the folder,
  // overlapping a little, each with its own paper clip
  if (project.photos?.length) {
    return (
      <div className="file-shots">
        {project.photos.slice(0, 2).map((src, i) => (
          <figure key={src} className={`file-shot file-shot--${i + 1}`}>
            <img src={asset(src)} alt="" draggable={false} />
            <ClipWire className="file-clip file-shot-clip" />
          </figure>
        ))}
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
      <ClipWire className="file-clip" />
    </figure>
  )
}

function StickyNote({ text }) {
  return (
    <p className="file-sticky">
      <span className="file-sticky-tape" aria-hidden="true" />
      {text}
    </p>
  )
}

// Inside of the cover (left on wide screens, first sheet on phones)
function Intro({ project }) {
  return (
    <div className="file-intro">
      <ClippedPhoto project={project} />
      <StickyNote text={project.note} />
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
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {shapes[name] ?? shapes.chat}
    </svg>
  )
}

function Stats({ stats }) {
  return (
    <dl className="file-stats">
      {stats.map((stat) => (
        <div key={stat.value} className={`file-stat${stat.wide ? ' file-stat--wide' : ''}`}>
          <dt>{stat.value}</dt>
          <dd>{stat.label}</dd>
        </div>
      ))}
    </dl>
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

function Page({ page, number, total, project }) {
  const rich = page.stats || page.facts || page.image || page.features || page.bars || page.findings
  return (
    <article className={`file-page-content${rich ? ' file-page-content--rich' : ''}`}>
      <p className="file-page-kicker">
        {String(number).padStart(2, '0')} — {page.label}
      </p>
      <h3 className="file-page-title">{page.title ?? project.title}</h3>
      {page.tagline && <p className="file-page-tagline">{page.tagline}</p>}
      {(page.text ?? []).map((paragraph, i) => (
        <p key={i} className="file-page-text">
          <Marked text={paragraph} />
        </p>
      ))}

      {/* Numbers + photo side by side, or numbers on their own */}
      {page.image && page.stats ? (
        <div className="file-page-row">
          <Stats stats={page.stats} />
          <TapedPhoto image={page.image} />
        </div>
      ) : (
        <>
          {page.stats && <Stats stats={page.stats} />}
          {page.image && <TapedPhoto image={page.image} />}
        </>
      )}

      {page.subheading && <h4 className="file-page-subheading">{page.subheading}</h4>}
      {page.points && (
        <ul className="file-points">
          {page.points.map((point) => (
            <li key={point}>
              <Marked text={point} />
            </li>
          ))}
        </ul>
      )}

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

      {page.facts && (
        <dl className="file-facts">
          {page.facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}:</dt> <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <footer className="file-page-foot">
        {page.skills && <p className="file-skills">{page.skills.join(' · ')}</p>}
        <p className="file-page-number">
          page {number} / {total}
        </p>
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

  // Tab size/position on the file, matched to the stack tab (set on open)
  const [tab, setTab] = useState(null)

  // What's printed on each leaf
  const pages = project.pages
  const total = pages.length
  const leaves = []
  if (single) {
    leaves.push({ front: <Intro project={project} />, back: <BlankBack />, intro: true })
    pages.forEach((page, i) =>
      leaves.push({
        front: <Page page={page} number={i + 1} total={total} project={project} />,
        back: <BlankBack />
      })
    )
  } else {
    for (let i = 0; i < total; i += 2) {
      leaves.push({
        front: <Page page={pages[i]} number={i + 1} total={total} project={project} />,
        back: pages[i + 1] ? (
          <Page page={pages[i + 1]} number={i + 2} total={total} project={project} />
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
      if (event.key === 'Escape') close()
      else if (event.key === 'ArrowRight') next()
      else if (event.key === 'ArrowLeft') previous()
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
            <p className="file-end">
              that’s all for now ♡
              <span>click anywhere outside to close</span>
            </p>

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
                    <span className="file-tab-label">{project.title}</span>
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
                      {project.title} ({String(project.number).padStart(2, '0')})
                    </span>
                  </span>
                </span>
                {!single && <Intro project={project} />}
                <span className="file-face-shade" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {isOpen && (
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
