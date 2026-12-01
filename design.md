# Design tokens

Implemented in `src/index.css` using Tailwind CSS 4.3 CSS-first `@theme static`. Fonts are loaded in `index.html` through Google Fonts with `display=swap`: Inter (400, 500, 600, 700), JetBrains Mono (400, 500, 600), with local SVG icons independent of font loading. Font loading requires network access.

## Sources and decisions

- `src/index.css`, this document, and the actual Stockenize logos are the current authority. `design/stokenize/DESIGN.md` is the preserved historical purple source for typography/layout concepts, not the current palette. This revision aligns its colors with the supplied **Stockenize logo**: royal blue transitioning to bright cyan, turquoise/teal, and deep teal, with dark navy typography.
- The logo is the visual source for the brand colors. Hex values below are carefully chosen **design-system approximations** of the gradient, not exact sampled/official brand specifications.
- **Primary** (`#086BDE`) is the main blue for primary actions, links, and active navigation; **secondary** (`#008E9C`) is a contrast-safe deep cyan/teal; **tertiary** (`#008C75`) is deep green-teal. Bright logo cyan (`#0AA9F5`) and teal (`#08CFAE`) are accents and chart colors, not default white-text button backgrounds.
- Semantic containers use pale blue, cyan, and teal tones with dark foregrounds. White or pale surfaces pair with navy text. Keep `on-*` tokens paired with their corresponding backgrounds for contrast.
- Legacy token names `brand-indigo` and `brand-lavender` are retained for **backward compatibility**, but their values now represent deep logo blue and soft logo cyan rather than purple/lavender. Prefer `brand-cyan` and `brand-teal` in new code.
- HTML exports use smaller radii (4/8/12px); the canonical design system specifies 4/8/12/16/24px, so the design-system values take precedence. `rounded` remains 8px via an explicit utility.
- Additional tokens cover narrative tablet spacing, checkbox/card radii, chart colors, and Google logo colors. Google's brand colors remain unchanged.
- Color, font-family, font-size, and radius defaults are cleared so their named utilities use the project tokens. Numeric spacing uses the explicit 0.25rem unit; named spacing adds the design roles. Tailwind layout utilities remain available.
- Typography sizes and line heights are converted from pixels to rem at 16px per rem. Each text role includes weight and tracking (0em where unspecified). Pair `font-{role}` with `text-{role}`; mono roles require their mono family. Use `tabular-nums` for financial metrics.
- Routed screens now use the shared AppShell with flexbox and 100dvh, safe areas and a capped mobile column on desktop; spacing tokens are not fixed page heights. See docs/DESIGN_SYSTEM.md.

## Brand color application

- **Primary CTA / links / selected navigation:** `primary` + `on-primary`.
- **Alternative actions / informational emphasis:** `secondary` + `on-secondary`.
- **Tokenization highlights / positive financial trends:** `tertiary` or `positive`; use brighter `brand-teal` for chart series and decorative shapes.
- **Gradient hero / illustrations:** `linear-gradient(120deg, #0748D5 0%, #0AA9F5 52%, #08CFAE 100%)`. Gradients are decorative; place text over a solid contrast-safe surface or test contrast on every segment.
- **Dashboards and cards:** `background` and `surface-container-*`, with `on-surface` for primary copy and `on-surface-variant` for secondary copy.
- **Financial charts:** `chart-blue`, `chart-cyan`, `chart-teal`; `chart-highlight` for emphasized values. Reserve `negative` for losses or errors, not brand accents.
- **Accessibility:** avoid white text directly on `brand-cyan` and `brand-teal`; choose a dark navy foreground or darker semantic tokens. Verify WCAG contrast in rendered components.

## Complete token inventory

Every CSS theme variable created is listed below. Names map directly to Tailwind utilities: `--color-primary` to `bg-primary`/`text-primary`, `--font-display` to `font-display`, `--text-display` to `text-display`, `--spacing-gutter` to `px-gutter`/`gap-gutter`, and `--radius-lg` to `rounded-lg`. Double-dash typography companion variables are applied by the corresponding text utility.

### Colors

