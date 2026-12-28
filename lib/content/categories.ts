import { getAllBattlesMeta } from "./registry";

/** Competition topics. Each one maps to a track, or a single arc within it. */
export interface Category {
  id: string;
  label: string;
  trackId?: string;
  arcId?: string;
}

export const categories: Category[] = [
  { id: "react", label: "React", trackId: "frontend-debugging" },
  { id: "javascript", label: "JavaScript", arcId: "javascript-essentials" },
  { id: "html", label: "HTML", arcId: "html-structure" },
  { id: "css", label: "CSS", arcId: "css-layout-and-cascade" },
  {
    id: "machine-learning",
    label: "Machine Learning",
    trackId: "machine-learning",
  },
  {
    id: "cyber-security",
    label: "Cyber Security",
    trackId: "security-exploit-reasoning",
  },
];

export function getCategory(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}

/** Battle ids in a category, or every battle when no category is given. */
export function getCategoryBattleIds(id: string | null): string[] {
  const category = id ? getCategory(id) : undefined;
  if (id && !category) return [];
  return getAllBattlesMeta()
    .filter(
      (b) =>
        (!category?.trackId || b.trackId === category.trackId) &&
        (!category?.arcId || b.arcId === category.arcId)
    )
    .map((b) => b.id);
}
