import type { TabData } from '../types'
export const bottomTabs = [
  { id: 'home', label: 'Home', icon: 'grid_view' }, { id: 'market', label: 'Market', icon: 'trending_up' },
  { id: 'portfolio', label: 'Portfolio', icon: 'pie_chart' }, { id: 'activity', label: 'Activity', icon: 'swap_horiz' },
  { id: 'profile', label: 'Profile', icon: 'person' },
] as const satisfies readonly TabData[]
