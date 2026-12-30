/*
  YOUR PROJECTS — one entry = one file folder.

  Listed back → front: the LAST project is the big folder at the bottom.
  To add a project, add one more { ... } line. Only `title` is needed;
  everything else is worked out for you:

    title  (required) – the project's name (also on the folder's tab)
    tab    (optional) – a shorter name for the tab, if the title is long
    image  (optional) – picture on the card peeking out of the folder,
                        e.g. '/images/projects/my-app.jpg'
                        (put the file in public/images/projects/)

    photos (optional) – screenshots inside the file, each paper-clipped
                        straight onto the folder (up to 2). Without them,
                        `image` is shown as a clipped polaroid.
    caption (optional) – line written under the polaroid (when using `image`)
    note   (optional) – text on the sticky note inside the file
    end    (optional) – the last page: { title, text, links: [{ label, url }] }
                        (a link with no url yet says "link coming soon")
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
                        Or give a page `blocks: [...]` to stack pieces in any
                        order — see the Lost & Found and KidTechBalance pages
                        (types: text, tagline, rule, subheading, stats,
                        facts, features, phones, flow, equation, sketches,
                        stack, points, percents, quote, callout).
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
    photoAlts: [
      'NudgeLab parent app: a daily prompt asking how their child is feeling about technology today',
      'NudgeLabKids app: a daily prompt asking what the most interesting thing they did online was, with an option to share the answer with a parent'
    ],
    // \n = a line break on the sticky note
    // First line on top, "- " lines become bullets
    note: 'What worries parents?\n- lack of communication\n- lack of understanding',
    noteStyle: 'list',
    // Page numbers in the outer top corner instead of along the bottom
    pageNumbers: 'top',
    pages: [
      {
        label: 'Overview',
        kicker: false, // no "01 — Overview" line
        title: 'NudgeLab',
        tagline: 'What if we asked children instead of tracking them?',
        text: [
          'I designed and built NudgeLab to explore whether simple daily questions about children’s online experiences could give parents the peace of mind they seek through monitoring tools.'
        ],
        // `rise` = a green marker ↑ (read as "increased"); `sub` = small line under
        stats: [
          {
            value: '11/11',
            unit: 'families',
            label: 'study completed.'
          },
          {
            value: '8/11',
            unit: 'families',
            rise: true,
            label: 'communication'
          },
          {
            value: '4/11',
            unit: 'families',
            rise: true,
            label: 'conversations',
            sub: 'because of nudges.'
          }
        ],
        statsSource: '7-day field study · Pre- and post-study interviews',
        facts: [
          ['Role', 'UX Researcher, Product Designer & Developer'],
          ['Scope', 'Research, design, development & evaluation'],
          ['Duration', 'Jan 2026 – April 2026'],
          ['Tools', 'NVivo, Flutter, Firebase, OpenAI API']
        ]
      },
      {
        label: 'Discover',
        kicker: false, // no "02 — Discover" line
        title: 'One family. Two different perspectives.',
        text: [
          'Through interviews and co-design sessions with parents and children, I explored how families manage technology and how monitoring feels on each side.'
        ],
        // A long strip of notes, binder-clipped to the file's left edge;
        // a click folds it away behind the file
        strip: {
          title: 'draft interview questions',
          groups: [
            {
              label: 'for kids',
              items: ['What tech rules do you have at home?', 'What happens when a parent brings up screen time?']
            },
            {
              label: 'for parents',
              items: ['What causes tech conflict at home?', 'How do you check your child’s device use?']
            }
          ]
        },
        image: {
          src: '/images/projects/nudgelab-codesign.jpg',
          alt: 'A co-design session: Bhargavi and a family sketching ideas together on a large paper pad on the floor'
        },
        subheading: 'What I uncovered',
        // labelled points sit side by side, so they're easy to compare
        points: [
          { label: 'Parents', text: 'Wanted reassurance their children were safe.' },
          { label: 'Children', text: 'Wanted privacy and a say in what they shared.' }
        ]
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
  {
    title: 'KidTechBalance 2.0',
    tab: 'KTB 2.0',
    image: '/images/projects/ktb-cover.svg',
    note: 'a little less control, a little more conversation ♡',
    pages: [
      {
        label: 'Overview',
        title: 'KidTechBalance 2.0',
        tagline: 'Less policing. More partnering.',
        text: [
          'I designed and developed a cross-platform application that transforms screen-time management from parental control into shared family decisions.'
        ],
        stats: [
          { value: '79.8', label: 'parent usability score / 100' },
          { value: '60%', label: 'families with nudge-led conversations' },
          { value: '3', label: 'operating systems' },
          { value: '20', label: 'study participants' }
        ],
        facts: [
          ['Role', 'Product Designer, UX Researcher & Developer'],
          ['Context', "Master's Thesis · Boise State University"],
          ['Timeline', 'June – August 2026 · independent design & development']
        ],
        skills: ['Flutter', 'Firebase', 'Swift', 'Kotlin', 'Figma', 'NVivo']
      },
      {
        label: 'The Opportunity',
        title: 'Reflection wasn’t enough.',
        blocks: [
          {
            type: 'text',
            text: 'NudgeLab revealed that reflection encouraged conversations, but families still needed practical boundaries.'
          },
          {
            type: 'equation',
            parts: [
              { label: 'Traditional parental controls', text: 'Structure without participation' },
              { label: 'Reflective tools', text: 'Conversation without enforcement' }
            ],
            result: 'Shared boundaries, child agency & reflection.'
          },
          { type: 'rule' },
          { type: 'subheading', text: 'Designed with children.' },
          { type: 'sketches', from: '4 concepts', to: '1 prototype' },
          {
            type: 'text',
            text: 'Synthesized four co-designed dashboards into one paper prototype, incorporating seven child-informed features.'
          }
        ]
      },
      {
        label: 'The Solution',
        title: 'Designed for two voices.',
        blocks: [
          {
            type: 'text',
            text: 'Three connected experiences that balance parental guidance with children’s independence.'
          },
          {
            type: 'phones',
            items: [
              { art: 'timer', title: 'Collaborative sessions', text: 'Parents set boundaries. Children choose apps and can request an early end.' },
              { art: 'dashboard', title: 'Shared dashboard', text: 'Both see screen-time activity, tasks, moods and session progress.' },
              { art: 'nudge', title: 'Personalized nudges', text: 'Age-aware prompts, voice responses and child-controlled sharing.' }
            ]
          },
          { type: 'callout', text: 'A boundary can still leave room for choice.' }
        ]
      },
      {
        label: 'Engineering',
        title: 'Beyond the prototype.',
        blocks: [
          {
            type: 'text',
            text: 'Independently designed and engineered a functional cross-platform application in three months.'
          },
          {
            type: 'stats',
            items: [
              { value: '3', label: 'platforms' },
              { value: '22', label: 'cloud functions' },
              { value: '1', label: 'codebase' }
            ]
          },
          { type: 'stack', top: 'Flutter + Dart', middle: ['iOS', 'Android', 'Fire OS'], bottom: 'Firebase backend' },
          { type: 'rule' },
          { type: 'subheading', text: 'Real problems. Real solutions.' },
          {
            type: 'points',
            items: [
              '**Reliability** — Automated overdue session completion on the backend.',
              '**Compatibility** — Enabled Fire OS notifications through Amazon Device Messaging.',
              '**Privacy** — Adapted interfaces to native operating-system constraints.'
            ]
          }
        ]
      },
      {
        label: 'The Impact',
        title: 'Tested beyond the screen.',
        blocks: [
          {
            type: 'text',
            text: 'Evaluated with 10 parent–child pairs over seven days through usability surveys and interviews.'
          },
          {
            type: 'stats',
            items: [
              { value: '79.8', label: 'parent SUS / 100' },
              { value: '71.5', label: 'child-adapted SUS / 100' }
            ]
          },
          {
            type: 'percents',
            items: [
              { label: 'Parents found it easy to use', value: 100 },
              { label: 'Families had nudge-led conversations', value: 60 },
              { label: 'Families reported more informed parents', value: 40 },
              { label: 'Families showed examples of child self-regulation', value: 20 }
            ]
          },
          { type: 'quote', text: 'But it was not a conflict. I was glad about that.', by: 'Parent participant' },
          {
            type: 'text',
            text: '**Key insight:** Usability doesn’t guarantee acceptance. Transparency needs meaningful participation.'
          }
        ]
      }
    ]
  },
  {
    title: 'Lost & Found',
    image: '/images/projects/lost-found-cover.svg',
    caption: 'a little less lost.',
    note: 'turns out, finding things shouldn’t be harder than losing them ♡',
    pages: [
      {
        label: 'Overview',
        title: 'Lost & Found',
        blocks: [
          { type: 'tagline', text: 'Lost something? Not your entire afternoon.' },
          {
            type: 'text',
            text: 'I co-designed a centralized mobile experience to help the Boise State community report, locate, and reclaim lost belongings without visiting multiple collection points.'
          },
          { type: 'rule' },
          {
            type: 'facts',
            items: [
              ['Role', 'UX Researcher & Product Designer'],
              ['Team', '4 members'],
              ['Deliverable', 'Interactive Figma prototype']
            ]
          },
          { type: 'rule' },
          {
            type: 'stats',
            items: [
              { value: '4.83/5', label: 'ease of use' },
              { value: '5/5', label: 'navigation' }
            ]
          }
        ]
      },
      {
        label: 'Discovery',
        title: 'A problem hiding in plain sight.',
        blocks: [
          {
            type: 'text',
            text: 'Multiple collection points. No centralized search. Limited visibility into where belongings ended up.'
          },
          {
            type: 'stats',
            items: [
              { value: '3', label: 'interviews I conducted' },
              { value: '3', label: 'competitors reviewed' }
            ]
          },
          { type: 'rule' },
          {
            type: 'flow',
            label: 'The existing experience',
            steps: ['Lose an item', 'Call or visit multiple locations', 'Uncertain outcome']
          },
          { type: 'rule' },
          { type: 'callout', text: 'What if the search started on your phone instead?' }
        ]
      },
      {
        label: 'Design',
        title: 'Less searching. More finding.',
        blocks: [
          {
            type: 'text',
            text: 'I led the final low-fidelity design and translated paper prototypes into interactive Figma flows.'
          },
          {
            type: 'features',
            items: [
              { icon: 'grid', title: '01 — Discover', text: 'Separate Lost and Found feeds with scannable item cards.' },
              { icon: 'clipboard', title: '02 — Report', text: 'Context-specific forms that reveal only relevant fields.' },
              { icon: 'pin', title: '03 — Reclaim', text: 'Searchable listings, drop-off information, and a clear claim flow.' }
            ]
          },
          { type: 'rule' },
          { type: 'callout', text: 'Every interaction should bring users closer to their belongings.' }
        ]
      },
      {
        label: 'Outcome',
        title: 'Simplicity, tested.',
        blocks: [
          {
            type: 'stats',
            items: [
              { value: '6', label: 'participants' },
              { value: '5', label: 'core usability tasks' }
            ]
          },
          { type: 'rule' },
          {
            type: 'percents',
            items: [
              { label: 'Ease of use', value: '4.83/5' },
              { label: 'Navigation clarity', value: '5/5' },
              { label: 'Intention to use', value: '4.67/5' }
            ]
          },
          { type: 'rule' },
          { type: 'subheading', text: 'What changed' },
          {
            type: 'text',
            text: 'Larger touch targets, clearer confirmation feedback, and persistent access to important actions.'
          }
        ]
      }
    ],
    // The last page, after the case study
    end: {
      title: 'found what you were looking for? ♡',
      text: 'there’s more to the story.',
      links: [
        { label: 'Read the full case study', url: '' },
        { label: 'Explore the prototype', url: '' }
      ]
    }
  },
  { title: 'Project Four' }
]

// Handwritten line on the front folder
export const frontNote = "a few things I've made"

export default projects
