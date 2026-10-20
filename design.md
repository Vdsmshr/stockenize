# Design tokens

Implemented in `src/index.css` using Tailwind CSS 4.3 CSS-first `@theme static`. Fonts are loaded in `index.html` through Google Fonts with `display=swap`: Inter (400, 500, 600, 700), JetBrains Mono (400, 500, 600), and Material Symbols Outlined (variable icon font). Font loading requires network access.

## Sources and decisions

- `design/stokenize/DESIGN.md` is the canonical source for the semantic palette, typography, spacing, and radii. All HTML exports were inspected for their shared configurations and extra colors/fonts.
- HTML exports use smaller radii (4/8/12px); the canonical design system specifies 4/8/12/16/24px, so the design-system values take precedence. `rounded` remains 8px via an explicit utility.
- Keep `primary` = #5427e6 and `primary-container` = #6d4aff from the structured palette. The prose brand purple is also available as `brand`; prose neutrals and feedback colors receive separate names without overwriting semantic colors.
- Additional tokens cover the narrative tablet spacing, checkbox/card radii, chart accent, and Google logo colors present in the exports.
- Color, font-family, font-size, and radius defaults are cleared so their named utilities use the project tokens. Numeric spacing uses the explicit 0.25rem unit; named spacing adds the design roles. Tailwind layout utilities remain available.
- Typography sizes and line heights are converted from pixels to rem at 16px per rem. Each text role includes weight and tracking (0em where unspecified). Pair `font-{role}` with `text-{role}`; mono roles require their mono family. Use `tabular-nums` for financial metrics as specified.
- No components, screens, routes, or page layouts are introduced. Future layouts must use flexbox and 100dvh for the tall 9:21 mobile viewport; spacing tokens are not fixed page heights.

## Complete token inventory

Every CSS theme variable created is listed below. Names map directly to Tailwind utilities: `--color-primary` to `bg-primary`/`text-primary`, `--font-display` to `font-display`, `--text-display` to `text-display`, `--spacing-gutter` to `px-gutter`/`gap-gutter`, and `--radius-lg` to `rounded-lg`. Double-dash typography companion variables are applied by the corresponding text utility.

### Colors

| Token | Value |
| --- | --- |
| `--color-surface` | `#fcf8ff` |
| `--color-surface-dim` | `#dcd6f4` |
| `--color-surface-bright` | `#fcf8ff` |
| `--color-surface-container-lowest` | `#ffffff` |
| `--color-surface-container-low` | `#f6f1ff` |
| `--color-surface-container` | `#f0ebff` |
| `--color-surface-container-high` | `#eae5ff` |
| `--color-surface-container-highest` | `#e4dffd` |
| `--color-on-surface` | `#1b192e` |
| `--color-on-surface-variant` | `#484556` |
| `--color-inverse-surface` | `#302e44` |
| `--color-inverse-on-surface` | `#f3eeff` |
| `--color-outline` | `#797588` |
| `--color-outline-variant` | `#c9c4d9` |
| `--color-surface-tint` | `#5d36ef` |
| `--color-primary` | `#5427e6` |
| `--color-on-primary` | `#ffffff` |
| `--color-primary-container` | `#6d4aff` |
| `--color-on-primary-container` | `#f4eeff` |
| `--color-inverse-primary` | `#c9bfff` |
| `--color-secondary` | `#4c40e0` |
| `--color-on-secondary` | `#ffffff` |
| `--color-secondary-container` | `#665dfa` |
| `--color-on-secondary-container` | `#fffbff` |
| `--color-tertiary` | `#513ec1` |
| `--color-on-tertiary` | `#ffffff` |
| `--color-tertiary-container` | `#6959db` |
| `--color-on-tertiary-container` | `#f3eeff` |
| `--color-error` | `#ba1a1a` |
| `--color-on-error` | `#ffffff` |
| `--color-error-container` | `#ffdad6` |
| `--color-on-error-container` | `#93000a` |
| `--color-primary-fixed` | `#e5deff` |
| `--color-primary-fixed-dim` | `#c9bfff` |
| `--color-on-primary-fixed` | `#1b0063` |
| `--color-on-primary-fixed-variant` | `#4500d8` |
| `--color-secondary-fixed` | `#e3dfff` |
| `--color-secondary-fixed-dim` | `#c3c0ff` |
| `--color-on-secondary-fixed` | `#100069` |
| `--color-on-secondary-fixed-variant` | `#3522cb` |
| `--color-tertiary-fixed` | `#e4dfff` |
| `--color-tertiary-fixed-dim` | `#c7bfff` |
| `--color-on-tertiary-fixed` | `#170065` |
| `--color-on-tertiary-fixed-variant` | `#422db2` |
| `--color-background` | `#fcf8ff` |
| `--color-on-background` | `#1b192e` |
| `--color-surface-variant` | `#e4dffd` |
| `--color-brand` | `#6d4aff` |
| `--color-brand-indigo` | `#5146e5` |
| `--color-brand-soft` | `#8b7cff` |
| `--color-brand-lavender` | `#c4b5fd` |
| `--color-canvas` | `#f7f5ff` |
| `--color-ink` | `#17152a` |
| `--color-muted` | `#6b687a` |
| `--color-border-subtle` | `#ecebf5` |
| `--color-positive` | `#16a34a` |
| `--color-positive-tint` | `rgba(22, 163, 74, 0.08)` |
| `--color-negative` | `#dc5a6a` |
| `--color-negative-tint` | `rgba(220, 90, 106, 0.08)` |
| `--color-border-brand` | `rgba(109, 74, 255, 0.08)` |
| `--color-border-brand-strong` | `rgba(109, 74, 255, 0.16)` |
| `--color-brand-hover` | `rgba(109, 74, 255, 0.04)` |
| `--color-divider` | `rgba(109, 74, 255, 0.06)` |
| `--color-focus-ring` | `rgba(109, 74, 255, 0.15)` |
| `--color-scrim` | `rgba(23, 21, 42, 0.4)` |
| `--color-chart-highlight` | `#9b85ff` |
| `--color-google-blue` | `#4285f4` |
| `--color-google-green` | `#34a853` |
| `--color-google-red` | `#ea4335` |
| `--color-google-yellow` | `#fbbc05` |

