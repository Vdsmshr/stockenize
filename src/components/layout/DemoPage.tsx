import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import AppShell from "./AppShell";
import { BottomTabBar, NoticePanel, ScreenHeader } from "../ui";
import { screenBrandImages } from "../../data/brandLogo";
import { bottomTabs } from "../../data/navigation";
import { useAccount } from "../../context/useDemo";
import { useOnline } from "../../hooks/useOnline";

export function DemoPage({
  title,
  tab,
  back,
  children,
}: {
  title: string;
  tab?: string;
  back?: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { snapshot } = useAccount();
  const online = useOnline();
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    document.title = `${title} · Stockenize`;
    ref.current?.focus();
    ref.current?.closest("main")?.scrollTo(0, 0);
  }, [pathname, title]);
  return (
    <AppShell
      bottomTabBar={
        tab ? (
          <BottomTabBar
            items={bottomTabs}
            activeId={tab}
            onChange={(id) => navigate(id === "home" ? "/" : `/${id}`)}
          />
        ) : undefined
      }
    >
      <motion.div
        key={pathname}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15 }}
        ref={ref}
        tabIndex={-1}
        className="flex min-h-full flex-col gap-space-lg p-gutter-mobile outline-none"
      >
        {!online && (
          <NoticePanel variant="error" title="You are offline">
            Account data is unavailable or stale. Reconnect before making a
            purchase or adding funds. Requests are never queued.
          </NoticePanel>
        )}
        {snapshot && (
          <p className="text-body-sm text-on-surface-variant">
            Account snapshot:{" "}
            {new Date(snapshot.syncedAt).toLocaleTimeString("id-ID")} ·{" "}
            {online ? "Refresh before relying on balances" : "Stale"}
          </p>
        )}
        {children}
      </motion.div>
    </AppShell>
  );
}
