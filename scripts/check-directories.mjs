#!/usr/bin/env node
// Checks that every directory's submit page still works, so the list stays current.
//
//   npm run check:directories            prints a report
//   npm run check:directories -- --out directory-report.md
//
// It only opens each submit page (GET), like a browser would. It never fills or sends a form.
// Needs Node 22.18 or newer (runs the TypeScript files directly).

import { writeFileSync } from "node:fs"

const [major, minor] = process.versions.node.split(".").map(Number)
if (major < 22 || (major === 22 && minor < 18)) {
  console.error(`This script needs Node 22.18 or newer (you have ${process.versions.node}).`)
  process.exit(1)
}

const { directories } = await import("../lib/directories.ts")
const { checkDirectories, formatHealthReport } = await import("../lib/directory-health.ts")

const outIndex = process.argv.indexOf("--out")
const outFile = outIndex > -1 ? process.argv[outIndex + 1] : ""

console.error(`Checking ${directories.length} directories...`)
const results = await checkDirectories(directories)
const report = formatHealthReport(results)
if (outFile) {
  writeFileSync(outFile, report)
  console.error(`Report written to ${outFile}`)
} else {
  process.stdout.write(report)
}
const broken = results.filter(r => r.status === "dead" || r.status === "moved").length
console.error(broken ? `${broken} directories need an update in lib/directories.ts.` : "No dead or moved directories found.")
