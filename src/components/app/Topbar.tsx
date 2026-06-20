"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/store/app-store";
import Icon from "./Icon";
import { Avatar } from "./ui";
import { cn } from "@/lib/utils";

export default function Topbar({ onMenu }: { onMenu: () => void }) {
  const { settings, currentUser, replies, messages, logout } = useApp();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const notifCount =
    replies.filter((r) => r.needsAction && !r.read).length +
    messages.filter((m) => m.status === "Waiting Approval").length;

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q") as string;
    if (q?.trim()) router.push(`/crm?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-6">
      <button onClick={onMenu} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden">
        <Icon name="grid" className="w-5 h-5" />
      </button>

      <div className="hidden items-center gap-2 lg:flex">
        <Icon name="building" className="w-4 h-4 text-slate-400" />
        <span className="text-sm font-medium text-slate-700">{settings.workspaceProfile.workspaceName}</span>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="relative ml-auto hidden w-full max-w-xs sm:block lg:ml-6 lg:max-w-sm">
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-slate-400" />
        <input
          name="q"
          placeholder="Cari lead, perusahaan, kontak…"
          className="h-9.5 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none"
        />
      </form>

      <div className="ml-auto flex items-center gap-2 sm:ml-3">
        <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 md:inline-flex">
          <Icon name="shield" className="w-3.5 h-3.5" /> Human Approval ON
        </span>
        <span className="hidden items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 md:inline-flex">
          Sandbox
        </span>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <Icon name="bell" className="w-5 h-5" />
            {notifCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                {notifCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                <p className="px-2 py-1.5 text-xs font-semibold text-slate-500">Notifikasi</p>
                <div className="space-y-1">
                  <NotifRow icon="send" text={`${messages.filter((m) => m.status === "Waiting Approval").length} pesan menunggu persetujuan`} />
                  <NotifRow icon="inbox" text={`${replies.filter((r) => r.needsAction && !r.read).length} reply perlu ditinjau`} />
                  <NotifRow icon="sparkles" text="AI merekomendasikan 7 lead prioritas hari ini" />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-slate-100">
            <Avatar name={currentUser.name} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-semibold text-slate-700">{currentUser.name}</span>
              <span className="block text-[10px] text-slate-400">{currentUser.role}</span>
            </span>
            <Icon name="chevronDown" className="hidden w-4 h-4 text-slate-400 sm:block" />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <div className="px-3 py-2">
                  <p className="text-sm font-medium text-slate-800">{currentUser.name}</p>
                  <p className="text-xs text-slate-400">{currentUser.email}</p>
                </div>
                <hr className="my-1 border-slate-100" />
                <MenuItem icon="settings" label="Pengaturan" onClick={() => { setMenuOpen(false); router.push("/settings"); }} />
                <MenuItem
                  icon="logout"
                  label="Keluar"
                  danger
                  onClick={() => {
                    logout();
                    router.push("/login");
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function NotifRow({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-50">
      <span className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        <Icon name={icon} className="w-3.5 h-3.5" />
      </span>
      <p className="text-xs text-slate-600">{text}</p>
    </div>
  );
}

function MenuItem({ icon, label, onClick, danger }: { icon: string; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-50",
        danger ? "text-red-600" : "text-slate-700",
      )}
    >
      <Icon name={icon} className="w-4 h-4" />
      {label}
    </button>
  );
}
