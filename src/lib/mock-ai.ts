import {
  Lead,
  LeadCriteria,
  ReplyClassification,
  Sentiment,
  LeadStatus,
  Channel,
} from "@/types";
import { uid } from "./utils";
import { scoreLead } from "./scoring";

const FIRST = ["Andi", "Budi", "Citra", "Dewi", "Eka", "Fajar", "Gita", "Hadi", "Indah", "Joko", "Kirana", "Lukman", "Maya", "Nanda", "Oka", "Putri", "Rangga", "Sari", "Tono", "Wulan"];
const LAST = ["Wijaya", "Santoso", "Pratama", "Lestari", "Nugroho", "Halim", "Kusuma", "Saputra", "Hartono", "Permana"];
const PREFIX = ["PT", "CV", "Toko", "Klinik", "Studio", "Apotek", "Distributor", "Rumah Makan"];
const NAMEWORD = ["Sejahtera", "Makmur", "Berkah", "Sentosa", "Mandiri", "Jaya", "Abadi", "Harmoni", "Cemerlang", "Nusantara", "Prima", "Bahagia"];

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function slugDomain(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z\s]/g, "")
      .trim()
      .split(/\s+/)
      .slice(-2)
      .join("") + ".co.id"
  );
}

// generateLeads(criteria) — returns realistic Indonesian business leads
export function generateLeads(criteria: LeadCriteria): Lead[] {
  const count = Math.max(1, Math.min(50, criteria.numberOfLeads || 8));
  const leads: Lead[] = [];
  for (let i = 0; i < count; i++) {
    const company = `${rand(PREFIX)} ${rand(NAMEWORD)} ${rand(NAMEWORD)}`;
    const contact = `${rand(FIRST)} ${rand(LAST)}`;
    const domain = slugDomain(company);
    const hasEmail = Math.random() > 0.18;
    const hasWa = Math.random() > 0.2;
    const industry = criteria.targetIndustry || rand(["Kesehatan", "Retail", "Pendidikan", "Teknologi", "Kuliner"]);
    const city = criteria.location || rand(["Yogyakarta", "Jakarta", "Bandung", "Surabaya"]);
    const website = Math.random() > 0.25 ? `https://${domain}` : "";
    const enriched = {
      email: hasEmail ? `info@${domain}` : "",
      whatsapp: hasWa ? `+62813${String(2000000 + Math.floor(Math.random() * 7999999)).slice(0, 7)}` : "",
      website,
      industry,
      source: criteria.leadSource,
      city,
    };
    const { score, category, reason } = scoreLead(enriched);
    const status: LeadStatus = "New";
    leads.push({
      id: uid("lead"),
      companyName: company,
      contactName: contact,
      email: enriched.email,
      whatsapp: enriched.whatsapp,
      phone: `(0${270 + i} ) ${String(700000 + i * 13).slice(0, 6)}`,
      website,
      city,
      industry,
      source: criteria.leadSource,
      score,
      status,
      aiSummary: `${company} adalah bisnis ${industry.toLowerCase()} di ${city} yang cocok untuk penawaran ${criteria.campaignName || "Anda"}.`,
      scoreReason: reason,
      suggestedNextAction:
        category === "Hot"
          ? "Prioritaskan: generate pesan & masukkan ke antrian hari ini."
          : "Generate pesan perkenalan dan jadwalkan follow-up H+3.",
      contactConfidence: hasEmail && hasWa ? 65 + Math.floor(Math.random() * 30) : 35 + Math.floor(Math.random() * 30),
      owner: criteria.assignOwner || "Belum ditugaskan",
      lastContactAt: null,
      nextFollowUpAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: criteria.notes || "",
    });
  }
  // sort by score desc to feel intelligent
  return leads.sort((a, b) => b.score - a.score);
}

// enrichContact(lead) — adds mock email, whatsapp, website, confidence
export function enrichContact(lead: Lead): Lead {
  const domain = slugDomain(lead.companyName);
  return {
    ...lead,
    email: lead.email || `info@${domain}`,
    whatsapp: lead.whatsapp || `+62813${String(2000000 + Math.floor(Math.random() * 7999999)).slice(0, 7)}`,
    website: lead.website || `https://${domain}`,
    contactConfidence: Math.min(98, lead.contactConfidence + 25),
    updatedAt: new Date().toISOString(),
  };
}

interface GenOpts {
  tone: string;
  goal: string;
  channel: Channel;
  offer: string;
  customInstruction?: string;
}

const OPENINGS: Record<string, string[]> = {
  Professional: ["Selamat pagi/siang {contact},", "Halo {contact},"],
  Friendly: ["Hai {contact}! 👋", "Halo Kak {contact},"],
  Premium: ["Yang terhormat {contact},", "Salam hangat {contact},"],
  Consultative: ["Halo {contact}, semoga harinya lancar.", "Selamat siang {contact},"],
  Direct: ["{contact}, langsung saja —", "Halo {contact},"],
};

