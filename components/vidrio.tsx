"use client"

// El vidrio de Liquid Glass es un shader de WebGL. Con GPU dibuja en un par de milisegundos;
// cuando WebGL corre en software (sin GPU, una máquina virtual, un driver bloqueado) cada
// cuadro tarda más de 100 ms y traba la página. Ahí estos componentes muestran la misma
// superficie en CSS, sin montar el motor. Es la mejora progresiva que el kit ya hace sin
// WebGL2: https://liquidglass.onemorethink.dev/docs/installation

import { Button } from "@ui-sdk/react/button"
import {
  lazy,
  Suspense,
  useSyncExternalStore,
  type ComponentProps,
} from "react"

import type {
  GlassButtonProps,
  GlassButtonSize,
} from "@/components/liquid-glass/glass-button"
import type { GlassCard as GlassCardType } from "@/components/liquid-glass/glass-card"
import { cn } from "@/lib/cn"

// El motor pesa unos 220 KB de fuente: baja solo en equipos que lo van a dibujar, después de
// pintar la superficie en CSS, que queda de respaldo mientras llega.
const GlassCard = lazy(() =>
  import("@/components/liquid-glass/glass-card").then((m) => ({
    default: m.GlassCard,
  }))
)
const GlassButton = lazy(() =>
  import("@/components/liquid-glass/glass-button").then((m) => ({
    default: m.GlassButton,
  }))
)

/** Renderizadores de WebGL por software: SwiftShader, Mesa llvmpipe y softpipe, WARP de Windows. */
const EN_SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i

function detectar(): boolean {
  // failIfMajorPerformanceCaveat es la forma estándar de pedirlo; no todos los navegadores
  // marcan el software así, por eso también se mira el nombre del renderizador.
  const gl = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true })
  if (!gl) return false
  const info = gl.getExtension("WEBGL_debug_renderer_info")
  const renderizador = String(
    gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  )
  gl.getExtension("WEBGL_lose_context")?.loseContext()
  return !EN_SOFTWARE.test(renderizador)
}

// Abrir un contexto de WebGL cuesta cientos de milisegundos en un teléfono lento: se mira una
// sola vez, con el navegador libre, y no durante la hidratación.
let hayGpu = false
let pedido = false
const oyentes = new Set<() => void>()

function suscribir(oyente: () => void) {
  oyentes.add(oyente)
  if (!pedido) {
    pedido = true
    const cuandoPueda = window.requestIdleCallback ?? setTimeout
    cuandoPueda(() => {
      hayGpu = detectar()
      if (hayGpu) for (const o of oyentes) o()
    })
  }
  return () => {
    oyentes.delete(oyente)
  }
}

/** Si el vidrio se dibuja acá. Hasta saberlo, y en el servidor, sale la superficie en CSS. */
export function useVidrio() {
  return useSyncExternalStore(
    suscribir,
    () => hayGpu,
    () => false
  )
}

/** `GlassCard`, o la misma superficie translúcida en CSS. Traé las esquinas en `className`. */
export function Tarjeta({
  className,
  material,
  tint,
  blur,
  live,
  optics,
  ...props
}: ComponentProps<typeof GlassCardType>) {
  const css = (
    <div
      className={cn(
        "border border-white/60 bg-vidrio/70 shadow-lg backdrop-blur-sm dark:border-white/10",
        className
      )}
      {...props}
    />
  )
  if (!useVidrio()) return css
  return (
    <Suspense fallback={css}>
      <GlassCard
        className={className}
        material={material}
        tint={tint}
        blur={blur}
        live={live}
        optics={optics}
        {...props}
      />
    </Suspense>
  )
}

const TAMANOS: Record<GlassButtonSize, string> = {
  sm: "h-8 gap-1.5 px-4 text-ui [&_svg]:size-3.5",
  md: "h-10 gap-2 px-5 text-sm [&_svg]:size-4",
  lg: "h-12 gap-2 px-6 text-cuerpo [&_svg]:size-4.5",
  xl: "h-16 gap-2.5 px-8 text-lg [&_svg]:size-5",
}

/** `GlassButton`, o un botón de UI SDK con la misma forma. */
export function BotonDeVidrio(props: Omit<GlassButtonProps, "asChild">) {
  const css = <BotonCss {...props} />
  if (!useVidrio()) return css
  return (
    <Suspense fallback={css}>
      <GlassButton {...props} />
    </Suspense>
  )
}

function BotonCss(props: Omit<GlassButtonProps, "asChild">) {
  const {
    children,
    material = "clear",
    size = "md",
    icon,
    iconPosition = "end",
    tint,
    pull,
    className,
    type = "button",
    ...rest
  } = props
  return (
    <Button
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap select-none disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0",
        TAMANOS[size],
        material === "clear" &&
          "border border-black/10 bg-vidrio/60 shadow-sm backdrop-blur-md dark:border-white/10",
        className
      )}
      {...rest}
    >
      {iconPosition === "start" && icon}
      {children}
      {iconPosition === "end" && icon}
    </Button>
  )
}
