import { useRef, useState } from 'react'
import { motion, useTransform } from 'motion/react'

import asset from '../asset'
import { FILE_ASPECT } from '../data/fileSheets'
import { getFolders } from '../data/folderLayout'
import ProjectFile from './ProjectFile'
import { frontNote } from '../data/projects'
import './ProjectFolders.css'

// Small paper clip, drawn in grey wire
function PaperClip() {
  return (
    <svg className="peek-clip" viewBox="0 0 24 60" aria-hidden="true">
      <path
        d="M8 18 V46 a6 6 0 0 0 12 0 V10 a8 8 0 0 0 -16 0 V44"
        fill="none"
        stroke="#8f8a86"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function PeekCard({ peek, index }) {
  if (!peek) return null

  return (
    <div
      className="peek-card"
      style={{
        '--x': peek.x,
        '--mx': peek.mobileX ?? peek.x,
        '--w': peek.width,
        rotate: `${peek.rotate}deg`
      }}
    >
      <div className={`peek-photo peek-photo--${index % 3}`}>
        {peek.image ? (
          <img src={asset(peek.image)} alt="" draggable={false} />
        ) : (
          <span className="peek-placeholder">project image</span>
        )}
      </div>
      {peek.clip && <PaperClip />}
    </div>
  )
}

function Folder({ project, index, total, progress, reduceMotion, pulled, onOpen }) {
  const { isFront } = project

  // Every folder starts lower than the one behind it, so the stack
  // begins spread out and closes up as you scroll. The spread is shared
  // out between however many folders there are.
  const share = total > 1 ? index / (total - 1) : 0
  const startY = 8 + share * 33
  const y = useTransform(
    progress,
    [0.05 + share * 0.12, 0.8],
    [`${startY}vh`, '0vh']
  )

  return (
    <motion.article
      className={`folder folder--${project.tone}${isFront ? ' folder--front' : ''}${pulled ? ' folder--pulled' : ''}`}
      style={{
        '--i': index,
        '--tab-x': project.tabX,
        zIndex: index + 1,
        y: reduceMotion ? 0 : y
      }}
      aria-labelledby={`${project.id}-title`}
      role="button"
      tabIndex={0}
      onClick={(event) => onOpen(index, event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen(index, event.currentTarget)
        }
      }}
    >
      {/* Everything inside lifts together on hover */}
      <div className="folder-lift">
        {/* Cards tucked inside, behind the front of the folder */}
        <div className="folder-peeks" aria-hidden="true">
          <PeekCard peek={project.card} index={index} />
        </div>

        {/* Front of the folder: tab + body, one continuous sheet */}
        <div className="folder-front">
          {/* The file's loose pages, sticking out of the top (the same
              sheets the open file has, turned sideways) */}
          <div className="folder-papers" aria-hidden="true">
            {project.sheets.map((sheet, i) => (
              <span
                key={i}
                className="folder-paper"
                style={{
                  '--from': sheet.top,
                  '--to': sheet.bottom,
                  '--out': sheet.right,
                  '--in': sheet.left,
                  '--aspect': FILE_ASPECT,
                  rotate: `${sheet.rotate}deg`,
                  backgroundColor: sheet.shade
                }}
              />
            ))}
          </div>
          <div className="folder-sheet" />
          {/* Invisible areas shaped like the folder, so hovering the
              see-through space beside a tab reaches the folder behind */}
          <span className="folder-hit folder-hit--tab" aria-hidden="true" />
          <span className="folder-hit folder-hit--body" aria-hidden="true" />
          <h3 id={`${project.id}-title`} className="folder-label">
            {project.tab ?? project.title}
          </h3>
          {isFront && frontNote && <p className="folder-note">{frontNote}</p>}
        </div>
      </div>
    </motion.article>
  )
}

// Worked out once: the project list only changes when the code does
const folders = getFolders()

/* ---------- measuring the stack, so the open file can start exactly on top ----------
   Returns the folder's position, its tab, and what sits in front of it
   (the next folder's tab and any cards) so the file can stay "behind"
   those while it's still in the stack. */

function cardCorners(card) {
  const rect = card.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const w = card.offsetWidth / 2
  const h = card.offsetHeight / 2
  const angle = (parseFloat(getComputedStyle(card).rotate) || 0) * (Math.PI / 180)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [
    cx + x * cos - y * sin,
    cy + x * sin + y * cos
  ])
}

