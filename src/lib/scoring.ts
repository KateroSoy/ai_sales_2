import { Lead, Settings } from "@/types";

// Deterministic-ish lead scoring used by mock AI
export function scoreLead(
  partial: Pick<Lead, "email" | "whatsapp" | "website" | "industry" | "source" | "city">,
): { score: number; category: "Hot" | "Warm" | "Cold"; reason: string } {
  let score = 40;
  const factors: string[] = [];

  if (partial.email) {
    score += 14;
    factors.push("email tersedia");
  }
  if (partial.whatsapp) {
    score += 14;
    factors.push("nomor WhatsApp tersedia");
  }
  if (partial.website) {
    score += 10;
    factors.push("website aktif");
  }

  const hotIndustries = ["Kesehatan", "Teknologi", "Pendidikan", "Properti"];
  if (hotIndustries.includes(partial.industry)) {
    score += 12;
    factors.push(`industri ${partial.industry.toLowerCase()} bernilai tinggi`);
  }

  const goodSources = ["Google Maps", "LinkedIn", "Google Search"];
  if (goodSources.includes(partial.source)) {
    score += 8;
    factors.push(`sumber ${partial.source} reply rate baik`);
  }

  score = Math.max(35, Math.min(98, score + Math.floor(Math.random() * 8)));
  const category = score >= 80 ? "Hot" : score >= 60 ? "Warm" : "Cold";
  const reason = `Skor ${score} (${category}) karena ${factors.join(", ") || "data terbatas"}.`;
  return { score, category, reason };
}

export function rescore(lead: Lead, _settings?: Settings): Lead {
  const { score, reason } = scoreLead(lead);
  return { ...lead, score, scoreReason: reason };
}
