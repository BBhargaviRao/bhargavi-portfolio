import { useLayoutEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'

import { SKILLS } from '../data/skills'
import SkillIcon from './SkillIcons'
import './SkillsCamera.css'

/* =========================================================================
   SKILLS: polaroids hanging on twine next to an instant camera.
   Every skill is already up on the rope. Hovering one gives it a little
   swing; clicking flips it over to read the line written on the back,
   and clicking again flips it back.

   The camera fires its flash when pressed; what it prints is still to
   be decided.
========================================================================= */

const REST_TILTS = [-3, 2.5, -1.5, 3, -2, 1.5, -2.5, 2]

// Where the camera, the ropes and the polaroids go, for this screen
function computeLayout(W, vh, count) {
  const phone = W < 640
  if (!phone) {
    const H = Math.max(vh * 0.88, 560)
    const per = 4
    const ropes = Math.max(1, Math.ceil(count / per))
    const rowH = (H * 0.86) / ropes
    const pw = Math.min(W * 0.13, rowH / 1.62, 200)
    const camW = Math.min(W * 0.25, H * 0.5, 360)
    const camH = camW * 0.75
    const cam = { x: W * 0.05, y: H * 0.46 - camH * 0.6, w: camW, h: camH }
    const x0 = cam.x + camW + W * 0.05
    const x1 = W * 0.97
    const ropeList = Array.from({ length: ropes }, (_, k) => ({
      x0,
      x1,
      y: H * 0.08 + k * rowH,
      sag: Math.min((x1 - x0) * 0.05, rowH * 0.12)
    }))
    // The section ends just under the lowest polaroids (or the camera)
    const lastRope = ropeList[ropeList.length - 1]
    const bottom = Math.max(cam.y + camH, lastRope.y + lastRope.sag + pw * 1.6)
    return { phone, H: bottom + 24, per, pw, cam, ropes: ropeList }
  }

  const per = 3
  const ropes = Math.max(1, Math.ceil(count / per))
  const pw = Math.min(W * 0.27, 150)
  const camW = Math.min(W * 0.58, 260)
  const camH = camW * 0.75
  const cam = { x: (W - camW) / 2, y: 70, w: camW, h: camH }
  const rowH = pw * 1.85
  const top = cam.y + camH + pw * 0.4
  const ropeList = Array.from({ length: ropes }, (_, k) => ({
    x0: W * 0.03,
    x1: W * 0.97,
    y: top + k * rowH,
    sag: pw * 0.16
  }))
  return { phone: true, H: top + ropes * rowH + 20, per, pw, cam, ropes: ropeList }
}

// A point on a sagging rope (quadratic curve), t from 0 to 1
function ropePoint(rope, t) {
  const cx = (rope.x0 + rope.x1) / 2
  const cy = rope.y + rope.sag * 2
  const x = (1 - t) ** 2 * rope.x0 + 2 * (1 - t) * t * cx + t ** 2 * rope.x1
  const y = (1 - t) ** 2 * rope.y + 2 * (1 - t) * t * cy + t ** 2 * rope.y
  return { x, y }
}

function slotFor(layout, index) {
  const rope = layout.ropes[Math.floor(index / layout.per)]
  const j = index % layout.per
  const point = ropePoint(rope, (j + 0.5) / layout.per)
  return { x: point.x, y: point.y, rotate: REST_TILTS[index % REST_TILTS.length] }
}

/* ---------- the camera ---------- */

function Camera({ shots }) {
  return (
    <svg className="camera-art" viewBox="0 0 400 300" aria-hidden="true">
      <defs>
        <linearGradient id="cam-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf1e8" />
          <stop offset="1" stopColor="#ecd9ca" />
        </linearGradient>
        <linearGradient id="cam-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a271d" />
          <stop offset="1" stopColor="#2a130c" />
        </linearGradient>
        <radialGradient id="cam-glass" cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#7b5a63" />
          <stop offset="0.35" stopColor="#2c1d22" />
          <stop offset="1" stopColor="#120a0c" />
        </radialGradient>
      </defs>

      {/* body */}
      <rect x="6" y="18" width="388" height="200" rx="30" fill="url(#cam-body)" />
      <rect x="6" y="18" width="388" height="200" rx="30" fill="none" stroke="rgba(48,22,15,0.15)" strokeWidth="2" />
      {/* base with the film slot */}
      <path d="M6 186h388v74c0 16-12 28-28 28H34c-16 0-28-12-28-28z" fill="url(#cam-base)" />
      <rect x="44" y="212" width="312" height="10" rx="5" fill="#120804" />
      <rect x="44" y="222" width="312" height="2" fill="rgba(255,235,215,0.12)" />
      <rect x="160" y="196" width="80" height="10" rx="5" fill="#5c3327" />

      {/* flash */}
      <rect x="30" y="38" width="68" height="96" rx="10" fill="#d9c6b8" />
      <rect className="camera-flash" x="36" y="44" width="56" height="84" rx="7" fill="#f6f0ea" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={40 + i * 6} y="48" width="2" height="76" fill="rgba(48,22,15,0.12)" />
      ))}

      {/* lens */}
      <circle cx="210" cy="110" r="84" fill="#2a130c" />
      <circle cx="210" cy="110" r="72" fill="#3d2018" />
      <circle cx="210" cy="110" r="58" fill="#1a0d08" />
      <circle cx="210" cy="110" r="44" fill="url(#cam-glass)" />
      <circle cx="210" cy="110" r="20" fill="#0d0607" />
      <ellipse cx="194" cy="94" rx="12" ry="7" fill="rgba(255,255,255,0.35)" transform="rotate(-30 194 94)" />
      <circle cx="224" cy="124" r="4" fill="rgba(243,159,169,0.5)" />

      {/* viewfinder */}
      <rect x="318" y="38" width="58" height="52" rx="10" fill="#2a130c" />
      <rect x="326" y="46" width="42" height="36" rx="6" fill="url(#cam-glass)" />
      <rect x="330" y="49" width="14" height="6" rx="3" fill="rgba(255,255,255,0.4)" />

      {/* sensor + timer dot */}
      <circle cx="120" cy="52" r="9" fill="#d9c6b8" />
      <circle cx="120" cy="52" r="5" fill="#bfa898" />
      <circle cx="118" cy="82" r="6" fill="#2a130c" />

      {/* shots left */}
      <rect x="320" y="110" width="54" height="34" rx="6" fill="#2a130c" />
      <text
        x="347"
        y="134"
        textAnchor="middle"
        fontFamily="'Courier Prime', 'Courier New', monospace"
        fontSize="20"
        fontWeight="700"
        fill="#f39fa9"
      >
        {shots}
      </text>
      <text x="347" y="160" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="10" fill="rgba(48,22,15,0.55)">
        left
      </text>

      {/* shutter button */}
      <circle cx="62" cy="164" r="24" fill="rgba(48,22,15,0.12)" />
      <circle className="camera-shutter" cx="62" cy="162" r="20" fill="#54110f" />
      <circle cx="56" cy="155" r="6" fill="rgba(255,255,255,0.25)" />
    </svg>
  )
}

