import {
  User,
  Lead,
  Message,
  Reply,
  Activity,
  Campaign,
  Settings,
  LeadStatus,
  LeadSource,
  ReplyClassification,
  Sentiment,
} from "@/types";
import { daysAgo, daysFromNow } from "./utils";

export const USERS: User[] = [
  { id: "u1", name: "Bagas Pratama", email: "bagas@tokofile.ai", role: "Owner", avatar: "BP" },
  { id: "u2", name: "Dewi Lestari", email: "dewi@tokofile.ai", role: "Sales Admin", avatar: "DL" },
  { id: "u3", name: "Rizky Ananda", email: "rizky@tokofile.ai", role: "Sales Operator", avatar: "RA" },
  { id: "u4", name: "Sinta Maharani", email: "sinta@tokofile.ai", role: "Admin", avatar: "SM" },
];

export const CURRENT_USER: User = {
  id: "demo",
  name: "Demo User",
  email: "demo@tokofile.ai",
  role: "Owner",
  avatar: "DU",
};

const OWNERS = ["Dewi Lestari", "Rizky Ananda", "Sinta Maharani", "Bagas Pratama"];

// Realistic Indonesian business seed rows
type Seed = {
  company: string;
  contact: string;
  city: string;
  industry: string;
  source: LeadSource;
  status: LeadStatus;
  score: number;
  domain: string;
};

