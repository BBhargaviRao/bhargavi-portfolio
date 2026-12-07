/*
  Things pinned to the contact board.

  To add something, add an entry here. Positions are where the middle of
  the item sits, in % of the cork (x across, y down); width is % of the
  cork's width. Phones have a taller board, so they get their own
  spot/size (mx, my, mw) — leave them out to reuse the desktop ones.

    type      – 'polaroid' | 'sticky' | 'social' | 'postcard'
    rotate    – tilt in degrees
    fastener  – 'pin' | 'tape'
    pin       – pin colour: 'blush' | 'cashmere' | 'wood'
    platform  – for 'social' tickets: a key from SOCIALS in contact.js

  Social tickets open your profile when clicked; the postcard opens up
  so people can write you an email right on it.
*/

export const BOARD_ITEMS = [
  {
    id: 'polaroid',
    type: 'polaroid',
    x: 16, y: 36, width: 17,
    mx: 25, my: 18, mw: 36,
    rotate: -4,
    fastener: 'pin',
    pin: 'cashmere',
    caption: 'me, probably'
  },
  {
    id: 'sticky',
    type: 'sticky',
    x: 39, y: 24, width: 14,
    mx: 26, my: 48, mw: 30,
    rotate: 3,
    fastener: 'tape',
    text: 'hi! move things around ♡'
  },
  {
    id: 'postcard',
    type: 'postcard',
    x: 70, y: 31, width: 33,
    mx: 71, my: 28, mw: 46,
    rotate: 2,
    fastener: 'tape'
  },
  {
    id: 'github',
    type: 'social',
    platform: 'github',
    x: 22, y: 78, width: 27,
    mx: 34, my: 66, mw: 52,
    rotate: -3,
    fastener: 'pin',
    pin: 'cashmere'
  },
  {
    id: 'linkedin',
    type: 'social',
    platform: 'linkedin',
    x: 50, y: 66, width: 27,
    mx: 64, my: 78, mw: 52,
    rotate: 2,
    fastener: 'pin',
    pin: 'wood'
  },
  {
    id: 'pinterest',
    type: 'social',
    platform: 'pinterest',
    x: 78, y: 80, width: 27,
    mx: 37, my: 90, mw: 52,
    rotate: -1.5,
    fastener: 'pin',
    pin: 'blush'
  }
]
