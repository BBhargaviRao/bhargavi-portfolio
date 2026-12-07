import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { animate } from 'motion/react'

import { DEFAULT_SUBJECT, EMAIL } from '../data/contact'
import './Postcard.css'

/* =========================================================================
   POSTCARD
   The same card is drawn on the board (small, read-only) and in the
   composer (big, with real fields to write in), so opening it looks like
   picking the very card up off the board. Everything inside is sized in
   cqw (1% of the card's width), so both sizes look identical.

   Sending: the message is handed to the visitor's own mail app (a
   mailto: link) with your address, the subject and the message already
   filled in — they only press send. "Open in Gmail" does the same in a
   Gmail tab, for people without a mail app set up.
========================================================================= */

const SETTLE_EASE = [0.22, 1, 0.36, 1]
const PAPER_EASE = [0.65, 0, 0.35, 1]

function Stamp() {
  return (
    <div className="postcard-stamp" aria-hidden="true">
      <div className="postcard-stamp-inner">
        <span className="postcard-stamp-letter">B</span>
        <span className="postcard-stamp-value">♡ 2026</span>
      </div>
    </div>
  )
}

function Postmark() {
  return (
    <svg className="postcard-postmark" viewBox="0 0 160 70" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="35" cy="35" r="30" />
        <circle cx="35" cy="35" r="22" />
        <path d="M72 22c8-6 14 6 22 0s14 6 22 0 14 6 22 0 14 6 22 0" />
        <path d="M72 35c8-6 14 6 22 0s14 6 22 0 14 6 22 0 14 6 22 0" />
        <path d="M72 48c8-6 14 6 22 0s14 6 22 0 14 6 22 0 14 6 22 0" />
      </g>
      <text x="35" y="33" textAnchor="middle" fontSize="7.5" fill="currentColor" letterSpacing="1">
        WITH LOVE
      </text>
      <text x="35" y="44" textAnchor="middle" fontSize="7.5" fill="currentColor" letterSpacing="1">
        2026
      </text>
    </svg>
  )
}

/* The card itself. `fields` is null on the board (nothing to type in). */
export function Postcard({ compact, fields, errors }) {
  const writing = Boolean(fields)

  return (
    <div className={`postcard${compact ? ' postcard--compact' : ''}${writing ? ' postcard--writing' : ''}`}>
      <div className="postcard-head">
        <p className="postcard-title">Post card</p>
        <Stamp />
        <Postmark />
      </div>

      <div className="postcard-body">
        {/* Who it's to / from / about — boxed like a form */}
        <div className="postcard-address">
          <div className="postcard-row">
            <span className="postcard-label">To</span>
            <span className="postcard-value">Bhargavi ♡</span>
          </div>
          <label className={`postcard-row${errors?.name ? ' postcard-row--missing' : ''}`}>
            <span className="postcard-label">From</span>
            {writing ? (
              <input
                className="postcard-value"
                name="name"
                autoComplete="name"
                placeholder="your name"
                value={fields.name}
                onChange={fields.onChange}
              />
            ) : (
              <span className="postcard-value postcard-value--empty">you?</span>
            )}
          </label>
          <label className="postcard-row">
            <span className="postcard-label">Subject</span>
            {writing ? (
              <input
                className="postcard-value"
                name="subject"
                placeholder="what's it about"
                value={fields.subject}
                onChange={fields.onChange}
              />
            ) : (
              <span className="postcard-value postcard-value--empty" />
            )}
          </label>
        </div>

        {/* The message, on ruled lines */}
        <label className={`postcard-message${errors?.message ? ' postcard-message--missing' : ''}`}>
          <span className="postcard-label">Message</span>
          {writing ? (
            <textarea
              className="postcard-text"
              name="message"
              placeholder="write me something…"
              value={fields.message}
              onChange={fields.onChange}
            />
          ) : (
            <span className="postcard-text postcard-text--hint">write to me ♡</span>
          )}
        </label>
      </div>

      <p className="postcard-note" aria-hidden="true">
        I read every one ♡ — B
      </p>
      {!writing && <p className="postcard-cta">click to write ✎</p>}
    </div>
  )
}

/* ---------------------------------------------------------------------
   The composer: the card lifts off the board, comes to the middle of
   the screen at full size, and turns straight. Closing puts it back.
--------------------------------------------------------------------- */

