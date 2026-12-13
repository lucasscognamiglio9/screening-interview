"use client"

import { createContext, use, useEffect } from "react"

type Demo = {
  modeloVoz: string
  voz: string
}

const Contexto = createContext<Demo | null>(null)

export function useDemo() {
  const demo = use(Contexto)
  if (!demo) throw new Error("useDemo va dentro de <ProveedorDemo>")
  return demo
}

export function ProveedorDemo({
  children,
  modeloVoz,
  voz,
}: {
  children: React.ReactNode
  modeloVoz: string
  voz: string
}) {
  // El agente pesa unos 90 KB y solo sirve si el navegador expone WebMCP: baja después
  // de hidratar y solo ahí. ui-sdk registra en document.modelContext; el borrador del
  // estándar lo pone en navigator, así que se toma el que exista.
  useEffect(() => {
    const webmcp = navigator.modelContext ?? document.modelContext
    if (!webmcp) return
    document.modelContext ??= webmcp
    let quitar: (() => void) | undefined
    let montado = true
    void import("@ui-sdk/react/agent").then(
      ({ createAgent, registerTools }) => {
        if (!montado) return
        const agente = createAgent({ allow: (paso) => !paso.confirm })
        quitar = registerTools(agente, { allow: () => true })
      }
    )
    return () => {
      montado = false
      quitar?.()
    }
  }, [])

  return <Contexto value={{ modeloVoz, voz }}>{children}</Contexto>
}
