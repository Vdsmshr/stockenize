---
name: Stokenize
colors:
  surface: '#fcf8ff'
  surface-dim: '#dcd6f4'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f1ff'
  surface-container: '#f0ebff'
  surface-container-high: '#eae5ff'
  surface-container-highest: '#e4dffd'
  on-surface: '#1b192e'
  on-surface-variant: '#484556'
  inverse-surface: '#302e44'
  inverse-on-surface: '#f3eeff'
  outline: '#797588'
  outline-variant: '#c9c4d9'
  surface-tint: '#5d36ef'
  primary: '#5427e6'
  on-primary: '#ffffff'
  primary-container: '#6d4aff'
  on-primary-container: '#f4eeff'
  inverse-primary: '#c9bfff'
  secondary: '#4c40e0'
  on-secondary: '#ffffff'
  secondary-container: '#665dfa'
  on-secondary-container: '#fffbff'
  tertiary: '#513ec1'
  on-tertiary: '#ffffff'
  tertiary-container: '#6959db'
  on-tertiary-container: '#f3eeff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e5deff'
  primary-fixed-dim: '#c9bfff'
  on-primary-fixed: '#1b0063'
  on-primary-fixed-variant: '#4500d8'
  secondary-fixed: '#e3dfff'
  secondary-fixed-dim: '#c3c0ff'
  on-secondary-fixed: '#100069'
  on-secondary-fixed-variant: '#3522cb'
  tertiary-fixed: '#e4dfff'
  tertiary-fixed-dim: '#c7bfff'
  on-tertiary-fixed: '#170065'
  on-tertiary-fixed-variant: '#422db2'
  background: '#fcf8ff'
  on-background: '#1b192e'
  surface-variant: '#e4dffd'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.025em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  metric-headline:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  label-mono:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-mono-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system establishes an institutional yet approachable digital identity for modern fractional equity and tokenized real-world asset (RWA) investment in Indonesia. The design philosophy blends cutting-edge fintech precision (akin to Revolut, Monzo, and Robinhood) with the dependable gravitas of an investment banking portal.

The aesthetic direction anchors on **Clean Neobank Minimalism with Luminous Accents**:
- **Atmospheric Trust:** Clean canvas backdrops in pure white and faint lavender tint provide breathing room, instilling confidence and eliminating visual noise.
- **Dynamic Violet Glows:** Focused deep purple and electric indigo primary elements direct intent, symbolizing technological sophistication and premium wealth creation.
- **Data Clarity & Accessibility:** Portfolio valuations, dividend yields, ownership tiers, and cryptographic transaction verification are displayed with immediate visual hierarchy, removing intimidation from fractionalized ownership.

## Colors

The palette is engineered to evoke both wealth-tech prestige and institutional security while maintaining vibrant neobank energy.

### Core Functional Hues
- **Primary Purple (`#6D4AFF`):** The definitive brand driver. Applied to primary CTAs, active states, key financial highlights, and brand insignias.
- **Indigo Purple (`#5146E5`):** Secondary interactive anchor for hover states, gradient depths, active segmented controls, and secondary buttons.
- **Soft Violet (`#8B7CFF`) & Lavender (`#C4B5FD`):** Used for soft badge backgrounds, token asset category pills, interactive focus rings, and decorative ambient glows.
- **Canvas & Surface:**
  - Base Background: Very Light Lavender (`#F7F5FF`) to prevent sterile, glaring screens.
  - Surface Card Background: Crisp White (`#FFFFFF`).
  - Elevated Popover Surface: Pure White (`#FFFFFF`) with luminous ambient purple diffusion.
- **Typography & Neutral Hierarchy:**
  - Dominant Neutral (Dark Navy `#17152A`): Primary text, financial yields, and high-priority figures.
  - Secondary Neutral (`#6B687A`): Subtitles, helper text, table column headers, and unselected tab icons.
  - Subtle Tint Border: `rgba(109, 74, 255, 0.08)` or solid slate-tint (`#ECEBF5`).
- **Semantic Feedback:**
  - Positive / Growth: Emerald Green (`#16A34A`), paired with tint background `rgba(22, 163, 74, 0.08)`.
  - Negative / Loss: Soft Crimson (`#DC5A6A`), paired with tint background `rgba(220, 90, 106, 0.08)`.

## Typography

Typography balances rapid scanning with dense financial and regulatory transparency:
- **Inter** commands all narrative headings, body copy, and primary numeric valuations. Large display metrics utilize negative tracking (`-0.02em` to `-0.03em`) and tabular figures (`font-variant-numeric: tabular-nums`) to ensure fluctuating Rupiah (IDR) currency metrics, asset percentages, and cap table counts line up impeccably.
- **JetBrains Mono** is utilized exclusively for engineering and ledger verification elements: smart contract addresses, cryptographic transaction hashes, share certificate IDs, token tickers, and blockchain protocol status pills.

## Layout & Spacing

The system enforces an explicit 8px spatial rhythm (`0.5rem` baseline multiples), scaling gracefully from mobile hand-held trade interfaces to multi-chart desktop terminals.

