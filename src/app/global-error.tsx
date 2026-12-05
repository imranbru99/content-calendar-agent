"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f3eee6", color: "#1c1915", margin: 0 }}>
        <main style={{ maxWidth: 640, margin: "4rem auto", padding: "0 1rem" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#b4532a" }}>Server error</p>
          <h1 style={{ fontSize: "2.4rem", lineHeight: 1.1 }}>Cadence could not render this page.</h1>
          <p>The data file is unchanged. Try again, or open /server-error once the app responds.</p>
          <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.6rem 1rem" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
