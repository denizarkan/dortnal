// These are programme names, so their brand names stay the same in both languages.
export const EVENT_TYPES = ["longNights", "filmTherapy", "karaoke", "longTable", "liveMusic", "special"] as const;
export type EventType = (typeof EVENT_TYPES)[number];
export const eventCatalog: Record<EventType, { tr: string; en: string; programmeTitle?: string; subtitle?: string }> = {
  longNights: { tr: "Uzun Geceler", en: "Uzun Geceler", subtitle: "Psikolojik Talk-Show" },
  filmTherapy: { tr: "Filmoterapi", en: "Filmoterapi", subtitle: "Sinema | Psikoloji | Gastronomi | Sanat" },
  karaoke: { tr: "Karaoke", en: "Karaoke", programmeTitle: "Pınar ile Karaoke", subtitle: "Birlikte Şarkılar Söylüyoruz" },
  longTable: { tr: "Uzun Masa", en: "Uzun Masa", subtitle: "Sofra | Tanışma | Sohbet | Hikaye" },
  liveMusic: { tr: "Canlı Müzik", en: "Canlı Müzik" },
  special: { tr: "Özel Etkinlik", en: "Special Event" },
};

export function inferEventType(title: string): EventType {
  const normalized = title.trim().toLocaleLowerCase("tr");
  return EVENT_TYPES.find(type => type !== "special" && eventCatalog[type].tr.toLocaleLowerCase("tr") === normalized) ?? "special";
}
