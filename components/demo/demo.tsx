"use client"

import { Telefono } from "@/components/telefono/telefono"
import { ProveedorDemo } from "./contexto"

export function Demo({
  children,
  ...props
}: {
  modeloVoz: string
  voz: string
  saludo: string
  children?: React.ReactNode
}) {
  return (
    <ProveedorDemo {...props}>
      <main className="relative flex h-dvh items-center justify-center overflow-hidden bg-bg lg:min-h-[640px] lg:bg-page lg:bg-[radial-gradient(var(--ui-border)_1px,transparent_1px)] lg:bg-size-[18px_18px] lg:px-12 lg:py-6">
        {children}
        <Telefono />
      </main>
    </ProveedorDemo>
  )
}
