export const DEPARTMENTS = [
  { name: "Finances", slug: "finances", color: "#10B981", icon: "DollarSign" },
  { name: "Youth Ministry", slug: "youth-ministry", color: "#8B5CF6", icon: "Heart" },
  { name: "IT Team", slug: "it-team", color: "#14B8A6", icon: "Monitor" },
  { name: "Software Systems", slug: "software-systems", color: "#6366F1", icon: "Code" },
  { name: "Announcements", slug: "announcements", color: "#34D399", icon: "Megaphone" },
] as const;

export type DepartmentSlug = (typeof DEPARTMENTS)[number]["slug"];

export function getDepartmentBySlug(slug: string) {
  return DEPARTMENTS.find((d) => d.slug === slug);
}

export function getDepartmentColor(slug: string): string {
  return getDepartmentBySlug(slug)?.color ?? "#7C3AED";
}
