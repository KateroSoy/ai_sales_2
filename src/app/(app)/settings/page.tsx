"use client";

import { useState } from "react";
import { useApp } from "@/store/app-store";
import { Settings } from "@/types";
import { Card, CardHeader, Button, Field, Input, Textarea, Select, Toggle, PageHeader, Pill, Avatar } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import { cn } from "@/lib/utils";
import { TONES } from "@/lib/constants";

const SECTIONS = [
  { key: "workspace", label: "Workspace Profile", icon: "building" },
  { key: "company", label: "Company Profile", icon: "globe" },
  { key: "offer", label: "Product / Offer", icon: "zap" },
  { key: "outreach", label: "Outreach Rules", icon: "send" },
  { key: "ai", label: "AI Behavior", icon: "sparkles" },
  { key: "api", label: "API Integrations", icon: "settings" },
  { key: "compliance", label: "Compliance", icon: "shield" },
  { key: "users", label: "Users & Roles", icon: "users" },
  { key: "demo", label: "Demo Data", icon: "refresh" },
];

export default function SettingsPage() {
  const { settings, updateSettings, users, toast, resetDemoData, generateMoreLeads, generateMockReplies, clearQueue } = useApp();
  const [section, setSection] = useState("workspace");
  const [draft, setDraft] = useState<Settings>(settings);

  function save(part: Partial<Settings>) {
    updateSettings(part);
    toast({ title: "Pengaturan disimpan", variant: "success" });
  }

  function patch<K extends keyof Settings>(key: K, value: Settings[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  return (
    <div>
      <PageHeader title="Settings" description="Konfigurasi workspace, AI, integrasi, dan kepatuhan." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
        {/* Section nav */}
        <Card className="h-fit p-2 lg:col-span-1">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSection(s.key)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition",
                section === s.key ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50",
              )}
            >
              <Icon name={s.icon} className="w-4 h-4" /> {s.label}
            </button>
          ))}
        </Card>

        <div className="lg:col-span-3">
          {section === "workspace" && (
            <Card>
              <CardHeader title="Workspace Profile" />
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                <Field label="Nama Workspace"><Input value={draft.workspaceProfile.workspaceName} onChange={(e) => patch("workspaceProfile", { ...draft.workspaceProfile, workspaceName: e.target.value })} /></Field>
                <Field label="Tipe Bisnis"><Input value={draft.workspaceProfile.businessType} onChange={(e) => patch("workspaceProfile", { ...draft.workspaceProfile, businessType: e.target.value })} /></Field>
                <Field label="Default Timezone"><Input value={draft.workspaceProfile.timezone} onChange={(e) => patch("workspaceProfile", { ...draft.workspaceProfile, timezone: e.target.value })} /></Field>
                <Field label="Default Bahasa"><Input value={draft.workspaceProfile.language} onChange={(e) => patch("workspaceProfile", { ...draft.workspaceProfile, language: e.target.value })} /></Field>
                <div className="sm:col-span-2 flex justify-end"><Button onClick={() => save({ workspaceProfile: draft.workspaceProfile })}>Simpan Perubahan</Button></div>
              </div>
            </Card>
          )}

          {section === "company" && (
            <Card>
              <CardHeader title="Company Profile" />
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                <Field label="Nama Perusahaan"><Input value={draft.companyProfile.companyName} onChange={(e) => patch("companyProfile", { ...draft.companyProfile, companyName: e.target.value })} /></Field>
                <Field label="Industri"><Input value={draft.companyProfile.industry} onChange={(e) => patch("companyProfile", { ...draft.companyProfile, industry: e.target.value })} /></Field>
                <Field label="Website"><Input value={draft.companyProfile.website} onChange={(e) => patch("companyProfile", { ...draft.companyProfile, website: e.target.value })} /></Field>
                <Field label="Target Market"><Input value={draft.companyProfile.targetMarket} onChange={(e) => patch("companyProfile", { ...draft.companyProfile, targetMarket: e.target.value })} /></Field>
                <div className="sm:col-span-2"><Field label="Deskripsi"><Textarea rows={3} value={draft.companyProfile.description} onChange={(e) => patch("companyProfile", { ...draft.companyProfile, description: e.target.value })} /></Field></div>
                <div className="sm:col-span-2 flex justify-end"><Button onClick={() => save({ companyProfile: draft.companyProfile })}>Simpan Perubahan</Button></div>
              </div>
            </Card>
          )}

          {section === "offer" && (
            <Card>
              <CardHeader title="Product / Offer Profile" />
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                <Field label="Nama Offer"><Input value={draft.offerProfile.offerName} onChange={(e) => patch("offerProfile", { ...draft.offerProfile, offerName: e.target.value })} /></Field>
                <Field label="Price Range"><Input value={draft.offerProfile.priceRange} onChange={(e) => patch("offerProfile", { ...draft.offerProfile, priceRange: e.target.value })} /></Field>
                <div className="sm:col-span-2"><Field label="Benefits"><Textarea rows={2} value={draft.offerProfile.benefits} onChange={(e) => patch("offerProfile", { ...draft.offerProfile, benefits: e.target.value })} /></Field></div>
                <div className="sm:col-span-2"><Field label="Pain Points Solved"><Textarea rows={2} value={draft.offerProfile.painPoints} onChange={(e) => patch("offerProfile", { ...draft.offerProfile, painPoints: e.target.value })} /></Field></div>
                <Field label="CTA"><Input value={draft.offerProfile.cta} onChange={(e) => patch("offerProfile", { ...draft.offerProfile, cta: e.target.value })} /></Field>
                <Field label="Case Study Notes"><Input value={draft.offerProfile.caseStudy} onChange={(e) => patch("offerProfile", { ...draft.offerProfile, caseStudy: e.target.value })} /></Field>
                <div className="sm:col-span-2 flex justify-end"><Button onClick={() => save({ offerProfile: draft.offerProfile })}>Simpan Perubahan</Button></div>
              </div>
            </Card>
          )}

          {section === "outreach" && (
            <Card>
              <CardHeader title="Outreach Rules" />
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                <Field label="Max Pesan / Hari"><Input type="number" value={draft.outreachRules.maxMessagesPerDay} onChange={(e) => patch("outreachRules", { ...draft.outreachRules, maxMessagesPerDay: +e.target.value })} /></Field>
                <Field label="Jam Kerja"><Input value={draft.outreachRules.workingHours} onChange={(e) => patch("outreachRules", { ...draft.outreachRules, workingHours: e.target.value })} /></Field>
                <Field label="Interval Follow-up"><Input value={draft.outreachRules.followUpInterval} onChange={(e) => patch("outreachRules", { ...draft.outreachRules, followUpInterval: e.target.value })} /></Field>
                <Field label="Kondisi Stop Sequence"><Input value={draft.outreachRules.stopCondition} onChange={(e) => patch("outreachRules", { ...draft.outreachRules, stopCondition: e.target.value })} /></Field>
                <div className="sm:col-span-2 flex items-center justify-between rounded-lg bg-slate-50 p-3">
                  <div><p className="text-sm font-medium text-slate-700">Persetujuan Wajib</p><p className="text-xs text-slate-500">Setiap pesan harus disetujui sebelum dikirim.</p></div>
                  <Toggle checked={draft.outreachRules.approvalRequired} onChange={(v) => patch("outreachRules", { ...draft.outreachRules, approvalRequired: v })} />
                </div>
                <div className="sm:col-span-2 flex justify-end"><Button onClick={() => save({ outreachRules: draft.outreachRules })}>Simpan Perubahan</Button></div>
              </div>
            </Card>
          )}

          {section === "ai" && (
            <Card>
              <CardHeader title="AI Behavior" />
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                <Field label="Default Tone"><Select value={draft.aiBehavior.tone} onChange={(e) => patch("aiBehavior", { ...draft.aiBehavior, tone: e.target.value })} options={TONES.map((t) => ({ value: t, label: t }))} /></Field>
                <Field label="Panjang Pesan"><Input value={draft.aiBehavior.messageLength} onChange={(e) => patch("aiBehavior", { ...draft.aiBehavior, messageLength: e.target.value })} /></Field>
                <Field label="Kedalaman Personalisasi"><Input value={draft.aiBehavior.personalizationDepth} onChange={(e) => patch("aiBehavior", { ...draft.aiBehavior, personalizationDepth: e.target.value })} /></Field>
                <Field label="Brand Voice"><Input value={draft.aiBehavior.brandVoice} onChange={(e) => patch("aiBehavior", { ...draft.aiBehavior, brandVoice: e.target.value })} /></Field>
                <div className="sm:col-span-2"><Field label="Forbidden Words" hint="Pisahkan dengan koma"><Textarea rows={2} value={draft.aiBehavior.forbiddenWords} onChange={(e) => patch("aiBehavior", { ...draft.aiBehavior, forbiddenWords: e.target.value })} /></Field></div>
                <div className="sm:col-span-2 flex items-center justify-between rounded-lg bg-slate-50 p-3">
                  <div><p className="text-sm font-medium text-slate-700">Soft CTA Preference</p><p className="text-xs text-slate-500">Gunakan CTA halus, tidak memaksa.</p></div>
                  <Toggle checked={draft.aiBehavior.softCta} onChange={(v) => patch("aiBehavior", { ...draft.aiBehavior, softCta: v })} />
                </div>
                <div className="sm:col-span-2 flex justify-end"><Button onClick={() => save({ aiBehavior: draft.aiBehavior })}>Simpan Perubahan</Button></div>
              </div>
            </Card>
          )}

          {section === "api" && (
            <Card>
              <CardHeader title="API Integrations" subtitle="Hubungkan layanan eksternal (placeholder)" />
              <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
                {settings.apiConfig.map((api) => (
                  <div key={api.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="mb-2 flex items-start justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Icon name="settings" className="w-4 h-4" /></span>
                      <Pill color={api.status === "Demo Mode" ? "amber" : "slate"}>{api.status}</Pill>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{api.name}</p>
                    <p className="mb-3 text-xs text-slate-500">{api.description}</p>
                    <Button size="sm" variant="outline" className="w-full" onClick={() => toast({ title: `Konfigurasi ${api.name}`, description: "Integrasi nyata dinonaktifkan pada demo.", variant: "info" })}>Configure</Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {section === "compliance" && (
            <Card>
              <CardHeader title="Compliance" subtitle="Workflow yang mengutamakan kepatuhan" />
              <div className="space-y-3 p-5">
                {([
                  { key: "humanApproval", label: "Persetujuan manusia sebelum kirim", locked: true },
                  { key: "consentReminder", label: "Pengingat consent", locked: false },
                  { key: "stopIfNotInterested", label: "Hentikan follow-up jika tidak tertarik", locked: false },
                  { key: "doNotContact", label: "Daftar do-not-contact", locked: false },
                  { key: "optOutDetection", label: "Deteksi keyword opt-out", locked: false },
                  { key: "demoMode", label: "Demo mode", locked: true },
                ] as const).map((c) => (
                  <div key={c.key} className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-slate-700">{c.label}</p>
                      {c.locked && <Pill color="emerald">Locked ON</Pill>}
                    </div>
                    <Toggle
                      checked={draft.complianceRules[c.key]}
                      disabled={c.locked}
                      onChange={(v) => { const next = { ...draft.complianceRules, [c.key]: v }; patch("complianceRules", next); save({ complianceRules: next }); }}
                    />
                  </div>
                ))}
                <p className="text-xs text-slate-400">Human Approval Mode dikunci ON pada demo untuk mencegah pengiriman otomatis.</p>
              </div>
            </Card>
          )}

          {section === "users" && (
            <Card>
              <CardHeader title="Users & Roles" subtitle={`${users.length} anggota tim`} />
              <div className="divide-y divide-slate-100">
                {users.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 px-5 py-3.5">
                    <Avatar name={u.name} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                    <Pill color="blue">{u.role}</Pill>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {section === "demo" && (
            <Card>
              <CardHeader title="Demo Data" subtitle="Kelola data demo workspace" />
              <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
                <DemoAction icon="users" title="Generate More Leads" desc="Tambah 8 lead mock baru." onClick={() => { generateMoreLeads(); toast({ title: "8 lead baru ditambahkan", variant: "success" }); }} />
                <DemoAction icon="inbox" title="Generate Mock Replies" desc="Tambah balasan simulasi baru." onClick={() => { generateMockReplies(); toast({ title: "Mock replies ditambahkan", variant: "success" }); }} />
                <DemoAction icon="send" title="Clear Queue" desc="Hapus pesan draft/menunggu/approved." onClick={() => { clearQueue(); toast({ title: "Antrian dibersihkan", variant: "warning" }); }} />
                <DemoAction icon="refresh" title="Seed Analytics" desc="Segarkan metrik & insight." onClick={() => toast({ title: "Analytics di-seed ulang", variant: "info" })} />
                <div className="sm:col-span-2">
                  <DemoAction icon="trash" title="Reset Demo Data" desc="Kembalikan semua data ke kondisi awal." danger onClick={() => { resetDemoData(); toast({ title: "Data demo direset", variant: "warning" }); }} />
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function DemoAction({ icon, title, desc, onClick, danger }: { icon: string; title: string; desc: string; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className={cn("flex items-center gap-3 rounded-xl border p-4 text-left transition hover:shadow-sm", danger ? "border-red-200 hover:border-red-300" : "border-slate-200 hover:border-blue-300")}>
      <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg", danger ? "bg-red-50 text-red-500" : "bg-blue-50 text-blue-500")}>
        <Icon name={icon} className="w-5 h-5" />
      </span>
      <div>
        <p className={cn("text-sm font-medium", danger ? "text-red-600" : "text-slate-800")}>{title}</p>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
    </button>
  );
}