| Token | Value |
| --- | --- |
| `--color-surface` | `#F8FBFF` |
| `--color-surface-dim` | `#D7E5F0` |
| `--color-surface-bright` | `#FFFFFF` |
| `--color-surface-container-lowest` | `#FFFFFF` |
| `--color-surface-container-low` | `#F1F8FD` |
| `--color-surface-container` | `#EAF4FB` |
| `--color-surface-container-high` | `#E1EFF8` |
| `--color-surface-container-highest` | `#D5E8F4` |
| `--color-on-surface` | `#0A1D36` |
| `--color-on-surface-variant` | `#455D70` |
| `--color-inverse-surface` | `#102B45` |
| `--color-inverse-on-surface` | `#F1FAFF` |
| `--color-outline` | `#72899A` |
| `--color-outline-variant` | `#BFD5E3` |
| `--color-surface-tint` | `#086BDE` |
| `--color-primary` | `#086BDE` |
| `--color-on-primary` | `#FFFFFF` |
| `--color-primary-container` | `#D9ECFF` |
| `--color-on-primary-container` | `#073A74` |
| `--color-inverse-primary` | `#8BCBFF` |
| `--color-secondary` | `#008E9C` |
| `--color-on-secondary` | `#FFFFFF` |
| `--color-secondary-container` | `#D0F5F3` |
| `--color-on-secondary-container` | `#07565D` |
| `--color-tertiary` | `#008C75` |
| `--color-on-tertiary` | `#FFFFFF` |
| `--color-tertiary-container` | `#CBF7EB` |
| `--color-on-tertiary-container` | `#075A4E` |
| `--color-error` | `#BA1A1A` |
| `--color-on-error` | `#FFFFFF` |
| `--color-error-container` | `#FFDBD6` |
| `--color-on-error-container` | `#93000A` |
| `--color-primary-fixed` | `#D9ECFF` |
| `--color-primary-fixed-dim` | `#A7D6FF` |
| `--color-on-primary-fixed` | `#002B54` |
| `--color-on-primary-fixed-variant` | `#0759B2` |
| `--color-secondary-fixed` | `#D0F5F3` |
| `--color-secondary-fixed-dim` | `#A1E5DF` |
| `--color-on-secondary-fixed` | `#003A42` |
| `--color-on-secondary-fixed-variant` | `#006C77` |
| `--color-tertiary-fixed` | `#CBF7EB` |
| `--color-tertiary-fixed-dim` | `#9CE8D4` |
| `--color-on-tertiary-fixed` | `#003E33` |
| `--color-on-tertiary-fixed-variant` | `#006B59` |
| `--color-background` | `#F8FBFF` |
| `--color-on-background` | `#0A1D36` |
| `--color-surface-variant` | `#D5E8F4` |
| `--color-brand` | `#086BDE` |
| `--color-brand-indigo` | `#0748D5` |
| `--color-brand-soft` | `#13A9F3` |
| `--color-brand-lavender` | `#B9E9FF` |
| `--color-canvas` | `#F5FAFE` |
| `--color-ink` | `#071A35` |
| `--color-muted` | `#627688` |
| `--color-border-subtle` | `#E1EDF5` |
| `--color-positive` | `#008E75` |
| `--color-positive-tint` | `rgba(0, 142, 117, 0.08)` |
| `--color-negative` | `#DC5A6A` |
| `--color-negative-tint` | `rgba(220, 90, 106, 0.08)` |
| `--color-border-brand` | `rgba(8, 107, 222, 0.08)` |
| `--color-border-brand-strong` | `rgba(8, 107, 222, 0.18)` |
| `--color-brand-hover` | `rgba(8, 107, 222, 0.05)` |
| `--color-divider` | `rgba(8, 107, 222, 0.08)` |
| `--color-focus-ring` | `rgba(8, 107, 222, 0.20)` |
| `--color-scrim` | `rgba(7, 26, 53, 0.40)` |
| `--color-chart-highlight` | `#08CFAE` |
| `--color-google-blue` | `#4285F4` |
| `--color-google-green` | `#34A853` |
| `--color-google-red` | `#EA4335` |
| `--color-google-yellow` | `#FBBC05` |
| `--color-brand-cyan` | `#0AA9F5` |
| `--color-brand-teal` | `#08CFAE` |
| `--color-brand-teal-deep` | `#087E82` |
| `--color-chart-blue` | `#086BDE` |
| `--color-chart-cyan` | `#0AA9F5` |
| `--color-chart-teal` | `#08CFAE` |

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

Total: 155 theme variables. The `rounded` utility uses `--radius`.
