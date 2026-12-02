/*
  Watercolour envelope, drawn in layers so the flap can open on its own.

  Every surface is printed with the same watercolour paper texture
  (/images/envelope-paper.jpg, coloured from the Canva envelope), each from a
  different patch so the folds don't look copy-pasted. Depth comes from soft
  shadows where one fold overlaps another, with light from the top left.

  All layers share a 420 x 280 box (3:2). The flaps get their own 420 x 175
  box so they can hinge on the envelope's top edge.

  Layer order (back → front):
    EnvelopeBack   – inside of the envelope
    FlapInside     – the opened flap, standing up behind the letter
    [letter]
    EnvelopePocket – left / right / bottom folds
    FlapOutside    – the flap when it is shut
*/

import asset from '../asset'

const PAPER_SRC = asset('/images/envelope-paper.jpg')

// Patterns: same paper, different patch / angle for each surface
const PATCHES = {
  back: 'translate(-40 -260) rotate(4)',
  left: 'translate(-300 -120) rotate(-8)',
  right: 'translate(-120 -420) rotate(11)',
  bottom: 'translate(-220 -40) rotate(-3)',
  flapOut: 'translate(-500 -300) rotate(6)',
  flapIn: 'translate(-60 -520) rotate(-5)'
}

export function EnvelopeDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {Object.entries(PATCHES).map(([name, transform]) => (
          <pattern
            key={name}
            id={`env-paper-${name}`}
            patternUnits="userSpaceOnUse"
            width="700"
            height="700"
            patternTransform={transform}
          >
            <image href={PAPER_SRC} width="700" height="700" />
          </pattern>
        ))}

        <filter id="env-blur-2" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <filter id="env-blur-5" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="5" />
        </filter>

        {/* Light / shade washes laid over the paper */}
        <linearGradient id="env-shade-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b4a22" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#6b4a22" stopOpacity="0.08" />
          <stop offset="1" stopColor="#6b4a22" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="env-shade-left" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#6b4a22" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="env-shade-right" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#6b4a22" stopOpacity="0.1" />
          <stop offset="1" stopColor="#6b4a22" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="env-shade-bottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#6b4a22" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="env-shade-flap-out" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b4a22" stopOpacity="0.06" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id="env-shade-flap-in" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#6b4a22" stopOpacity="0.2" />
          <stop offset="1" stopColor="#6b4a22" stopOpacity="0.04" />
        </linearGradient>

        <clipPath id="env-clip-body">
          <rect x="0" y="0" width="420" height="280" rx="3" />
        </clipPath>
      </defs>
    </svg>
  )
}

// Shapes, 420 x 280 space (flaps: 420 x 175)
const BODY = 'M3 0 H417 Q420 0 420 3 V277 Q420 280 417 280 H3 Q0 280 0 277 V3 Q0 0 3 0 Z'
const LEFT = 'M0 1 L190 139 Q203 149 190 159 L0 279 Z'
const RIGHT = 'M420 1 L230 139 Q217 149 230 159 L420 279 Z'
const BOTTOM = 'M1 280 L194 152 Q210 142 226 152 L419 280 Z'
const FLAP = 'M0 0 H420 L228 160 Q210 174 192 160 Z'

// Paper edge: a hair of shadow on the outer side, a hair of light on top
function PaperEdge({ d }) {
  return (
    <>
      <path d={d} fill="none" stroke="#7a5a30" strokeOpacity="0.22" strokeWidth="1" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#fffaf0" strokeOpacity="0.35" strokeWidth="0.6" strokeLinejoin="round" transform="translate(0.4 0.6)" />
    </>
  )
}

function Surface({ d, patch, shade }) {
  return (
    <>
      <path d={d} fill={`url(#env-paper-${patch})`} />
      <path d={d} fill={`url(#${shade})`} />
    </>
  )
}

export function EnvelopeBack() {
  return (
    <svg className="envelope-svg" viewBox="0 0 420 280" aria-hidden="true">
      <Surface d={BODY} patch="back" shade="env-shade-back" />
    </svg>
  )
}

export function EnvelopePocket() {
  return (
    <svg className="envelope-svg" viewBox="0 0 420 280" aria-hidden="true">
      <g clipPath="url(#env-clip-body)">
        <Surface d={LEFT} patch="left" shade="env-shade-left" />
        <PaperEdge d="M190 139 Q203 149 190 159" />

        {/* Right fold sits on the left one: soft shadow where they meet */}
        <path d={RIGHT} fill="#3b2410" opacity="0.18" filter="url(#env-blur-2)" transform="translate(-2 1)" />
        <Surface d={RIGHT} patch="right" shade="env-shade-right" />
        <PaperEdge d="M230 139 Q217 149 230 159" />

        {/* Bottom fold casts the deepest shadow onto the side folds */}
        <path d={BOTTOM} fill="#3b2410" opacity="0.2" filter="url(#env-blur-5)" transform="translate(0 -3)" />
        <path d={BOTTOM} fill="#3b2410" opacity="0.15" filter="url(#env-blur-2)" transform="translate(0 -1)" />
        <Surface d={BOTTOM} patch="bottom" shade="env-shade-bottom" />
        <PaperEdge d="M1 280 L194 152 Q210 142 226 152 L419 280" />
      </g>

      {/* Outer paper edge */}
      <path d={BODY} fill="none" stroke="#7a5a30" strokeOpacity="0.18" strokeWidth="1" />
    </svg>
  )
}

// Flap while shut: hangs down from the top edge
export function FlapOutside() {
  return (
    <svg className="envelope-svg" viewBox="0 0 420 175" aria-hidden="true">
      {/* Shadow on the pocket below */}
      <path d={FLAP} fill="#3b2410" opacity="0.22" filter="url(#env-blur-5)" transform="translate(0 4)" />
      <path d={FLAP} fill="#3b2410" opacity="0.14" filter="url(#env-blur-2)" transform="translate(0 1.5)" />
      <Surface d={FLAP} patch="flapOut" shade="env-shade-flap-out" />
      <PaperEdge d="M420 0 L228 160 Q210 174 192 160 L0 0" />
    </svg>
  )
}

// Flap once open: same shape flipped upright. Its base is pushed 3 units
// past the hinge so it tucks under the envelope's top edge — no gap.
export function FlapInside() {
  return (
    <svg className="envelope-svg" viewBox="0 0 420 175" aria-hidden="true">
      <g transform="translate(0 178) scale(1 -1)">
        <Surface d={FLAP} patch="flapIn" shade="env-shade-flap-in" />
        <PaperEdge d="M420 0 L228 160 Q210 174 192 160 L0 0" />
      </g>
    </svg>
  )
}