const SEEDS: Seed[] = [
  { company: "Klinik Sehat Mandiri", contact: "dr. Andi Wijaya", city: "Yogyakarta", industry: "Kesehatan", source: "Google Maps", status: "Hot Lead", score: 88, domain: "kliniksehatmandiri.co.id" },
  { company: "CV Sumber Jaya Distribusi", contact: "Hendra Gunawan", city: "Surabaya", industry: "Retail", source: "Online Directory", status: "Warm Lead", score: 74, domain: "sumberjaya.co.id" },
  { company: "EduPrime Course Center", contact: "Maya Sari", city: "Bandung", industry: "Pendidikan", source: "Google Search", status: "Meeting", score: 91, domain: "eduprime.id" },
  { company: "Rumah Makan Nusantara", contact: "Pak Joko", city: "Solo", industry: "Kuliner", source: "Google Maps", status: "New", score: 52, domain: "rmnusantara.com" },
  { company: "PT Arta Digital Solusi", contact: "Fajar Nugroho", city: "Jakarta", industry: "Teknologi", source: "LinkedIn", status: "Hot Lead", score: 85, domain: "artadigital.co.id" },
  { company: "Toko Grosir Makmur", contact: "Bu Wati", city: "Semarang", industry: "Retail", source: "Online Directory", status: "Qualified", score: 63, domain: "grosirmakmur.com" },
  { company: "Studio Kreatif Jogja", contact: "Galih Permana", city: "Yogyakarta", industry: "Jasa", source: "Company Website", status: "Email Sent", score: 70, domain: "studiokreatifjogja.id" },
  { company: "Bengkel Mobil Prima", contact: "Pak Slamet", city: "Sleman", industry: "Otomotif", source: "Google Maps", status: "New", score: 48, domain: "bengkelprima.com" },
  { company: "Apotek Keluarga Sehat", contact: "Ibu Ratna", city: "Bekasi", industry: "Kesehatan", source: "Google Maps", status: "Warm Lead", score: 72, domain: "apotekkeluarga.co.id" },
  { company: "Distributor Sembako Makmur", contact: "Anton Salim", city: "Tangerang", industry: "Retail", source: "Internal Database", status: "Deal", score: 94, domain: "sembakomakmur.co.id" },
  { company: "Properti Harmoni Residence", contact: "Lina Kusuma", city: "Jakarta", industry: "Properti", source: "LinkedIn", status: "Hot Lead", score: 82, domain: "harmoniresidence.id" },
  { company: "Event Organizer Nusantara", contact: "Dimas Aryo", city: "Bandung", industry: "Event", source: "Google Search", status: "Qualified", score: 66, domain: "eonusantara.com" },
  { company: "Laundry Kilat Bersih", contact: "Mbak Sari", city: "Yogyakarta", industry: "Jasa", source: "Google Maps", status: "Not Interested", score: 41, domain: "laundrykilat.id" },
  { company: "Travel Amanah Jogja", contact: "Pak Yusuf", city: "Yogyakarta", industry: "Travel", source: "Online Directory", status: "WhatsApp Sent", score: 69, domain: "travelamanah.co.id" },
  { company: "Kursus Bahasa Cerdas", contact: "Nadia Putri", city: "Surabaya", industry: "Pendidikan", source: "Company Website", status: "Warm Lead", score: 76, domain: "bahasacerdas.id" },
  { company: "Toko Bangunan Sentosa", contact: "Pak Budi", city: "Semarang", industry: "Retail", source: "Google Maps", status: "New", score: 55, domain: "tbsentosa.com" },
  { company: "Catering Berkah Rasa", contact: "Bu Endah", city: "Solo", industry: "Kuliner", source: "Google Maps", status: "Email Sent", score: 61, domain: "berkahrasa.id" },
  { company: "Klinik Gigi Senyum", contact: "drg. Putri", city: "Jakarta", industry: "Kesehatan", source: "Google Search", status: "Hot Lead", score: 84, domain: "kliniksenyum.co.id" },
  { company: "PT Maju Bersama Teknologi", contact: "Rudi Hartono", city: "Jakarta", industry: "Teknologi", source: "LinkedIn", status: "Meeting", score: 89, domain: "majubersama.co.id" },
  { company: "Salon Cantik Permata", contact: "Mbak Rina", city: "Bandung", industry: "Jasa", source: "Google Maps", status: "Lost", score: 44, domain: "saloncantik.id" },
  { company: "Distributor Kopi Nusantara", contact: "Arif Setiawan", city: "Surabaya", industry: "Retail", source: "Online Directory", status: "Warm Lead", score: 73, domain: "kopinusantara.co.id" },
  { company: "Sekolah Musik Harmoni", contact: "Bu Tari", city: "Yogyakarta", industry: "Pendidikan", source: "Company Website", status: "Qualified", score: 64, domain: "musikharmoni.id" },
  { company: "Bengkel Las Mandiri", contact: "Pak Hadi", city: "Bekasi", industry: "Otomotif", source: "Google Maps", status: "New", score: 50, domain: "lasmandiri.com" },
  { company: "Klinik Kecantikan Glow", contact: "dr. Vina", city: "Jakarta", industry: "Kesehatan", source: "Google Search", status: "Hot Lead", score: 87, domain: "glowklinik.id" },
  { company: "Toko Elektronik Jaya", contact: "Koh Aleng", city: "Tangerang", industry: "Retail", source: "Internal Database", status: "Deal", score: 92, domain: "elektronikjaya.co.id" },
  { company: "Coworking Space Kolektif", contact: "Bayu Saputra", city: "Yogyakarta", industry: "Jasa", source: "LinkedIn", status: "WhatsApp Sent", score: 71, domain: "kolektif.space" },
  { company: "Restoran Seafood Bahari", contact: "Pak Ucok", city: "Semarang", industry: "Kuliner", source: "Google Maps", status: "New", score: 53, domain: "seafoodbahari.id" },
  { company: "PT Logistik Cepat Tepat", contact: "Wawan Setia", city: "Surabaya", industry: "Jasa", source: "LinkedIn", status: "Warm Lead", score: 78, domain: "logistikcepat.co.id" },
  { company: "Apotek Sehat Selalu", contact: "Ibu Diah", city: "Solo", industry: "Kesehatan", source: "Google Maps", status: "Qualified", score: 67, domain: "sehatselalu.co.id" },
  { company: "Digital Agency Kreasi", contact: "Tomi Wibowo", city: "Bandung", industry: "Teknologi", source: "Company Website", status: "Meeting", score: 90, domain: "kreasiagency.id" },
];

