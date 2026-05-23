import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function truncate(str: string, n: number) {
  return str.length > n ? str.slice(0, n - 1) + "..." : str;
}

export function getDifficultyLabel(d: string) {
  const map: Record<string, string> = { easy: "Temel", medium: "Orta", hard: "İleri" };
  return map[d] || d;
}

export function getDifficultyColor(d: string) {
  const map: Record<string, string> = {
    easy: "text-green-600 bg-green-50",
    medium: "text-amber-600 bg-amber-50",
    hard: "text-red-600 bg-red-50",
  };
  return map[d] || "";
}