### Font families

| Token | Value |
| --- | --- |
| `--font-sans` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-mono` | `"JetBrains Mono", ui-monospace, monospace` |
| `--font-symbols` | `"Material Symbols Outlined"` |
| `--font-display` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-headline-lg` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-headline-lg-mobile` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-headline-md` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-headline-sm` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-body-lg` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-body-md` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-body-sm` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-metric-headline` | `"Inter", ui-sans-serif, system-ui, sans-serif` |
| `--font-label-mono` | `"JetBrains Mono", ui-monospace, monospace` |
| `--font-label-mono-sm` | `"JetBrains Mono", ui-monospace, monospace` |

### Typography

| Token | Value |
| --- | --- |
| `--text-display` | `3rem` |
| `--text-display--line-height` | `3.5rem` |
| `--text-display--font-weight` | `700` |
| `--text-display--letter-spacing` | `-0.03em` |
| `--text-headline-lg` | `2.25rem` |
| `--text-headline-lg--line-height` | `2.75rem` |
| `--text-headline-lg--font-weight` | `700` |
| `--text-headline-lg--letter-spacing` | `-0.025em` |
| `--text-headline-lg-mobile` | `1.75rem` |
| `--text-headline-lg-mobile--line-height` | `2.25rem` |
| `--text-headline-lg-mobile--font-weight` | `700` |
| `--text-headline-lg-mobile--letter-spacing` | `-0.02em` |
| `--text-headline-md` | `1.5rem` |
| `--text-headline-md--line-height` | `2rem` |
| `--text-headline-md--font-weight` | `600` |
| `--text-headline-md--letter-spacing` | `-0.015em` |
| `--text-headline-sm` | `1.25rem` |
| `--text-headline-sm--line-height` | `1.75rem` |
| `--text-headline-sm--font-weight` | `600` |
| `--text-headline-sm--letter-spacing` | `-0.01em` |
| `--text-body-lg` | `1rem` |
| `--text-body-lg--line-height` | `1.5rem` |
| `--text-body-lg--font-weight` | `400` |
| `--text-body-lg--letter-spacing` | `0em` |
| `--text-body-md` | `0.875rem` |
| `--text-body-md--line-height` | `1.25rem` |
| `--text-body-md--font-weight` | `400` |
| `--text-body-md--letter-spacing` | `0em` |
| `--text-body-sm` | `0.75rem` |
| `--text-body-sm--line-height` | `1rem` |
| `--text-body-sm--font-weight` | `400` |
| `--text-body-sm--letter-spacing` | `0em` |
| `--text-metric-headline` | `2rem` |
| `--text-metric-headline--line-height` | `2.5rem` |
| `--text-metric-headline--font-weight` | `700` |
| `--text-metric-headline--letter-spacing` | `-0.02em` |
| `--text-label-mono` | `0.75rem` |
| `--text-label-mono--line-height` | `1rem` |
| `--text-label-mono--font-weight` | `500` |
| `--text-label-mono--letter-spacing` | `0.02em` |
| `--text-label-mono-sm` | `0.625rem` |
| `--text-label-mono-sm--line-height` | `0.875rem` |
| `--text-label-mono-sm--font-weight` | `500` |
| `--text-label-mono-sm--letter-spacing` | `0.04em` |

### Spacing

| Token | Value |
| --- | --- |
| `--spacing` | `0.25rem` |
| `--spacing-gutter` | `1.5rem` |
| `--spacing-gutter-mobile` | `1rem` |
| `--spacing-margin` | `2rem` |
| `--spacing-margin-mobile` | `1rem` |
| `--spacing-space-xs` | `0.25rem` |
| `--spacing-space-sm` | `0.5rem` |
| `--spacing-space-md` | `1rem` |
| `--spacing-space-lg` | `1.5rem` |
| `--spacing-space-xl` | `2rem` |
| `--spacing-gutter-tablet` | `1.25rem` |
| `--spacing-margin-tablet` | `1.25rem` |

### Border radius

| Token | Value |
| --- | --- |
| `--radius-sm` | `0.25rem` |
| `--radius` | `0.5rem` |
| `--radius-md` | `0.75rem` |
| `--radius-lg` | `1rem` |
| `--radius-xl` | `1.5rem` |
| `--radius-full` | `9999px` |
| `--radius-checkbox` | `0.375rem` |
| `--radius-investment-card` | `1.125rem` |
| `--radius-featured-card` | `1.25rem` |

Total: 149 theme variables. The `rounded` utility uses `--radius`.
