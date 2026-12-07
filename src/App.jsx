import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from 'motion/react'

import {
  EnvelopeBack,
  EnvelopeDefs,
  EnvelopePocket,
  FlapInside,
  FlapOutside
} from './components/EnvelopeArtwork'
import Letter from './components/Letter'
import ContactBoard from './components/ContactBoard'
import ProjectFolders from './components/ProjectFolders'
import SkillsCamera from './components/SkillsCamera'
import asset from './asset'
import './App.css'

// Stop-motion timing for the homepage entrance (unchanged)
const stopMotion = {
  duration: 1.55,
  ease: 'steps(1, end)',
  times: [0, 0.12, 0.25, 0.39, 0.54, 0.7, 0.82, 0.92, 1]
}

function PhotoBooth() {
  return (
    <div className="photobooth-position">
      <motion.img
        className="photobooth"
        src={asset('/images/photobooth-transparent.png')}
        alt="Four black-and-white photobooth portraits of Bhargavi"
        draggable={false}
        initial={{
          x: -320,
          y: -150,
          rotate: -26
        }}
        animate={{
          x: [-320, -260, -205, -145, -80, -20, 8, -4, 0],
          y: [-150, -128, -105, -75, -40, -12, 6, -3, 0],
          rotate: [-26, -18, -24, -15, -12, -7, -12, -8, -9]
        }}
        transition={stopMotion}
      />
    </div>
  )
}

/* ---------------------------------------------------------------
   Scrapbook hop for the envelope leaving / coming back.
   Same zig-zag path, timing and easing the entrance actually plays
   with ('steps(1, end)' isn't a Motion easing, so Motion falls back
   to easeInOut on each hop — that's the feel you see on load).
---------------------------------------------------------------- */

// The entrance, written as fractions of its travel (1 = fully off-screen)
const HOP_X = [1, 0.83, 0.64, 0.44, 0.24, 0.06, -0.03, 0.016, 0]
const HOP_Y = [-120, -105, -78, -51, -27, -9, 5, -2, 0]
const HOP_ROTATE = [15, 9, 13, 5, -3, 3, -2, 1, 0]
const HOP_TIMES = stopMotion.times
const HOP_DURATION = 1.35

const reversedTimes = HOP_TIMES.map((t) => 1 - t).reverse()

// Smooth easing for paper moving in hand
const PAPER_EASE = [0.65, 0, 0.35, 1]
const LIFT_EASE = [0.45, 0, 0.2, 1]

// Letter poses (percentages are of the letter's own size; the letter
// scales and rotates around the middle of its folded half)
const LETTER_INSIDE = { x: '0%', y: '-22%', scale: 0.82, rotate: 0 }
const LETTER_LIFTED = { x: '0%', y: '-75%', scale: 0.82, rotate: 0 }
const LETTER_CENTRED = { x: '4%', y: '-25%', scale: 1, rotate: -3 }
const LETTER_OPEN = { y: '0%' }

