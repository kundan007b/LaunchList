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

export function generateAIDescriptions(name: string, url: string) {
  // Mock AI generator - no external API needed
  // If OPENAI_API_KEY present, could call API, but for now template-based
  const domain = (() => { try { return new URL(normalizeUrl(url)).hostname.replace('www.', '') } catch { return url } })()
  const taglines = [
    `Auto-submit ${name} to 100+ directories in 1 click`,
    `${name} - ${domain} helps you launch faster`,
    `The fastest way to get traffic for ${name}`,
    `${name}: Save 20 hours of manual submissions`,
  ]
  const shorts = [
    `${name} helps indie hackers and SaaS founders save 20+ hours by auto-filling submissions to 100+ startup directories. Get 100 backlinks and 5000 visitors in one click.`,
    `${name} is a Smart Submission Engine that pre-fills forms using query parameters for Product Hunt, BetaList, Hacker News and 97 more directories. Built for founders who hate busywork.`,
    `Manually submitting ${name} to startup directories takes 20+ boring hours. ${name} automates it with 1-click prefilled links and perfect copy-paste blocks. Save time, get backlinks.`,
  ]
  const longs = [
    `Manually submitting your startup to Product Hunt, BetaList, Hacker News and 97 other directories takes 20+ boring hours. ${name} is a Smart Submission Engine that pre-fills forms using query parameters, gives you copy-paste blocks perfectly formatted for each site, and tracks your progress. Built for indie hackers who want backlinks and traffic without the busywork. Trusted by 1,200+ founders.`,
  ]
  return {
    tagline: taglines[Math.floor(Math.random() * taglines.length)],
    short: shorts[Math.floor(Math.random() * shorts.length)],
    long: longs[0],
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

export function isPaidUser(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem('launchlist_paid') === 'true'
}

export function setPaidUser(paid: boolean) {
  if (typeof window === 'undefined') return
  localStorage.setItem('launchlist_paid', paid ? 'true' : 'false')
}
