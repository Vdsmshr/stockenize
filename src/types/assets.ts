import type { ImageData } from './common'

export interface DesignAssetsData {
  equityOwnershipHero: ImageData
  investorPortrait: ImageData
  equityLogos: Readonly<Record<'BBCA' | 'BBRI' | 'TLKM' | 'GOTO', ImageData>>
}

export interface BrandLogoData {
  name: string
  image: ImageData
  sourceFolder: string
  referenceEncoding: 'base64-svg'
  notes: string
}