function aiSummaryFor(s: Seed): string {
  return `${s.company} adalah bisnis ${s.industry.toLowerCase()} di ${s.city} yang berpotensi membutuhkan sistem follow-up & CRM yang konsisten.`;
}

function scoreReasonFor(s: Seed): string {
  const reasons: string[] = [];
  if (s.score >= 80) reasons.push("memiliki website aktif & kontak lengkap");
  else if (s.score >= 60) reasons.push("kontak tersedia namun engagement belum terverifikasi");
  else reasons.push("data kontak terbatas, perlu enrichment lanjutan");
  reasons.push(`industri ${s.industry.toLowerCase()} relevan dengan penawaran`);
  reasons.push(`sumber ${s.source} cenderung menghasilkan reply rate baik`);
  return `Skor ${s.score} karena ${reasons.join(", ")}.`;
}

function nextActionFor(s: Seed): string {
  switch (s.status) {
    case "Hot Lead":
      return "Kirim proposal singkat & tawarkan jadwal meeting minggu ini.";
    case "Warm Lead":
      return "Kirim follow-up bernilai (H+3) dengan studi kasus relevan.";
    case "Meeting":
      return "Konfirmasi jadwal meeting & siapkan demo produk.";
    case "New":
      return "Generate pesan perkenalan personal dan masukkan ke antrian.";
    case "Qualified":
      return "Buat pesan offer audit untuk membuka percakapan.";
    case "Deal":
      return "Lakukan onboarding & minta testimoni.";
    case "Lost":
    case "Not Interested":
      return "Masukkan ke sequence re-engagement H+30.";
    default:
      return "Kirim follow-up halus dan pantau respon.";
  }
}

export function buildLeads(): Lead[] {
  return SEEDS.map((s, i) => {
    const hasEmail = s.score > 45 || i % 4 !== 0;
    const hasWa = i % 5 !== 0;
    const contacted = ["Email Sent", "WhatsApp Sent", "Warm Lead", "Hot Lead", "Meeting", "Deal", "Lost", "Not Interested"].includes(s.status);
    const wantsFollowUp = ["Email Sent", "WhatsApp Sent", "Warm Lead", "Hot Lead", "Qualified"].includes(s.status);
    return {
      id: `lead_${i + 1}`,
      companyName: s.company,
      contactName: s.contact,
      email: hasEmail ? `info@${s.domain}` : "",
      whatsapp: hasWa ? `+62812${String(3340000 + i * 137).slice(0, 7)}` : "",
      phone: `(0${270 + (i % 9)}) 7${String(100000 + i * 311).slice(0, 5)}`,
      website: `https://${s.domain}`,
      city: s.city,
      industry: s.industry,
      source: s.source,
      score: s.score,
      status: s.status,
      aiSummary: aiSummaryFor(s),
      scoreReason: scoreReasonFor(s),
      suggestedNextAction: nextActionFor(s),
      contactConfidence: hasEmail && hasWa ? 70 + (s.score % 25) : 40 + (i % 20),
      owner: OWNERS[i % OWNERS.length],
      lastContactAt: contacted ? daysAgo((i % 9) + 1) : null,
      nextFollowUpAt: wantsFollowUp ? daysFromNow((i % 6) - 2) : null,
      createdAt: daysAgo(30 - (i % 28)),
      updatedAt: daysAgo(i % 7),
      notes: i % 3 === 0 ? "Lead menunjukkan ketertarikan saat kontak awal." : "",
    };
  });
}

const MSG_BODIES = [
  "Halo {contact}, saya perhatikan {company} berkembang pesat di {city}. Kami membantu bisnis seperti Anda menjaga follow-up pelanggan tetap konsisten dengan AI. Boleh saya kirimkan gambaran singkatnya?",
  "Selamat siang {contact}, terkait operasional {company}, banyak tim sales kehilangan prospek karena follow-up tidak konsisten. Kami punya pendekatan yang mungkin relevan untuk Anda.",
  "Hai {contact}, apakah {company} sedang mencari cara mengelola leads dan follow-up dalam satu sistem? Saya bisa tunjukkan demonya tanpa komitmen.",
];

