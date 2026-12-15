import { ImageResponse } from "next/og"
import { totalDirectories } from "@/lib/directories"
import { FREE_DIRECTORY_LIMIT } from "@/lib/utils"

// Social card for every page, generated at build time. Only states facts about the product.
export const alt = "LaunchList: submit your startup to 100+ directories"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "80px", background: "#09090b", color: "#fafafa" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 40, fontWeight: 700 }}>
          <div style={{ display: "flex", width: 64, height: 64, borderRadius: 14, background: "#fafafa", color: "#09090b", alignItems: "center", justifyContent: "center", marginRight: 20, fontSize: 36 }}>L</div>
          LaunchList
        </div>
        <div style={{ display: "flex", marginTop: 48, fontSize: 76, fontWeight: 800, lineHeight: 1.1 }}>
          Submit your startup to {totalDirectories} directories.
        </div>
        <div style={{ display: "flex", marginTop: 32, fontSize: 34, color: "#a1a1aa" }}>
          Fill one profile. Open pre-filled forms. Track every listing.
        </div>
        <div style={{ display: "flex", marginTop: 48, fontSize: 28, color: "#fbbf24" }}>
          Free for the first {FREE_DIRECTORY_LIMIT} directories • $69 once for all
        </div>
      </div>
    ),
    size
  )
}
