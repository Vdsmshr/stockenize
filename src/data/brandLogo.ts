import type { ImageData } from '../types'

export const screenBrandImages = {
  login: { src: '/stockenize-full.png', alt: 'Stockenize logo' },
  home: { src: '/stockenize-mini.png', alt: '' },
} as const satisfies Record<'login' | 'home', ImageData>
