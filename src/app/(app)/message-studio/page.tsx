"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/store/app-store";
import { Channel, Message } from "@/types";
import { OFFERS, TONES, GOALS } from "@/lib/constants";
import { generatePersonalizedMessage, transformMessage } from "@/lib/mock-ai";
import { Card, CardHeader, Button, Field, Select, Textarea, Input, PageHeader, EmptyState, Pill } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import { uid, cn } from "@/lib/utils";

function StudioContent() {
  const params = useSearchParams();
  const { leads, addMessage, currentUser, toast } = useApp();

  const [leadId, setLeadId] = useState(params.get("lead") ?? leads[0]?.id ?? "");
  const [offer, setOffer] = useState(OFFERS[0]);
  const [channel, setChannel] = useState<Channel>("Email");
  const [tone, setTone] = useState(TONES[0]);
  const [goal, setGoal] = useState(GOALS[0]);
  const [instruction, setInstruction] = useState("");

  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [notes, setNotes] = useState("");
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [generated, setGenerated] = useState(false);

  const lead = leads.find((l) => l.id === leadId);

  function generate() {
    if (!lead) return;
    setLoading(true);
    setTimeout(() => {
      const res = generatePersonalizedMessage(lead, { tone, goal, channel, offer, customInstruction: instruction });
      setSubject(res.subject);
      setBody(res.body);
      setNotes(res.personalizationNotes);
      setFollowUps(res.followUps);
      setGenerated(true);
      setLoading(false);
      toast({ title: "Pesan dibuat", description: `Untuk ${lead.companyName}`, variant: "success" });
    }, 800);
  }

  function applyTransform(kind: "shorter" | "premium" | "friendly" | "direct") {
    setBody((b) => transformMessage(b, kind));
    toast({ title: "Pesan diperbarui", variant: "info" });
  }

  function addToQueue(ch: Channel) {
    if (!lead) return;
    const msg: Message = {
      id: uid("msg"),
      leadId: lead.id,
      channel: ch,
      subject: ch === "Email" ? subject : "",
      body,
      status: "Waiting Approval",
      goal,
      tone,
      personalizationNotes: notes,
      scheduledAt: null,
      sentAt: null,
      approvedAt: null,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString(),
    };
    addMessage(msg);
    toast({ title: `Ditambahkan ke antrian ${ch}`, description: "Menunggu persetujuan di Outreach Queue.", variant: "success" });
  }

  function saveDraft() {
    if (!lead) return;
    addMessage({
      id: uid("msg"), leadId: lead.id, channel, subject, body, status: "Draft", goal, tone,
      personalizationNotes: notes, scheduledAt: null, sentAt: null, approvedAt: null,
      createdBy: currentUser.name, createdAt: new Date().toISOString(),
    });
    toast({ title: "Disimpan sebagai draft", variant: "success" });
  }

  return (
    <div>
      <PageHeader title="Message Studio" description="Buat pesan personal berbasis AI untuk email & WhatsApp." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Left config */}
        <Card className="lg:col-span-2">
          <CardHeader title="Konfigurasi Pesan" />
          <div className="space-y-4 p-5">
            <Field label="Pilih Lead">
              <Select value={leadId} onChange={(e) => setLeadId(e.target.value)} options={leads.map((l) => ({ value: l.id, label: `${l.companyName} — ${l.city}` }))} />
            </Field>
            {lead && (
              <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                <div className="flex items-center gap-2"><Icon name="building" className="w-3.5 h-3.5 text-slate-400" /> {lead.industry} · {lead.city} · Skor {lead.score}</div>
              </div>
            )}
            <Field label="Offer / Penawaran">
              <Select value={offer} onChange={(e) => setOffer(e.target.value)} options={OFFERS.map((o) => ({ value: o, label: o }))} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Channel">
                <div className="flex gap-2">
                  {(["Email", "WhatsApp"] as Channel[]).map((c) => (
                    <button key={c} onClick={() => setChannel(c)} className={cn("flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium", channel === c ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600")}>
                      <Icon name={c === "Email" ? "mail" : "whatsapp"} className="w-4 h-4" /> {c}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Tone">
                <Select value={tone} onChange={(e) => setTone(e.target.value)} options={TONES.map((t) => ({ value: t, label: t }))} />
              </Field>
            </div>
            <Field label="Goal / Tujuan">
              <Select value={goal} onChange={(e) => setGoal(e.target.value)} options={GOALS.map((g) => ({ value: g, label: g }))} />
            </Field>
            <Field label="Instruksi Kustom (opsional)">
              <Textarea rows={3} value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="Mis. sebutkan promo bulan ini, gunakan sapaan formal…" />
            </Field>
            <Button className="w-full" size="lg" icon="sparkles" loading={loading} onClick={generate} disabled={!lead}>
              Generate Personalized Message
            </Button>
          </div>
        </Card>

        {/* Right output */}
        <Card className="lg:col-span-3">
          <CardHeader
            title="Hasil Pesan"
            subtitle={generated ? "Pesan bisa diedit langsung" : "Generate pesan untuk melihat hasil"}
            action={generated && <Pill color="emerald">AI Generated</Pill>}
          />
          {!generated ? (
            <EmptyState icon="sparkles" title="Belum ada pesan" description="Atur konfigurasi di kiri lalu klik Generate untuk membuat pesan personal." />
          ) : (
            <div className="space-y-4 p-5">
              {channel === "Email" && (
                <Field label="Subject">
                  <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
                </Field>
              )}
              <Field label="Isi Pesan">
                <Textarea rows={channel === "Email" ? 12 : 6} value={body} onChange={(e) => setBody(e.target.value)} className="font-[450] leading-relaxed" />
              </Field>

              {/* Transform actions */}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" icon="refresh" onClick={generate}>Regenerate</Button>
                <Button size="sm" variant="outline" onClick={() => applyTransform("shorter")}>Make Shorter</Button>
                <Button size="sm" variant="outline" onClick={() => applyTransform("premium")}>More Premium</Button>
                <Button size="sm" variant="outline" onClick={() => applyTransform("friendly")}>More Friendly</Button>
                <Button size="sm" variant="outline" onClick={() => applyTransform("direct")}>More Direct</Button>
              </div>

              {/* AI notes */}
              <div className="rounded-lg bg-violet-50/60 p-3">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-violet-700"><Icon name="sparkles" className="w-3.5 h-3.5" /> Catatan Personalisasi AI</p>
                <p className="text-xs text-slate-600">{notes}</p>
              </div>

              {/* Follow-up variants */}
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-600">Varian Follow-up</p>
                <div className="space-y-2">
                  {followUps.map((f, i) => (
                    <div key={i} className="rounded-lg border border-slate-200 p-2.5 text-xs text-slate-600">{f}</div>
                  ))}
                </div>
              </div>

              {/* Queue actions */}
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Button icon="mail" onClick={() => addToQueue("Email")}>Add to Email Queue</Button>
                <Button variant="success" icon="whatsapp" onClick={() => addToQueue("WhatsApp")}>Add to WhatsApp Queue</Button>
                <Button variant="outline" icon="copy" onClick={() => { navigator.clipboard?.writeText(body); toast({ title: "Disalin", variant: "info" }); }}>Copy</Button>
                <Button variant="ghost" icon="edit" onClick={saveDraft}>Save as Draft</Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function MessageStudioPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-400">Memuat…</div>}>
      <StudioContent />
    </Suspense>
  );
}
