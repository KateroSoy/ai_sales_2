import { LeadStatus, LeadSource, ReplyClassification, MessageStatus } from "@/types";

export const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: "grid" },
  { key: "lead-hunter", label: "Lead Hunter", href: "/lead-hunter", icon: "target" },
  { key: "crm", label: "CRM Leads", href: "/crm", icon: "users" },
  { key: "message-studio", label: "Message Studio", href: "/message-studio", icon: "sparkles" },
  { key: "outreach-queue", label: "Outreach Queue", href: "/outreach-queue", icon: "send" },
  { key: "follow-up", label: "Follow-up AI", href: "/follow-up", icon: "clock" },
  { key: "reply-inbox", label: "Reply Inbox", href: "/reply-inbox", icon: "inbox" },
  { key: "analytics", label: "Analytics", href: "/analytics", icon: "chart" },
  { key: "settings", label: "Settings", href: "/settings", icon: "settings" },
] as const;

export const LEAD_STATUSES: LeadStatus[] = [
  "New",
  "Qualified",
  "Email Sent",
  "WhatsApp Sent",
  "Warm Lead",
  "Hot Lead",
  "Meeting",
  "Deal",
  "Lost",
  "Not Interested",
];

export const PIPELINE_STAGES: LeadStatus[] = [
  "New",
  "Qualified",
  "Email Sent",
  "Warm Lead",
  "Hot Lead",
  "Meeting",
  "Deal",
];

// Tailwind class config for each lead status badge
export const STATUS_STYLES: Record<LeadStatus, { bg: string; text: string; dot: string }> = {
  New: { bg: "bg-slate-100", text: "text-slate-700", dot: "bg-slate-400" },
  Qualified: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
  "Email Sent": { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
  "WhatsApp Sent": { bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500" },
  "Warm Lead": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  "Hot Lead": { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  Meeting: { bg: "bg-violet-50", text: "text-violet-700", dot: "bg-violet-500" },
  Deal: { bg: "bg-green-100", text: "text-green-800", dot: "bg-green-700" },
  Lost: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  "Not Interested": { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
};

export const MESSAGE_STATUS_STYLES: Record<MessageStatus, { bg: string; text: string }> = {
  Draft: { bg: "bg-slate-100", text: "text-slate-700" },
  "Waiting Approval": { bg: "bg-amber-50", text: "text-amber-700" },
  Approved: { bg: "bg-blue-50", text: "text-blue-700" },
  "Simulated Sent": { bg: "bg-emerald-50", text: "text-emerald-700" },
  Failed: { bg: "bg-red-50", text: "text-red-700" },
  Replied: { bg: "bg-violet-50", text: "text-violet-700" },
  Cancelled: { bg: "bg-slate-100", text: "text-slate-500" },
};

export const CLASSIFICATION_STYLES: Record<ReplyClassification, { bg: string; text: string }> = {
  Interested: { bg: "bg-emerald-50", text: "text-emerald-700" },
  "Hot Lead": { bg: "bg-emerald-100", text: "text-emerald-800" },
  "Warm Lead": { bg: "bg-amber-50", text: "text-amber-700" },
  "Price Question": { bg: "bg-blue-50", text: "text-blue-700" },
  "Meeting Request": { bg: "bg-violet-50", text: "text-violet-700" },
  "Proposal Request": { bg: "bg-indigo-50", text: "text-indigo-700" },
  "Not Interested": { bg: "bg-red-50", text: "text-red-700" },
  Objection: { bg: "bg-orange-50", text: "text-orange-700" },
  "Wrong Contact": { bg: "bg-slate-100", text: "text-slate-600" },
};

export const LEAD_SOURCES: LeadSource[] = [
  "Google Maps",
  "Google Search",
  "LinkedIn",
  "Company Website",
  "Online Directory",
  "Internal Database",
  "Manual Upload",
];

export const CITIES = [
  "Yogyakarta",
  "Sleman",
  "Jakarta",
  "Bandung",
  "Surabaya",
  "Semarang",
  "Solo",
  "Tangerang",
  "Bekasi",
];

export const INDUSTRIES = [
  "Kesehatan",
  "Pendidikan",
  "Kuliner",
  "Retail",
  "Teknologi",
  "Properti",
  "Jasa",
  "Otomotif",
  "Travel",
  "Event",
];

export const OFFERS = [
  "AI Sales Operating System",
  "Custom AI Agent",
  "CRM Automation",
  "WhatsApp Follow-up System",
  "Lead Management System",
];

export const TONES = ["Professional", "Friendly", "Premium", "Consultative", "Direct"];

export const GOALS = [
  "Introduction",
  "Offer Audit",
  "Book Meeting",
  "Send Proposal",
  "Follow-up",
  "Re-engagement",
];

export const FOLLOW_UP_SEQUENCE = [
  { day: "H+1", label: "Gentle reminder", desc: "Pengingat ringan, ramah, tanpa menekan." },
  { day: "H+3", label: "Value follow-up", desc: "Tawarkan nilai konkret & manfaat utama." },
  { day: "H+7", label: "Case study / proof", desc: "Kirim bukti sosial / studi kasus relevan." },
  { day: "H+14", label: "Final check-in", desc: "Konfirmasi minat sebelum jeda." },
  { day: "H+30", label: "Re-engagement", desc: "Aktifkan kembali lead yang dingin." },
];

export const RULE_LOGIC = [
  "Jika belum ada balasan setelah 3 hari → sarankan pengingat halus",
  "Jika belum ada balasan setelah 7 hari → sarankan pesan bernilai",
  "Jika tertarik → beri tahu sales",
  "Jika tidak tertarik → hentikan follow-up",
  "Jika meeting terjadwal → hentikan sequence reguler",
  "Jika deal → hentikan semua follow-up",
];

export const DEMO_CREDENTIALS = {
  email: "demo@tokofile.ai",
  password: "demo123",
};
