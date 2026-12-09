export const sections = {
  leads: "Заявки",
  settings: "Налаштування сайту",
  services: "Послуги",
  portfolio: "Портфоліо",
} as const;

export type AdminSection = keyof typeof sections;

export function readSection(value: unknown): AdminSection {
  return value === "settings" || value === "portfolio" || value === "services" ? value : "leads";
}

export function readPage(value: unknown) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function adminUrl(section: AdminSection, page = 1, message = "") {
  const query = new URLSearchParams();
  if (section !== "leads") query.set("section", section);
  if (section === "leads" && page > 1) query.set("page", String(page));
  if (message) query.set("message", message);
  return query.size ? "/admin?" + query : "/admin";
}
