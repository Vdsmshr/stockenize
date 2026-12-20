# Reusable components

All UI components live in `src/components/ui/`; source exported Props interfaces are the exhaustive API (including native inherited HTML props). The following inventory gives purpose, main props/variants, an example and accessibility/reuse guidance. Historical helpers remain available even when no current route uses them.

| Component | Purpose / props / variants | Usage example | Accessibility / reuse |
| --- | --- | --- | --- |
| Button | children, variant primary/secondary/ghost/inverse/danger, size default/compact/icon, icons, fullWidth, loading, pressed, native button props | `<Button onClick={submit}>Confirm</Button>` | Native disabled/busy/pressed; name icon-only controls; reuse every CTA |
| Icon | name, className; local Font Awesome SVGs | `<Icon name="check" />` | Decorative aria-hidden; pair with text; fallback info glyph for old names |
| TextInput | label, error, helperText, status default/success/error, variant tinted/surface, icons/accessories, allowPasswordToggle, native input props | `<TextInput label="Nickname" value={name} onChange={change} />` | useId label/error association; visible password toggle; all forms |
| CurrencyInput | TextInput props, currencyLabel, balanceHint, onClear | `<CurrencyInput label="Amount" value={amount} onChange={change} />` | Numeric keyboard; caller validates whole rupiah; no precision logic inside control |
| SurfaceCard | children, variant default/tinted/outlined/elevated, padding none/compact/default/spacious, radius default/investment/featured, native div props | `<SurfaceCard variant="tinted">…</SurfaceCard>` | Presentational; wrap in semantic button only when fully interactive |
| AssetIdentity | ticker, name, imageSrc/imageAlt, monogram, category, badge, size compact/default | `<AssetIdentity ticker="BBCA" name="Bank Central Asia" />` | Text identity with image fallback; badges must not imply real regulatory verification |
| AmountPresets | options value/label[], value, onChange, label, disabled | `<AmountPresets options={presets} value={amount} onChange={setAmount} />` | Labeled group, pressed state; funding and purchases |
| KeyValueSummary | items id/label/value/description/badge/emphasis default/primary/total, title, accessory | `<KeyValueSummary items={facts} title="Order" />` | Semantic dl/dt/dd, wraps long values; receipts and portfolio |
| PaymentMethodOption | name, value, title, description, checked, onChange, icon, badge, disabled | `<PaymentMethodOption name="method" value="bca-va" title="BCA" description="Mock" checked onChange={change} />` | Native labeled radio, visible focus; onboarding choices as well as funding |
| SegmentedSelector | options id/label/icon/disabled[], value, onChange, label, variant segmented/pills, disabled | `<SegmentedSelector label="Industry" options={filters} value={filter} onChange={setFilter} />` | Radio semantics and keyboard arrows/Home/End; filters and chart ranges |
| NoticePanel | title, children, variant info/success/error/brand, icon, badge, action, onDismiss | `<NoticePanel variant="error">Invalid amount</NoticePanel>` | Errors alert, success status; avoid nested live regions |
| PriceChangeIndicator | percent, amountIdr, variant inline/badge, showIcon | `<PriceChangeIndicator amountIdr={gain} percent={percent} />` | Explicit +/− and icon supplement color; percentage values are points |
| ChartCard | label, value, points, change, badge, caption, start/end labels, ranges, selectedRange, onRangeChange, tone primary/positive/negative, loading, footer, compact | `<ChartCard label="Demo samples" value={price} points={samples} />` | Accessible sample list; handle empty/loading; never imply live/historical provenance |
| HoldingCard | holding, monogram, category, variant compact/expanded, onPress, disabled | `<HoldingCard holding={holding} onPress={openDetail} />` | Optional native button; callers must supply reconciled HoldingData |
| Chip | children, variant neutral/primary/positive/negative/outline, size small/default, icon, dot, selected, onPress, disabled, label | `<Chip variant="primary">Demo</Chip>` | Text badge; never convey status by dot alone |
| CopyableIdentifier | value, displayValue, label, copyLabel/copiedLabel, disabled, onCopy, className | `<CopyableIdentifier value={id} label="Demo ID" />` | Labeled copy action and announced success/error; receipts can also expose selectable plain IDs |
| ProfileAvatar | src, alt, initials, size small/default/large, verified, native image props | `<ProfileAvatar alt="Demo investor" initials="DI" />` | Meaningful alt or fallback label; no fake identity verification badge |
| ScreenHeader | title, subtitle, logo, avatar, actions, onBack, backLabel, native header props | `<ScreenHeader title="Market" onBack={back} />` | One h1 and named back button; avoid title truncation for essential details |
| BottomTabBar | items id/label/icon/disabled[], activeId, onChange, label | `<BottomTabBar items={tabs} activeId="home" onChange={navigateTab} />` | nav landmark, aria-current page; shell owns safe areas |
| BottomSheet | open, title, description, onClose, children | `<BottomSheet open={open} title="Simulation" onClose={close}>…</BottomSheet>` | Native dialog focus trap/restoration, Escape and backdrop dismissal, scroll lock |
| SecurityAssuranceRow | items id/label/icon[], label | `<SecurityAssuranceRow items={demoNotes} />` | Named list; only truthful prototype assurances, no invented security claims |
| UpdatePrompt | no props; observes active server requests and registers production worker | `<UpdatePrompt />` | Global single instance, explicit update action disabled during an active request; stored pending transactions survive reload |

Layout wrappers: AppShell accepts children/topBar/bottomTabBar, owns viewport and main landmark. DemoPage accepts title/tab/back/children, owns route focus/title/motion and connectivity/snapshot status. Place reusable feature content in UI only when more than one route needs the same presentation; keep ledger logic outside components.

Potential reuse: order/funding breakdowns share KeyValueSummary; investor preferences reuse radio presentation; normalized positions can be adapted to HoldingCard when richer card variants are needed. No duplicate quote math in these adapters.
