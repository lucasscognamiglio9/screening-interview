"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

import { cn } from "@/lib/cn"

import { ChatDelCelular } from "./chat"

const Llamada = dynamic(() => import("./llamada").then((m) => m.Llamada), {
  ssr: false,
  loading: () => (
    <p
      role="status"
      className="flex h-full items-center justify-center text-sm font-medium text-ink-2"
    >
      Connecting…
    </p>
  ),
})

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
  const [modo, setModo] = useState<"chat" | "llamada">("chat")
  // The chat fades in when coming back from the call; on load it is already there.
  const [volvio, setVolvio] = useState(false)
  // Each call is a new mount (key), so it dials once with a fresh session.
  const [llamadas, setLlamadas] = useState(0)
  const [enLlamada, setEnLlamada] = useState(false)

  function llamar() {
    setModo("llamada")
    setVolvio(true)
    setLlamadas((n) => n + 1)
  }

  return (
    <div
      data-region="telefono"
      className="h-full w-full lg:aspect-[390/844] lg:max-h-[844px] lg:min-h-[560px] lg:w-auto lg:rounded-telefono lg:bg-black lg:p-[11px] lg:shadow-[0_0_0_1px_var(--ui-border),0_30px_80px_-20px_rgb(0_0_0/0.35)]"
    >
      <div className="relative h-full w-full overflow-hidden bg-bg lg:rounded-pantalla">
        <BarraDeEstado />
        <div
          hidden={modo !== "chat"}
          className={cn(
            "h-full",
            volvio && "motion-safe:animate-[aparecer_250ms_ease-out]"
          )}
        >
          <ChatDelCelular
            enLlamada={enLlamada}
            onLlamar={llamar}
            onVolverALlamada={() => setModo("llamada")}
          />
        </div>
        {llamadas > 0 && (
          <div
            hidden={modo !== "llamada"}
            className="h-full motion-safe:animate-[aparecer_250ms_ease-out]"
          >
            <Llamada
              key={llamadas}
              onChat={() => setModo("chat")}
              onLlamar={llamar}
              onTerminar={() => setModo("chat")}
              onEnLlamada={setEnLlamada}
            />
          </div>
        )}
      </div>
    </div>
  )
}