function mailLinks({ name, subject, message }) {
  const finalSubject = subject.trim() || DEFAULT_SUBJECT
  const body = `${message.trim()}\n\n— ${name.trim()}`
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(body)}`
  const gmail =
    'https://mail.google.com/mail/?view=cm&fs=1' +
    `&to=${encodeURIComponent(EMAIL)}` +
    `&su=${encodeURIComponent(finalSubject)}` +
    `&body=${encodeURIComponent(body)}`
  return { mailto, gmail }
}

export function PostcardComposer({ sourceEl, compact, values, setValues, onClosed }) {
  // values live on the board, so a half-written card is still there if it's
  // closed and opened again
  const [errors, setErrors] = useState(null)
  const [sent, setSent] = useState(false)
  const overlayRef = useRef(null)
  const backdropRef = useRef(null)
  const cardRef = useRef(null)
  const closing = useRef(false)
  const reduceMotion = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const t = (seconds) => (reduceMotion.current ? 0 : seconds)

  // Pose that puts the big card exactly over the small one on the board
  function boardPose() {
    const card = cardRef.current
    const from = sourceEl.getBoundingClientRect()
    const to = card.getBoundingClientRect()
    const rotate = parseFloat(sourceEl.dataset.rotate) || 0
    return {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scale: sourceEl.offsetWidth / card.offsetWidth,
      rotate
    }
  }

  useLayoutEffect(() => {
    const card = cardRef.current
    // Measure without any transform, then start from the board
    animate(card, { x: 0, y: 0, scale: 1, rotate: 0 }, { duration: 0 })
    const pose = boardPose()
    animate(card, pose, { duration: 0 })
    animate(backdropRef.current, { opacity: 0 }, { duration: 0 })

    async function open() {
      await Promise.all([
        animate(
          card,
          { x: [pose.x, pose.x * 0.35, 0], y: [pose.y, pose.y * 0.35 - 30, 0], scale: [pose.scale, 0.8, 1], rotate: [pose.rotate, pose.rotate * 0.4 - 2, 0] },
          { duration: t(0.85), ease: SETTLE_EASE, times: [0, 0.45, 1] }
        ),
        animate(backdropRef.current, { opacity: 1 }, { duration: t(0.5) })
      ])
      card.querySelector('input[name="name"]')?.focus({ preventScroll: true })
    }
    open()
    // Runs once when the composer opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function close() {
    if (closing.current) return
    closing.current = true
    overlayRef.current.classList.add('is-closing')
    const card = cardRef.current
    // Back where it is on the board right now
    animate(card, { x: 0, y: 0, scale: 1, rotate: 0 }, { duration: 0 })
    const pose = boardPose()
    animate(card, { x: 0, y: 0, scale: 1, rotate: 0 }, { duration: 0 })
    await Promise.all([
      animate(card, pose, { duration: t(0.65), ease: PAPER_EASE }),
      animate(backdropRef.current, { opacity: 0 }, { duration: t(0.5), delay: t(0.1) })
    ])
    onClosed()
  }

  // Esc closes; the page behind doesn't scroll while the card is open
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') close()
    }
    const overlay = overlayRef.current
    const onWheel = (event) => {
      const scrollable = event.target.closest('textarea, .postcard-overlay')
      const canScroll = scrollable && scrollable.scrollHeight > scrollable.clientHeight
      if (!canScroll) event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    overlay.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('keydown', onKey)
      overlay.removeEventListener('wheel', onWheel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fields = {
    ...values,
    onChange: (event) => {
      const { name, value } = event.target
      setValues((current) => ({ ...current, [name]: value }))
      setErrors(null)
      setSent(false)
    }
  }

  function check() {
    const missing = {
      name: !values.name.trim(),
      message: !values.message.trim()
    }
    if (missing.name || missing.message) {
      setErrors(missing)
      cardRef.current.querySelector(missing.name ? 'input[name="name"]' : 'textarea')?.focus()
      return false
    }
    return true
  }

  const links = mailLinks(values)

  function sendWithMailApp(event) {
    event.preventDefault()
    if (!check()) return
    window.location.href = links.mailto
    setSent(true)
  }

  function sendWithGmail(event) {
    if (!check()) {
      event.preventDefault()
      return
    }
    setSent(true)
  }

  return createPortal(
    <div ref={overlayRef} className="postcard-overlay" role="dialog" aria-modal="true" aria-label="Write Bhargavi a postcard">
      <div ref={backdropRef} className="postcard-backdrop" onClick={close} />

      <form className="postcard-stage" onSubmit={sendWithMailApp} noValidate>
        <div ref={cardRef} className="postcard-sheet">
          <Postcard compact={compact} fields={fields} errors={errors} />
        </div>

        <div className="postcard-actions">
          <button type="submit" className="postcard-send">
            send it ✉
          </button>
          <a
            className="postcard-gmail"
            href={links.gmail}
            target="_blank"
            rel="noopener noreferrer"
            onClick={sendWithGmail}
          >
            or open in Gmail
          </a>
          <button type="button" className="postcard-close" onClick={close}>
            close
          </button>
        </div>

        <p className="postcard-status" role="status">
          {errors
            ? `${errors.name ? 'add your name' : ''}${errors.name && errors.message ? ' and ' : ''}${errors.message ? 'write a little message' : ''} first ♡`
            : sent
              ? 'your mail app is opening with everything filled in — just hit send ♡'
              : 'it opens in your own mail app, ready to send'}
        </p>
      </form>
    </div>,
    document.body
  )
}