export function buildMessages(leads: Lead[]): Message[] {
  const msgs: Message[] = [];
  const statuses: Message["status"][] = [
    "Waiting Approval",
    "Approved",
    "Simulated Sent",
    "Draft",
    "Replied",
    "Simulated Sent",
  ];
  for (let i = 0; i < 20; i++) {
    const lead = leads[i % leads.length];
    const channel = i % 2 === 0 ? "Email" : "WhatsApp";
    const status = statuses[i % statuses.length];
    const body = MSG_BODIES[i % MSG_BODIES.length]
      .replace("{contact}", lead.contactName)
      .replace("{company}", lead.companyName)
      .replace("{city}", lead.city);
    msgs.push({
      id: `msg_${i + 1}`,
      leadId: lead.id,
      channel,
      subject: channel === "Email" ? `Solusi follow-up untuk ${lead.companyName}` : "",
      body,
      status,
      goal: ["Introduction", "Follow-up", "Book Meeting"][i % 3],
      tone: ["Professional", "Friendly", "Consultative"][i % 3],
      personalizationNotes: `Dipersonalisasi karena ${lead.companyName} adalah ${lead.industry.toLowerCase()} di ${lead.city}.`,
      scheduledAt: status === "Approved" ? daysFromNow(1) : null,
      sentAt: status === "Simulated Sent" || status === "Replied" ? daysAgo(i % 5) : null,
      approvedAt: ["Approved", "Simulated Sent", "Replied"].includes(status) ? daysAgo((i % 5) + 1) : null,
      createdBy: OWNERS[i % OWNERS.length],
      createdAt: daysAgo((i % 6) + 1),
    });
  }
  return msgs;
}

const REPLY_SEEDS: { text: string; cls: ReplyClassification; sentiment: Sentiment; suggested: string }[] = [
  {
    text: "Saya tertarik, boleh kirim proposal?",
    cls: "Proposal Request",
    sentiment: "Positive",
    suggested:
      "Terima kasih Bapak/Ibu. Saya bisa kirimkan proposal singkat berisi alur sistem, manfaat, estimasi implementasi, dan biaya. Apakah lebih nyaman saya kirim via email atau WhatsApp?",
  },
  {
    text: "Budget kami belum ada untuk saat ini.",
    cls: "Objection",
    sentiment: "Neutral",
    suggested:
      "Sangat dimengerti. Kami punya opsi yang fleksibel sesuai skala bisnis. Boleh saya simpan kontak Anda dan kirim ringkasan agar bisa dipertimbangkan saat budget tersedia?",
  },
  {
    text: "Bisa meeting minggu depan?",
    cls: "Meeting Request",
    sentiment: "Positive",
    suggested:
      "Tentu, dengan senang hati. Apakah Selasa atau Kamis minggu depan cocok? Saya siapkan demo singkat 20 menit sesuai kebutuhan tim Anda.",
  },
  {
    text: "Tidak tertarik, terima kasih.",
    cls: "Not Interested",
    sentiment: "Negative",
    suggested:
      "Terima kasih atas waktunya. Jika di kemudian hari kebutuhannya muncul, kami siap membantu. Semoga sukses selalu untuk bisnisnya.",
  },
  {
    text: "Boleh info harga?",
    cls: "Price Question",
    sentiment: "Neutral",
    suggested:
      "Tentu. Investasinya menyesuaikan kebutuhan, mulai dari paket dasar hingga enterprise. Boleh saya tahu skala tim sales Anda agar bisa beri estimasi yang akurat?",
  },
  {
    text: "Kirimkan detailnya dulu ya.",
    cls: "Interested",
    sentiment: "Positive",
    suggested:
      "Siap, saya kirimkan detail fitur dan alur kerjanya. Sekalian saya lampirkan contoh hasil untuk bisnis sejenis agar lebih mudah dibayangkan.",
  },
  {
    text: "Kami sudah pakai sistem lain.",
    cls: "Objection",
    sentiment: "Neutral",
    suggested:
      "Bagus sekali. Banyak klien kami juga awalnya begitu, lalu memakai kami khusus untuk follow-up otomatis berbasis AI yang melengkapi sistem yang ada. Boleh saya tunjukkan bedanya?",
  },
  {
    text: "Wah menarik, ini untuk klinik kami cocok kayaknya.",
    cls: "Hot Lead",
    sentiment: "Positive",
    suggested:
      "Senang mendengarnya! Untuk klinik, fitur reminder pasien & follow-up otomatis sangat membantu. Mau saya jadwalkan demo singkat minggu ini?",
  },
  {
    text: "Boleh, tapi nanti saya diskusi dulu sama tim.",
    cls: "Warm Lead",
    sentiment: "Neutral",
    suggested:
      "Tentu, silakan didiskusikan. Saya kirimkan ringkasan 1 halaman agar mudah dipresentasikan ke tim. Kapan kira-kira waktu yang pas untuk follow-up?",
  },
  {
    text: "Maaf ini bukan kontak yang tepat.",
    cls: "Wrong Contact",
    sentiment: "Neutral",
    suggested:
      "Mohon maaf atas ketidaknyamanannya. Boleh saya tahu kontak bagian yang menangani sales/marketing agar saya bisa menghubungi orang yang tepat?",
  },
];

