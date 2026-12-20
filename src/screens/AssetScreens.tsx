import { PageHeading } from '../components/ui/PageHeading'
import { useNavigate, useParams } from "react-router-dom";
import { DemoPage } from "../components/layout/DemoPage";
import {
  AssetIdentity,
  Button,
  ChartCard,
  KeyValueSummary,
  NoticePanel,
  PriceChangeIndicator,
  SurfaceCard,
} from "../components/ui";
import { BlockchainBalances } from "../components/ui/BlockchainBalances";
import { useDemo } from "../context/useDemo";
import { averagePrice, idr, positionValue, units } from "../utils/finance";

export function StockScreen() {
  const { ticker } = useParams();
  const { state, equities, rules } = useDemo();
  const e = equities.find((e) => e.ticker === ticker);
  const navigate = useNavigate();
  if (!e)
    return (
      <DemoPage title="Equity unavailable" back="/market">
        <NoticePanel title="Unknown ticker">
          Choose one of the four available demo equities.
        </NoticePanel>
        <Button onClick={() => navigate("/market")}>Explore market</Button>
      </DemoPage>
    );
  const holding = state.holdings.find((h) => h.ticker === e.ticker);
  return (
    <DemoPage title="Equity details" back="/market">
      <h1 className="text-headline-md font-semibold">Equity details</h1>
      <AssetIdentity
        ticker={e.ticker}
        name={e.legalName}
        monogram={e.ticker.slice(0, 2)}
        category={e.categoryLabel}
      />
      <ChartCard
        label={`${e.ticker} · price per demo token`}
        value={idr(e.priceIdr)}
        points={e.sparkline.map((value, i) => ({
          label: `Sample ${i + 1}`,
          value,
        }))}
        change={
          <PriceChangeIndicator
            percent={e.dailyChangePercent}
            variant="badge"
          />
        }
        caption="Illustrative samples · not historical market data"
      />
      <SurfaceCard>
        <KeyValueSummary
          title="Token specification"
          items={[
            { id: "ratio", label: "Demo ratio", value: "1 token = 1 share" },
            { id: "lot", label: "Traditional lot", value: "100 shares" },
            {
              id: "minimum",
              label: "Minimum investment",
              value: idr(Math.max(e.minimumInvestmentIdr, rules.minimum)),
            },
          ]}
        />
      </SurfaceCard>
      {holding && (
        <SurfaceCard>
          <KeyValueSummary
            title="Your position"
            items={[
              {
                id: "units",
                label: "Tokens",
                value: units(holding.microUnits),
              },
              {
                id: "value",
                label: "Market value",
                value: idr(positionValue(holding.microUnits, e.priceIdr)),
              },
              {
                id: "avg",
                label: "Average acquisition price",
                value: idr(averagePrice(holding.costIdr, holding.microUnits)),
              },
            ]}
          />
        </SurfaceCard>
      )}
      <>
        {!e.isActive && (
          <NoticePanel>
            This equity is inactive and does not accept new purchases. Existing
            holdings remain in your portfolio.
          </NoticePanel>
        )}
        <Button
          fullWidth
          disabled={!e.isActive}
          onClick={() => navigate(`/buy/${e.ticker}`)}
        >
          Buy fractional token
        </Button>
      </>
      <p className="text-body-sm text-on-surface-variant">
        Selling is outside this demo’s scope.
      </p>
    </DemoPage>
  );
}
export function PortfolioScreen() {
  const { state, equities, rules } = useDemo();
  const navigate = useNavigate();
  const value = state.holdings.reduce(
    (sum, h) =>
      sum +
      positionValue(
        h.microUnits,
        equities.find((e) => e.ticker === h.ticker)!.priceIdr,
      ),
    0,
  );
  const cost = state.holdings.reduce((sum, h) => sum + h.costIdr, 0);
  return (
    <DemoPage title="Portfolio" tab="portfolio">
      <PageHeading title="Portfolio" description="Track your investments and monitor your portfolio performance." />
      <SurfaceCard variant="tinted">
        <p className="text-body-md text-on-surface-variant">Equity value</p>
        <p className="my-space-sm text-metric-headline font-bold tabular-nums">
          {idr(value)}
        </p>
        <PriceChangeIndicator
          amountIdr={value - cost}
          percent={cost ? ((value - cost) / cost) * 100 : 0}
          variant="badge"
        />
        <KeyValueSummary
          className="mt-space-lg"
          items={[
            {
              id: "cost",
              label: "Acquisition cost · excluding fees",
              value: idr(cost),
            },
            { id: "cash", label: "Available cash", value: idr(state.cashIdr) },
            ...(state.reservedCashIdr
              ? [
                  {
                    id: "reserved",
                    label: "Reserved for test chain",
                    value: idr(state.reservedCashIdr),
                  },
                ]
              : []),
            {
              id: "total",
              label: "Total account value",
              value: idr(value + state.cashIdr + (state.reservedCashIdr ?? 0)),
            },
          ]}
        />
      </SurfaceCard>
      <h2 className="text-headline-sm font-semibold">Holdings & allocation</h2>
      {state.holdings.map((h) => {
        const e = equities.find((e) => e.ticker === h.ticker)!;
        const market = positionValue(h.microUnits, e.priceIdr);
        return (
          <button
            key={h.ticker}
            onClick={() => navigate(`/stocks/${h.ticker}`)}
            className="rounded-lg text-left"
          >
            <SurfaceCard>
              <AssetIdentity
                ticker={e.ticker}
                name={e.name}
                monogram={e.ticker.slice(0, 2)}
                size="compact"
              />
              <KeyValueSummary
                className="mt-space-md"
                items={[
                  { id: "units", label: "Tokens", value: units(h.microUnits) },
                  {
                    id: "avg",
                    label: "Average price",
                    value: idr(averagePrice(h.costIdr, h.microUnits)),
                  },
                  { id: "value", label: "Market value", value: idr(market) },
                  {
                    id: "allocation",
                    label: "Allocation",
                    value: `${value ? ((market / value) * 100).toFixed(1) : "0"}%`,
                  },
                ]}
              />
              <div className="mt-space-sm">
                <PriceChangeIndicator
                  amountIdr={market - h.costIdr}
                  percent={
                    h.costIdr ? ((market - h.costIdr) / h.costIdr) * 100 : 0
                  }
                />
              </div>
            </SurfaceCard>
          </button>
        );
      })}
      {!state.holdings.length && (
        <NoticePanel>
          No holdings yet. Explore the market to make a demo purchase.
        </NoticePanel>
      )}
      {rules.blockchainEnabled && <BlockchainBalances />}
      <Button onClick={() => navigate("/market")}>Explore market</Button>
    </DemoPage>
  );
}
