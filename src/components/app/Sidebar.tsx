"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/constants";
import { useApp } from "@/store/app-store";
import { cn } from "@/lib/utils";
import Icon from "./Icon";

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { messages, replies, leads, settings } = useApp();

  const waiting = messages.filter((m) => m.status === "Waiting Approval").length;
  const needReview = replies.filter((r) => r.needsAction && !r.read).length;
  const dueToday = leads.filter(
    (l) => l.nextFollowUpAt && new Date(l.nextFollowUpAt).getTime() <= endOfToday(),
  ).length;

  const badges: Record<string, number> = {
    "outreach-queue": waiting,
    "reply-inbox": needReview,
    "follow-up": dueToday,
  };

  return (
    <>
      <div
        className={cn("fixed inset-0 z-30 bg-slate-900/50 lg:hidden", open ? "block" : "hidden")}
        onClick={onClose}
      />
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-[#0B172A] text-slate-300 transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Icon name="zap" className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">Tokofile</p>
            <p className="text-[11px] text-slate-400">Sales OS</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const badge = badges[item.key];
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon name={item.icon} className="w-5 h-5 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {badge ? (
                  <span
                    className={cn(
                      "min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-semibold",
                      active ? "bg-white/25 text-white" : "bg-blue-600 text-white",
                    )}
                  >
                    {badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="space-y-2 border-t border-white/10 p-3">
          <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
            <Icon name="shield" className="w-4 h-4" />
            <span>Demo / Sandbox Mode</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            <Icon name="check" className="w-4 h-4" />
            <span>Human Approval ON</span>
          </div>
          <button className="flex w-full items-center justify-between rounded-lg bg-white/5 px-3 py-2.5 text-left text-sm hover:bg-white/10">
            <span className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-[11px] font-bold text-white">
                TE
              </span>
              <span className="text-xs text-slate-200">{settings.workspaceProfile.workspaceName}</span>
            </span>
            <Icon name="chevronDown" className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </aside>
    </>
  );
}

function endOfToday(): number {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}
