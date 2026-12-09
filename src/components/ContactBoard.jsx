import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

import asset from '../asset'
import { BOARD_ITEMS } from '../data/boardItems'
import { SOCIALS } from '../data/contact'
import { Postcard, PostcardComposer } from './Postcard'
import { Receipt, ReceiptViewer } from './Receipt'
import { SocialTicket } from './SocialTicket'
import './ContactBoard.css'

/* =========================================================================
   CONTACT BOARD
   A cork board hanging on the wall. Everything on it can be moved:
   grab something and its pin comes out with it, the item lifts and
   sways with your hand; let go and the pin is pressed back in.
   Each visitor's arrangement is remembered in their browser.
========================================================================= */

const PHONE_QUERY = '(max-width: 600px)'
// v3: the receipt joined the board, so everyone starts from the new layout
const STORAGE_KEY = 'contact-board:v3:'

function usePhone() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(PHONE_QUERY)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false
  )
}

// Where everything starts (your layout)
function defaultLayout(phone) {
  const spots = {}
  for (const item of BOARD_ITEMS) {
    spots[item.id] = {
      x: phone ? item.mx ?? item.x : item.x,
      y: phone ? item.my ?? item.y : item.y,
      rotate: item.rotate
    }
  }
  return { spots, order: BOARD_ITEMS.map((item) => item.id) }
}

// A visitor's own arrangement, if they've moved things before
function loadLayout(phone) {
  const fallback = defaultLayout(phone)
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY + (phone ? 'phone' : 'desktop')))
    if (!saved?.spots) return fallback
    // Keep saved spots for items that still exist; new items use the default
    const spots = { ...fallback.spots }
    for (const id of Object.keys(spots)) if (saved.spots[id]) spots[id] = saved.spots[id]
    const order = [
      ...(saved.order ?? []).filter((id) => spots[id]),
      ...fallback.order.filter((id) => !(saved.order ?? []).includes(id))
    ]
    return { spots, order, moved: true }
  } catch {
    return fallback
  }
}

function saveLayout(phone, layout) {
  try {
    localStorage.setItem(
      STORAGE_KEY + (phone ? 'phone' : 'desktop'),
      JSON.stringify({ spots: layout.spots, order: layout.order })
    )
  } catch {
    // Private mode etc. — it just won't be remembered
  }
}

function clearLayout(phone) {
  try {
    localStorage.removeItem(STORAGE_KEY + (phone ? 'phone' : 'desktop'))
  } catch {
    // nothing to clear
  }
}

// Things that do something when clicked
const OPENS = ['social', 'postcard', 'receipt']

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

/* ---------- the things on the board ---------- */

function Pin({ color }) {
  return (
    <span className={`board-pin board-pin--${color}`} aria-hidden="true">
      <span className="board-pin-head" />
    </span>
  )
}

function Tape() {
  return <span className="board-tape" aria-hidden="true" />
}

// What an item says to screen readers
function itemLabel(item) {
  if (item.type === 'social') return `${SOCIALS[item.platform].name} (opens in a new tab)`
  if (item.type === 'postcard') return 'Postcard: write Bhargavi an email'
  if (item.type === 'receipt') return 'Receipt: my skills (opens bigger to read)'
  return item.caption ?? item.text ?? item.type
}

function ItemFace({ item, compact }) {
  switch (item.type) {
    case 'polaroid':
      return (
        <div className="board-polaroid">
          <div className="board-polaroid-photo">
            {item.image ? (
              <img src={asset(item.image)} alt={item.alt ?? ''} draggable={false} />
            ) : (
              <span>photo</span>
            )}
          </div>
          <p className="board-polaroid-caption">{item.caption}</p>
        </div>
      )
    case 'sticky':
      return (
        <div className="board-sticky">
          <p>{item.text}</p>
        </div>
      )
    case 'social':
      return <SocialTicket platform={item.platform} number={BOARD_ITEMS.indexOf(item) + 1} />
    case 'postcard':
      return <Postcard compact={compact} />
    case 'receipt':
      return <Receipt />
    default:
      return null
  }
}

/* ---------- the board ---------- */

