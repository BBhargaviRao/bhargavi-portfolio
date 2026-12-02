
import { useState } from 'react'
import './FoldLab.css'

function FoldLab() {
  // React remembers whether the letter is open.
  const [isOpen, setIsOpen] = useState(false)

  function toggleLetter() {
    setIsOpen((previous) => !previous)
  }

  return (
    <main className="fold-lab">
      <div className="fold-lab-content">

        <h1>Paper Animation Lab</h1>

        <p className="lab-instructions">
          Click the paper to unfold it.
          Click again to fold it back.
        </p>

        {/* The area containing the paper */}
        <div className="fold-stage">

          <button
            type="button"
            className={`fold-sheet ${
              isOpen ? 'fold-sheet--open' : ''
            }`}
            onClick={toggleLetter}
            aria-expanded={isOpen}
            aria-label={
              isOpen
                ? 'Fold the letter'
                : 'Unfold the letter'
            }
          >

            {/* BOTTOM HALF: remains stationary */}
            <span className="fold-bottom">

              <span className="fold-bottom-writing">
                I love making small interactions
                feel just right.

                <span className="fold-signature">
                  B &lt;3
                </span>
              </span>

            </span>

            {/* TOP HALF: rotates around the middle */}
            <span className="fold-top">

              {/* Inside surface: contains writing */}
              <span className="fold-top-inside">

                <span className="fold-top-writing">
                  <strong>Oh, hi! I'm Bhargavi.</strong>

                  I design, I code, and I love
                  bringing playful ideas to life.
                </span>

              </span>

              {/* Outside surface: blank paper */}
              <span className="fold-top-outside" />

            </span>

          </button>
        </div>

        <p className="fold-status" aria-live="polite">
          Current state:
          {' '}
          {isOpen ? 'Unfolded' : 'Folded'}
        </p>

        <button
          type="button"
          className="fold-test-button"
          onClick={toggleLetter}
        >
          {isOpen ? 'Fold letter' : 'Unfold letter'}
        </button>

      </div>
    </main>
  )
}

export default FoldLab
