"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/store/app-store";
import { Lead } from "@/types";
import { FOLLOW_UP_SEQUENCE, RULE_LOGIC } from "@/lib/constants";
import { generateFollowUp } from "@/lib/mock-ai";
import { Card, CardHeader, Button, PageHeader, EmptyState, Modal, Textarea, Pill, StatusBadge } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import { daysSince, formatDate, uid } from "@/lib/utils";

export default function FollowUpPage() {
  const { leads, addMessage, simulateSend, scheduleFollowUp, setMessageStatus, messages, currentUser, toast } = useApp();
  const [gen, setGen] = useState<{ lead: Lead; day: string; body: string } | null>(null);

  const dueToday = useMemo(
    () => leads.filter((l) => l.nextFollowUpAt && new Date(l.nextFollowUpAt).getTime() <= endOfToday() && !["Deal", "Lost", "Not Interested"].includes(l.status)),
    [leads],
  );

  function suggestDay(lead: Lead): string {
    const d = daysSince(lead.lastContactAt);
    if (d <= 1) return "H+1";
    if (d <= 3) return "H+3";
    if (d <= 7) return "H+7";
    if (d <= 14) return "H+14";
    return "H+30";
  }

  function openGenerate(lead: Lead) {
    const day = suggestDay(lead);
    const { body } = generateFollowUp(lead, day);
    setGen({ lead, day, body });
  }

  function approveAndQueue() {
    if (!gen) return;
    addMessage({
      id: uid("msg"), leadId: gen.lead.id, channel: gen.lead.whatsapp ? "WhatsApp" : "Email",
      subject: "", body: gen.body, status: "Waiting Approval", goal: "Follow-up", tone: "Friendly",
      personalizationNotes: `Follow-up ${gen.day} otomatis untuk ${gen.lead.companyName}.`,
      scheduledAt: null, sentAt: null, approvedAt: null, createdBy: currentUser.name, createdAt: new Date().toISOString(),
    });
    toast({ title: "Follow-up ditambahkan ke antrian", description: "Menunggu persetujuan di Outreach Queue.", variant: "success" });
    setGen(null);
  }

  function approveAndSimulate() {
    if (!gen) return;
    const id = uid("msg");
    addMessage({
      id, leadId: gen.lead.id, channel: gen.lead.whatsapp ? "WhatsApp" : "Email",
      subject: "", body: gen.body, status: "Approved", goal: "Follow-up", tone: "Friendly",
      personalizationNotes: `Follow-up ${gen.day}.`, scheduledAt: null, sentAt: null,
      approvedAt: new Date().toISOString(), createdBy: currentUser.name, createdAt: new Date().toISOString(),
    });
    setTimeout(() => simulateSend(id), 50);
    toast({ title: "Follow-up disimulasikan terkirim", description: "Tidak ada pesan sungguhan yang dikirim.", variant: "success" });
    setGen(null);
  }

  function reschedule(lead: Lead) {
    scheduleFollowUp(lead.id, 3);
    toast({ title: "Dijadwalkan ulang H+3", description: lead.companyName, variant: "info" });
  }

  return (
    <div>
      <PageHeader title="Follow-up AI" description="Jangan pernah lupa follow-up. AI menyarankan langkah berikutnya." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader title={`Follow-up Jatuh Tempo Hari Ini (${dueToday.length})`} subtitle="Lead yang perlu ditindaklanjuti" />
            {dueToday.length === 0 ? (
              <EmptyState icon="clock" title="Tidak ada follow-up hari ini" description="Semua lead sudah tertangani. 🎉" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                      <th className="px-4 py-3 font-medium">Lead</th>
                      <th className="px-3 py-3 font-medium">Kontak Terakhir</th>
                      <th className="px-3 py-3 font-medium">Saran</th>
                      <th className="px-3 py-3 font-medium">Status</th>
                      <th className="px-3 py-3 text-right font-medium">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {dueToday.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">{l.companyName}</p>
                          <p className="text-xs text-slate-400">{l.contactName}</p>
                        </td>
                        <td className="px-3 py-3 text-slate-600">
                          {l.lastContactAt ? `${daysSince(l.lastContactAt)} hari lalu` : "Belum pernah"}
                        </td>
                        <td className="px-3 py-3"><Pill color="blue">{suggestDay(l)}</Pill></td>
                        <td className="px-3 py-3"><StatusBadge status={l.status} /></td>
                        <td className="px-3 py-3">
                          <div className="flex justify-end gap-1.5">
                            <Button size="sm" variant="outline" icon="sparkles" onClick={() => openGenerate(l)}>Generate</Button>
                            <Button size="sm" variant="ghost" icon="clock" onClick={() => reschedule(l)}>Reschedule</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Rule logic */}
          <Card>
            <CardHeader title="Logika Otomasi" subtitle="Aturan follow-up yang mudah dibaca" />
            <div className="space-y-2 p-5">
              {RULE_LOGIC.map((r) => (
                <div key={r} className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                  <Icon name="zap" className="mt-0.5 w-4 h-4 shrink-0 text-amber-500" />
                  {r}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Sequence */}
        <Card className="h-fit">
          <CardHeader title="Follow-up Sequence" subtitle="Aturan default" />
          <div className="space-y-3 p-5">
            {FOLLOW_UP_SEQUENCE.map((s, i) => (
              <div key={s.day} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">{s.day}</span>
                  {i < FOLLOW_UP_SEQUENCE.length - 1 && <span className="my-1 h-full w-px flex-1 bg-slate-200" />}
                </div>
                <div className="pb-2">
                  <p className="text-sm font-medium text-slate-700">{s.label}</p>
                  <p className="text-xs text-slate-500">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Generate modal */}
      <Modal open={!!gen} onClose={() => setGen(null)} title={gen ? `Follow-up ${gen.day} — ${gen.lead.companyName}` : ""} size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setGen(null)}>Tutup</Button>
            <Button variant="outline" icon="send" onClick={approveAndQueue}>Approve & Antrikan</Button>
            <Button variant="success" icon="check" onClick={approveAndSimulate}>Approve & Simulate Send</Button>
          </>
        }
      >
        {gen && (
          <div className="space-y-3">
            <Textarea rows={6} value={gen.body} onChange={(e) => setGen({ ...gen, body: e.target.value })} />
            <p className="text-xs text-slate-400">Pesan follow-up dibuat AI berdasarkan tahap sequence & konteks lead. Bisa diedit sebelum dikirim.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function endOfToday(): number {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}