export default function ContactBoard() {
  const phone = usePhone()
  const [layout, setLayout] = useState(() => loadLayout(phone))
  const [held, setHeld] = useState(null) // id of the item in hand
  const [settling, setSettling] = useState(null) // id being pinned back in
  const [tidying, setTidying] = useState(false)
  const [composing, setComposing] = useState(null) // the postcard's element, while open
  const [reading, setReading] = useState(null) // the receipt's element, while open
  const [draft, setDraft] = useState({ name: '', subject: '', message: '' })
  const corkRef = useRef(null)
  const drag = useRef(null)
  const justDragged = useRef(false)

  // Phone ↔ desktop board shapes keep their own arrangements
  const [layoutFor, setLayoutFor] = useState(phone)
  if (layoutFor !== phone) {
    setLayoutFor(phone)
    setLayout(loadLayout(phone))
  }

  useEffect(() => {
    if (layout.moved) saveLayout(phone, layout)
  }, [layout, phone])

  function bringToFront(id) {
    setLayout((current) => ({
      ...current,
      order: [...current.order.filter((other) => other !== id), id]
    }))
  }

  /* ----- drag: unpin, carry, re-pin ----- */

  function onPointerDown(event, id) {
    if (event.button > 0 || drag.current) return
    event.preventDefault()
    justDragged.current = false
    const el = event.currentTarget
    el.setPointerCapture?.(event.pointerId)
    drag.current = {
      id,
      el,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      sway: 0,
      targetSway: 0,
      rect: corkRef.current.getBoundingClientRect(),
      raf: 0
    }
    setHeld(id)
    setSettling(null)
    bringToFront(id)

    // Sway follows the hand's sideways speed, smoothed every frame
    const tick = () => {
      const d = drag.current
      if (!d) return
      d.targetSway *= 0.88 // the swing dies down when the hand stops
      d.sway += (d.targetSway - d.sway) * 0.18
      d.el.style.setProperty('--sway', `${d.sway.toFixed(2)}deg`)
      d.raf = requestAnimationFrame(tick)
    }
    drag.current.raf = requestAnimationFrame(tick)
  }

  function onPointerMove(event) {
    const d = drag.current
    if (!d || event.pointerId !== d.pointerId) return
    const now = performance.now()
    const dt = Math.max(now - d.lastTime, 1)
    const vx = (event.clientX - d.lastX) / dt // px per ms
    d.lastX = event.clientX
    d.lastTime = now
    d.targetSway = clamp(d.targetSway * 0.6 + vx * 9, -14, 14)

    // Keep the middle of the item over the board (a little overhang is fine)
    const spot = layout.spots[d.id]
    const dx = clamp(event.clientX - d.startX, ((1 - spot.x) / 100) * d.rect.width, ((99 - spot.x) / 100) * d.rect.width)
    const dy = clamp(event.clientY - d.startY, ((1 - spot.y) / 100) * d.rect.height, ((99 - spot.y) / 100) * d.rect.height)
    d.dx = dx
    d.dy = dy
    d.el.style.translate = `${dx}px ${dy}px`
  }

  function onPointerUp(event) {
    const d = drag.current
    if (!d || event.pointerId !== d.pointerId) return
    cancelAnimationFrame(d.raf)
    drag.current = null

    const spot = layout.spots[d.id]
    const next = {
      x: spot.x + ((d.dx ?? 0) / d.rect.width) * 100,
      y: spot.y + ((d.dy ?? 0) / d.rect.height) * 100,
      // Pinned back in roughly as it was swinging
      rotate: clamp(spot.rotate + d.sway * 0.35, -12, 12)
    }
    const moved = Math.abs(d.dx ?? 0) + Math.abs(d.dy ?? 0) > 4
    // A drag isn't a click: moving a ticket shouldn't open it
    justDragged.current = moved

    // Commit the new spot and drop the temporary offset in the same frame
    flushSync(() => {
      setLayout((current) => ({
        ...current,
        moved: current.moved || moved,
        spots: { ...current.spots, [d.id]: moved ? next : spot }
      }))
      setHeld(null)
      setSettling(d.id)
    })
    d.el.style.translate = ''
    d.el.style.setProperty('--sway', '0deg')
  }

  /* ----- clicking: tickets open the profile, the postcard opens up ----- */

  function activate(item, el) {
    if (item.type === 'social') {
      window.open(SOCIALS[item.platform].url, '_blank', 'noopener,noreferrer')
    } else if (item.type === 'postcard') {
      setComposing(el)
    } else if (item.type === 'receipt') {
      setReading(el)
    }
  }

  function onClick(event, item) {
    if (justDragged.current) {
      justDragged.current = false
      return
    }
    activate(item, event.currentTarget)
  }

  /* ----- keyboard: arrows move the focused item, Enter opens it ----- */

  function onKeyDown(event, id) {
    if (event.key === 'Enter' || event.key === ' ') {
      const item = BOARD_ITEMS.find((other) => other.id === id)
      if (OPENS.includes(item.type)) {
        event.preventDefault()
        activate(item, event.currentTarget)
      }
      return
    }
    const step = event.shiftKey ? 5 : 1.5
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    setLayout((current) => {
      const spot = current.spots[id]
      return {
        ...current,
        moved: true,
        order: [...current.order.filter((other) => other !== id), id],
        spots: {
          ...current.spots,
          [id]: { ...spot, x: clamp(spot.x + move[0], 1, 99), y: clamp(spot.y + move[1], 1, 99) }
        }
      }
    })
  }

  /* ----- tidy up: everything back to your layout ----- */

  function tidyUp() {
    clearLayout(phone)
    setTidying(true)
    setLayout(defaultLayout(phone))
    setTimeout(() => setTidying(false), 800)
  }

  return (
    <div className="board-wall">
      <div className="board-frame">
        <div
          ref={corkRef}
          className={`board-cork${held ? ' board-cork--holding' : ''}${tidying ? ' board-cork--tidying' : ''}`}
        >
          {BOARD_ITEMS.map((item) => {
            const spot = layout.spots[item.id]
            const z = layout.order.indexOf(item.id) + 1
            const isHeld = held === item.id
            const opens = OPENS.includes(item.type)
            return (
              <div
                key={item.id}
                className={[
                  'board-item',
                  `board-item--${item.type}`,
                  opens && 'board-item--opens',
                  isHeld && 'is-held',
                  settling === item.id && 'is-settling',
                  ((composing && item.type === 'postcard') || (reading && item.type === 'receipt')) &&
                    'is-away'
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{
                  left: `${spot.x}%`,
                  top: `${spot.y}%`,
                  '--w': phone ? item.mw ?? item.width : item.width,
                  '--r': `${spot.rotate}deg`,
                  zIndex: isHeld ? 1000 : z
                }}
                data-rotate={spot.rotate}
                tabIndex={0}
                role="button"
                aria-roledescription="movable item"
                aria-label={`${itemLabel(item)} — drag, or use arrow keys, to move it`}
                onPointerDown={(event) => onPointerDown(event, item.id)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onClick={(event) => onClick(event, item)}
                onKeyDown={(event) => onKeyDown(event, item.id)}
                onAnimationEnd={() => setSettling((current) => (current === item.id ? null : current))}
              >
                <div className="board-item-body">
                  <ItemFace item={item} compact={phone} />
                  {item.fastener === 'tape' ? <Tape /> : <Pin color={item.pin ?? 'blush'} />}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <p className="board-help">
        <span>drag anything around — it's your board too</span>
        {layout.moved && (
          <button type="button" className="board-tidy" onClick={tidyUp}>
            tidy up
          </button>
        )}
      </p>

      {reading && (
        <ReceiptViewer
          sourceEl={reading}
          onClosed={() => {
            setReading(null)
            reading.focus({ preventScroll: true })
          }}
        />
      )}

      {composing && (
        <PostcardComposer
          sourceEl={composing}
          compact={phone}
          values={draft}
          setValues={setDraft}
          onClosed={() => {
            setComposing(null)
            composing.focus({ preventScroll: true })
          }}
        />
      )}
    </div>
  )
}