function PaperClip() {
  return (
    <svg className="skill-clip" viewBox="0 0 24 60" aria-hidden="true">
      <path
        d="M8 18 V46 a6 6 0 0 0 12 0 V10 a8 8 0 0 0 -16 0 V44"
        fill="none"
        stroke="#9a948f"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* ---------- one polaroid: front (picture + name), back (the line) ---------- */

function SkillPolaroid({ skill, slot, pw }) {
  const [flipped, setFlipped] = useState(false)
  const swingRef = useRef(null)

  function flip() {
    setFlipped((value) => !value)
    // Turning it over on the rope sets it swinging a little
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animate(
        swingRef.current,
        { rotate: [0, flipped ? -4 : 4, flipped ? 2.5 : -2.5, flipped ? -1 : 1, 0] },
        { duration: 1.1, ease: 'easeOut' }
      )
    }
  }

  return (
    <figure
      className="skill-polaroid"
      style={{ left: slot.x - pw / 2, top: slot.y, width: pw, rotate: `${slot.rotate}deg` }}
    >
      <div ref={swingRef} className="skill-swing">
        <PaperClip />
        <button
          type="button"
          className={`skill-flip${flipped ? ' is-flipped' : ''}`}
          onClick={flip}
          aria-pressed={flipped}
          aria-label={flipped ? `${skill.name}: ${skill.line}. Flip back` : `${skill.name}. Flip to read more`}
        >
          {/* front */}
          <span className="skill-face skill-face--front">
            <span className="skill-photo">
              <span className="skill-icon">
                <SkillIcon id={skill.id} />
              </span>
            </span>
            <span className="skill-name">{skill.name}</span>
          </span>

          {/* back: written on in pen */}
          <span className="skill-face skill-face--back" aria-hidden={!flipped}>
            <span className="skill-back-name">{skill.name}</span>
            <span className="skill-line">{skill.line}</span>
            <span className="skill-back-sign">— B</span>
          </span>
        </button>
      </div>
    </figure>
  )
}

/* ---------- the section ---------- */

export default function SkillsCamera() {
  const stageRef = useRef(null)
  const cameraRef = useRef(null)
  const flashRef = useRef(null)
  const [layout, setLayout] = useState(null)
  const total = SKILLS.length

  // Lay everything out for this screen size
  useLayoutEffect(() => {
    const stage = stageRef.current
    const update = () => setLayout(computeLayout(stage.offsetWidth, window.innerHeight, total))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [total])

  // For now the camera just takes a picture: button down, flash, a jolt
  function press() {
    const camera = cameraRef.current
    camera.classList.add('is-pressed')
    setTimeout(() => camera.classList.remove('is-pressed'), 180)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    animate(flashRef.current, { opacity: [0, 0.75, 0] }, { duration: 0.4, ease: 'easeOut' })
    animate(camera, { y: [0, 3, -2, 0] }, { duration: 0.35 })
  }

  return (
    <div className="skills-wrap">
      <div ref={stageRef} className="skills-stage" style={{ height: layout?.H }}>
        {layout && (
          <>
            {/* the ropes, strung between two little nails each */}
            <svg className="skills-ropes" width="100%" height="100%" aria-hidden="true">
              {layout.ropes.map((rope, k) => {
                const d = `M${rope.x0} ${rope.y} Q${(rope.x0 + rope.x1) / 2} ${rope.y + rope.sag * 2} ${rope.x1} ${rope.y}`
                return (
                  <g key={k}>
                    <path d={d} className="rope-base" />
                    <path d={d} className="rope-twist" />
                    <circle cx={rope.x0} cy={rope.y} r="4.5" className="rope-nail" />
                    <circle cx={rope.x1} cy={rope.y} r="4.5" className="rope-nail" />
                  </g>
                )
              })}
            </svg>

            {/* the camera */}
            <div
              className="skills-camera"
              style={{ left: layout.cam.x, top: layout.cam.y, width: layout.cam.w }}
            >
              <button
                ref={cameraRef}
                type="button"
                className="skills-camera-button"
                onClick={press}
                aria-label="Instant camera: take a picture"
              >
                <Camera shots={10} />
                <span ref={flashRef} className="skills-flash" />
              </button>
            </div>

            {/* the skills, hanging on the ropes */}
            <ul className="skills-list">
              {SKILLS.map((skill, i) => (
                <li key={skill.id}>
                  <SkillPolaroid skill={skill} slot={slotFor(layout, i)} pw={layout.pw} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
