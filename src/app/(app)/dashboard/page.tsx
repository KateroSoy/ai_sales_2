"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/store/app-store";
import { dashboardStats } from "@/lib/analytics";
import { PIPELINE_STAGES } from "@/lib/constants";
import { Card, CardHeader, Button, StatusBadge, PageHeader } from "@/components/app/ui";
import Icon from "@/components/app/Icon";
import { cn, timeAgo } from "@/lib/utils";

const ACT_ICONS: Record<string, string> = {
  message_generated: "sparkles",
  message_approved: "check",
  message_sent: "send",
  status_change: "flag",
  follow_up: "clock",
  reply_received: "inbox",
  reply_classified: "inbox",
  lead_added: "plus",
  note: "edit",
};

export default function DashboardPage() {
  const router = useRouter();
  const { leads, messages, replies, activities } = useApp();
  const stats = dashboardStats(leads, messages, replies);

  const metrics = [
    { label: "Total Leads", value: stats.totalLeads, icon: "users", color: "blue", href: "/crm" },
    { label: "New Leads", value: stats.newLeads, icon: "plus", color: "slate", href: "/crm?status=New" },
    { label: "Hot Leads", value: stats.hotLeads, icon: "fire", color: "emerald", href: "/crm?status=Hot+Lead" },
    { label: "Warm Leads", value: stats.warmLeads, icon: "zap", color: "amber", href: "/crm?status=Warm+Lead" },
    { label: "Menunggu Approval", value: stats.waitingApproval, icon: "send", color: "violet", href: "/outreach-queue" },
    { label: "Follow-up Hari Ini", value: stats.followUpsDue, icon: "clock", color: "blue", href: "/follow-up" },
    { label: "Reply Perlu Ditinjau", value: stats.repliesNeedReview, icon: "inbox", color: "amber", href: "/reply-inbox" },
    { label: "Meeting Terjadwal", value: stats.meetings, icon: "calendar", color: "violet", href: "/crm?status=Meeting" },
    { label: "Deals", value: stats.deals, icon: "check", color: "emerald", href: "/crm?status=Deal" },
    { label: "Conversion Rate", value: `${stats.conversionRate}%`, icon: "chart", color: "blue", href: "/analytics" },
  ];

  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    slate: "bg-slate-100 text-slate-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
  };

  const priorities = [
    { text: `${stats.hotLeads} hot leads butuh follow-up`, action: "Open Lead", href: "/crm?status=Hot+Lead", icon: "fire" },
    { text: `${stats.waitingApproval} pesan menunggu persetujuan`, action: "Approve Message", href: "/outreach-queue", icon: "send" },
    { text: `${stats.repliesNeedReview} reply perlu diklasifikasi`, action: "Review", href: "/reply-inbox", icon: "inbox" },
    { text: `2 permintaan meeting terdeteksi`, action: "Open Lead", href: "/reply-inbox", icon: "calendar" },
    { text: `${leads.filter((l) => !l.nextFollowUpAt && l.status === "New").length} leads belum punya next action`, action: "Review", href: "/crm?status=New", icon: "flag" },
  ];

  const recommendations = [
    "Prioritaskan 7 lead dengan skor di atas 80.",
    "Kirim follow-up H+3 ke lead yang belum membalas.",
    "Tinjau reply price-question sebelum akhir hari.",
    "Sumber Google Maps punya reply rate tertinggi minggu ini.",
  ];

  const pipelineCounts = PIPELINE_STAGES.map((s) => ({
    stage: s,
    count: leads.filter((l) => l.status === s).length,
  }));
  const maxPipeline = Math.max(1, ...pipelineCounts.map((p) => p.count));

  return (
    <div>
      <PageHeader
        title="Command Center"
        description="Ringkasan operasional harian tim sales Anda."
        action={
          <>
            <Button variant="outline" icon="target" onClick={() => router.push("/lead-hunter")}>
              Lead Hunter
            </Button>
            <Button icon="sparkles" onClick={() => router.push("/message-studio")}>
              Generate Pesan
            </Button>
          </>
        }
      />

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metrics.map((m) => (
          <button
            key={m.label}
            onClick={() => router.push(m.href)}
            className="group rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", colorMap[m.color])}>
                <Icon name={m.icon} className="w-4.5 h-4.5" />
              </span>
              <Icon name="arrowRight" className="w-4 h-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-900">{m.value}</p>
            <p className="text-xs text-slate-500">{m.label}</p>
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Today's priority */}
        <Card className="lg:col-span-2">
          <CardHeader title="Prioritas Hari Ini" subtitle="Tugas mendesak yang perlu segera ditindaklanjuti" />
          <div className="divide-y divide-slate-100">
            {priorities.map((p) => (
              <div key={p.text} className="flex items-center gap-3 px-5 py-3.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                  <Icon name={p.icon} className="w-4.5 h-4.5" />
                </span>
                <p className="flex-1 text-sm text-slate-700">{p.text}</p>
                <Button size="sm" variant="outline" onClick={() => router.push(p.href)}>
                  {p.action}
                </Button>
              </div>
            ))}
          </div>
        </Card>

        {/* AI recommendations */}
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <Icon name="sparkles" className="w-4 h-4 text-violet-500" /> AI Recommended Actions
              </span>
            }
          />
          <div className="space-y-3 p-5">
            {recommendations.map((r) => (
              <div key={r} className="flex items-start gap-2.5 rounded-lg bg-violet-50/60 p-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500 text-white">
                  <Icon name="check" className="w-3 h-3" />
                </span>
                <p className="text-xs text-slate-700">{r}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Pipeline overview */}
        <Card className="lg:col-span-2">
          <CardHeader title="Pipeline Overview" subtitle="Distribusi lead di setiap tahap" />
          <div className="space-y-3 p-5">
            {pipelineCounts.map((p, i) => (
              <div key={p.stage} className="flex items-center gap-3">
                <div className="w-28 shrink-0 text-xs font-medium text-slate-600">{p.stage}</div>
                <div className="h-7 flex-1 overflow-hidden rounded-md bg-slate-100">
                  <div
                    className="flex h-full items-center justify-end rounded-md px-2 text-[11px] font-semibold text-white transition-all"
                    style={{
                      width: `${Math.max(8, (p.count / maxPipeline) * 100)}%`,
                      background: ["#94a3b8", "#3B82F6", "#3B82F6", "#F59E0B", "#10B981", "#8B5CF6", "#15803d"][i],
                    }}
                  >
                    {p.count}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader title="Aktivitas Terbaru" />
          <div className="max-h-80 space-y-0 overflow-y-auto px-5 py-2">
            {activities.slice(0, 12).map((a) => (
              <div key={a.id} className="flex gap-3 py-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <Icon name={ACT_ICONS[a.type] || "dot"} className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-slate-700">{a.description}</p>
                  <p className="text-[11px] text-slate-400">{timeAgo(a.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
