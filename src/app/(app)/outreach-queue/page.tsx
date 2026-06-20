"use client";

import { useState } from "react";
import { useApp } from "@/store/app-store";
import { Message, MessageStatus } from "@/types";
import { Card, Button, MessageStatusBadge, PageHeader, EmptyState, Modal, Textarea, Field, Input, Pill } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import { cn, formatDateTime, timeAgo } from "@/lib/utils";

const TABS: { key: string; label: string; match: (m: Message) => boolean }[] = [
  { key: "email", label: "Email Queue", match: (m) => m.channel === "Email" && ["Draft", "Waiting Approval", "Approved"].includes(m.status) },
  { key: "wa", label: "WhatsApp Queue", match: (m) => m.channel === "WhatsApp" && ["Draft", "Waiting Approval", "Approved"].includes(m.status) },
  { key: "approved", label: "Approved", match: (m) => m.status === "Approved" },
  { key: "sent", label: "Simulated Sent", match: (m) => m.status === "Simulated Sent" },
  { key: "failed", label: "Failed", match: (m) => m.status === "Failed" },
  { key: "replied", label: "Replied", match: (m) => m.status === "Replied" },
];

export default function OutreachQueuePage() {
  const { messages, leads, setMessageStatus, simulateSend, updateMessage, toast } = useApp();
  const [tab, setTab] = useState("email");
  const [preview, setPreview] = useState<Message | null>(null);
  const [editMsg, setEditMsg] = useState<Message | null>(null);
  const [editBody, setEditBody] = useState("");
  const [editSubject, setEditSubject] = useState("");

  const activeTab = TABS.find((t) => t.key === tab)!;
  const rows = messages.filter(activeTab.match);
  const leadName = (id: string) => leads.find((l) => l.id === id)?.companyName ?? "—";

  function approve(m: Message) {
    setMessageStatus(m.id, "Approved");
    toast({ title: "Pesan disetujui", description: leadName(m.leadId), variant: "success" });
  }
  function send(m: Message) {
    simulateSend(m.id);
    toast({ title: "Pesan disimulasikan terkirim", description: "Tidak ada email atau WhatsApp sungguhan yang dikirim.", variant: "success" });
  }
  function cancel(m: Message) {
    setMessageStatus(m.id, "Cancelled");
    toast({ title: "Pesan dibatalkan", variant: "warning" });
  }
  function openEdit(m: Message) {
    setEditMsg(m);
    setEditBody(m.body);
    setEditSubject(m.subject);
  }
  function saveEdit() {
    if (!editMsg) return;
    updateMessage(editMsg.id, { body: editBody, subject: editSubject });
    setEditMsg(null);
    toast({ title: "Pesan diperbarui", variant: "success" });
  }

  return (
    <div>
      <PageHeader title="Outreach Queue" description="Semua pengiriman melewati persetujuan manusia. Tidak ada pengiriman otomatis." />

      {/* Compliance banner */}
      <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <Icon name="shield" className="mt-0.5 w-5 h-5 shrink-0 text-amber-600" />
        <div>
          <p className="text-sm font-medium text-amber-800">Demo Mode — Human Approval ON</p>
          <p className="text-xs text-amber-700">Antrian ini mensimulasikan pengiriman email/WhatsApp. Pengiriman sungguhan membutuhkan integrasi yang disetujui dan konfirmasi pengguna.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
        {TABS.map((t) => {
          const count = messages.filter(t.match).length;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition",
                tab === t.key ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100",
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 text-[10px] font-semibold", tab === t.key ? "bg-white/25" : "bg-slate-100 text-slate-500")}>{count}</span>
            </button>
          );
        })}
      </div>

      <Card>
        {rows.length === 0 ? (
          <EmptyState icon="send" title="Antrian kosong" description="Belum ada pesan pada tab ini. Buat pesan di Message Studio." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                  <th className="px-4 py-3 font-medium">Lead</th>
                  <th className="px-3 py-3 font-medium">Channel</th>
                  <th className="px-3 py-3 font-medium">Preview</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Dibuat oleh</th>
                  <th className="px-3 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-medium text-slate-800">{leadName(m.leadId)}</td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <Icon name={m.channel === "Email" ? "mail" : "whatsapp"} className="w-3.5 h-3.5" /> {m.channel}
                      </span>
                    </td>
                    <td className="px-3 py-3 max-w-xs"><p className="truncate text-slate-500">{m.subject || m.body}</p></td>
                    <td className="px-3 py-3"><MessageStatusBadge status={m.status} /></td>
                    <td className="px-3 py-3 text-xs text-slate-500">{m.createdBy}<br /><span className="text-slate-400">{timeAgo(m.createdAt)}</span></td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button size="sm" variant="ghost" onClick={() => setPreview(m)}>Preview</Button>
                        {["Draft", "Waiting Approval"].includes(m.status) && (
                          <>
                            <Button size="sm" variant="outline" icon="edit" onClick={() => openEdit(m)}>Edit</Button>
                            <Button size="sm" icon="check" onClick={() => approve(m)}>Approve</Button>
                          </>
                        )}
                        {m.status === "Approved" && (
                          <>
                            <Button size="sm" variant="success" icon="send" onClick={() => send(m)}>Simulate Send</Button>
                            <Button size="sm" variant="ghost" onClick={() => cancel(m)}>Cancel</Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Preview modal */}
      <Modal open={!!preview} onClose={() => setPreview(null)} title="Preview Pesan" size="lg"
        footer={preview && ["Draft", "Waiting Approval"].includes(preview.status) ? (
          <><Button variant="ghost" onClick={() => setPreview(null)}>Tutup</Button><Button icon="check" onClick={() => { approve(preview); setPreview(null); }}>Approve</Button></>
        ) : <Button variant="ghost" onClick={() => setPreview(null)}>Tutup</Button>}
      >
        {preview && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700">{leadName(preview.leadId)}</p>
              <div className="flex gap-2"><Pill color="blue">{preview.channel}</Pill><MessageStatusBadge status={preview.status} /></div>
            </div>
            {preview.subject && <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">Subject: {preview.subject}</p>}
            <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 p-4 font-sans text-sm leading-relaxed text-slate-700">{preview.body}</pre>
            <p className="text-xs text-slate-400">{preview.personalizationNotes}</p>
          </div>
        )}
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editMsg} onClose={() => setEditMsg(null)} title="Edit Pesan" size="lg"
        footer={<><Button variant="ghost" onClick={() => setEditMsg(null)}>Batal</Button><Button onClick={saveEdit}>Simpan</Button></>}
      >
        {editMsg && (
          <div className="space-y-3">
            {editMsg.channel === "Email" && (
              <Field label="Subject"><Input value={editSubject} onChange={(e) => setEditSubject(e.target.value)} /></Field>
            )}
            <Field label="Isi Pesan"><Textarea rows={10} value={editBody} onChange={(e) => setEditBody(e.target.value)} /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
