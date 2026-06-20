"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/store/app-store";
import { Lead, LeadStatus } from "@/types";
import { LEAD_STATUSES, CITIES, LEAD_SOURCES } from "@/lib/constants";
import { Card, Button, StatusBadge, ScoreBadge, Avatar, Input, Select, PageHeader, EmptyState, Modal, Field } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import LeadDrawer from "@/components/app/LeadDrawer";
import { formatDate, exportCsv, cn } from "@/lib/utils";

function CrmContent() {
  const params = useSearchParams();
  const { leads, users, bulkSetStatus, bulkAssignOwner, scheduleFollowUp, toast } = useApp();

  const [q, setQ] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState<string>(params.get("status") ?? "all");
  const [city, setCity] = useState("all");
  const [source, setSource] = useState("all");
  const [owner, setOwner] = useState("all");
  const [minScore, setMinScore] = useState(0);
  const [hasEmail, setHasEmail] = useState(false);
  const [hasWa, setHasWa] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [bulkModal, setBulkModal] = useState<null | "status" | "owner">(null);
  const [bulkStatus, setBulkStatus] = useState<LeadStatus>("Qualified");
  const [bulkOwner, setBulkOwner] = useState(users[0]?.name ?? "");

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (q && !`${l.companyName} ${l.contactName} ${l.email}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (status !== "all" && l.status !== status) return false;
      if (city !== "all" && l.city !== city) return false;
      if (source !== "all" && l.source !== source) return false;
      if (owner !== "all" && l.owner !== owner) return false;
      if (l.score < minScore) return false;
      if (hasEmail && !l.email) return false;
      if (hasWa && !l.whatsapp) return false;
      return true;
    });
  }, [leads, q, status, city, source, owner, minScore, hasEmail, hasWa]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }
  function toggleAll() {
    setSelected((prev) => (prev.size === filtered.length ? new Set() : new Set(filtered.map((l) => l.id))));
  }

  const ids = Array.from(selected);

  function applyBulkStatus() {
    bulkSetStatus(ids, bulkStatus);
    toast({ title: `${ids.length} lead diperbarui`, description: `Status → ${bulkStatus}`, variant: "success" });
    setBulkModal(null);
    setSelected(new Set());
  }
  function applyBulkOwner() {
    bulkAssignOwner(ids, bulkOwner);
    toast({ title: `${ids.length} lead ditugaskan`, description: `Owner → ${bulkOwner}`, variant: "success" });
    setBulkModal(null);
    setSelected(new Set());
  }
  function bulkSchedule() {
    ids.forEach((id) => scheduleFollowUp(id, 3));
    toast({ title: `Follow-up H+3 dijadwalkan untuk ${ids.length} lead`, variant: "success" });
    setSelected(new Set());
  }
  function doExport() {
    exportCsv(
      "leads.csv",
      (ids.length ? filtered.filter((l) => selected.has(l.id)) : filtered).map((l) => ({
        Company: l.companyName,
        Contact: l.contactName,
        Email: l.email,
        WhatsApp: l.whatsapp,
        City: l.city,
        Industry: l.industry,
        Source: l.source,
        Score: l.score,
        Status: l.status,
        Owner: l.owner,
      })),
    );
    toast({ title: "Export CSV dimulai", variant: "info" });
  }

  function resetFilters() {
    setQ(""); setStatus("all"); setCity("all"); setSource("all"); setOwner("all"); setMinScore(0); setHasEmail(false); setHasWa(false);
  }

  return (
    <div>
      <PageHeader
        title="CRM Leads"
        description={`${filtered.length} dari ${leads.length} lead`}
        action={<Button variant="outline" icon="download" onClick={doExport}>Export CSV</Button>}
      />

      {/* Filters */}
      <Card className="mb-4 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Cari perusahaan/kontak/email" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} options={[{ value: "all", label: "Semua Status" }, ...LEAD_STATUSES.map((s) => ({ value: s, label: s }))]} />
          <Select value={city} onChange={(e) => setCity(e.target.value)} options={[{ value: "all", label: "Semua Kota" }, ...CITIES.map((c) => ({ value: c, label: c }))]} />
          <Select value={source} onChange={(e) => setSource(e.target.value)} options={[{ value: "all", label: "Semua Sumber" }, ...LEAD_SOURCES.map((s) => ({ value: s, label: s }))]} />
          <Select value={owner} onChange={(e) => setOwner(e.target.value)} options={[{ value: "all", label: "Semua Owner" }, ...users.map((u) => ({ value: u.name, label: u.name }))]} />
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 whitespace-nowrap">Skor ≥ {minScore}</span>
            <input type="range" min={0} max={100} step={5} value={minScore} onChange={(e) => setMinScore(+e.target.value)} className="w-full accent-blue-600" />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={hasEmail} onChange={(e) => setHasEmail(e.target.checked)} className="rounded accent-blue-600" /> Punya Email
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={hasWa} onChange={(e) => setHasWa(e.target.checked)} className="rounded accent-blue-600" /> Punya WhatsApp
            <button onClick={resetFilters} className="ml-auto text-blue-600 hover:underline">Reset</button>
          </label>
        </div>
      </Card>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 animate-fadein">
          <span className="text-sm font-medium text-blue-700">{selected.size} dipilih</span>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setBulkModal("status")}>Ubah Status</Button>
            <Button size="sm" variant="outline" onClick={() => setBulkModal("owner")}>Assign Owner</Button>
            <Button size="sm" variant="outline" icon="clock" onClick={bulkSchedule}>Schedule Follow-up</Button>
            <Button size="sm" variant="outline" icon="download" onClick={doExport}>Export</Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Batal</Button>
          </div>
        </div>
      )}

      {/* Table */}
      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon="users" title="Tidak ada lead" description="Coba ubah filter atau jalankan Lead Hunter untuk menambah lead." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                  <th className="px-4 py-3"><input type="checkbox" checked={selected.size === filtered.length && filtered.length > 0} onChange={toggleAll} className="rounded accent-blue-600" /></th>
                  <th className="px-3 py-3 font-medium">Perusahaan</th>
                  <th className="px-3 py-3 font-medium">Kontak</th>
                  <th className="px-3 py-3 font-medium">Kota</th>
                  <th className="px-3 py-3 font-medium">Sumber</th>
                  <th className="px-3 py-3 font-medium">Skor</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Next Follow-up</th>
                  <th className="px-3 py-3 font-medium">Owner</th>
                  <th className="px-3 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((l) => (
                  <tr key={l.id} className={cn("cursor-pointer hover:bg-slate-50/70", selected.has(l.id) && "bg-blue-50/40")} onClick={() => setDrawerId(l.id)}>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" checked={selected.has(l.id)} onChange={() => toggle(l.id)} className="rounded accent-blue-600" />
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-slate-800">{l.companyName}</p>
                      <p className="text-xs text-slate-400">{l.industry}</p>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={l.contactName} size="sm" />
                        <div className="min-w-0">
                          <p className="text-slate-700">{l.contactName}</p>
                          <p className="flex items-center gap-1 text-[11px] text-slate-400">
                            {l.email ? <Icon name="mail" className="w-3 h-3" /> : null}
                            {l.whatsapp ? <Icon name="whatsapp" className="w-3 h-3" /> : null}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{l.city}</td>
                    <td className="px-3 py-3 text-slate-600">{l.source}</td>
                    <td className="px-3 py-3"><ScoreBadge score={l.score} /></td>
                    <td className="px-3 py-3"><StatusBadge status={l.status} /></td>
                    <td className="px-3 py-3 text-slate-600">{formatDate(l.nextFollowUpAt)}</td>
                    <td className="px-3 py-3"><span className="text-xs text-slate-600">{l.owner}</span></td>
                    <td className="px-3 py-3 text-right"><Icon name="arrowRight" className="w-4 h-4 text-slate-300" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <LeadDrawer leadId={drawerId} onClose={() => setDrawerId(null)} />

      {/* Bulk status modal */}
      <Modal
        open={bulkModal === "status"}
        onClose={() => setBulkModal(null)}
        title="Ubah Status Lead"
        footer={<><Button variant="ghost" onClick={() => setBulkModal(null)}>Batal</Button><Button onClick={applyBulkStatus}>Terapkan</Button></>}
      >
        <Field label={`Status baru untuk ${ids.length} lead`}>
          <Select value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value as LeadStatus)} options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))} />
        </Field>
      </Modal>

      {/* Bulk owner modal */}
      <Modal
        open={bulkModal === "owner"}
        onClose={() => setBulkModal(null)}
        title="Assign Owner"
        footer={<><Button variant="ghost" onClick={() => setBulkModal(null)}>Batal</Button><Button onClick={applyBulkOwner}>Terapkan</Button></>}
      >
        <Field label={`Owner baru untuk ${ids.length} lead`}>
          <Select value={bulkOwner} onChange={(e) => setBulkOwner(e.target.value)} options={users.map((u) => ({ value: u.name, label: `${u.name} — ${u.role}` }))} />
        </Field>
      </Modal>
    </div>
  );
}

export default function CrmPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-400">Memuat…</div>}>
      <CrmContent />
    </Suspense>
  );
}
