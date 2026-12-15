import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Launch Dashboard",
  description: "Your pre-filled submission links for 100+ startup directories, with progress tracking.",
  alternates: { canonical: "/dashboard" },
  // Personal workspace: the content depends on what is saved in the visitor's browser.
  robots: { index: false, follow: true },
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children
}
