"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/store/app-store";
import { calculateAnalytics } from "@/lib/analytics";
import { Card, CardHeader, PageHeader, Select, Pill } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import { DonutChart, HBarChart, ColumnChart, AreaChart } from "@/components/app/Charts";
import { LEAD_SOURCES, CITIES } from "@/lib/constants";

export default function AnalyticsPage() {
  const { leads, messages, replies, campaigns, users } = useApp();
  const [range, setRange] = useState("30");
  const [source, setSource] = useState("all");
  const [owner, setOwner] = useState("all");

  const data = useMemo(() => calculateAnalytics(leads, messages, replies, campaigns), [leads, messages, replies, campaigns]);

  const metricCards = [
    { label: "Leads Ditemukan", value: data.metrics.leadsFound, icon: "users" },
    { label: "Lead Qualified", value: data.metrics.qualifiedLeads, icon: "check" },
    { label: "Pesan Dibuat", value: data.metrics.messagesGenerated, icon: "sparkles" },
    { label: "Pesan Disetujui", value: data.metrics.messagesApproved, icon: "shield" },
    { label: "Email Terkirim", value: data.metrics.emailSent, icon: "mail" },
    { label: "WhatsApp Terkirim", value: data.metrics.whatsappSent, icon: "whatsapp" },
    { label: "Reply Rate", value: `${data.metrics.replyRate}%`, icon: "inbox" },
    { label: "Meeting Rate", value: `${data.metrics.meetingRate}%`, icon: "calendar" },
    { label: "Deal Rate", value: `${data.metrics.dealRate}%`, icon: "flag" },
    { label: "Conversion Rate", value: `${data.metrics.conversionRate}%`, icon: "chart" },
    { label: "Rata-rata Skor", value: data.metrics.avgScore, icon: "zap" },
    { label: "Follow-up Selesai", value: `${data.metrics.followUpCompletion}%`, icon: "clock" },
  ];

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Insight penjualan yang actionable, bukan sekadar grafik dekoratif."
        action={
          <div className="flex flex-wrap gap-2">
            <Select value={range} onChange={(e) => setRange(e.target.value)} className="h-9.5 w-auto" options={[{ value: "7", label: "7 hari" }, { value: "30", label: "30 hari" }, { value: "90", label: "90 hari" }]} />
            <Select value={source} onChange={(e) => setSource(e.target.value)} className="h-9.5 w-auto" options={[{ value: "all", label: "Semua Sumber" }, ...LEAD_SOURCES.map((s) => ({ value: s, label: s }))]} />
            <Select value={owner} onChange={(e) => setOwner(e.target.value)} className="h-9.5 w-auto" options={[{ value: "all", label: "Semua Owner" }, ...users.map((u) => ({ value: u.name, label: u.name }))]} />
          </div>
        }
      />

      {/* Metric grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {metricCards.map((m) => (
          <Card key={m.label} className="p-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
              <Icon name={m.icon} className="w-4 h-4" />
            </span>
            <p className="mt-2.5 text-xl font-semibold text-slate-900">{m.value}</p>
            <p className="text-[11px] text-slate-500">{m.label}</p>
          </Card>
        ))}
      </div>

      {/* Insight cards */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.insights.map((ins, i) => (
          <div key={i} className="flex items-start gap-2.5 rounded-xl border border-violet-100 bg-violet-50/50 p-4">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500 text-white">
              <Icon name="sparkles" className="w-3.5 h-3.5" />
            </span>
            <p className="text-xs text-slate-700">{ins}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Leads by Source" subtitle="Sumber lead paling produktif" />
          <div className="p-4"><DonutChart labels={data.leadsBySource.map((s) => s.name)} series={data.leadsBySource.map((s) => s.value)} /></div>
        </Card>
        <Card>
          <CardHeader title="Leads by Status" subtitle="Distribusi tahap pipeline" />
          <div className="p-4"><HBarChart categories={data.leadsByStatus.map((s) => s.name)} series={data.leadsByStatus.map((s) => s.value)} color="#8B5CF6" /></div>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader title="Outreach Performance Over Time" subtitle="Simulasi pengiriman 7 hari terakhir" />
          <div className="p-4">
            <AreaChart
              categories={data.outreachOverTime.map((o) => o.date)}
              series={[
                { name: "Email", data: data.outreachOverTime.map((o) => o.email) },
                { name: "WhatsApp", data: data.outreachOverTime.map((o) => o.whatsapp) },
              ]}
            />
          </div>
        </Card>
        <Card>
          <CardHeader title="Reply Classification" subtitle="Breakdown hasil klasifikasi AI" />
          <div className="p-4">
            {data.replyBreakdown.length ? (
              <DonutChart labels={data.replyBreakdown.map((r) => r.name)} series={data.replyBreakdown.map((r) => r.value)} />
            ) : (
              <p className="py-12 text-center text-sm text-slate-400">Belum ada reply.</p>
            )}
          </div>
        </Card>
        <Card>
          <CardHeader title="Conversion Funnel" subtitle="Dari lead hingga deal" />
          <div className="space-y-2.5 p-5">
            {data.funnel.map((f, i) => {
              const max = data.funnel[0].value || 1;
              return (
                <div key={f.stage} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-xs text-slate-600">{f.stage}</span>
                  <div className="h-7 flex-1 overflow-hidden rounded-md bg-slate-100">
                    <div className="flex h-full items-center justify-end rounded-md px-2 text-[11px] font-semibold text-white" style={{ width: `${Math.max(8, (f.value / max) * 100)}%`, background: ["#3B82F6", "#3B82F6", "#06B6D4", "#F59E0B", "#8B5CF6", "#15803d"][i] }}>{f.value}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader title="Owner Performance" subtitle="Lead & deal per owner" />
          <div className="p-4">
            <ColumnChart
              categories={data.ownerPerformance.map((o) => o.owner.split(" ")[0])}
              series={[
                { name: "Leads", data: data.ownerPerformance.map((o) => o.leads) },
                { name: "Deals", data: data.ownerPerformance.map((o) => o.deals) },
              ]}
            />
          </div>
        </Card>
        <Card>
          <CardHeader title="Top Campaigns" subtitle="Kampanye dengan lead terbanyak" />
          <div className="divide-y divide-slate-100">
            {data.topCampaigns.map((c) => (
              <div key={c.name} className="flex items-center justify-between px-5 py-3.5">
                <div>
                  <p className="text-sm font-medium text-slate-700">{c.name}</p>
                  <p className="text-xs text-slate-400">{c.leads} lead</p>
                </div>
                <Pill color={c.status === "Active" ? "emerald" : "slate"}>{c.status}</Pill>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
