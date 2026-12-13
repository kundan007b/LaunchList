"use client"
// Last-resort error screen, used when the root layout itself fails. It replaces the whole page,
// so it has its own <html> and <body> and does not rely on the site's CSS.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: "96px 24px", textAlign: "center", color: "#09090b" }}>
        <h1 style={{ fontSize: 28 }}>Something went wrong</h1>
        <p style={{ color: "#52525b" }}>Sorry, LaunchList hit an error. Your profile and progress are saved in this browser.</p>
        <button onClick={reset} style={{ marginTop: 24, padding: "10px 20px", borderRadius: 8, border: 0, background: "#09090b", color: "#fff", cursor: "pointer" }}>Try again</button>
        {error.digest && <p style={{ marginTop: 24, fontSize: 12, color: "#71717a" }}>Error reference: {error.digest}</p>}
      </body>
    </html>
  )
}