export function generatePersonalizedMessage(
  lead: Lead,
  opts: GenOpts,
): { subject: string; body: string; personalizationNotes: string; followUps: string[] } {
  const opening = (rand(OPENINGS[opts.tone] || OPENINGS.Professional)).replace("{contact}", lead.contactName);
  const observation = `Saya melihat ${lead.companyName} bergerak di bidang ${lead.industry.toLowerCase()} di ${lead.city}${lead.website ? " dan punya website aktif" : ""}.`;
  const pain = `Banyak bisnis seperti ini kehilangan prospek karena follow-up yang tidak konsisten.`;
  const value = `Dengan ${opts.offer}, tim Anda bisa menemukan prospek, mengelola CRM, dan menjaga follow-up otomatis dalam satu sistem.`;

  const ctaMap: Record<string, string> = {
    "Book Meeting": "Apakah Anda berkenan untuk demo singkat 20 menit minggu ini?",
    "Send Proposal": "Boleh saya kirimkan proposal singkatnya untuk Anda pelajari?",
    Introduction: "Boleh saya kirimkan gambaran singkat manfaatnya untuk bisnis Anda?",
    "Offer Audit": "Boleh saya bantu audit singkat proses sales Anda tanpa biaya?",
    "Follow-up": "Apakah ada hal yang masih bisa saya bantu jelaskan?",
    "Re-engagement": "Apakah kebutuhan ini masih relevan untuk Anda saat ini?",
  };
  const cta = ctaMap[opts.goal] || ctaMap.Introduction;
  const signature = "Salam,\nTim Tokofile Sales OS";

  let body: string;
  let subject = "";

  if (opts.channel === "Email") {
    subject = `${lead.companyName}: ${opts.offer} untuk follow-up yang konsisten`;
    body = [opening, "", observation, pain, "", value, "", cta, "", signature].join("\n");
  } else {
    body = [
      opening,
      observation,
      `Kami bantu jaga follow-up & CRM tetap rapi dengan AI. ${cta}`,
    ].join(" ");
  }

  if (opts.customInstruction?.trim()) {
    body += opts.channel === "Email" ? `\n\nP.S. ${opts.customInstruction.trim()}` : ` ${opts.customInstruction.trim()}`;
  }

  const notes = `Dipersonalisasi karena lead adalah ${lead.industry.toLowerCase()} di ${lead.city}${
    lead.website ? ", memiliki website aktif" : ""
  }, dengan skor ${lead.score}. Tone: ${opts.tone}, tujuan: ${opts.goal}.`;

  const followUps = [
    `H+3: Mengingatkan kembali manfaat utama ${opts.offer} untuk ${lead.companyName}.`,
    `H+7: Mengirim studi kasus bisnis ${lead.industry.toLowerCase()} sejenis.`,
  ];

  return { subject, body, personalizationNotes: notes, followUps };
}

type Transform = "shorter" | "premium" | "friendly" | "direct";

export function transformMessage(body: string, kind: Transform): string {
  switch (kind) {
    case "shorter": {
      const sentences = body.split(/(?<=[.!?])\s+/).filter(Boolean);
      return sentences.slice(0, Math.max(2, Math.ceil(sentences.length / 2))).join(" ");
    }
    case "premium":
      return body
        .replace(/Halo/gi, "Yang terhormat")
        .replace(/Hai/gi, "Salam hormat")
        .concat("\n\nKami berkomitmen memberikan layanan kelas enterprise.");
    case "friendly":
      return "Hai! 👋 " + body.replace(/Selamat pagi\/siang|Yang terhormat/gi, "").trim();
    case "direct":
      return body
        .split(/(?<=[.!?])\s+/)
        .filter(Boolean)
        .slice(0, 3)
        .join(" ")
        .concat(" Tertarik? Balas pesan ini ya.");
    default:
      return body;
  }
}

// generateFollowUp(lead, previousMessage, followUpDay)
export function generateFollowUp(lead: Lead, day: string): { body: string } {
  const map: Record<string, string> = {
    "H+1": `Halo ${lead.contactName}, hanya mengingatkan dengan ramah terkait pesan saya sebelumnya untuk ${lead.companyName}. Apakah sudah sempat dilihat?`,
    "H+3": `Halo ${lead.contactName}, menyambung pesan sebelumnya — dengan ${lead.companyName} di ${lead.city}, sistem follow-up AI bisa membantu menjaga prospek tetap hangat. Boleh saya kirim contohnya?`,
    "H+7": `Halo ${lead.contactName}, saya punya studi kasus bisnis ${lead.industry.toLowerCase()} yang meningkatkan reply rate 2.3x. Boleh saya bagikan untuk ${lead.companyName}?`,
    "H+14": `Halo ${lead.contactName}, sekadar konfirmasi sebelum saya jeda — apakah solusi follow-up ini masih relevan untuk ${lead.companyName}?`,
    "H+30": `Halo ${lead.contactName}, mungkin sekarang waktu yang lebih tepat. Banyak hal baru di sistem kami yang bisa membantu ${lead.companyName}. Boleh saya update singkat?`,
  };
  return { body: map[day] || map["H+3"] };
}

