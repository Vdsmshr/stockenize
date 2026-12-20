# Design system

## Authority and brand

`src/index.css` is the executable Tailwind 4 theme. `design.md` inventories its colors/fonts/spacing/radii. Actual assets `public/stockenize-full.png` and `stockenize-mini.png` define Stockenize branding. The supplied purple palette defines the live theme. The local Stitch HTML and PNG exports guide layouts, hierarchy and density. User-facing product spelling is Stockenize; historical filenames/data strings are retained.

## Foundations

- Brand uses #6D4AFF primary, #5146E5 secondary, #8B7CFF tertiary and #17152A neutral with white cards and lavender surfaces. Pair `primary/on-primary`, `error-container/on-error-container`, `tertiary-container/on-tertiary-container`. Positive/negative figures use dark semantic text plus signed amounts and trend icons; color is supplemental.
- Typography: Self-hosted Inter Variable with system sans fallback. Roles: headline-lg-mobile (1.75rem), headline-md (1.5rem), headline-sm (1.25rem), body-lg/md/sm (1/.875/.75rem), metric-headline (2rem), label-mono/sm (.75/.625rem). Financial values use tabular numerals.
- Spacing: numeric spacing is theme .25rem; space-xs/sm/md/lg/xl and gutter-mobile express consistent rhythm. Layout uses flex, 100dvh and min-h-0 scrolling, not fixed pixel page heights.
- Radius: theme sm/default/md/lg/xl/full, with named investment/featured card radii retained. Elevation is restrained: border/surface contrast, optional shadow-sm; no elaborate glass effects.
- Icons: local decorative SVG in Icon; navigation no longer relies on external icon fonts. Unknown historical icon names use a generic info fallback. Never use decorative icon text as a button's accessible name.

## Patterns

Buttons use primary/secondary/ghost/inverse/danger variants, native disabled state, explicit accessible names for icon-only controls, 48px primary or 44px icon targets. Compact secondary controls may use 36px height with spacing; WCAG minimum target principle is 24px, aim for 44px on touch.

SurfaceCard groups coherent facts. TextInput provides visible label, helper/error association, aria-invalid and password visibility control; CurrencyInput adds currency prefix and numeric keyboard without silently stripping invalid numeric input. Payment methods use native radios with visible focus. SegmentedSelector supports arrow/Home/End keys and explicit checked state.

BottomTabBar is a labeled navigation region with aria-current; dedicated screens and page headers provide consistent back links. BottomSheet uses a native modal dialog, title/description IDs, Escape/backdrop dismissal and browser focus trap/restoration. Background main scrolling is locked while open. Its width matches the 32rem shell cap.

ChartCard draws responsive SVG with a textual accessible sample list. Detail charts say “illustrative samples”; they are not fabricated market history. Dashboard/portfolio emphasize actual derived totals rather than a fictional account-return chart.

States: route Suspense status for loading, pending transaction live announcement, NoticePanel success/error, search/history empty state with recovery CTA, missing transaction/equity explanation, storage warning and deliberate worker update. No simulated success is represented as real custody/security approval.

## Responsive and accessibility

Shell fills width up to 32rem, centered on a pale desktop canvas. Header/tabs sit outside the scrollable main, safe-area padding at both ends. At 320px, cards wrap financial facts; industry pills scroll locally. Inputs stay in main flow for keyboard access. Text can be selected and viewport zoom is enabled. Global focus-visible outline, reduced-motion rules, semantic forms and signed gain/loss values are required. Route changes set the document title and focus the content container.

See FINAL_QA_REPORT for the browser evidence and the reference-screen verification checklist. Full screen-reader, contrast certification, native installation and physical keyboard/safe-area testing are not claimed.

## Supabase states

The current application uses real Auth forms and server-backed account screens while retaining these visual tokens/components. Loading/error/retry, timestamped snapshots, offline blocking and stored transaction outcomes are UI states, not backend details to hide. No profile verification/custody/real-trading claim is introduced. See AUTHENTICATION.md and SCREEN_INVENTORY.md.

## Refinement assets

`AssetIdentity` uses the supplied BBCA, BBRI and GOTO logos from `public/stocks` and displays a ticker monogram for unsupported symbols. UI SVG icons use individually imported Font Awesome Free Solid assets. The shared heading, search and activity patterns use the existing purple tokens.

The onboarding assets are [Investment](https://undraw.co/illustration/investment_ojxu), [Saving Money](https://undraw.co/illustration/saving-money_wzaa) and [Mobile Encryption](https://undraw.co/search/security) by Katerina Limpitsouni. Local SVG copies use the project’s primary purple under the [unDraw license](https://undraw.co/license).
