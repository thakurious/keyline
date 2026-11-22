import type { NavStyle } from '@/stores/settings'
import type { IconName } from '../ui/Icon'

export interface NavItem {
  to: string
  label: string
  icon: IconName
  group?: string
  /** A number to show on the item: skills due, things new. */
  count?: number
}

/** The three ways to move around, in the order Settings offers them. */
export const NAV_STYLES: { id: NavStyle; name: string; description: string }[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'A sidebar down the left with every screen listed.',
  },
  {
    id: 'octave',
    name: 'Octave',
    description:
      'One octave of keys along the bottom: white for daily screens, black for the extras. The wordmark opens a map of every screen.',
  },
  {
    id: 'compass',
    name: 'Compass',
    description: 'Four headings along the top: Learn, Practice, Create and You. Each opens a short menu.',
  },
]

/** One line on what each screen is for, for the menus, the studio and the jump-to box. */
export const BLURB: Record<string, string> = {
  '/': 'Your next step and how today is going.',
  '/course': 'The missions in order, Act by Act.',
  '/practice': 'Build a drill from your own weak spots.',
  '/theory': 'Why it works: chapters, the glossary and the map of ideas.',
  '/review': 'Skills that are due, a few minutes at a time.',
  '/codex': 'Feelings and colours, with the chords to match.',
  '/orchestra': 'The instruments you have earned.',
  '/film': 'Score a short film, one reel at a time.',
  '/music': 'Bring in your own progressions and MIDI files.',
  '/progress': 'How far you have come.',
  '/skills': 'Every skill, key by key.',
  '/achievements': 'What you have earned so far.',
  '/wardrobe': 'Looks for the keyboard and the stage.',
  '/settings': 'Keyboard, sound, daily time and navigation.',
}

/** Octave: seven white keys for the daily screens, in order; the black keys sit after the white key at their index. */
export const OCTAVE_WHITE = ['/', '/course', '/practice', '/theory', '/film', '/orchestra', '/progress']
export const OCTAVE_BLACK: Record<number, string> = {
  0: '/review',
  1: '/skills',
  3: '/codex',
  4: '/music',
  5: '/wardrobe',
}

/** Compass: four headings. `to` is a screen of its own; `items` is a menu. */
export interface CompassGroup {
  label: string
  to?: string
  items?: string[]
}
export const COMPASS: CompassGroup[] = [
  { label: 'Today', to: '/' },
  { label: 'Learn', items: ['/course', '/theory', '/review'] },
  { label: 'Practice', to: '/practice' },
  { label: 'Create', items: ['/film', '/orchestra', '/codex', '/music'] },
  { label: 'You', items: ['/progress', '/skills', '/achievements', '/wardrobe'] },
]

/** The studio's rooms: two rows of six on either side of the hallway, which holds Today and Settings. */
export const STUDIO_TOP = ['/course', '/theory', '/review', '/progress', '/skills', '/achievements']
export const STUDIO_BOTTOM = ['/practice', '/film', '/orchestra', '/codex', '/music', '/wardrobe']

/** True when `pathname` is inside the screen `to` (Today only on an exact match). */
export function isCurrent(pathname: string, to: string): boolean {
  if (to === '/') return pathname === '/'
  return pathname === to || pathname.startsWith(`${to}/`)
}
