"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/store/app-store";

export default function Home() {
  const router = useRouter();
  const { authed } = useApp();
  useEffect(() => {
    const t = setTimeout(() => router.replace(authed ? "/dashboard" : "/login"), 0);
    return () => clearTimeout(t);
  }, [authed, router]);
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
    </div>
  );
}
