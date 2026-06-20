"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/store/app-store";
import { Lead, LeadStatus } from "@/types";
import { Drawer, Button, StatusBadge, ScoreBadge, MessageStatusBadge, ClassificationBadge, Avatar, SectionLabel, Textarea } from "./ui";
import Icon from "./Icon";
import { formatDate, formatDateTime, timeAgo, daysSince, scoreCategory } from "@/lib/utils";

const QUICK_STATUSES: { status: LeadStatus; label: string; variant: "outline" | "success" | "danger" }[] = [
  { status: "Warm Lead", label: "Mark Warm", variant: "outline" },
  { status: "Hot Lead", label: "Mark Hot", variant: "outline" },
  { status: "Meeting", label: "Mark Meeting", variant: "outline" },
  { status: "Deal", label: "Mark Deal", variant: "success" },
  { status: "Lost", label: "Mark Lost", variant: "danger" },
];

export default function LeadDrawer({ leadId, onClose }: { leadId: string | null; onClose: () => void }) {
  const router = useRouter();
  const { leads, messages, replies, activities, setLeadStatus, scheduleFollowUp, updateLead, toast } = useApp();
  const lead = leads.find((l) => l.id === leadId) || null;
  const [noteDraft, setNoteDraft] = useState("");

  const leadMessages = lead ? messages.filter((m) => m.leadId === lead.id) : [];
  const leadReplies = lead ? replies.filter((r) => r.leadId === lead.id) : [];
  const leadActivities = lead ? activities.filter((a) => a.leadId === lead.id) : [];

  function changeStatus(status: LeadStatus) {
    if (!lead) return;
    setLeadStatus(lead.id, status);
    toast({ title: "Status diperbarui", description: `${lead.companyName} → ${status}`, variant: "success" });
  }

  function saveNote() {
    if (!lead || !noteDraft.trim()) return;
    updateLead(lead.id, { notes: lead.notes ? `${lead.notes}\n${noteDraft.trim()}` : noteDraft.trim() });
    setNoteDraft("");
    toast({ title: "Catatan disimpan", variant: "success" });
  }

  return (
    <Drawer
      open={!!lead}
      onClose={onClose}
      title={lead?.companyName ?? ""}
      subtitle={
        lead && (
          <span className="flex items-center gap-2">
            <Icon name="user" className="w-3.5 h-3.5" /> {lead.contactName} · {lead.industry} · {lead.city}
          </span>
        )
      }
    >
      {lead && (
        <div className="space-y-6 p-5">
          {/* Top status + score */}
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
            <div>
              <StatusBadge status={lead.status} />
              <p className="mt-2 text-xs text-slate-500">Owner: {lead.owner}</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2">
                <ScoreBadge score={lead.score} />
                <span className="text-xs font-medium text-slate-500">{scoreCategory(lead.score)}</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">Contact confidence {lead.contactConfidence}%</p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button icon="sparkles" onClick={() => router.push(`/message-studio?lead=${lead.id}`)}>
              Generate Message
            </Button>
            <Button variant="outline" icon="clock" onClick={() => { scheduleFollowUp(lead.id, 3); toast({ title: "Follow-up H+3 dijadwalkan", variant: "success" }); }}>
              Schedule Follow-up
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_STATUSES.map((q) => (
              <Button key={q.status} size="sm" variant={q.variant} onClick={() => changeStatus(q.status)}>
                {q.label}
              </Button>
            ))}
          </div>

          {/* Lead Summary */}
          <section>
            <SectionLabel icon="sparkles">AI Lead Summary</SectionLabel>
            <p className="rounded-lg bg-blue-50/60 p-3 text-sm text-slate-700">{lead.aiSummary}</p>
          </section>

          {/* Contact info */}
          <section>
            <SectionLabel icon="user">Kontak</SectionLabel>
            <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <InfoRow icon="mail" label="Email" value={lead.email || "—"} />
              <InfoRow icon="whatsapp" label="WhatsApp" value={lead.whatsapp || "—"} />
              <InfoRow icon="phone" label="Telepon" value={lead.phone} />
              <InfoRow icon="globe" label="Website" value={lead.website || "—"} />
            </div>
          </section>

          {/* Score reason + next action */}
          <section className="grid grid-cols-1 gap-3">
            <div>
              <SectionLabel icon="chart">Alasan Skor</SectionLabel>
              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{lead.scoreReason}</p>
            </div>
            <div>
              <SectionLabel icon="zap">Saran Next Action (AI)</SectionLabel>
              <p className="rounded-lg bg-violet-50/60 p-3 text-sm text-slate-700">{lead.suggestedNextAction}</p>
            </div>
          </section>

          {/* Follow-up timeline */}
          <section className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-[11px] text-slate-400">Kontak Terakhir</p>
              <p className="text-sm font-medium text-slate-700">{lead.lastContactAt ? `${daysSince(lead.lastContactAt)} hari lalu` : "Belum"}</p>
              <p className="text-[11px] text-slate-400">{formatDate(lead.lastContactAt)}</p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-[11px] text-slate-400">Follow-up Berikutnya</p>
              <p className="text-sm font-medium text-slate-700">{formatDate(lead.nextFollowUpAt)}</p>
            </div>
          </section>

          {/* Message history */}
          <section>
            <SectionLabel icon="send">Riwayat Pesan ({leadMessages.length})</SectionLabel>
            {leadMessages.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada pesan.</p>
            ) : (
              <div className="space-y-2">
                {leadMessages.map((m) => (
                  <div key={m.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <Icon name={m.channel === "Email" ? "mail" : "whatsapp"} className="w-3.5 h-3.5" />
                        {m.channel}
                      </span>
                      <MessageStatusBadge status={m.status} />
                    </div>
                    {m.subject && <p className="text-xs font-medium text-slate-700">{m.subject}</p>}
                    <p className="line-clamp-2 text-xs text-slate-500">{m.body}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Reply history */}
          <section>
            <SectionLabel icon="inbox">Riwayat Reply ({leadReplies.length})</SectionLabel>
            {leadReplies.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada reply.</p>
            ) : (
              <div className="space-y-2">
                {leadReplies.map((r) => (
                  <div key={r.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="mb-1 flex items-center justify-between">
                      <ClassificationBadge value={r.classification} />
                      <span className="text-[11px] text-slate-400">{timeAgo(r.createdAt)}</span>
                    </div>
                    <p className="text-xs text-slate-600">&ldquo;{r.body}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Notes */}
          <section>
            <SectionLabel icon="edit">Catatan</SectionLabel>
            {lead.notes && <p className="mb-2 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-xs text-slate-600">{lead.notes}</p>}
            <Textarea rows={2} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Tambah catatan…" />
            <div className="mt-2 flex justify-end">
              <Button size="sm" variant="outline" onClick={saveNote} disabled={!noteDraft.trim()}>
                Simpan Catatan
              </Button>
            </div>
          </section>

          {/* Activity log */}
          <section>
            <SectionLabel icon="clock">Activity Log</SectionLabel>
            <div className="space-y-0">
              {leadActivities.slice(0, 12).map((a) => (
                <div key={a.id} className="flex gap-3 border-l-2 border-slate-100 py-2 pl-3">
                  <div>
                    <p className="text-xs text-slate-600">{a.description}</p>
                    <p className="text-[11px] text-slate-400">{formatDateTime(a.createdAt)}</p>
                  </div>
                </div>
              ))}
              {leadActivities.length === 0 && <p className="text-xs text-slate-400">Belum ada aktivitas.</p>}
            </div>
          </section>
        </div>
      )}
    </Drawer>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 p-2.5">
      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-50 text-slate-400">
        <Icon name={icon} className="w-3.5 h-3.5" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] text-slate-400">{label}</p>
        <p className="truncate text-xs font-medium text-slate-700">{value}</p>
      </div>
    </div>
  );
}