export function buildReplies(leads: Lead[]): Reply[] {
  return REPLY_SEEDS.map((r, i) => ({
    id: `reply_${i + 1}`,
    leadId: leads[(i * 3 + 2) % leads.length].id,
    channel: i % 2 === 0 ? "WhatsApp" : "Email",
    body: r.text,
    classification: r.cls,
    sentiment: r.sentiment,
    suggestedResponse: r.suggested,
    needsAction: r.cls !== "Not Interested" && r.cls !== "Wrong Contact",
    read: i > 5,
    createdAt: daysAgo(i % 4),
  }));
}

export function buildCampaigns(): Campaign[] {
  return [
    {
      id: "camp_1",
      name: "Klinik & Kesehatan Yogyakarta Q2",
      offer: "WhatsApp Follow-up System",
      targetIndustry: "Kesehatan",
      targetLocation: "Yogyakarta",
      status: "Active",
      leadsFound: 14,
      createdAt: daysAgo(18),
    },
    {
      id: "camp_2",
      name: "Retail & Distribusi Jawa Timur",
      offer: "CRM Automation",
      targetIndustry: "Retail",
      targetLocation: "Surabaya",
      status: "Active",
      leadsFound: 9,
      createdAt: daysAgo(11),
    },
    {
      id: "camp_3",
      name: "Pendidikan & Kursus Nasional",
      offer: "AI Sales Operating System",
      targetIndustry: "Pendidikan",
      targetLocation: "Bandung",
      status: "Completed",
      leadsFound: 12,
      createdAt: daysAgo(30),
    },
  ];
}

const ACTIVITY_TEMPLATES: { type: Activity["type"]; tmpl: string }[] = [
  { type: "message_generated", tmpl: "AI generated pesan {channel} untuk {company}" },
  { type: "reply_classified", tmpl: "Reply dari {company} diklasifikasikan sebagai {cls}" },
  { type: "status_change", tmpl: "Lead {company} dipindahkan ke {status}" },
  { type: "follow_up", tmpl: "Follow-up {hday} dijadwalkan untuk {company}" },
  { type: "message_sent", tmpl: "Pesan {channel} disimulasikan terkirim ke {company}" },
  { type: "message_approved", tmpl: "Pesan untuk {company} disetujui oleh {owner}" },
  { type: "lead_added", tmpl: "Lead baru {company} ditambahkan ke CRM" },
];

