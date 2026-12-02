import { motion, useTransform } from 'motion/react'

import asset from '../asset'
import projects from '../data/projects'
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

function Folder({ project, index, total, progress, reduceMotion }) {
  const isFront = index === total - 1

  // Every folder starts lower than the one behind it, so the stack
  // begins spread out and closes up as you scroll.
  const startY = 8 + index * 11
  const y = useTransform(
    progress,
    [0.05 + index * 0.04, 0.8],
    [`${startY}vh`, '0vh']
  )

  return (
    <motion.article
      className={`folder folder--${project.tone}${isFront ? ' folder--front' : ''}`}
      style={{
        '--i': index,
        '--tab-x': project.tabX,
        zIndex: index + 1,
        y: reduceMotion ? 0 : y
      }}
      aria-labelledby={`${project.id}-title`}
      tabIndex={0}
    >
      {/* Everything inside lifts together on hover */}
      <div className="folder-lift">
        {/* Cards tucked inside, behind the front of the folder */}
        <div className="folder-peeks" aria-hidden="true">
          {project.peeks.map((peek, i) => (
            <PeekCard key={i} peek={peek} index={index + i} />
          ))}
        </div>

        {/* Front of the folder: tab + body, one continuous sheet */}
        <div className="folder-front">
          <div className="folder-sheet" />
          {/* Invisible areas shaped like the folder, so hovering the
              see-through space beside a tab reaches the folder behind */}
          <span className="folder-hit folder-hit--tab" aria-hidden="true" />
          <span className="folder-hit folder-hit--body" aria-hidden="true" />
          <h3 id={`${project.id}-title`} className="folder-label">
            {project.title}
          </h3>
          {project.note && <p className="folder-note">{project.note}</p>}
        </div>
      </div>
    </motion.article>
  )
}

export default function ProjectFolders({ progress, reduceMotion }) {
  return (
    <div className="folder-stack-frame">
      <div
        className="folder-stack"
        style={{ '--count': projects.length }}
      >
        {projects.map((project, index) => (
          <Folder
            key={project.id}
            project={project}
            index={index}
            total={projects.length}
            progress={progress}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </div>
  )
}
