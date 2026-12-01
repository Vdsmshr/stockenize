# User flows

```mermaid
flowchart TD
  Welcome[Welcome] --> Auth[Email sign-in / registration]
  Auth --> Verify[Verify email if required]
  Verify --> Session[SDK session restoration]
  Auth --> Recovery[Recovery email / update-password]
  Recovery --> Session
  Session --> Profile{Onboarding completed?}
  Profile -->|No| Setup[Load and save persisted preferences]
  Setup --> Home[Database dashboard]
  Profile -->|Yes| Home
  Session -->|Missing schema / network / policy error| Retry[Safe error / explicit retry]
  Retry --> Session
  Home --> Market[DB equities / search / industry / sort]
  Market --> Detail[Selected ticker / DB chart samples]
  Detail --> Buy[Amount / server quote]
  Buy --> Review{Cash snapshot sufficient?}
  Review -->|No| Shortfall[Insufficient balance]
  Shortfall -->|Adjust| Buy
  Shortfall --> Funds[Demo funding if explicitly enabled]
  Funds --> PendingFunds[Stored pending top-up]
  PendingFunds --> ExecuteFunds[Online settlement RPC]
  ExecuteFunds -->|Success| Credit[Credit once / ledger / receipt]
  Credit --> Review
  ExecuteFunds -->|Failed| RetryFunds[No credit / new attempt]
  RetryFunds --> Funds
  Review -->|Yes| Confirm[Review and acknowledge simulation]
  Confirm --> Create[Idempotent pending order]
  Create --> Execute[Online execution / lock / authoritative recheck]
  Execute -->|Completed| Portfolio[Debit / ledger / holding / portfolio]
  Execute -->|Expected failure| Failed[Stored failure / zero money changes]
  Failed --> Buy
  Execute -->|Unexpected error| Pending[Rollback / request remains pending]
  Pending -->|Explicit retry online| Execute
  Portfolio --> History[Own history / filter / sort / pages]
  Failed --> History
  History --> Receipt[Stored receipt status by ID]
  Home --> Logout[SDK logout / clear private browser snapshots]
  Logout --> Auth
```

No financial request is queued for reconnect. Offline shell access explains unavailable/stale data. Online/focus can refresh reads; users explicitly retry requests. Pending creations survive refresh in PostgreSQL; processing routes can resume their exact ID and settlement is idempotent. A receipt URL never determines success by its wording: the stored terminal status does.

Top-up continuation uses ticker/amount query parameters, survives refresh of that route and returns to a newly validated quote. Navigating elsewhere can discard this optional return link without losing the stored transaction. Unknown/unauthorized IDs and invalid amounts show recovery rather than fabricated success. Google is disabled until provider configuration; no biometric flow exists.
