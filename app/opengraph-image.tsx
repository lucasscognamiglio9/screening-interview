import { ImageResponse } from "next/og"

import { ENTREVISTA } from "@/entrevista/entrevista"
import { SITIO } from "@/lib/sitio"

export const alt = SITIO.descripcion
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#0a0a0a",
        color: "#f0f0f0",
      }}
    >
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: 48,
          background: "#f0f0f0",
          color: "#0a0a0a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 52,
        }}
      >
        {ENTREVISTA.nombre[0]}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: -2 }}>
          {SITIO.nombre}
        </div>
        <div style={{ fontSize: 36, color: "#a3a3a3", maxWidth: 900 }}>
          {SITIO.descripcion}
        </div>
      </div>
    </div>,
    size
  )
}
