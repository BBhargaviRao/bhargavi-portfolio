import { forwardRef } from 'react'

// A word written over in burgundy, a little heavier
function Accent({ children }) {
  return <span className="letter-accent">{children}</span>
}

// The whole note, written once. It's painted on both halves of the paper and
// each half shows only its own part, so the handwriting runs straight across
// the crease when the letter is open.
function Writing() {
  return (
    <span className="letter-writing" aria-hidden="true">
      <span className="letter-heading">Oh, hi! I’m Bhargavi.</span>

      <span className="letter-body">
        <span className="letter-thought">
          But you can call me <Accent>B</Accent>.
        </span>
        <span className="letter-thought">
          Part <Accent>designer</Accent>, part <Accent>developer</Accent>,
          full-time “what if we tried this?” person.
        </span>
        <span className="letter-thought">
          I mix <Accent>code, creativity &amp; AI</Accent> to build playful
          digital experiences that feel as good as they look.
        </span>
        <span className="letter-thought">
          My brain? Somewhere between a fashion moodboard, a film edit, and a
          Claude Code window.
        </span>
      </span>

      <span className="letter-afterthought">
        Currently under construction (me, not just this website).
      </span>
      <span className="letter-signature">B &lt;3</span>
    </span>
  )
}

// `topRef` is the half that folds; the parent animates its rotateX
// (-180deg = folded down over the bottom half, 0deg = open).
const Letter = forwardRef(function Letter({ topRef, onClick, interactive }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className="letter"
      onClick={onClick}
      tabIndex={interactive ? 0 : -1}
      aria-hidden={!interactive}
      aria-label="Fold the letter and put it back in the envelope"
    >
      <span className="sr-only">
        Oh, hi! I’m Bhargavi. But you can call me B. Part designer, part
        developer, full-time “what if we tried this?” person. I mix code,
        creativity &amp; AI to build playful digital experiences that feel as
        good as they look. My brain? Somewhere between a fashion moodboard, a
        film edit, and a Claude Code window. Currently under construction (me,
        not just this website). B &lt;3
      </span>

      {/* Bottom half: stays put */}
      <span className="letter-half letter-bottom">
        <span className="letter-face letter-face--bottom">
          <Writing />
        </span>
      </span>

      {/* Top half: hinges on the crease */}
      <span ref={topRef} className="letter-half letter-top">
        <span className="letter-face letter-face--inside">
          <Writing />
          <span className="letter-fold-shade" />
        </span>
        <span className="letter-face letter-face--outside" />
      </span>
    </button>
  )
})

export default Letter
