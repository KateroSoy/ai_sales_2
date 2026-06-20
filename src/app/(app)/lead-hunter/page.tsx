"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/store/app-store";
import { generateLeads, LEAD_HUNTER_STEPS } from "@/lib/mock-ai";
import { Lead, LeadCriteria, LeadSource } from "@/types";
import { Card, CardHeader, Button, Field, Input, Textarea, Select, ScoreBadge, PageHeader, Pill } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import { cn } from "@/lib/utils";
import { LEAD_SOURCES, INDUSTRIES, CITIES } from "@/lib/constants";

export default function LeadHunterPage() {
  const router = useRouter();
  const { addLeads, users, toast } = useApp();

  const [criteria, setCriteria] = useState<LeadCriteria>({
    campaignName: "Kampanye Lead Baru",
    targetIndustry: "Kesehatan",
    location: "Yogyakarta",
    businessType: "Klinik & Layanan Kesehatan",
    leadSource: "Google Maps",
    minimumScore: 60,
    numberOfLeads: 8,
    assignOwner: "Dewi Lestari",
    notes: "",
  });

  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [activeStep, setActiveStep] = useState(0);
  const [results, setResults] = useState<Lead[]>([]);
  const [added, setAdded] = useState<Record<string, boolean>>({});

  function set<K extends keyof LeadCriteria>(key: K, value: LeadCriteria[K]) {
    setCriteria((c) => ({ ...c, [key]: value }));
  }

  function run() {
    setPhase("running");
    setActiveStep(0);
    setResults([]);
    setAdded({});
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      setActiveStep(step);
      if (step >= LEAD_HUNTER_STEPS.length) {
        clearInterval(timer);
        const generated = generateLeads(criteria).filter((l) => l.score >= criteria.minimumScore - 10);
        setResults(generated);
        setPhase("done");
        toast({ title: "Lead Hunter selesai", description: `${generated.length} lead ditemukan (mock).`, variant: "success" });
      }
    }, 650);
  }

  function addOne(lead: Lead) {
    addLeads([lead]);
    setAdded((a) => ({ ...a, [lead.id]: true }));
    toast({ title: "Ditambahkan ke CRM", description: lead.companyName, variant: "success" });
  }

  function addAll() {
    const toAdd = results.filter((l) => !added[l.id]);
    addLeads(toAdd);
    setAdded(Object.fromEntries(results.map((l) => [l.id, true])));
    toast({ title: `${toAdd.length} lead ditambahkan ke CRM`, variant: "success" });
  }

  const summary = {
    found: results.length,
    added: Object.values(added).filter(Boolean).length,
    hot: results.filter((l) => l.score >= 80).length,
    warm: results.filter((l) => l.score >= 60 && l.score < 80).length,
    noEmail: results.filter((l) => !l.email).length,
    noWa: results.filter((l) => !l.whatsapp).length,
  };

  return (
    <div>
      <PageHeader title="Lead Hunter" description="Jalankan pencarian lead (mock/sandbox) lalu tambahkan ke CRM." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Form */}
        <Card className="lg:col-span-1">
          <CardHeader title="Kriteria Pencarian" subtitle="Semua data bersifat mock/sandbox" />
          <div className="grid grid-cols-1 gap-4 p-5">
            <Field label="Nama Kampanye">
              <Input value={criteria.campaignName} onChange={(e) => set("campaignName", e.target.value)} />
            </Field>
            <Field label="Target Industri">
              <Select
                value={criteria.targetIndustry}
                onChange={(e) => set("targetIndustry", e.target.value)}
                options={INDUSTRIES.map((i) => ({ value: i, label: i }))}
              />
            </Field>
            <Field label="Lokasi">
              <Select
                value={criteria.location}
                onChange={(e) => set("location", e.target.value)}
                options={CITIES.map((c) => ({ value: c, label: c }))}
              />
            </Field>
            <Field label="Tipe Bisnis">
              <Input value={criteria.businessType} onChange={(e) => set("businessType", e.target.value)} />
            </Field>
            <Field label="Sumber Lead">
              <Select
                value={criteria.leadSource}
                onChange={(e) => set("leadSource", e.target.value as LeadSource)}
                options={LEAD_SOURCES.map((s) => ({ value: s, label: s }))}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Skor Minimum">
                <Input type="number" value={criteria.minimumScore} onChange={(e) => set("minimumScore", +e.target.value)} />
              </Field>
              <Field label="Jumlah Lead">
                <Input type="number" value={criteria.numberOfLeads} onChange={(e) => set("numberOfLeads", +e.target.value)} />
              </Field>
            </div>
            <Field label="Assign Owner">
              <Select
                value={criteria.assignOwner}
                onChange={(e) => set("assignOwner", e.target.value)}
                options={users.map((u) => ({ value: u.name, label: `${u.name} — ${u.role}` }))}
              />
            </Field>
            <Field label="Catatan">
              <Textarea rows={2} value={criteria.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Catatan kampanye…" />
            </Field>
            <div className="flex gap-2">
              <Button className="flex-1" icon="target" loading={phase === "running"} onClick={run}>
                Run Lead Hunter
              </Button>
              <Button variant="outline" onClick={() => toast({ title: "Kriteria disimpan", variant: "info" })}>
                Simpan
              </Button>
            </div>
          </div>
        </Card>

        {/* Results / progress */}
        <div className="space-y-5 lg:col-span-2">
          {phase === "idle" && (
            <Card>
              <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
                  <Icon name="target" className="w-8 h-8" />
                </div>
                <p className="text-sm font-medium text-slate-700">Siap mencari lead baru</p>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Atur kriteria di kiri lalu klik <b>Run Lead Hunter</b>. Hasil pencarian bersifat mock dan bisa langsung
                  ditambahkan ke CRM.
                </p>
              </div>
            </Card>
          )}

          {phase === "running" && (
            <Card>
              <CardHeader title="Menjalankan Lead Hunter…" subtitle="Memproses pencarian (sandbox)" />
              <div className="space-y-3 p-6">
                {LEAD_HUNTER_STEPS.map((step, i) => {
                  const state = i < activeStep ? "done" : i === activeStep ? "active" : "pending";
                  return (
                    <div key={step} className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-full text-xs",
                          state === "done" && "bg-emerald-500 text-white",
                          state === "active" && "bg-blue-500 text-white",
                          state === "pending" && "bg-slate-100 text-slate-400",
                        )}
                      >
                        {state === "done" ? (
                          <Icon name="check" className="w-4 h-4" />
                        ) : state === "active" ? (
                          <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                          i + 1
                        )}
                      </span>
                      <span className={cn("text-sm", state === "pending" ? "text-slate-400" : "text-slate-700")}>{step}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {phase === "done" && (
            <>
              {/* Summary */}
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {[
                  { label: "Ditemukan", value: summary.found, color: "blue" },
                  { label: "Ke CRM", value: summary.added, color: "emerald" },
                  { label: "Hot", value: summary.hot, color: "emerald" },
                  { label: "Warm", value: summary.warm, color: "amber" },
                  { label: "Tanpa Email", value: summary.noEmail, color: "slate" },
                  { label: "Tanpa WA", value: summary.noWa, color: "slate" },
                ].map((s) => (
                  <Card key={s.label} className="p-3 text-center">
                    <p className="text-xl font-semibold text-slate-900">{s.value}</p>
                    <p className="text-[11px] text-slate-500">{s.label}</p>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader
                  title={`${results.length} Lead Ditemukan`}
                  subtitle="Mock data — tambahkan lead berkualitas ke CRM"
                  action={
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" icon="refresh" onClick={run}>
                        Ulangi
                      </Button>
                      <Button size="sm" icon="plus" onClick={addAll}>
                        Tambah Semua
                      </Button>
                    </div>
                  }
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                        <th className="px-4 py-2.5 font-medium">Perusahaan</th>
                        <th className="px-4 py-2.5 font-medium">Kontak</th>
                        <th className="px-4 py-2.5 font-medium">Kota</th>
                        <th className="px-4 py-2.5 font-medium">Confidence</th>
                        <th className="px-4 py-2.5 font-medium">Skor</th>
                        <th className="px-4 py-2.5 text-right font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {results.map((l) => (
                        <tr key={l.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-800">{l.companyName}</p>
                            <p className="flex items-center gap-2 text-xs text-slate-400">
                              {l.email ? <span className="inline-flex items-center gap-1"><Icon name="mail" className="w-3 h-3" />{l.email}</span> : <span className="text-red-400">tanpa email</span>}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{l.contactName}</td>
                          <td className="px-4 py-3 text-slate-600">{l.city}</td>
                          <td className="px-4 py-3">
                            <Pill color={l.contactConfidence >= 70 ? "emerald" : l.contactConfidence >= 50 ? "amber" : "slate"}>
                              {l.contactConfidence}%
                            </Pill>
                          </td>
                          <td className="px-4 py-3"><ScoreBadge score={l.score} /></td>
                          <td className="px-4 py-3 text-right">
                            {added[l.id] ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                                <Icon name="check" className="w-4 h-4" /> Ditambahkan
                              </span>
                            ) : (
                              <Button size="sm" variant="outline" icon="plus" onClick={() => addOne(l)}>
                                Add to CRM
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                  <p className="text-xs text-slate-400">Semua data mock/sandbox. Tidak ada website yang di-scrape.</p>
                  <Button size="sm" variant="ghost" onClick={() => router.push("/crm")}>
                    Buka CRM <Icon name="arrowRight" className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
