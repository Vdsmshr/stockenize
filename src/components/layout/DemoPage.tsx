import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import AppShell from "./AppShell";
import { BottomTabBar, NoticePanel } from "../ui";
import { bottomTabs } from "../../data/navigation";
import { useAccount } from "../../context/useDemo";
import { useOnline } from "../../hooks/useOnline";

export function DemoPage({
  title,
  tab,
  centered,
  back,
  children,
}: {
  title: string;
  tab?: string;
  centered?: boolean;
  back?: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { snapshot, error } = useAccount();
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
        className={`flex min-h-full flex-col gap-space-lg p-gutter-mobile outline-none ${centered ? "justify-center-safe" : ""}`}
      >
        {!online && (
          <NoticePanel variant="error" title="You are offline">
            Account data is unavailable or stale. Reconnect before making a
            purchase or adding funds. Requests are never queued.
          </NoticePanel>
        )}
        {online && snapshot && error && (
          <NoticePanel variant="error" title="Account updates are delayed">
            Showing data from {new Date(snapshot.syncedAt).toLocaleTimeString("id-ID")}. We’ll retry automatically.
          </NoticePanel>
        )}
        {back && <Link to={back} className="self-start rounded p-2 text-body-sm font-semibold text-primary hover:underline">← Back</Link>}
        {children}
      </motion.div>
    </AppShell>
  );
}
