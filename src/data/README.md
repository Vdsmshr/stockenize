# Static screen fixtures

Import screen data from `src/data` and types from `src/types`. All fixtures use
`as const satisfies` so their shapes are checked without discarding literal
types. Data is readonly seed content: copy it into state before allowing edits.
No data is fetched, no UI is created, and no app behavior is wired up here.

The above describes historical fixture exports. The current simulation uses
Supabase-backed services for current market/account data and `src/types/runtime.ts`
as a presentation adapter. `runtime.ts` and `src/utils/ledger.ts` now remain only
historical local-prototype test references, never runtime fallbacks. Active
account mutations live in transactional PostgreSQL RPCs under `supabase/`.
`navigation.ts` contains static navigation only. See `docs/DATA_MODEL.md` and
`docs/BUSINESS_LOGIC.md` for current zero-start accounts, SQL rules and preservation
of original snapshots.

| Design folder | Data export | Type |
| --- | --- | --- |
| `splash_welcome` | `splashWelcomeData` | `SplashWelcomeData` |
| `login` | `loginData` | `LoginData` |
| `investor_profile_onboarding` | `investorProfileOnboardingData` | `InvestorProfileOnboardingData` |
| `home_dashboard` | `homeDashboardData` | `HomeDashboardData` |
| `market_explore` | `marketExploreData` | `MarketExploreData` |
| `stock_detail_bbca` | `stockDetailBbcaData` | `StockDetailBbcaData` |
| `portfolio` | `portfolioData` | `PortfolioData` |
| `buy_fractional_token` | `buyFractionalTokenData` | `BuyFractionalTokenData` |
| `review_purchase` | `reviewPurchaseData` | `ReviewPurchaseData` |
| `processing_purchase` | `processingPurchaseData` | `ProcessingPurchaseData` |
| `purchase_success` | `purchaseSuccessData` | `PurchaseSuccessData` |
| `insufficient_balance` | `insufficientBalanceData` | `InsufficientBalanceData` |
| `add_funds` | `addFundsData` | `AddFundsData` |
| `transaction_failed` | `transactionFailedData` | `TransactionFailedData` |

Each export has its own file named after the screen in camelCase. `reference`
records the source HTML, screenshot, and any discrepancies. `shared.ts` contains
the investor, four equity listings, payment methods, tabs, order snapshot, and
dashboard holdings. Additional nested types are exported in `src/types/common.ts`
and `src/types/screens.ts`.

## Supporting design folders

- `assets.ts` / `DesignAssetsData` references the local equity ownership hero and
  investor portrait PNGs. Static `new URL(..., import.meta.url)` references let
  Vite bundle those assets when the data is used.
- Equity logo URLs are copied from the market HTML; these remain external image
  references and need a connection unless cached. No remote assets are downloaded.
- `brandLogo.ts` / `BrandLogoData` preserves the logo reference as a decoded SVG
  data URI. The reference HTML and screenshot actually display raw base64 text.
  The original design files and PWA placeholders remain unchanged.

## Units and reference fidelity

- Currency fields ending in `Idr` contain numeric rupiah, without formatted text.
  Percentage fields use percentage points: `1.24` means `1.24%`. Units and counts
  are numbers; routing identifiers, hashes, and investor IDs stay strings.
- Charts and sparklines contain deterministic mock samples following the pictured
  trends. The exports contain SVG paths, not historical price datasets. Other
  than the failure screen's timestamp, no timestamps are claimed by these samples.
- The screen's stated portfolio valuations, units, average prices, and gains do
  not reconcile mathematically. Their displayed values are preserved independently.
  In particular, Rp 100.000 / Rp 8.750 is about 11.4286, while the design displays
  0.0114 BBCA. These fixtures reproduce the prototype, not an accounting engine.
- Market minimum-unit labels retain the same source discrepancy. The market says
  38 listings but only provides four; the four supplied listings are modeled.
- The funded flow uses Rp 1.500.000; the insufficient-balance/top-up scenario uses
  Rp 75.000. Failure deducts nothing; success and portfolio represent a completed
  purchase. These are alternative snapshots, not simultaneous account state.
- Investor names vary between John and Gregorio. The onboarding screenshot shows
  John Doe while its HTML value is Gregorio Hansel; both values are explicit.
- Review shows a 0.1% slippage limit; failure shows 0.50%. Each snapshot retains
  its source value. Countdown and processing state are frozen seed values.
- The password is a masked preview only. There are no stored login credentials.
  Contract/hash strings, routing numbers, regulatory copy, and transaction details
  are demonstration content from the designs. The success hash's full mock value
  is explicitly marked as a synthetic expansion of the abbreviated reference.
- Actions use semantic IDs and optional screen targets. Targets suggest future
  navigation; they do not create routes, handlers, authentication, or transactions.
