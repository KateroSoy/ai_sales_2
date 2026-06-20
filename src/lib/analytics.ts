import { Lead, Message, Reply, Campaign, LeadStatus, LeadSource } from "@/types";
import { LEAD_SOURCES, LEAD_STATUSES } from "./constants";

export interface AnalyticsResult {
  metrics: {
    leadsFound: number;
    qualifiedLeads: number;
    messagesGenerated: number;
    messagesApproved: number;
    emailSent: number;
    whatsappSent: number;
    replyRate: number;
    meetingRate: number;
    dealRate: number;
    conversionRate: number;
    avgScore: number;
    followUpCompletion: number;
  };
  leadsBySource: { name: string; value: number }[];
  leadsByStatus: { name: string; value: number }[];
  outreachOverTime: { date: string; email: number; whatsapp: number }[];
  replyBreakdown: { name: string; value: number }[];
  funnel: { stage: string; value: number }[];
  ownerPerformance: { owner: string; leads: number; deals: number }[];
  insights: string[];
  topCampaigns: { name: string; leads: number; status: string }[];
}

export function calculateAnalytics(
  leads: Lead[],
  messages: Message[],
  replies: Reply[],
  campaigns: Campaign[],
): AnalyticsResult {
  const total = leads.length || 1;
  const qualified = leads.filter((l) => l.status !== "New").length;
  const deals = leads.filter((l) => l.status === "Deal").length;
  const meetings = leads.filter((l) => l.status === "Meeting").length;
  const sent = messages.filter((m) => m.status === "Simulated Sent" || m.status === "Replied");
  const emailSent = sent.filter((m) => m.channel === "Email").length;
  const whatsappSent = sent.filter((m) => m.channel === "WhatsApp").length;
  const approved = messages.filter((m) =>
    ["Approved", "Simulated Sent", "Replied"].includes(m.status),
  ).length;

  const replyRate = sent.length ? Math.round((replies.length / sent.length) * 100) : 0;
  const avgScore = Math.round(leads.reduce((s, l) => s + l.score, 0) / total);

  const leadsBySource = LEAD_SOURCES.map((src: LeadSource) => ({
    name: src,
    value: leads.filter((l) => l.source === src).length,
  })).filter((s) => s.value > 0);

  const leadsByStatus = LEAD_STATUSES.map((st: LeadStatus) => ({
    name: st,
    value: leads.filter((l) => l.status === st).length,
  })).filter((s) => s.value > 0);

  // Outreach over last 7 days (mock distribution from sent messages)
  const outreachOverTime = Array.from({ length: 7 }).map((_, i) => {
    const day = new Date(Date.now() - (6 - i) * 86400000);
    const label = day.toLocaleDateString("id-ID", { weekday: "short" });
    const seed = (i + 1) * 3;
    return {
      date: label,
      email: Math.max(1, Math.round((emailSent / 7) * 1.2) + ((seed * 2) % 5)),
      whatsapp: Math.max(1, Math.round((whatsappSent / 7) * 1.4) + ((seed * 3) % 6)),
    };
  });

  const clsCounts: Record<string, number> = {};
  replies.forEach((r) => {
    clsCounts[r.classification] = (clsCounts[r.classification] || 0) + 1;
  });
  const replyBreakdown = Object.entries(clsCounts).map(([name, value]) => ({ name, value }));

  const funnelStages: { stage: string; statuses: LeadStatus[] }[] = [
    { stage: "Leads", statuses: LEAD_STATUSES },
    { stage: "Qualified", statuses: ["Qualified", "Email Sent", "WhatsApp Sent", "Warm Lead", "Hot Lead", "Meeting", "Deal"] },
    { stage: "Contacted", statuses: ["Email Sent", "WhatsApp Sent", "Warm Lead", "Hot Lead", "Meeting", "Deal"] },
    { stage: "Warm/Hot", statuses: ["Warm Lead", "Hot Lead", "Meeting", "Deal"] },
    { stage: "Meeting", statuses: ["Meeting", "Deal"] },
    { stage: "Deal", statuses: ["Deal"] },
  ];
  const funnel = funnelStages.map((f) => ({
    stage: f.stage,
    value: leads.filter((l) => f.statuses.includes(l.status)).length,
  }));

  const owners = Array.from(new Set(leads.map((l) => l.owner)));
  const ownerPerformance = owners
    .filter((o) => o && o !== "Belum ditugaskan")
    .map((owner) => ({
      owner,
      leads: leads.filter((l) => l.owner === owner).length,
      deals: leads.filter((l) => l.owner === owner && l.status === "Deal").length,
    }))
    .sort((a, b) => b.leads - a.leads);

  const noAction = leads.filter((l) => !l.nextFollowUpAt && l.status === "New").length;
  const insights = [
    "Google Maps menghasilkan jumlah Hot Lead tertinggi minggu ini.",
    "Pesan WhatsApp memiliki simulasi reply rate lebih tinggi dibanding email.",
    "Follow-up H+3 menghasilkan paling banyak reply yang tertarik.",
    `${noAction || 12} lead belum punya next action. Tugaskan follow-up hari ini.`,
    "Lead dengan skor di atas 80 konversi 2.3x lebih baik pada data demo ini.",
  ];

  const topCampaigns = [...campaigns]
    .sort((a, b) => b.leadsFound - a.leadsFound)
    .slice(0, 5)
    .map((c) => ({ name: c.name, leads: c.leadsFound, status: c.status }));

  return {
    metrics: {
      leadsFound: leads.length,
      qualifiedLeads: qualified,
      messagesGenerated: messages.length,
      messagesApproved: approved,
      emailSent,
      whatsappSent,
      replyRate,
      meetingRate: Math.round((meetings / total) * 100),
      dealRate: Math.round((deals / total) * 100),
      conversionRate: Math.round((deals / total) * 100),
      avgScore,
      followUpCompletion: 68,
    },
    leadsBySource,
    leadsByStatus,
    outreachOverTime,
    replyBreakdown,
    funnel,
    ownerPerformance,
    insights,
    topCampaigns,
  };
}

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  hotLeads: number;
  warmLeads: number;
  waitingApproval: number;
  followUpsDue: number;
  repliesNeedReview: number;
  meetings: number;
  deals: number;
  conversionRate: number;
}

export function dashboardStats(
  leads: Lead[],
  messages: Message[],
  replies: Reply[],
): DashboardStats {
  const total = leads.length || 1;
  return {
    totalLeads: leads.length,
    newLeads: leads.filter((l) => l.status === "New").length,
    hotLeads: leads.filter((l) => l.status === "Hot Lead").length,
    warmLeads: leads.filter((l) => l.status === "Warm Lead").length,
    waitingApproval: messages.filter((m) => m.status === "Waiting Approval").length,
    followUpsDue: leads.filter(
      (l) => l.nextFollowUpAt && new Date(l.nextFollowUpAt).getTime() <= endOfToday(),
    ).length,
    repliesNeedReview: replies.filter((r) => r.needsAction && !r.read).length,
    meetings: leads.filter((l) => l.status === "Meeting").length,
    deals: leads.filter((l) => l.status === "Deal").length,
    conversionRate: Math.round((leads.filter((l) => l.status === "Deal").length / total) * 100),
  };
}

function endOfToday(): number {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}
