/* Little drawings of each skill, for the polaroid pictures (64 × 64). */

function Figma() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path fill="#F24E1E" d="M26 8h6v12h-6a6 6 0 0 1 0-12z" />
      <path fill="#FF7262" d="M32 8h6a6 6 0 0 1 0 12h-6z" />
      <path fill="#A259FF" d="M26 20h6v12h-6a6 6 0 0 1 0-12z" />
      <circle fill="#1ABCFE" cx="38" cy="26" r="6" />
      <path fill="#0ACF83" d="M26 32h6v6a6 6 0 1 1-6-6z" />
    </svg>
  )
}

function Flutter() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path fill="#54C5F8" d="M38 6h12L22 34l-6-6z" />
      <path fill="#54C5F8" d="M38 30h12L35 45l-6-6z" />
      <path fill="#01579B" d="M29 39l6 6 15 15H38L23 45z" />
      <path fill="#29B6F6" d="M23 45l6-6 6 6-6 6z" />
    </svg>
  )
}

function Firebase() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path fill="#FFA000" d="M15 47 22 7c.2-1.2 1.8-1.5 2.4-.4L32 20z" />
      <path fill="#F57C00" d="m36 26-6-11c-.5-1-2-1-2.5 0L15 47z" />
      <path fill="#FFCA28" d="M15 47 43 13c.6-.7 1.8-.4 2 .5L50 47l-17 9.6a3 3 0 0 1-3 0z" />
    </svg>
  )
}

function Canva() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="canva-g" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#00C4CC" />
          <stop offset="0.55" stopColor="#6C47FF" />
          <stop offset="1" stopColor="#7D2AE8" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="24" fill="url(#canva-g)" />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        d="M39 23.5c-1.8-2.2-4.4-3.4-7.2-3.2-6 .4-10.3 6.4-9.6 13 .6 5.4 5 8.9 10 8 2.8-.5 5-2.2 6.6-4.6"
      />
    </svg>
  )
}

function ClaudeCode() {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315, 22, 112, 202, 292]
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <g fill="#D97757" transform="translate(32 30)">
        {rays.map((angle, i) => (
          <rect
            key={angle}
            x="-2.6"
            y={i < 8 ? -21 : -16}
            width="5.2"
            height={i < 8 ? 19 : 14}
            rx="2.6"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="5" />
      </g>
      <text
        x="32"
        y="61"
        textAnchor="middle"
        fontFamily="'Courier Prime', 'Courier New', monospace"
        fontSize="9"
        fontWeight="700"
        fill="#30160f"
      >
        {'>_'}
      </text>
    </svg>
  )
}

function Python() {
  const snake =
    'M31.6 6c-10.6 0-10 4.6-10 4.6V16h10.2v1.6H17.6S10 16.8 10 28.4s6.6 11.2 6.6 11.2h4v-5.4s-.2-6.6 6.6-6.6h11.2s6.4.1 6.4-6.2V11.8S45.8 6 31.6 6z'
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path fill="#3776AB" d={snake} />
      <circle cx="26.2" cy="10.9" r="1.9" fill="#fff" />
      <g transform="rotate(180 32 32.5)">
        <path fill="#FFD43B" d={snake} />
        <circle cx="26.2" cy="10.9" r="1.9" fill="#fff" />
      </g>
    </svg>
  )
}

function Sql() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <g fill="#f7e4d7" stroke="#54110f" strokeWidth="3">
        <path d="M14 15v34c0 4 8 7 18 7s18-3 18-7V15" />
        <path d="M14 26c0 4 8 7 18 7s18-3 18-7M14 37c0 4 8 7 18 7s18-3 18-7" fill="none" />
        <ellipse cx="32" cy="15" rx="18" ry="7" />
      </g>
      <text
        x="32"
        y="18"
        textAnchor="middle"
        fontFamily="'Courier Prime', 'Courier New', monospace"
        fontSize="8"
        fontWeight="700"
        fill="#54110f"
      >
        SQL
      </text>
    </svg>
  )
}

function Sparkle() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path fill="#54110f" d="M32 8c2 12 6 18 18 24-12 4-16 10-18 24-2-14-6-20-18-24 12-6 16-12 18-24z" />
    </svg>
  )
}

const ICONS = {
  figma: Figma,
  flutter: Flutter,
  firebase: Firebase,
  canva: Canva,
  'claude-code': ClaudeCode,
  python: Python,
  sql: Sql
}

export default function SkillIcon({ id }) {
  const Icon = ICONS[id] ?? Sparkle
  return <Icon />
}