function ScrapbookLetter() {
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState('arriving')
  const [letterUp, setLetterUp] = useState(false)
  const busy = useRef(false)

  const wiggleRef = useRef(null)
  const wiggleAnim = useRef(null)
  const flapOutRef = useRef(null)
  const flapInRef = useRef(null)
  const holderRef = useRef(null)
  const letterRef = useRef(null)
  const letterTopRef = useRef(null)
  const envelopeBtnRef = useRef(null)

  // Shared by the back layer and the front layer of the envelope, so
  // they travel together while the letter (between them) stays put.
  const travelX = useMotionValue(0)
  const travelY = useMotionValue(0)
  const travelRotate = useMotionValue(0)

  const t = (seconds) => (reduceMotion ? 0 : seconds)

  /* ----- idle wiggle ----- */

  function startWiggle() {
    if (reduceMotion || !wiggleRef.current) return
    wiggleAnim.current?.stop()
    wiggleAnim.current = animate(
      wiggleRef.current,
      { rotate: [0, -2.4, 2.1, -1.4, 0.8, 0] },
      {
        duration: 0.85,
        ease: 'easeInOut',
        repeat: Infinity,
        repeatDelay: 1.9,
        delay: 0.5
      }
    )
  }

  async function stopWiggle() {
    wiggleAnim.current?.stop()
    wiggleAnim.current = null
    await animate(
      wiggleRef.current,
      { rotate: 0 },
      { duration: t(0.2), ease: 'easeOut' }
    )
  }

  useEffect(() => () => wiggleAnim.current?.stop(), [])

  // The letter starts folded: top half laid down over the bottom half
  useLayoutEffect(() => {
    animate(letterTopRef.current, { rotateX: -180 }, { duration: 0 })
  }, [])

  function handleEntranceDone() {
    setPhase('closed')
    startWiggle()
  }

  /* ----- envelope travel ----- */

  function travelDistance() {
    return Math.max(window.innerWidth, 900)
  }

  function envelopeLeaves() {
    const d = travelDistance()
    const opts = {
      duration: t(HOP_DURATION),
      ease: 'easeInOut',
      times: reversedTimes
    }
    return Promise.all([
      animate(travelX, [...HOP_X].reverse().map((f) => f * d), opts),
      animate(travelY, [...HOP_Y].reverse(), opts),
      animate(travelRotate, [...HOP_ROTATE].reverse(), opts)
    ])
  }

  function envelopeReturns() {
    const d = travelDistance()
    const opts = {
      duration: t(HOP_DURATION),
      ease: 'easeInOut',
      times: HOP_TIMES
    }
    return Promise.all([
      animate(travelX, HOP_X.map((f) => f * d), opts),
      animate(travelY, HOP_Y, opts),
      animate(travelRotate, HOP_ROTATE, opts)
    ])
  }

  /* ----- flap: outside face swings up to 90°, then the inside face
           takes over and lays back. Swapping at 90° keeps the flap
           in front of the letter while shut and behind it when open. */

  async function openFlap() {
    await animate(
      flapOutRef.current,
      { rotateX: 90 },
      { duration: t(0.3), ease: 'easeIn' }
    )
    flapOutRef.current.style.visibility = 'hidden'
    flapInRef.current.style.visibility = 'visible'
    await animate(
      flapInRef.current,
      { rotateX: 0 },
      { duration: t(0.38), ease: 'easeOut' }
    )
  }

  async function closeFlap() {
    await animate(
      flapInRef.current,
      { rotateX: -90 },
      { duration: t(0.3), ease: 'easeIn' }
    )
    flapInRef.current.style.visibility = 'hidden'
    flapOutRef.current.style.visibility = 'visible'
    await animate(
      flapOutRef.current,
      { rotateX: 0 },
      { duration: t(0.4), ease: [0.2, 0.9, 0.3, 1.15] }
    )
  }

  /* ----- letter ----- */

  function bringLetterForward(forward) {
    holderRef.current.style.zIndex = forward ? 5 : 2
    setLetterUp(forward)
  }

  function bottomWriting() {
    return holderRef.current.querySelector(
      '.letter-face--bottom .letter-writing'
    )
  }

  function foldShade() {
    return holderRef.current.querySelector('.letter-fold-shade')
  }

  function unfold() {
    return Promise.all([
      animate(
        foldShade(),
        { opacity: [1, 0] },
        { duration: t(1.05), ease: 'easeOut' }
      ),
      animate(
        bottomWriting(),
        { opacity: 1 },
        { duration: t(0.35), delay: t(0.15) }
      ),
      animate(
        letterTopRef.current,
        { rotateX: 0 },
        { duration: t(1.05), ease: PAPER_EASE }
      ),
      animate(holderRef.current, LETTER_OPEN, {
        duration: t(1.05),
        ease: PAPER_EASE
      })
    ])
  }

  function fold() {
    return Promise.all([
      animate(
        foldShade(),
        { opacity: [0, 1] },
        { duration: t(0.95), ease: 'easeIn' }
      ),
      animate(
        bottomWriting(),
        { opacity: 0 },
        { duration: t(0.3), delay: t(0.6) }
      ),
      animate(
        letterTopRef.current,
        { rotateX: -180 },
        { duration: t(0.95), ease: PAPER_EASE }
      ),
      animate(holderRef.current, { y: LETTER_CENTRED.y }, {
        duration: t(0.95),
        ease: PAPER_EASE
      })
    ])
  }

  /* ----- full sequences ----- */

  async function openLetter() {
    if (busy.current || phase !== 'closed') return
    busy.current = true
    setPhase('opening')

    await stopWiggle()
    await openFlap()

    // Folded letter slides up out of the pocket
    await animate(holderRef.current, LETTER_LIFTED, {
      duration: t(0.8),
      ease: LIFT_EASE
    })

    // It's clear of the envelope now, so it can sit on top
    bringLetterForward(true)

    // Envelope hops away while the letter settles in the middle
    await Promise.all([
      envelopeLeaves(),
      animate(holderRef.current, LETTER_CENTRED, {
        duration: t(0.95),
        ease: PAPER_EASE,
        delay: t(0.1)
      })
    ])

    // Top half opens up
    await unfold()

    setPhase('open')
    busy.current = false
    letterRef.current?.focus({ preventScroll: true })
  }

  async function closeLetter() {
    if (busy.current || phase !== 'open') return
    busy.current = true
    setPhase('closing')

    await fold()

    // Envelope hops back in while the folded letter lifts above its opening
    await Promise.all([
      envelopeReturns(),
      animate(holderRef.current, LETTER_LIFTED, {
        duration: t(1.0),
        ease: PAPER_EASE,
        delay: t(0.2)
      })
    ])

    bringLetterForward(false)

    // Slide back into the pocket
    await animate(holderRef.current, LETTER_INSIDE, {
      duration: t(0.75),
      ease: [0.4, 0, 0.2, 1]
    })

    await closeFlap()

    setPhase('closed')
    busy.current = false
    startWiggle()
    envelopeBtnRef.current?.focus({ preventScroll: true })
  }

  const travelStyle = { x: travelX, y: travelY, rotate: travelRotate }

  return (
    <div className={`mail-scene${letterUp ? ' mail-scene--letter-up' : ''}`}>
      <EnvelopeDefs />

      {/* Entrance (unchanged) */}
      <motion.div
        className="envelope-entrance"
        initial={{
          x: 320,
          y: -120,
          rotate: 22
        }}
        animate={{
          x: [320, 265, 205, 140, 78, 20, -9, 5, 0],
          y: [-120, -105, -78, -51, -27, -9, 5, -2, 0],
          rotate: [22, 16, 20, 12, 4, 10, 5, 8, 7]
        }}
        transition={{
          ...stopMotion,
          duration: 1.65,
          delay: 0.3
        }}
        onAnimationComplete={handleEntranceDone}
      >
        <motion.div
          ref={wiggleRef}
          className="envelope-wiggle"
          style={{ originY: 0.9 }}
        >
          {/* Back of the envelope + inside of the opened flap */}
          <motion.div className="env-layer env-layer--back" style={travelStyle}>
            <EnvelopeBack />
            <motion.div
              ref={flapInRef}
              className="env-flap env-flap--inside"
              initial={{ rotateX: -90 }}
              style={{ originY: 1, transformPerspective: 900 }}
            >
              <FlapInside />
            </motion.div>
          </motion.div>

          {/* The letter lives between the two envelope layers */}
          <motion.div
            ref={holderRef}
            className="letter-holder"
            initial={LETTER_INSIDE}
            style={{ originY: 0.75 }}
          >
            <Letter
              ref={letterRef}
              topRef={letterTopRef}
              onClick={closeLetter}
              interactive={phase === 'open'}
            />
          </motion.div>

          {/* Front pocket + closed flap */}
          <motion.div className="env-layer env-layer--front" style={travelStyle}>
            <EnvelopePocket />
            <motion.div
              ref={flapOutRef}
              className="env-flap env-flap--outside"
              initial={{ rotateX: 0 }}
              style={{ originY: 0, transformPerspective: 900 }}
            >
              <FlapOutside />
            </motion.div>

            <button
              ref={envelopeBtnRef}
              type="button"
              className="envelope-click"
              onClick={openLetter}
              disabled={phase !== 'closed'}
              aria-label="Open Bhargavi's letter"
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}

/* ---------------------------------------------------------------
   Landing → projects, tied to the scroll position.
   Only transform and opacity are animated, so the browser can do it
   on the GPU on any screen. Scroll progress for the folders goes
   through a spring, which smooths out chunky mouse-wheel steps
   (Windows) as well as trackpad flicks (Mac).
---------------------------------------------------------------- */

function App() {
  const reduceMotion = useReducedMotion()
  const landingRef = useRef(null)
  const projectsRef = useRef(null)

  // 0 while the landing fills the screen → 1 once it has scrolled away
  const { scrollYProgress: leaving } = useScroll({
    target: landingRef,
    offset: ['start start', 'end start']
  })

  // 0 when the projects page peeks in at the bottom → 1 when it reaches the top
  const { scrollYProgress: arriving } = useScroll({
    target: projectsRef,
    offset: ['start end', 'start start']
  })
  const arrivingSmooth = useSpring(arriving, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.0005
  })

  // Landing drifts up a little slower than the page, shrinks and fades
  const sceneY = useTransform(leaving, [0, 1], ['0dvh', '22dvh'])
  const sceneScale = useTransform(leaving, [0, 1], [1, 0.93])
  const sceneOpacity = useTransform(leaving, [0.1, 0.75], [1, 0])

  // Burgundy cross-fades into Silk Beach
  const lightOpacity = useTransform(leaving, [0.3, 0.85], [0, 1])

  return (
    <main className="portfolio">
      <motion.div
        className="page-light"
        aria-hidden="true"
        style={{ opacity: lightOpacity }}
      />

      <section ref={landingRef} className="portfolio-home">
        <motion.div
          className="scrapbook-scene"
          style={
            reduceMotion
              ? undefined
              : { y: sceneY, scale: sceneScale, opacity: sceneOpacity }
          }
        >
          <ScrapbookLetter />
          <PhotoBooth />
        </motion.div>
      </section>

      <section
        ref={projectsRef}
        className="projects-page"
        aria-labelledby="projects-title"
      >
        <h2 id="projects-title" className="sr-only">
          Projects
        </h2>
        <ProjectFolders
          progress={arrivingSmooth}
          reduceMotion={reduceMotion}
        />
        <p className="scroll-cue" aria-hidden="true">
          keep scrolling <span className="scroll-cue-arrow">↓</span>
        </p>
      </section>

      {/* Skills: an instant camera that prints them as polaroids */}
      <section className="skills-page" aria-labelledby="skills-title">
        <h2 id="skills-title" className="sr-only">
          Skills
        </h2>
        <SkillsCamera />
      </section>

      {/* Contact: a cork board you can rearrange */}
      <section className="contact-page" aria-labelledby="contact-title">
        <h2 id="contact-title" className="sr-only">
          Say hi
        </h2>
        <ContactBoard />
      </section>
    </main>
  )
}

export default App