function measureFolder(folderEls, index, wallTop) {
  const folder = folderEls[index]
  const sheet = folder.querySelector('.folder-sheet').getBoundingClientRect()
  const label = folder.querySelector('.folder-label')
  const tab = label.getBoundingClientRect()

  const geo = {
    left: sheet.left,
    top: sheet.top,
    width: sheet.width,
    tab: { left: tab.left - sheet.left, width: tab.width, height: tab.height },
    labelFont: parseFloat(getComputedStyle(label).fontSize),
    line: null,
    holes: []
  }

  const nextFolder = folderEls[index + 1]
  if (nextFolder) {
    const nextTab = nextFolder.querySelector('.folder-label').getBoundingClientRect()
    geo.line = nextTab.bottom
    geo.holes.push({ type: 'tab', x: nextTab.left, y: nextTab.top, w: nextTab.width, h: nextTab.height })
    for (let j = index + 1; j < folderEls.length; j += 1) {
      const card = folderEls[j].querySelector('.peek-card')
      if (card) geo.holes.push({ type: 'card', points: cardCorners(card) })
    }
  } else {
    // The front folder: only the box's front wall is in front of it
    geo.line = wallTop
  }
  return geo
}

// Hold the folder exactly as it is (lifted by hover or not) while its
// file is out, so the file can come back to the very same spot.
function freeze(nodes) {
  nodes.forEach((node) => {
    if (!node) return
    const style = getComputedStyle(node)
    node.style.transition = 'none'
    node.style.translate = style.translate
    node.style.filter = style.filter
  })
}

function unfreeze(nodes) {
  nodes.forEach((node) => {
    if (!node) return
    node.style.transition = ''
    node.style.translate = ''
    node.style.filter = ''
  })
}

export default function ProjectFolders({ progress, reduceMotion }) {
  const stackRef = useRef(null)
  const wallRef = useRef(null)
  // The file that's out of the stack: { index, folderEl, cardEl }
  const [open, setOpen] = useState(null)
  // The folder's front is hidden only once the file is on screen over it
  const [pulled, setPulled] = useState(null)

  function openFile(index, folderEl) {
    if (open) return
    const cardEl = folderEl.querySelector('.peek-card')
    freeze([folderEl.querySelector('.folder-lift'), cardEl])
    setOpen({ index, folderEl, cardEl })
  }

  function measure() {
    const folderEls = stackRef.current.querySelectorAll('.folder')
    const wallTop = wallRef.current.getBoundingClientRect().top
    return measureFolder(folderEls, open.index, wallTop)
  }

  function onFileClosed() {
    const { folderEl, cardEl } = open
    // The real folder takes over again, in exactly the same spot, then
    // settles back into the stack
    setOpen(null)
    setPulled(null)
    requestAnimationFrame(() => unfreeze([folderEl.querySelector('.folder-lift'), cardEl]))
    folderEl.focus({ preventScroll: true })
  }

  return (
    <div
      className="file-box"
      style={{
        '--count': folders.length,
        '--gaps': Math.max(folders.length - 1, 1)
      }}
    >
      {/* Inside of the box's back wall, behind the folders */}
      <div className="file-box-back" aria-hidden="true" />

      <div className="folder-stack-frame">
        <div ref={stackRef} className="folder-stack">
          {folders.map((project, index) => (
            <Folder
              key={project.id}
              project={project}
              index={index}
              total={folders.length}
              progress={progress}
              reduceMotion={reduceMotion}
              pulled={pulled === index}
              onOpen={openFile}
            />
          ))}
        </div>
      </div>

      {/* Front wall of the box, in front of the folders' lower halves */}
      <div ref={wallRef} className="file-box-front" aria-hidden="true">
        <div className="file-box-label">
          <span>projects</span>
        </div>
      </div>

      {open && (
        <ProjectFile
          key={open.index}
          project={folders[open.index]}
          measure={measure}
          cardEl={open.cardEl}
          onReady={() => setPulled(open.index)}
          onClosed={onFileClosed}
        />
      )}
    </div>
  )
}
