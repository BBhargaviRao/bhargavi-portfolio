/*
  YOUR PROJECTS — one entry = one file folder.

  Listed back → front: the LAST project is the big folder at the bottom.
  To add a project, add one more { ... } line. Only `title` is needed;
  everything else is worked out for you:

    title  (required) – text on the folder's tab
    image  (optional) – picture on the card peeking out of the folder,
                        e.g. '/images/projects/my-app.jpg'
                        (put the file in public/images/projects/)

    photos (optional) – screenshots inside the file, each paper-clipped
                        straight onto the folder (up to 2). Without them,
                        `image` is shown as a clipped polaroid.
    note   (optional) – text on the sticky note inside the file
    pages  (optional) – the pages inside the file, in order:
                        [{ label: 'Overview', title: 'Optional heading',
                           tagline: 'Optional bold line',
                           text: ['First paragraph', 'Second paragraph'],
                           stats: [{ value: '73%', label: '...', wide: true }],
                           facts: [['Role', '...'], ['Timeline', '...']] }]
                        Each page can also have (all optional, shown in
                        this order): image { src, alt }, subheading,
                        points (**bold** works), features [{ icon: 'chat' |
                        'shield' | 'clock', title, text }], bars [{ value:
                        '8/11', unit, label }], findings [{ value, context,
                        action }], closing, quote { text, by }, callout,
                        skills ['…'] (written along the bottom).
                        No pages yet → 4 "coming soon" placeholder pages.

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
  {
    title: 'NudgeLab',
    image: '/images/projects/nudgelab-codesign.jpg',
    photos: ['/images/projects/nudgelab-parent.jpg', '/images/projects/nudgelab-kids.jpg'],
    note: 'what if we started more conversations instead of setting more restrictions?',
    pages: [
      {
        label: 'Overview',
        title: 'NudgeLab',
        tagline: 'Less monitoring. More meaningful conversations.',
        text: [
          'Designed, built and evaluated a mobile app that helps parents and children develop healthier digital habits through daily reflection and conversation.'
        ],
        stats: [
          { value: '73%', label: 'of families reported increased communication', wide: true },
          { value: '22', label: 'participants' },
          { value: '7 days', label: 'field study' }
        ],
        facts: [
          ['Role', 'Researcher, Designer & Developer'],
          ['Context', "Master's thesis · Boise State"],
          ['Timeline', '2025–2026']
        ]
      },
      {
        label: 'Discover',
        title: 'Listening before designing.',
        text: [
          'I engaged directly with parents and children through interviews and co-design to understand their experiences beyond screen-time statistics.'
        ],
        stats: [
          { value: '11', label: 'families' },
          { value: '20–40', label: 'minute interviews' }
        ],
        image: {
          src: '/images/projects/nudgelab-codesign.jpg',
          alt: 'A co-design session: Bhargavi and a family sketching ideas together on a large paper pad on the floor'
        },
        subheading: 'What I uncovered',
        points: [
          'Parents needed **context**, not just numbers.',
          'Children needed **a voice**, not just rules.',
          'Families needed **opportunities to talk**.'
        ],
        skills: ['Interviewing', 'Co-design', 'Thematic analysis']
      },
      {
        label: 'Design',
        title: 'Turning insights into action.',
        text: ['Translated competing family needs into three intentional product decisions.'],
        features: [
          { icon: 'chat', title: 'Encourage reflection', text: 'Short daily prompts instead of more monitoring statistics.' },
          { icon: 'shield', title: 'Empower children', text: 'Let children decide which responses to share with parents.' },
          { icon: 'clock', title: 'Reduce friction', text: 'Two daily check-ins per person, designed around family routines.' }
        ],
        closing: 'Built and deployed a functional AI-assisted mobile experience using **Flutter** and **Firebase**.',
        skills: ['Design thinking', 'Responsible AI', 'Development']
      },
      {
        label: 'Impact',
        title: 'The biggest impact happened outside the app.',
        text: [
          'Evaluated NudgeLab through a seven-day field study and analyzed pre- and post-study interviews.'
        ],
        bars: [
          { value: '8/11', unit: 'families', label: 'Reported increased communication' },
          { value: '4/11', unit: 'families', label: 'Had conversations prompted by NudgeLab' },
          { value: '4/11', unit: 'families', label: 'Discovered new opportunities for awareness' }
        ],
        quote: {
          text: 'I wouldn’t have probably had that conversation if we weren’t using the app and talking about it.',
          by: 'Parent participant, P03'
        },
        skills: ['Field research', 'Evaluation', 'Data analysis']
      },
      {
        label: 'Reflect & Evolve',
        title: 'Good research doesn’t end with good results.',
        text: ['Identified three opportunities for improvement through participant feedback.'],
        findings: [
          { value: '8/11', context: 'Families retained monitoring for safety.', action: 'Combine monitoring with reflection.' },
          { value: '7', context: 'Reports of unclear prompts.', action: 'Design age-appropriate questions.' },
          { value: '4', context: 'Reports of repetitive prompts.', action: 'Introduce greater personalization.' }
        ],
        closing: 'These findings informed my next product, **KTB 2.0**, combining reflection, shared dashboards and collaborative decision-making.',
        callout: 'Sometimes, the best interaction is the one that gets people to put their phones down and talk.',
        skills: ['Iteration', 'Critical thinking', 'Product strategy']
      }
    ]
  },
  { title: 'Project Two' },
  { title: 'Project Three' },
  { title: 'Project Four' }
]

// Handwritten line on the front folder
export const frontNote = "a few things I've made"

export default projects