export function buildActivities(leads: Lead[]): Activity[] {
  const acts: Activity[] = [];
  for (let i = 0; i < 40; i++) {
    const lead = leads[(i * 7 + 1) % leads.length];
    const t = ACTIVITY_TEMPLATES[i % ACTIVITY_TEMPLATES.length];
    const desc = t.tmpl
      .replace("{company}", lead.companyName)
      .replace("{channel}", i % 2 === 0 ? "WhatsApp" : "Email")
      .replace("{cls}", ["Price Question", "Interested", "Meeting Request"][i % 3])
      .replace("{status}", lead.status)
      .replace("{hday}", ["H+1", "H+3", "H+7"][i % 3])
      .replace("{owner}", OWNERS[i % OWNERS.length]);
    acts.push({
      id: `act_${i + 1}`,
      leadId: lead.id,
      type: t.type,
      description: desc,
      createdAt: daysAgo(i % 14),
    });
  }
  return acts.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function defaultSettings(): Settings {
  return {
    workspaceProfile: {
      workspaceName: "Tokofile Enterprise Demo",
      businessType: "B2B SaaS / Sales Technology",
      timezone: "Asia/Jakarta (GMT+7)",
      language: "Bahasa Indonesia",
    },
    companyProfile: {
      companyName: "Tokofile",
      industry: "Sales Technology",
      website: "https://tokofile.ai",
      description:
        "Tokofile membantu tim sales menemukan prospek, mengelola CRM, dan menjaga follow-up tetap konsisten dengan bantuan AI.",
      targetMarket: "UMKM hingga Enterprise di Indonesia",
    },
    offerProfile: {
      offerName: "AI Sales Operating System",
      priceRange: "Rp35.000.000+ (Lifetime Enterprise)",
      benefits:
        "Lead hunting otomatis, CRM terpusat, pesan personal AI, follow-up konsisten, klasifikasi reply, analitik penjualan.",
      painPoints:
        "Follow-up tidak konsisten, lead bocor, pesan tidak personal, sulit mengukur performa sales.",
      cta: "Jadwalkan demo & audit proses sales Anda.",
      caseStudy:
        "Klinik & retail meningkatkan reply rate 2.3x setelah memakai follow-up sequence otomatis.",
    },
    outreachRules: {
      maxMessagesPerDay: 50,
      workingHours: "08:00 - 17:00 WIB",
      followUpInterval: "H+1, H+3, H+7, H+14, H+30",
      stopCondition: "Berhenti jika tidak tertarik / sudah deal / sudah meeting",
      approvalRequired: true,
    },
    aiBehavior: {
      tone: "Consultative",
      messageLength: "Sedang (3-5 kalimat)",
      personalizationDepth: "Tinggi (industri, kota, konteks bisnis)",
      brandVoice: "Profesional, hangat, tidak memaksa",
      forbiddenWords: "gratis selamanya, dijamin, spam, buruan, terbatas hari ini",
      softCta: true,
    },
    complianceRules: {
      humanApproval: true,
      consentReminder: true,
      stopIfNotInterested: true,
      doNotContact: true,
      optOutDetection: true,
      demoMode: true,
    },
    apiConfig: [
      { id: "openai", name: "OpenAI / Gemini", description: "LLM untuk generasi pesan & klasifikasi reply.", status: "Demo Mode" },
      { id: "gmail", name: "Gmail API", description: "Kirim email outreach via akun Gmail terhubung.", status: "Not Connected" },
      { id: "smtp", name: "SMTP", description: "Kirim email via server SMTP kustom.", status: "Not Connected" },
      { id: "wa", name: "WhatsApp Business API", description: "Kirim pesan WhatsApp resmi terverifikasi.", status: "Not Connected" },
      { id: "sheets", name: "Google Sheets", description: "Sinkronisasi data lead ke spreadsheet.", status: "Not Connected" },
      { id: "n8n", name: "n8n Webhook", description: "Otomasi alur kerja eksternal.", status: "Demo Mode" },
      { id: "crm", name: "CRM Webhook", description: "Integrasi ke CRM pihak ketiga.", status: "Not Connected" },
    ],
  };
}
