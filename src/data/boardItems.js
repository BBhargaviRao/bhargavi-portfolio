/*
  Things pinned to the contact board.

  To add something, add an entry here. Positions are where the middle of
  the item sits, in % of the cork (x across, y down); width is % of the
  cork's width. Phones have a taller board, so they get their own
  spot/size (mx, my, mw) — leave them out to reuse the desktop ones.

    type      – 'polaroid' | 'sticky' | 'social' | 'postcard' | 'receipt'
    rotate    – tilt in degrees
    fastener  – 'pin' | 'tape'
    pin       – pin colour: 'blush' | 'cashmere' | 'wood'
    platform  – for 'social' tickets: a key from SOCIALS in contact.js

  Social tickets open your profile when clicked; the postcard opens up
  so people can write you an email right on it; the receipt (your skills,
  from data/skills.js) comes up bigger so it's easy to read.
*/

export const BOARD_ITEMS = [
  {
    id: 'polaroid',
    type: 'polaroid',
    x: 13, y: 33, width: 16,
    mx: 22, my: 13, mw: 32,
    rotate: -4,
    fastener: 'pin',
    pin: 'cashmere',
    caption: 'me, probably'
  },
  {
    id: 'sticky',
    type: 'sticky',
    x: 90, y: 55, width: 12,
    mx: 74, my: 49, mw: 26,
    rotate: 3,
    fastener: 'tape',
    text: 'hi! move things around ♡'
  },
  {
    id: 'receipt',
    type: 'receipt',
    x: 35, y: 39, width: 14,
    mx: 25, my: 48, mw: 28,
    rotate: -2,
    fastener: 'pin',
    pin: 'wood'
  },
  {
    id: 'postcard',
    type: 'postcard',
    x: 69, y: 29, width: 33,
    mx: 70, my: 21, mw: 46,
    rotate: 2,
    fastener: 'tape'
  },
  {
    id: 'github',
    type: 'social',
    platform: 'github',
    x: 19, y: 80, width: 27,
    mx: 66, my: 66, mw: 52,
    rotate: -3,
    fastener: 'pin',
    pin: 'cashmere'
  },
  {
    id: 'linkedin',
    type: 'social',
    platform: 'linkedin',
    x: 55, y: 76, width: 27,
    mx: 36, my: 80, mw: 52,
    rotate: 2,
    fastener: 'pin',
    pin: 'wood'
  },
  {
    id: 'pinterest',
    type: 'social',
    platform: 'pinterest',
    x: 84, y: 83, width: 27,
    mx: 63, my: 92, mw: 52,
    rotate: -1.5,
    fastener: 'pin',
    pin: 'blush'
  }
]
