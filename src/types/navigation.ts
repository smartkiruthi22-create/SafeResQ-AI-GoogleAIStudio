export type PageId =
  | "home"
  | "report"
  | "assistant"
  | "alerts"
  | "track"
  | "contacts"
  | "language"
  | "about";

export interface PageMeta {
  id: PageId;
  label: string;
  title: string;
  subtitle: string;
}

export const PAGES: PageMeta[] = [
  {
    id: "home",
    label: "Home Dashboard",
    title: "Home Dashboard",
    subtitle: "Active emergencies, recent local reports, and response statistics.",
  },
  {
    id: "report",
    label: "Report Emergency",
    title: "Report Emergency",
    subtitle: "Category-specific incident reporting with location & voice support.",
  },
  {
    id: "assistant",
    label: "AI Emergency Assistant",
    title: "AI Emergency Assistant",
    subtitle: "Interactive safety guidance tailored to your emergency & language.",
  },
  {
    id: "alerts",
    label: "Live Alerts",
    title: "Disaster Alerts (Demo & Verified Channels)",
    subtitle: "Simulated demonstration alerts clearly separated from live feeds.",
  },
  {
    id: "track",
    label: "Track Reports",
    title: "Track & Manage Reports",
    subtitle: "Search by unique report ID, view status history, and translate.",
  },
  {
    id: "contacts",
    label: "Emergency Contacts",
    title: "Verified India Emergency Contacts",
    subtitle: "National 112 helpline and specialized medical, fire, and police numbers.",
  },
  {
    id: "language",
    label: "Language Settings",
    title: "Language & Regional Settings",
    subtitle: "Choose English or any of 12 major Indian regional languages.",
  },
  {
    id: "about",
    label: "About SafeResQ",
    title: "About SafeResQ AI & Knowledge Base",
    subtitle: "Platform overview, safety principles, and searchable emergency guides.",
  },
];

export function isValidPageId(value: string): value is PageId {
  return PAGES.some((p) => p.id === value);
}

export function getPageMeta(id: PageId): PageMeta {
  return PAGES.find((p) => p.id === id) ?? PAGES[0];
}
