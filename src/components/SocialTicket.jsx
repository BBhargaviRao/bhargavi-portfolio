import { SOCIALS } from '../data/contact'

/* A ticket in three parts, like a cinema ticket:
   name + handle | the platform's logo, big | a tear-off stub with a barcode */

function GitHubLogo() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  )
}

function LinkedInLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="4" y="4" width="40" height="40" rx="6" fill="currentColor" />
      <g fill="var(--pass-art)">
        <rect x="11" y="19" width="6" height="18" rx="1" />
        <circle cx="14" cy="12.6" r="3.5" />
        <path d="M21 19h5.6v2.6c1-1.7 3.2-3.1 6-3.1 5 0 6.4 3.2 6.4 7.8V37h-6V27.6c0-2.4-.6-4-2.8-4-2.4 0-3.2 1.7-3.2 4.2V37h-6z" />
      </g>
    </svg>
  )
}

function PinterestLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="currentColor" />
      <path
        fill="var(--pass-art)"
        d="M24.6 10.5c-8 0-12.1 5.7-12.1 10.5 0 2.9 1.1 5.5 3.5 6.5.4.2.7 0 .8-.4l.3-1.3c.1-.4.1-.6-.2-1-.7-.8-1.1-1.9-1.1-3.4 0-4.4 3.3-8.3 8.6-8.3 4.7 0 7.2 2.9 7.2 6.7 0 5-2.2 9.3-5.6 9.3-1.8 0-3.2-1.5-2.8-3.4.5-2.2 1.6-4.6 1.6-6.2 0-1.4-.8-2.6-2.4-2.6-1.9 0-3.4 2-3.4 4.6 0 1.7.6 2.8.6 2.8l-2.3 9.6c-.7 2.9-.1 6.4 0 6.8 0 .2.3.3.4.1.2-.2 2.4-3 3.2-5.7l1.2-4.7c.6 1.2 2.4 2.2 4.3 2.2 5.6 0 9.5-5.1 9.5-12 0-5.2-4.4-10-11.1-10z"
      />
    </svg>
  )
}

const LOGOS = {
  github: GitHubLogo,
  linkedin: LinkedInLogo,
  pinterest: PinterestLogo
}

// Bar positions for a barcode that's always the same for the same text
function makeBars(text) {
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

function Barcode({ text }) {
  return (
    <svg className="pass-barcode" viewBox="0 0 30 98" preserveAspectRatio="none" aria-hidden="true">
      <g fill="currentColor">
        {makeBars(text).map((bar) => (
          <rect key={bar.y} x="0" y={bar.y} width="30" height={bar.thick} />
        ))}
      </g>
    </svg>
  )
}

export function SocialTicket({ platform, number }) {
  const social = SOCIALS[platform]
  const Logo = LOGOS[platform]
  const code = `15111500${number}51 15151510${number}`

  return (
    <div className={`board-pass board-pass--${platform}`}>
      <div className="pass-info">
        <p className="pass-name">{social.name}</p>
        <p className="pass-handle">{social.handle}</p>
        <p className="pass-line">
          admit one
          <br />
          come say hi ↗
        </p>
      </div>
      <div className="pass-art">{Logo && <Logo />}</div>
      <div className="pass-stub">
        <Barcode text={platform} />
        <span className="pass-code">{code}</span>
      </div>
    </div>
  )
}
