import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generatePrefillUrl(base: string, params: Record<string, string>, mapping: Record<string, string>): string {
  try {
    const url = new URL(base);
    Object.entries(params).forEach(([key, value]) => {
      if (!value) return;
      const targetParam = mapping[key];
      if (targetParam) {
        url.searchParams.set(targetParam, value);
      }
    });
    return url.toString();
  } catch {
    // if base is not full URL, fallback to manual
    const query = Object.entries(params)
      .filter(([k, v]) => v && mapping[k])
      .map(([k, v]) => `${encodeURIComponent(mapping[k])}=${encodeURIComponent(v)}`)
      .join("&");
    return query ? `${base}${base.includes("?") ? "&" : "?"}${query}` : base;
  }
}

export type ProductProfile = {
  name: string;
  url: string;
  tagline: string;
  description: string;
  logo: string;
  twitter: string;
  launchDate: string;
  categories: string;
  longDescription: string;
  pricing: string;
};