// classifyReply(replyText)
export function classifyReply(text: string): {
  classification: ReplyClassification;
  sentiment: Sentiment;
  recommendedStatus: LeadStatus;
} {
  const t = text.toLowerCase();
  let classification: ReplyClassification = "Interested";
  let sentiment: Sentiment = "Neutral";
  let recommendedStatus: LeadStatus = "Warm Lead";

  if (/(tidak tertarik|tdk tertarik|no thanks|sudah pakai|stop)/.test(t)) {
    classification = "Not Interested";
    sentiment = "Negative";
    recommendedStatus = "Not Interested";
  } else if (/(meeting|ketemu|jadwal|zoom|minggu depan)/.test(t)) {
    classification = "Meeting Request";
    sentiment = "Positive";
    recommendedStatus = "Meeting";
  } else if (/(proposal|penawaran)/.test(t)) {
    classification = "Proposal Request";
    sentiment = "Positive";
    recommendedStatus = "Hot Lead";
  } else if (/(harga|biaya|berapa|price|budget)/.test(t)) {
    classification = /(belum ada|mahal|tidak ada)/.test(t) ? "Objection" : "Price Question";
    sentiment = "Neutral";
    recommendedStatus = "Warm Lead";
  } else if (/(salah|bukan kontak|wrong)/.test(t)) {
    classification = "Wrong Contact";
    sentiment = "Neutral";
    recommendedStatus = "New";
  } else if (/(tertarik|menarik|cocok|mau|boleh|kirim|detail)/.test(t)) {
    classification = /(klinik|cocok banget|sangat)/.test(t) ? "Hot Lead" : "Interested";
    sentiment = "Positive";
    recommendedStatus = classification === "Hot Lead" ? "Hot Lead" : "Warm Lead";
  }

  return { classification, sentiment, recommendedStatus };
}

// generateSuggestedReply(lead, reply)
export function generateSuggestedReply(lead: Lead, classification: ReplyClassification): string {
  const map: Record<ReplyClassification, string> = {
    Interested: `Terima kasih ${lead.contactName}. Saya kirimkan detail fitur & alur kerjanya, plus contoh hasil untuk bisnis ${lead.industry.toLowerCase()} agar mudah dibayangkan. Boleh via email atau WhatsApp?`,
    "Hot Lead": `Senang mendengarnya, ${lead.contactName}! Saya jadwalkan demo singkat khusus kebutuhan ${lead.companyName}. Selasa atau Kamis ini lebih cocok?`,
    "Warm Lead": `Baik ${lead.contactName}, saya kirim ringkasan 1 halaman agar mudah didiskusikan dengan tim ${lead.companyName}. Kapan waktu yang pas untuk follow-up?`,
    "Price Question": `Tentu ${lead.contactName}. Investasinya menyesuaikan kebutuhan, mulai paket dasar hingga enterprise. Boleh saya tahu skala tim sales agar estimasinya akurat?`,
    "Meeting Request": `Dengan senang hati, ${lead.contactName}. Apakah Selasa atau Kamis minggu depan cocok? Saya siapkan demo 20 menit sesuai kebutuhan ${lead.companyName}.`,
    "Proposal Request": `Terima kasih ${lead.contactName}. Saya kirimkan proposal singkat berisi alur sistem, manfaat, estimasi implementasi, dan biaya. Lebih nyaman via email atau WhatsApp?`,
    "Not Interested": `Terima kasih atas waktunya, ${lead.contactName}. Jika nanti kebutuhannya muncul, kami siap membantu. Sukses selalu untuk ${lead.companyName}.`,
    Objection: `Sangat dimengerti, ${lead.contactName}. Kami punya opsi fleksibel sesuai skala bisnis. Boleh saya simpan kontak dan kirim ringkasan untuk dipertimbangkan nanti?`,
    "Wrong Contact": `Mohon maaf atas ketidaknyamanannya. Boleh saya tahu kontak bagian sales/marketing ${lead.companyName} agar bisa menghubungi orang yang tepat?`,
  };
  return map[classification];
}

export const LEAD_HUNTER_STEPS = [
  "Mencari sumber lead",
  "Mencocokkan profil bisnis",
  "Menemukan informasi kontak",
  "Memeriksa contact confidence",
  "Menilai (scoring) lead",
  "Menambahkan lead berkualitas ke CRM",
];
