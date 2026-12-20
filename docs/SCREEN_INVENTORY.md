# Screen integration inventory

All 14 historical code.html/screen.png references remain in design/. Current screens use the supplied purple palette and original Stockenize wordmark. The production build served locally completed a two-account browser walkthrough using hosted Supabase Auth and PostgREST. See [Final QA](FINAL_QA_REPORT.md).

| Experience / reference folder | Route | Implementation | Data and interaction | Verification |
| --- | --- | --- | --- | --- |
| Splash/welcome / splash_welcome | /welcome | AccountScreens:WelcomeScreen | Brand and real-account/simulated-investing disclosure; signup/sign-in | Public UI inspected |
| Login / login | /login, ?mode=register | LoginScreen | Supabase signup/login, email verification copy, link to dedicated recovery route, Google configuration gate | Hosted password sign-in passed for both QA accounts. Email delivery remains open |
| Investor onboarding / investor_profile_onboarding | /onboarding | AccountScreens:OnboardingScreen | Profile/investor services; persisted preferences/completion | Both hosted accounts completed onboarding |
| Dashboard / home_dashboard | / | HomeScreen | Server profile, cash, holdings, market, history actions | Verified session restoration and 390 px layout |
| Market / market_explore | /market | MarketScreen | Server equities/sectors, search/filter/sort/empty/count | Verified live BBCA search and 390 px layout |
| Stock detail / stock_detail_bbca | /stocks/:ticker | AssetScreens:StockScreen | Reusable DB ticker/history/position; simulated labels | Opened hosted BBCA details and the purchase entry |
| Portfolio / portfolio | /portfolio | AssetScreens:PortfolioScreen | DB holdings/prices/cash and optional finalized test-chain balances; averages/gains/allocation | Verified settled BBCA holding and 390 px layout |
| Buy / buy_fractional_token | /buy/:ticker?amount= | TradeScreens:BuyScreen | Database quote/minimum/fee; amount/presets | Hosted quote requested and displayed |
| Review / review_purchase | /review/:ticker?amount= | TradeScreens:BuyScreen | Agreement, authoritative quote, idempotent creation | Hosted quote reviewed and approved |
| Processing / processing_purchase | /processing/:id | TradeScreens:TransactionScreen | Fetch stored request; explicit settlement or test-wallet issuance and reconciliation | Pending state survived reload. Duplicate submissions from two tabs settled once |
| Success / purchase_success | /success/:id | TradeScreens:TransactionScreen | Display only actual completed stored transaction | Same completed receipt in both tabs and in activity. Checked at 390 px |
| Insufficient / insufficient_balance | /insufficient/:ticker?amount= | TradeScreens:BuyScreen | Current wallet snapshot/shortfall, funding return, adjust/cancel | Verified insufficient funds on a zero-start hosted wallet |
| Add funds / add_funds | /add-funds | TradeScreens:AddFundsScreen | Active DB payment methods; explicit DB-demo opt-in; create/settle request | Hosted Rp 200.000 demo top-up posted once |
| Failure / transaction_failed | /failed/:id | TradeScreens:TransactionScreen | Stored failure/reason, zero applied amount, new attempt/history | Simulated failure applied Rp 0 and left cash available for retry |

Additional routes include /profile, /activity, /transactions/:id, /auth/callback and /update-password. The hosted walkthrough verified activity filtering, receipt ownership, password update, sign-in with the new password and logout. A signed-out receipt URL redirected to sign-in. The public preview showed an explicit error for an invalid recovery link.

Short password-recovery UI remains a native BottomSheet; other complex journeys have browser-history routes. No screen is counted verified only because it has a fixture. No Reset Demo Data, real gateway, sell/withdraw, Storage upload, KYC or administrative dashboard is claimed.

The three-slide introduction lives at `/welcome`. `/forgot-password` requests recovery emails, and `/profile/edit` edits the display name, preferences and photo. Profile hosts app tutorial replay and test-wallet connection management.