- **Desktop Layout:** 12-column responsive fluid grid with a maximum content container width of `1280px`. Column gutter is pinned to `1.5rem` (`24px`) with outer margin at `2rem` (`32px`).
- **Tablet Layout (768px - 1024px):** 8-column grid with `1.25rem` (`20px`) gutters and margins. Side navigation transitions to a compact dock or bottom drawer.
- **Mobile Layout (<768px):** 4-column responsive grid with `1rem` (`16px`) gutters and horizontal margins. Asset allocation cards, equity order forms, and quick-buy actions expand to full container width.
- **Component Padding Scale:**
  - Small internal badges and tags: `space-xs` (4px) vertical, `space-sm` (8px) horizontal.
  - Form fields and action buttons: `space-sm` (8px) to `space-md` (16px).
  - Cards and dashboard widgets: `space-lg` (24px) for desktop, `space-md` (16px) for mobile.

## Elevation & Depth

To avoid visual weight and sustain an airy modern fintech impression, this design system rejects heavy muddy drop shadows in favor of **Luminous Ambient Diffusion and Low-Contrast Glass Outlines**.

- **Level 0 (Canvas Base):** Very Light Lavender `#F7F5FF`. Flat, non-interactive foundation.
- **Level 1 (Surface Cards & Investment Tiles):** Crisp White (`#FFFFFF`) with a micro-border of `rgba(109, 74, 255, 0.08)` and subtle shadow:
  `box-shadow: 0 4px 20px -2px rgba(109, 74, 255, 0.05), 0 2px 6px -1px rgba(23, 21, 42, 0.02)`.
- **Level 2 (Hovered Cards & Action Banners):** Elevated via soft primary glow:
  `box-shadow: 0 12px 28px -4px rgba(109, 74, 255, 0.12), 0 4px 10px -2px rgba(23, 21, 42, 0.03)`.
- **Level 3 (Modals, Investment Sheets & Drawers):** High-elevation crisp white surfaces backed with tinted backdrop blurs:
  `box-shadow: 0 24px 48px -8px rgba(23, 21, 42, 0.16), 0 0 0 1px rgba(109, 74, 255, 0.1)`.
  Backdrop scrim uses `rgba(23, 21, 42, 0.4)` with `backdrop-filter: blur(8px)`.

## Shapes

The design uses a rounded geometry (`roundedness: 2`) engineered specifically for the 16px - 20px card standard of top-tier consumer fintech:
- **Surface Cards & Investment Modules:** `rounded-lg` (`16px`) up to `rounded-xl` (`20px` to `24px` for featured campaign hero blocks).
- **Interactive Inputs & Action Buttons:** `12px` border radius, creating a comfortable thumb target while retaining crisp structural authority.
- **Status Pills, Tickers & Metric Badges:** Fully pill-shaped (`rounded-full` / `9999px`) to immediately contrast against square data tables and card layouts.

## Components

### 1. Primary & Secondary Buttons
- **Primary Button:** Solid Deep Purple (`#6D4AFF`) background with pure white text, font weight 600. Height 48px (36px for compact), radius 12px. Active state scales to `0.98` with Indigo Purple (`#5146E5`). Includes an optional right chevron for procedural investment flows.
- **Secondary Button:** Surface White (`#FFFFFF`) with border of `rgba(109, 74, 255, 0.16)` and `#6D4AFF` text. On hover, receives a faint background tint `rgba(109, 74, 255, 0.04)`.
- **Ghost/Tertiary:** No border, `#6B687A` text, shifts to `#17152A` with background `#ECEBF5` on hover.

### 2. Investment Cards (Equity & Asset Offerings)
- White background, 18px border radius, 20px internal padding.
- Displays issuer branding, tokenized ticker (e.g., `$KOP-ID`), valuation progress bar (gradient fill from `#6D4AFF` to `#8B7CFF`), projected APY/dividend yield in `#16A34A`, and remaining allocation time.
- Border: `1px solid rgba(109, 74, 255, 0.08)`.

### 3. Chips & Category Filters
- Height 32px, rounded-full geometry.
- Inactive: Background `#FFFFFF`, border `1px solid rgba(109, 74, 255, 0.08)`, text `#6B687A`.
- Active: Background `#6D4AFF`, text `#FFFFFF`, border-color transparent, faint purple drop shadow.

### 4. Form Fields & Investment Input Fields
- Height 48px, 12px radius, background `#FFFFFF`, border `1px solid #ECEBF5`.
- Focus state: Border transitions to `#6D4AFF` with an ambient ring: `0 0 0 3px rgba(109, 74, 255, 0.15)`.
- Currency Prefix: Fixed `IDR` or `Rp` label in secondary gray with mono formatting for fractional token calculations (`STKN`).

### 5. Checkboxes & Radio Buttons
- 20px dimension, 6px radius for checkboxes, full circle for radios.
- Unchecked: `#FFFFFF` fill with `1.5px solid #C4B5FD`.
- Checked: `#6D4AFF` fill with crisp white check/inner dot indicator.

### 6. Lists & Transaction Ledgers
- Divided by subtle hairline borders (`rgba(109, 74, 255, 0.06)`).
- Left cluster: Asset icon/avatar inside a 40px rounded-full container (tinted `#F7F5FF`), holding primary asset title and timestamp.
- Right cluster: Fractional shares quantity and gross fiat amount (`+ Rp 14.500.000`), colored `#16A34A` for dividends/deposits and `#17152A` for buys.

### 7. Specialized Fintech Components
- **Ledger Verification Pill:** Compact inline chip using `JetBrains Mono` at 10px, showcasing smart contract hashes (e.g., `0x71C...4f9A`) with a copy-to-clipboard trigger and verified green pulse dot.
- **Ownership Tier Badge:** Micro-tag featuring a gradient border or light lavender fill denoting investor status (e.g., "Retail", "Accredited", "Institutional LP").