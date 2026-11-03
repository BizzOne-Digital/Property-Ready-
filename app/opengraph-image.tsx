import { ImageResponse } from "next/og";

export const alt = "Property Ready Seal Co. — Beyond Clean. A Standard of Excellence.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #1a3363 0%, #0f2247 55%, #091631 100%)", color: "#f5f2eb", fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 999, border: "2px solid #d4af37", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, color: "#d4af37", fontStyle: "italic" }}>PRS</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30 }}>Property Ready Seal Co.</div>
            <div style={{ fontSize: 16, letterSpacing: 6, color: "rgba(245,242,235,.6)", fontFamily: "sans-serif" }}>MISSISSAUGA · SERVING THE GTA</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, lineHeight: 1 }}>Beyond Clean.</div>
          <div style={{ fontSize: 92, lineHeight: 1.05, color: "#d4af37", fontStyle: "italic" }}>A Standard of Excellence.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontFamily: "sans-serif", color: "rgba(245,242,235,.75)" }}>
          <span>Residential & Commercial Cleaning</span>
          <span>289-628-8342</span>
        </div>
      </div>
    ),
    size,
  );
}
