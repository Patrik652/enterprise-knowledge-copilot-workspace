import type { NavigationItem, Role } from "../types";

const BASE_ITEMS: NavigationItem[] = [
  {
    id: "workspace",
    label: "Workspace",
    href: "/workspace",
    description: "Chat, citations a workflow actions",
  },
  {
    id: "history",
    label: "History",
    href: "/history",
    description: "Uložené vlákna a predchádzajúce akcie",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    description: "Profil, rola, jazyk a governance summary",
  },
];

const ADMIN_ITEMS: NavigationItem[] = [
  {
    id: "sources",
    label: "Sources",
    href: "/sources",
    description: "Knowledge corpus, ingest a owners",
  },
  {
    id: "insights",
    label: "Insights",
    href: "/insights",
    description: "KPI, unanswered questions a demo eval",
  },
];

export function getVisibleNavigation(role: Role): NavigationItem[] {
  return role === "admin"
    ? [BASE_ITEMS[0], BASE_ITEMS[1], ADMIN_ITEMS[0], ADMIN_ITEMS[1], BASE_ITEMS[2]]
    : BASE_ITEMS;
}

export function canAccessAdmin(role: Role) {
  return role === "admin";
}
