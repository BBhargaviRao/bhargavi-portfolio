import projects from './projects'
import { makeSheets } from './fileSheets'

/*
  Fills in everything a project doesn't set by hand.

  Tabs and cards follow a repeating 4-step pattern. Each card is placed
  so it never covers the label of the tab on the folder just behind it,
  and because the pattern repeats as a cycle, that stays true for any
  number of projects (5, 9, 20…).
*/

const PATTERN = [
  { tabX: 84, card: { x: 64, width: 21, rotate: -4, clip: true } },
  { tabX: 16, card: { x: 42, mobileX: 24, width: 19, rotate: 4 } },
  { tabX: 62, card: { x: 78, width: 18, rotate: -3, clip: true } },
  { tabX: 30, card: { x: 4, width: 17, rotate: 4 } }
]

// Pages every file gets until real content is written
const PLACEHOLDER_PAGES = [
  {
    label: 'Overview',
    text: [
      'What this project is, who it was for, and the problem it set out to solve.',
      'Content coming soon.'
    ]
  },
  {
    label: 'Process',
    text: [
      'Research, sketches, the messy middle, and the "what if we tried this?" moments.',
      'Content coming soon.'
    ]
  },
  {
    label: 'Design',
    text: [
      'Screens, interactions and the details that make it feel right.',
      'Content coming soon.'
    ]
  },
  {
    label: 'Outcome',
    text: [
      'What shipped, what changed, and what I learned along the way.',
      'Content coming soon.'
    ]
  }
]

const PLACEHOLDER_NOTE = 'notes to self: the full story goes here soon ♡'

// The very first folder has nothing behind it, so its card can sit left
const FIRST_CARD = { x: 12, width: 22, rotate: -4, clip: true }

function slug(text, index) {
  const base = String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${base || 'project'}-${index + 1}`
}

export function getFolders() {
  const total = projects.length

  return projects.map((project, index) => {
    const step = PATTERN[index % PATTERN.length]
    const isFront = index === total - 1

    let card = null
    if (project.card !== false) {
      card = {
        ...(index === 0 ? FIRST_CARD : step.card),
        ...project.card,
        image: project.card?.image ?? project.image
      }
    }

    return {
      ...project,
      id: project.id ?? slug(project.title, index),
      tone: project.tone ?? (isFront ? 'blush' : index % 2 ? 'wood' : 'cashmere'),
      tabX: project.tabX ?? step.tabX,
      number: index + 1,
      pages: project.pages?.length ? project.pages : PLACEHOLDER_PAGES,
      note: project.note ?? PLACEHOLDER_NOTE,
      sheets: project.sheets ?? makeSheets(index),
      card,
      isFront
    }
  })
}
