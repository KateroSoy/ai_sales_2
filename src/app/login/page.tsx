"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/store/app-store";
import { Button, Input, Field } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import { DEMO_CREDENTIALS } from "@/lib/constants";

export default function LoginPage() {
  const { login, toast } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_CREDENTIALS.email);
  const [password, setPassword] = useState(DEMO_CREDENTIALS.password);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      const ok = login(email, password);
      setLoading(false);
      if (ok) {
        toast({ title: "Selamat datang!", description: "Berhasil masuk ke App Demo.", variant: "success" });
        router.push("/dashboard");
      } else {
        setError("Email atau password salah. Gunakan kredensial demo di bawah.");
      }
    }, 600);
  }

  return (
    <div className="flex min-h-screen">
      {/* Left brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#07111F] p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Icon name="zap" className="w-6 h-6" />
          </div>
          <div>
            <p className="text-lg font-semibold">Tokofile Sales OS</p>
            <p className="text-xs text-slate-400">AI Sales Operating System</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-semibold leading-tight">
            Temukan prospek, kelola CRM, dan jaga follow-up tetap konsisten dengan AI.
          </h2>
          <p className="mt-4 text-sm text-slate-300">
            Satu sistem untuk tim sales: lead hunting, pesan personal, antrian persetujuan, klasifikasi
            reply, hingga analitik penjualan.
          </p>
          <div className="mt-8 space-y-3">
            {[
              "Human Approval Mode — tidak ada pengiriman otomatis",
              "Pesan personal yang dibuat AI",
              "Follow-up sequence otomatis H+1 s/d H+30",
              "Analitik & insight yang actionable",
            ].map((t) => (
              <div key={t} className="flex items-center gap-2.5 text-sm text-slate-200">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                  <Icon name="check" className="w-3 h-3" />
                </span>
                {t}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">© 2026 Tokofile. Enterprise Sales Workflow Demo.</p>
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-12 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />
      </div>

      {/* Right form */}
      <div className="flex w-full items-center justify-center bg-slate-50 p-6 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Icon name="zap" className="w-5 h-5" />
            </div>
            <span className="font-semibold text-slate-800">Tokofile Sales OS</span>
          </div>

          <h1 className="text-2xl font-semibold text-slate-900">Tokofile AI Sales OS</h1>
          <p className="mt-1 text-sm text-slate-500">Enterprise Sales Workflow Demo</p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <Field label="Email">
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="demo@tokofile.ai" />
            </Field>
            <Field label="Password">
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="demo123" />
            </Field>

            {error && (
              <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</div>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Masuk ke App Demo
            </Button>
          </form>

          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-slate-600">Kredensial Demo</p>
            <div className="mt-2 space-y-1 text-xs text-slate-500">
              <p>Email: <span className="font-medium text-slate-700">demo@tokofile.ai</span></p>
              <p>Password: <span className="font-medium text-slate-700">demo123</span></p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-700">
            <Icon name="shield" className="mt-0.5 w-4 h-4 shrink-0" />
            <p>Sandbox mode aktif. Tidak ada email atau WhatsApp sungguhan yang dikirim.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
