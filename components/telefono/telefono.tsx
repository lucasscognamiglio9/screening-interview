"use client"

import { useEffect, useState } from "react"

import { ChatDelCelular } from "./chat"

function BarraDeEstado() {
  const [hora, setHora] = useState<string>()
  useEffect(() => {
    const poner = () => {
      const d = new Date()
      setHora(`${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`)
    }
    poner()
    const id = setInterval(poner, 15_000)
    return () => clearInterval(id)
  }, [])
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden h-12 items-center justify-between px-8 text-sm font-semibold lg:flex"
    >
      <span className="tabular-nums">{hora}</span>
      <span className="absolute top-2.5 left-1/2 h-7 w-24 -translate-x-1/2 rounded-full bg-black" />
      <span className="text-xs">5G</span>
    </div>
  )
}

export function Telefono() {
  return (
    <div
      data-region="telefono"
      className="h-full w-full lg:aspect-[390/844] lg:max-h-[844px] lg:min-h-[560px] lg:w-auto lg:rounded-telefono lg:bg-black lg:p-[11px] lg:shadow-[0_0_0_1px_var(--ui-border),0_30px_80px_-20px_rgb(0_0_0/0.35)]"
    >
      <div className="relative h-full w-full overflow-hidden bg-bg lg:rounded-pantalla">
        <BarraDeEstado />
        <ChatDelCelular />
      </div>
    </div>
  )
}
