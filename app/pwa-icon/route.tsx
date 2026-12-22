import { ImageResponse } from "next/og";

// PNG app icon for the home screen and notifications, drawn to match app/icon.svg.
export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const size = Math.min(1024, Math.max(32, Number(q.get("s")) || 192));
  const pad = q.get("m") ? size * 0.2 : size * 0.12;
  const inner = size - pad * 2;
  const bar = (h: number, color: string) => (
    <div style={{ width: inner * 0.18, height: inner * h, background: color, borderRadius: inner * 0.05, display: "flex" }} />
  );
  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: "#0b0f14" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: inner * 0.1, height: inner * 0.7 }}>
          {bar(0.4, "#2a78d6")}
          {bar(0.58, "#4da6e8")}
          {bar(0.78, "#fbae25")}
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
