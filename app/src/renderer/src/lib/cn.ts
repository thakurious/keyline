import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge Keyline's own tokens (styles/app.css), so `text-caption` and `text-ink` are not treated as two
// conflicting colours, `shadow-ring-control` is a shadow and not a shadow colour, and `max-w-page` replaces `max-w-md`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display-xl',
        'display-lg',
        'display-page',
        'display-md',
        'display-section',
        'display-sm',
        'title',
        'heading-lg',
        'heading',
        'body-lg',
        'body',
        'body-sm',
        'caption',
        'label',
        'data-xl',
        'data',
        'note',
        'prose',
        'lede',
      ],
      shadow: ['raised', 'ring-control', 'ring-brass', 'glow-brass', 'glow-success', 'glow-danger'],
      radius: ['pill'],
      container: [
        'page',
        'wide',
        'reading',
        'measure',
        'dialog',
        'dialog-wide',
        'popover',
        'toast',
        'rail',
        'sidebar',
      ],
      spacing: ['card', 'panel', 'section', 'gutter'],
    },
    classGroups: {
      z: [
        {
          z: [
            'behind',
            'raised',
            'lifted',
            'line',
            'hud',
            'sticky',
            'popover',
            'overlay',
            'scene',
            'dialog',
            'toast',
          ],
        },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
