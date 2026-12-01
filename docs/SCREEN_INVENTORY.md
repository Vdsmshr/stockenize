# Screen integration inventory

All 14 historical code.html/screen.png references remain in design/. Current screens retain blue Stockenize branding. Every row below is integrated in source and compiler-checked; hosted financial UI acceptance is pending schema installation. Prior local-prototype browser passes do not certify current hosted flows.

| Experience / reference folder | Route | Implementation | Data and interaction | Verification |
| --- | --- | --- | --- | --- |
| Splash/welcome / splash_welcome | /welcome | AccountScreens:WelcomeScreen | Brand and real-account/simulated-investing disclosure; signup/sign-in | Public UI inspected |
| Login / login | /login, ?mode=register | LoginScreen | Supabase signup/login, email verification copy, recovery dialog, Google configuration gate | Auth SDK contracts and hosted invalid-login feedback tested; successful signup/email pending |
| Investor onboarding / investor_profile_onboarding | /onboarding | AccountScreens:OnboardingScreen | Profile/investor services; persisted preferences/completion | SQL own-column/trigger tests; hosted flow pending |
| Dashboard / home_dashboard | / | HomeScreen | Server profile, cash, holdings, market, history actions | Integration compiled; hosted flow pending |
| Market / market_explore | /market | MarketScreen | Server equities/sectors, search/filter/sort/empty/count | Integration compiled; hosted flow pending |
| Stock detail / stock_detail_bbca | /stocks/:ticker | AssetScreens:StockScreen | Reusable DB ticker/history/position; simulated labels | Integration compiled; hosted flow pending |
| Portfolio / portfolio | /portfolio | AssetScreens:PortfolioScreen | DB holdings/prices/cash; averages/gains/allocation | Accounting/views/RLS tests pass; hosted flow pending |
| Buy / buy_fractional_token | /buy/:ticker?amount= | TradeScreens:BuyScreen | Database quote/minimum/fee; amount/presets | Quote SQL tests pass; hosted flow pending |
| Review / review_purchase | /review/:ticker?amount= | TradeScreens:BuyScreen | Agreement, authoritative quote, idempotent creation | SQL/Auth-route tests; hosted UI pending |
| Processing / processing_purchase | /processing/:id | TradeScreens:TransactionScreen | Fetch actual request; online atomic settlement, explicit retry | SQL settlement/rollback/replay pass; hosted UI pending |
| Success / purchase_success | /success/:id | TradeScreens:TransactionScreen | Display only actual completed stored transaction | SQL completed outcome verified; hosted UI pending |
| Insufficient / insufficient_balance | /insufficient/:ticker?amount= | TradeScreens:BuyScreen | Current wallet snapshot/shortfall, funding return, adjust/cancel | SQL insufficient-balance test; hosted UI pending |
| Add funds / add_funds | /add-funds | TradeScreens:AddFundsScreen | Active DB payment methods; explicit DB-demo opt-in; create/settle request | SQL funding restrictions/success/failure pass; hosted UI pending |
| Failure / transaction_failed | /failed/:id | TradeScreens:TransactionScreen | Stored failure/reason, zero applied amount, new attempt/history | SQL failures pass; hosted UI pending |

Additional routes: /profile (stored details/edit/logout), /activity (20-record pagination/status/date ordering), /transactions/:id (stored receipt), /auth/callback and /update-password (session/recovery). Signed-out /portfolio redirected to sign-in in browser. Invalid recovery link showed an explicit error. Unknown/missing records use service error/recovery paths; no local fallback.

Short password-recovery UI remains a native BottomSheet; other complex journeys have browser-history routes. No screen is counted verified only because it has a fixture. No Reset Demo Data, real gateway, sell/withdraw, Storage upload, KYC or administrative dashboard is claimed.
