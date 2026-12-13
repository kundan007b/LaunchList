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

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`)
    return !!parsed.hostname.includes('.')
  } catch { return false }
}

export function normalizeUrl(url: string): string {
  if (!url) return url
  let u = url.trim()
  if (!u.startsWith('http://') && !u.startsWith('https://')) {
    u = 'https://' + u
  }
  // remove trailing slash for consistency except root
  try {
    const parsed = new URL(u)
    return parsed.toString().replace(/\/$/, '')
  } catch { return u }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {}
  // Fallback
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export function generateAIDescriptions(name: string, url: string, categories = "") {
  // Template-based draft generator (no API key needed). It only uses what the user typed,
  // so it never puts LaunchList's own pitch or made-up claims into someone else's listing.
  const productName = name.trim() || "My Startup"
  const domain = (() => { try { return new URL(normalizeUrl(url)).hostname.replace(/^www\./, '') } catch { return url } })()
  const cats = categories.split(",").map(c => c.trim()).filter(Boolean)
  const category = cats[0] ? cats[0].toLowerCase() : "product"
  const audience = cats.length > 1 ? cats.slice(0, 2).join(" and ").toLowerCase() : "teams"
  const taglines = [
    `${productName}: the simpler way to get things done`,
    `${productName} is the ${category} tool built for ${audience}`,
    `Meet ${productName}, a faster way to work`,
  ]
  const shorts = [
    `${productName} is a ${category} tool for ${audience}. Try it at ${domain}.`,
    `${productName} helps ${audience} save time with a focused ${category} tool. Learn more at ${domain}.`,
  ]
  const long = `${productName} is a ${category} tool for ${audience}. Describe the problem you solve, who it is for, and what makes ${productName} different. Add one or two concrete features and how people get started at ${domain}.`
  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]
  return { tagline: pick(taglines), short: pick(shorts), long }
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

export function isPaidUser(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem('launchlist_paid') === 'true'
}

export function setPaidUser(paid: boolean) {
  if (typeof window === 'undefined') return
  localStorage.setItem('launchlist_paid', paid ? 'true' : 'false')
}

/** Number of directories a free user can open (the first ones in the list, the Tier 1 giants). */
export const FREE_DIRECTORY_LIMIT = 5

/** True when the URL is the return from a completed checkout (Stripe success_url / Payment Link redirect). */
export function isPaidReturn(search: string): boolean {
  return new URLSearchParams(search).get('paid') === 'true'
}

export const emptyProfile: ProductProfile = {
  name: "",
  url: "",
  tagline: "",
  description: "",
  logo: "",
  twitter: "",
  launchDate: "",
  categories: "",
  longDescription: "",
  pricing: "",
}

/** Fill in any fields missing from a profile saved by an older version. */
export function withProfileDefaults(p: Partial<ProductProfile> | null | undefined): ProductProfile {
  return { ...emptyProfile, ...(p || {}) }
}

/** Safe file name for exports, e.g. "My App!" -> "my-app". */
export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "launchlist"
}

export const PROFILE_STORAGE_KEY = "launchlist_profile"
export const STATUS_STORAGE_KEY = "launchlist_statuses"

/** The profile saved in this browser, or null if there is none (or it is unreadable). */
export function loadSavedProfile(): ProductProfile | null {
  if (typeof window === "undefined") return null
  try {
    const saved = localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!saved) return null
    const parsed = JSON.parse(saved)
    if (!parsed || typeof parsed !== "object") return null
    return withProfileDefaults(parsed)
  } catch {
    return null
  }
}

