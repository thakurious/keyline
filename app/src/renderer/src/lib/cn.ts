import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge Keyline's custom text sizes, so `text-display-lg` and `text-ink` are not
// treated as two conflicting colours.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display-xl',
        'display-lg',
        'display-md',
        'display-sm',
        'title',
        'heading',
        'body',
        'body-sm',
        'label',
        'data-xl',
        'data',
        'note',
        'prose',
        'lede',
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
