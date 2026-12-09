import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { animate } from 'motion/react'

import { SKILLS } from '../data/skills'
import { makeBars } from '../barcode'
import './Receipt.css'

/* =========================================================================
   SKILLS RECEIPT
   A till receipt pinned to the cork board: every skill is a line item
   with its one-liner printed underneath. The same receipt is drawn on the
   board and in the bigger view, and everything inside is sized in cqw
   (1% of the receipt's width), so picking it up looks like the very same
   piece of paper coming closer.
========================================================================= */

const SETTLE_EASE = [0.22, 1, 0.36, 1]
const PAPER_EASE = [0.65, 0, 0.35, 1]

const pad = (n) => String(n).padStart(2, '0')

function today() {
  const d = new Date()
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}`
}

function ReceiptBarcode() {
  const bars = makeBars('bhargavi skills')
  return (
    <svg className="receipt-barcode" viewBox="0 0 96 20" preserveAspectRatio="none" aria-hidden="true">
      <g fill="currentColor">
        {bars.map((bar) => (
          <rect key={bar.y} x={bar.y} y="0" width={bar.thick} height="20" />
        ))}
      </g>
    </svg>
  )
}

export function Receipt() {
  return (
    <div className="receipt">
      <div className="receipt-paper">
        <header className="receipt-head">
          <p className="receipt-shop">BHARGAVI’S<br />SKILL SHOP</p>
          <p className="receipt-sub">made with care · open all hours</p>
        </header>

        <p className="receipt-rule" aria-hidden="true" />
        <p className="receipt-row receipt-meta">
          <span>ORDER #0007</span>
          <span>{today()}</span>
        </p>
        <p className="receipt-rule" aria-hidden="true" />

        <p className="receipt-row receipt-cols" aria-hidden="true">
          <span>QTY ITEM</span>
          <span>✓</span>
        </p>

        <ul className="receipt-items">
          {SKILLS.map((skill) => (
            <li key={skill.id}>
              <p className="receipt-row receipt-item">
                <span>
                  <span className="receipt-qty" aria-hidden="true">1</span>
                  {skill.name.toUpperCase()}
                </span>
                <span aria-hidden="true">✓</span>
              </p>
              <p className="receipt-line">{skill.line}</p>
            </li>
          ))}
        </ul>

        <p className="receipt-rule" aria-hidden="true" />
        <p className="receipt-row">
          <span>ITEMS</span>
          <span>{pad(SKILLS.length)}</span>
        </p>
        <p className="receipt-row">
          <span>STILL LEARNING</span>
          <span>MORE +</span>
        </p>
        <p className="receipt-rule receipt-rule--double" aria-hidden="true" />
        <p className="receipt-row receipt-total">
          <span>TOTAL</span>
          <span>always growing</span>
        </p>

        <ReceiptBarcode />
        <p className="receipt-thanks">thank you for stopping by ♡</p>
      </div>
    </div>
  )
}

/* ---------- the bigger view ---------- */

export function ReceiptViewer({ sourceEl, onClosed }) {
  const overlayRef = useRef(null)
  const backdropRef = useRef(null)
  const sheetRef = useRef(null)
  const closing = useRef(false)
  const reduceMotion = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const t = (seconds) => (reduceMotion.current ? 0 : seconds)

  // Pose that puts the big receipt exactly over the small one on the board
  function boardPose() {
    const sheet = sheetRef.current
    const from = sourceEl.querySelector('.receipt').getBoundingClientRect()
    const to = sheet.getBoundingClientRect()
    const rotate = parseFloat(sourceEl.dataset.rotate) || 0
    // from is the rotated box; its width/height are close enough at small tilts
    return {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scale: sourceEl.querySelector('.receipt').offsetWidth / sheet.offsetWidth,
      rotate
    }
  }

  useLayoutEffect(() => {
    const sheet = sheetRef.current
    // Size it to fit the screen: everything inside scales with the width,
    // so the height does too
    const width = sheet.offsetWidth
    const room = window.innerHeight * 0.82
    if (sheet.offsetHeight > room) {
      sheet.style.width = `${Math.max(220, (width * room) / sheet.offsetHeight)}px`
    }

    animate(sheet, { x: 0, y: 0, scale: 1, rotate: 0 }, { duration: 0 })
    const pose = boardPose()
    animate(sheet, pose, { duration: 0 })
    animate(backdropRef.current, { opacity: 0 }, { duration: 0 })

    animate(
      sheet,
      {
        x: [pose.x, pose.x * 0.35, 0],
        y: [pose.y, pose.y * 0.35 - 30, 0],
        scale: [pose.scale, 0.8, 1],
        rotate: [pose.rotate, pose.rotate * 0.4 - 2, -1]
      },
      { duration: t(0.85), ease: SETTLE_EASE, times: [0, 0.45, 1] }
    )
    animate(backdropRef.current, { opacity: 1 }, { duration: t(0.5) })
    overlayRef.current.querySelector('.receipt-close')?.focus({ preventScroll: true })
    // Runs once when it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function close() {
    if (closing.current) return
    closing.current = true
    overlayRef.current.classList.add('is-closing')
    const sheet = sheetRef.current
    animate(sheet, { x: 0, y: 0, scale: 1, rotate: 0 }, { duration: 0 })
    const pose = boardPose()
    animate(sheet, { x: 0, y: 0, scale: 1, rotate: -1 }, { duration: 0 })
    await Promise.all([
      animate(sheet, pose, { duration: t(0.6), ease: PAPER_EASE }),
      animate(backdropRef.current, { opacity: 0 }, { duration: t(0.45), delay: t(0.1) })
    ])
    onClosed()
  }

  // Esc closes; the page behind doesn't scroll while it's open
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') close()
    }
    const block = (event) => event.preventDefault()
    const overlay = overlayRef.current
    window.addEventListener('keydown', onKey)
    overlay.addEventListener('wheel', block, { passive: false })
    overlay.addEventListener('touchmove', block, { passive: false })
    return () => {
      window.removeEventListener('keydown', onKey)
      overlay.removeEventListener('wheel', block)
      overlay.removeEventListener('touchmove', block)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return createPortal(
    <div
      ref={overlayRef}
      className="receipt-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Bhargavi’s skills receipt"
      onClick={close}
    >
      <div ref={backdropRef} className="receipt-backdrop" />
      <div ref={sheetRef} className="receipt-sheet">
        <Receipt />
      </div>
      <button type="button" className="receipt-close" onClick={close}>
        click anywhere to put it back
      </button>
    </div>,
    document.body
  )
}
