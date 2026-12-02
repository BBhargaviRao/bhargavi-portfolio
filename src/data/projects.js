/*
  YOUR PROJECTS — one entry = one file folder.

  Listed back → front: the LAST project is the big folder at the bottom.
  To add a project, add one more { ... } line. Only `title` is needed;
  everything else is worked out for you:

    title  (required) – text on the folder's tab
    image  (optional) – picture on the card peeking out of the folder,
                        e.g. '/images/projects/my-app.jpg'
                        (put the file in public/images/projects/)

    note   (optional) – text on the sticky note inside the file
    pages  (optional) – the pages inside the file, in order:
                        [{ label: 'Overview', title: 'Optional heading',
                           text: ['First paragraph', 'Second paragraph'] }]
                        (4 placeholder pages are used until you add these)

  Optional overrides, only if you want to place something by hand:
    tone   – folder colour: 'cashmere' | 'wood' | 'blush'
             (default: alternates cashmere / wood, front folder is blush)
    tabX   – tab position: 0 = far left, 100 = far right
    card   – { x, mobileX, width, rotate, clip } for the peeking card,
             or `card: false` for no card
    sheets – the loose pages sticking out of the file (each file gets its
             own natural-looking set automatically; see data/fileSheets.js)

  The stack resizes itself for any number of folders.
*/

const projects = [
  { title: 'Project One' },
  { title: 'Project Two' },
  { title: 'Project Three' },
  { title: 'Project Four' }
]

// Handwritten line on the front folder
export const frontNote = "a few things I've made"

export default projects
