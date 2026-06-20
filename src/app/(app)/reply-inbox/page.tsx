"use client";

import { useState } from "react";
import { useApp } from "@/store/app-store";
import { Reply, LeadStatus } from "@/types";
import { classifyReply, generateSuggestedReply } from "@/lib/mock-ai";
import { Card, CardHeader, Button, ClassificationBadge, PageHeader, EmptyState, Avatar, Pill, Textarea, SectionLabel } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import { cn, timeAgo } from "@/lib/utils";

const SENTIMENT_COLOR: Record<string, string> = {
  Positive: "emerald",
  Neutral: "slate",
  Negative: "red",
};

export default function ReplyInboxPage() {
  const { replies, leads, classifyReplyAction, markReplyRead, setLeadStatus, scheduleFollowUp, toast } = useApp();
  const [activeId, setActiveId] = useState<string | null>(replies[0]?.id ?? null);
  const [draft, setDraft] = useState("");
  const [classifying, setClassifying] = useState(false);

  const active = replies.find((r) => r.id === activeId) || null;
  const lead = active ? leads.find((l) => l.id === active.leadId) : null;

  function selectReply(r: Reply) {
    setActiveId(r.id);
    setDraft(r.suggestedResponse);
    if (!r.read) markReplyRead(r.id);
  }

  function runClassify() {
    if (!active || !lead) return;
    setClassifying(true);
    setTimeout(() => {
      const res = classifyReply(active.body);
      const suggested = generateSuggestedReply(lead, res.classification);
      classifyReplyAction(active.id, res.classification, res.sentiment, suggested);
      setDraft(suggested);
      setClassifying(false);
      toast({ title: "Reply diklasifikasi", description: `${res.classification} · saran status: ${res.recommendedStatus}`, variant: "success" });
    }, 700);
  }

  function genSuggested() {
    if (!active || !lead) return;
    const suggested = generateSuggestedReply(lead, active.classification);
    setDraft(suggested);
    toast({ title: "Saran balasan dibuat", variant: "info" });
  }

  function updateStatus(status: LeadStatus) {
    if (!lead) return;
    setLeadStatus(lead.id, status);
    toast({ title: "Status lead diperbarui", description: `${lead.companyName} → ${status}`, variant: "success" });
  }

  function scheduleMeeting() {
    if (!lead) return;
    setLeadStatus(lead.id, "Meeting");
    toast({ title: "Meeting dijadwalkan", description: lead.companyName, variant: "success" });
  }

  function stopFollowUp() {
    if (!lead) return;
    setLeadStatus(lead.id, "Not Interested");
    toast({ title: "Follow-up dihentikan", description: lead.companyName, variant: "warning" });
  }

  const unread = replies.filter((r) => !r.read).length;

  return (
    <div>
      <PageHeader title="Reply Inbox" description={`Simulasi balasan email/WhatsApp. ${unread} belum dibaca.`} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* List */}
        <Card className="lg:col-span-2">
          <CardHeader title="Balasan Masuk" subtitle={`${replies.length} reply`} />
          {replies.length === 0 ? (
            <EmptyState icon="inbox" title="Belum ada balasan" />
          ) : (
            <div className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
              {replies.map((r) => {
                const rl = leads.find((l) => l.id === r.leadId);
                return (
                  <button
                    key={r.id}
                    onClick={() => selectReply(r)}
                    className={cn("flex w-full gap-3 px-4 py-3 text-left transition hover:bg-slate-50", activeId === r.id && "bg-blue-50/60")}
                  >
                    <Avatar name={rl?.contactName ?? "?"} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className={cn("truncate text-sm", r.read ? "font-medium text-slate-700" : "font-semibold text-slate-900")}>{rl?.companyName ?? "—"}</p>
                        <span className="shrink-0 text-[11px] text-slate-400">{timeAgo(r.createdAt)}</span>
                      </div>
                      <p className="truncate text-xs text-slate-500">{r.body}</p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <ClassificationBadge value={r.classification} />
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Icon name={r.channel === "Email" ? "mail" : "whatsapp"} className="w-3 h-3" />
                        </span>
                        {r.needsAction && !r.read && <span className="ml-auto rounded-full bg-red-500 px-1.5 py-0.5 text-[9px] font-semibold text-white">Perlu Aksi</span>}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Detail */}
        <Card className="lg:col-span-3">
          {!active || !lead ? (
            <EmptyState icon="inbox" title="Pilih balasan" description="Klik salah satu balasan untuk melihat detail dan aksi AI." />
          ) : (
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <Avatar name={lead.contactName} size="lg" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{lead.companyName}</p>
                    <p className="text-xs text-slate-500">{lead.contactName} · {lead.city}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <ClassificationBadge value={active.classification} />
                  <Pill color={SENTIMENT_COLOR[active.sentiment]}>{active.sentiment}</Pill>
                </div>
              </div>

              <div className="space-y-5 p-5">
                {/* Reply bubble */}
                <div>
                  <SectionLabel icon={active.channel === "Email" ? "mail" : "whatsapp"}>Pesan dari {active.channel}</SectionLabel>
                  <div className="rounded-2xl rounded-tl-sm bg-slate-100 p-4 text-sm text-slate-700">{active.body}</div>
                  <p className="mt-1 text-[11px] text-slate-400">{timeAgo(active.createdAt)}</p>
                </div>

                {/* AI actions */}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" icon="sparkles" loading={classifying} onClick={runClassify}>Classify Reply</Button>
                  <Button size="sm" variant="outline" icon="edit" onClick={genSuggested}>Generate Suggested Reply</Button>
                </div>

                {/* Suggested reply */}
                <div>
                  <SectionLabel icon="sparkles">Saran Balasan (AI)</SectionLabel>
                  <Textarea rows={5} value={draft} onChange={(e) => setDraft(e.target.value)} />
                  <div className="mt-2 flex justify-end gap-2">
                    <Button size="sm" variant="outline" icon="copy" onClick={() => { navigator.clipboard?.writeText(draft); toast({ title: "Disalin", variant: "info" }); }}>Copy</Button>
                    <Button size="sm" icon="send" onClick={() => toast({ title: "Balasan disimulasikan terkirim", description: "Tidak ada pesan sungguhan yang dikirim.", variant: "success" })}>Simulate Reply</Button>
                  </div>
                </div>

                {/* Status actions */}
                <div className="border-t border-slate-100 pt-4">
                  <SectionLabel icon="flag">Update Lead</SectionLabel>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => updateStatus("Hot Lead")}>Mark Hot</Button>
                    <Button size="sm" variant="outline" onClick={() => updateStatus("Warm Lead")}>Mark Warm</Button>
                    <Button size="sm" variant="outline" icon="calendar" onClick={scheduleMeeting}>Schedule Meeting</Button>
                    <Button size="sm" variant="danger" onClick={() => updateStatus("Lost")}>Mark Lost</Button>
                    <Button size="sm" variant="ghost" onClick={stopFollowUp}>Stop Follow-up</Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
