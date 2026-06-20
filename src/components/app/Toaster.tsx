"use client";

import { useApp } from "@/store/app-store";
import Icon from "./Icon";
import { cn } from "@/lib/utils";

const VARIANTS: Record<string, { icon: string; ring: string; iconColor: string }> = {
  success: { icon: "check", ring: "border-l-emerald-500", iconColor: "text-emerald-500 bg-emerald-50" },
  info: { icon: "zap", ring: "border-l-blue-500", iconColor: "text-blue-500 bg-blue-50" },
  warning: { icon: "shield", ring: "border-l-amber-500", iconColor: "text-amber-500 bg-amber-50" },
  error: { icon: "x", ring: "border-l-red-500", iconColor: "text-red-500 bg-red-50" },
};

export default function Toaster() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2.5">
      {toasts.map((t) => {
        const v = VARIANTS[t.variant];
        return (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-xl border border-l-4 border-slate-200 bg-white p-3.5 shadow-lg animate-[slidein_0.25s_ease]",
              v.ring,
            )}
          >
            <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", v.iconColor)}>
              <Icon name={v.icon} className="w-4 h-4" />
            </span>
            <div className="flex-1 pt-0.5">
              <p className="text-sm font-semibold text-slate-800">{t.title}</p>
              {t.description && <p className="mt-0.5 text-xs text-slate-500">{t.description}</p>}
            </div>
            <button onClick={() => dismissToast(t.id)} className="text-slate-300 hover:text-slate-500">
              <Icon name="x" className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
