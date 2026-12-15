import { NextResponse } from "next/server"
import { directories, totalDirectories, totalTimeSaved, averageDA } from "@/lib/directories"

export async function GET() {
  return NextResponse.json({
    total: totalDirectories,
    timeSavedMinutes: totalTimeSaved,
    averageDA,
    directories,
    tiers: {
      giants: directories.filter(d => d.tier === "giants").length,
      saas_ai: directories.filter(d => d.tier === "saas-ai").length,
      indie_dev: directories.filter(d => d.tier === "indie-dev").length,
      niche: directories.filter(d => d.tier === "niche").length,
    }
  })
}
