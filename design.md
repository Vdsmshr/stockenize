# Design tokens

Implemented in `src/index.css` using Tailwind CSS 4.3 CSS-first `@theme static`. Fonts are loaded in `index.html` through Google Fonts with `display=swap`: Inter (400, 500, 600, 700), JetBrains Mono (400, 500, 600), with local SVG icons independent of font loading. Font loading requires network access.

## Brand application

- The supplied purple palette sets primary #6D4AFF, secondary #5146E5, tertiary #8B7CFF and neutral #17152A.
- Pair primary with white for calls to action. Use lavender surfaces, white cards and dark neutral copy. The tertiary shade pairs with dark neutral text.
- Positive returns use green. Negative returns and errors use red. Keep signed financial amounts and status labels alongside semantic color.
- The supplied `logo new.png` provides the full wordmark and emblem. Public raster variants preserve their proportions and alpha, with opaque icon backgrounds for PWA installation. The maskable emblem fits within the center safe zone.
- The Stitch exports guide structure and visual density. The public welcome illustration is cropped from the supplied local artwork.
- The PWA manifest and HTML theme color both read the primary theme value at build time. Browser and application icons come from the same emblem.
- Pair type roles with the Inter or JetBrains Mono family. Use tabular numerals for financial values. The layout remains a 32rem capped portrait shell with safe-area padding and an independent scrolling main region.

## Complete token inventory

Every CSS theme variable created is listed below. Names map directly to Tailwind utilities: `--color-primary` to `bg-primary`/`text-primary`, `--font-display` to `font-display`, `--text-display` to `text-display`, `--spacing-gutter` to `px-gutter`/`gap-gutter`, and `--radius-lg` to `rounded-lg`. Double-dash typography companion variables are applied by the corresponding text utility.

### Colors

| Token | Value |
| --- | --- |
| `--color-surface` | `#FCF8FF` |
| `--color-surface-dim` | `#DCD6F4` |
| `--color-surface-bright` | `#FFFFFF` |
| `--color-surface-container-lowest` | `#FFFFFF` |
| `--color-surface-container-low` | `#F6F1FF` |
| `--color-surface-container` | `#F0EBFF` |
| `--color-surface-container-high` | `#EAE5FF` |
| `--color-surface-container-highest` | `#E4DFFD` |
| `--color-on-surface` | `#17152A` |
| `--color-on-surface-variant` | `#484556` |
| `--color-inverse-surface` | `#302E44` |
| `--color-inverse-on-surface` | `#F3EEFF` |
| `--color-outline` | `#797588` |
| `--color-outline-variant` | `#C9C4D9` |
| `--color-surface-tint` | `#6D4AFF` |
| `--color-primary` | `#6D4AFF` |
| `--color-on-primary` | `#FFFFFF` |
| `--color-primary-container` | `#E5DEFF` |
| `--color-on-primary-container` | `#1B0063` |
| `--color-inverse-primary` | `#C9BFFF` |
| `--color-secondary` | `#5146E5` |
| `--color-on-secondary` | `#FFFFFF` |
| `--color-secondary-container` | `#E3DFFF` |
| `--color-on-secondary-container` | `#100069` |
| `--color-tertiary` | `#8B7CFF` |
| `--color-on-tertiary` | `#17152A` |
| `--color-tertiary-container` | `#E4DFFF` |
| `--color-on-tertiary-container` | `#170065` |
| `--color-error` | `#BA1A1A` |
| `--color-on-error` | `#FFFFFF` |
| `--color-error-container` | `#FFDBD6` |
| `--color-on-error-container` | `#93000A` |
| `--color-primary-fixed` | `#E5DEFF` |
| `--color-primary-fixed-dim` | `#C9BFFF` |
| `--color-on-primary-fixed` | `#1B0063` |
| `--color-on-primary-fixed-variant` | `#4500D8` |
| `--color-secondary-fixed` | `#E3DFFF` |
| `--color-secondary-fixed-dim` | `#C3C0FF` |
| `--color-on-secondary-fixed` | `#100069` |
| `--color-on-secondary-fixed-variant` | `#3522CB` |
| `--color-tertiary-fixed` | `#E4DFFF` |
| `--color-tertiary-fixed-dim` | `#C7BFFF` |
| `--color-on-tertiary-fixed` | `#170065` |
| `--color-on-tertiary-fixed-variant` | `#422DB2` |
| `--color-background` | `#FCF8FF` |
| `--color-on-background` | `#17152A` |
| `--color-surface-variant` | `#E4DFFD` |
| `--color-brand` | `#6D4AFF` |
| `--color-brand-indigo` | `#5427E6` |
| `--color-brand-soft` | `#8B7CFF` |
| `--color-brand-lavender` | `#C9BFFF` |
| `--color-canvas` | `#F6F1FF` |
| `--color-ink` | `#17152A` |
| `--color-muted` | `#655F76` |
| `--color-border-subtle` | `#E4DFFD` |
| `--color-positive` | `#00735D` |
| `--color-positive-tint` | `rgba(0, 115, 93, 0.10)` |
| `--color-negative` | `#B62A49` |
| `--color-negative-tint` | `rgba(182, 42, 73, 0.08)` |
| `--color-border-brand` | `rgba(81, 70, 229, 0.10)` |
| `--color-border-brand-strong` | `rgba(81, 70, 229, 0.24)` |
| `--color-brand-hover` | `rgba(81, 70, 229, 0.08)` |
| `--color-divider` | `rgba(81, 70, 229, 0.12)` |
| `--color-focus-ring` | `rgba(81, 70, 229, 0.25)` |
| `--color-scrim` | `rgba(23, 21, 42, 0.45)` |
| `--color-chart-highlight` | `#8B7CFF` |
| `--color-chart-primary` | `#5146E5` |
| `--color-google-blue` | `#4285F4` |
| `--color-google-green` | `#34A853` |
| `--color-google-red` | `#EA4335` |
| `--color-google-yellow` | `#FBBC05` |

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

The inventory omits Tailwind reset directives. The `rounded` utility uses `--radius`.
