/*
  One entry per project = one file folder.
  Listed back → front (the last one is the big folder at the bottom).

  tone   – folder colour: 'cashmere' | 'wood' | 'blush'
  tabX   – where the folder's tab sits: 0 = far left, 100 = far right
  peeks  – cards tucked inside the folder, sticking out of the top.
           x / width are % of the folder width, rotate in degrees.
           Keep them clear of the tab of the folder just behind,
           so they don't cover its label. Optional `mobileX` moves a
           card on phones, where the tabs are wider.
           Add `image: '/images/projects/your-file.jpg'` to show a real picture.
*/

const projects = [
  {
    id: 'project-one',
    title: 'Project One',
    tone: 'cashmere',
    tabX: 84,
    peeks: [
      { x: 9, width: 21, rotate: -4, clip: true },
      { x: 35, width: 23, rotate: 3 }
    ]
  },
  {
    id: 'project-two',
    title: 'Project Two',
    tone: 'wood',
    tabX: 16,
    peeks: [
      { x: 3, width: 16, rotate: -5, clip: true },
      { x: 42, mobileX: 24, width: 16, rotate: 4 }
    ]
  },
  {
    id: 'project-three',
    title: 'Project Three',
    tone: 'cashmere',
    tabX: 62,
    peeks: [
      { x: 47, width: 16, rotate: -3 },
      { x: 77, width: 18, rotate: 4, clip: true }
    ]
  },
  {
    id: 'project-four',
    title: 'Project Four',
    tone: 'blush',
    tabX: 30,
    note: "a few things I've made",
    peeks: [
      { x: 3, width: 16, rotate: 4, clip: true },
      { x: 77, width: 17, rotate: -5 }
    ]
  }
]

export default projects
