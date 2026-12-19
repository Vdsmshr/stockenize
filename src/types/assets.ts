import type { ImageData } from './common'

export interface DesignAssetsData {
  equityOwnershipHero: ImageData
  investorPortrait: ImageData
  equityLogos: Readonly<Record<'BBCA' | 'BBRI' | 'TLKM' | 'GOTO', ImageData>>
}
