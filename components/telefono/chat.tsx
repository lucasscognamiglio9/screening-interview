"use client"

import type { UIMessage } from "ai"
import {
  ArrowUp,
  MicrophoneSlash,
  Phone,
  PhoneDisconnect,
} from "@phosphor-icons/react"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import dynamic from "next/dynamic"
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"

import { Desplazable } from "@/components/desplazable"
import { Marca } from "@/components/marca"
import { BotonDeVidrio, Tarjeta } from "@/components/vidrio"
import { ENTREVISTA, type Turno } from "@/entrevista/entrevista"
import { cn } from "@/lib/cn"
import {
  saludoNuevo,
  textoDe,
  type AccionesDelChat,
  type EstadoDelChat,
} from "@/lib/mensajes"

import type { FinDeLlamada, Llamada } from "./llamada"

const Motor = dynamic(() => import("./motor").then((m) => m.Motor), {
  ssr: false,
})

type ModuloDeLlamada = typeof import("./llamada")
const cargarLlamada = () => import("./llamada")

const ESPERA_DEL_SALUDO = 1_400

/** A line in the thread that marks where a call happened, as in Messages. */
type Aviso = { despuesDe: number; texto: string }

function Escribiendo() {
  return (
    <li
      aria-label="Typing"
      className="flex w-fit gap-1 rounded-burbuja rounded-bl-md bg-subtle px-4 py-3"
    >
      {[0, 150, 300].map((retraso) => (
        <span
          key={retraso}
          className="size-1.5 rounded-full bg-ink-2 motion-safe:animate-[punto_1.2s_ease-in-out_infinite]"
          style={{ animationDelay: `${retraso}ms` }}
        />
      ))}
    </li>
  )
}

// Ids whose entrance already played: the thread remounts when a call starts or ends, and
// bubbles already on screen should not slide in again.
const vistos = new Set<string>()

function Burbuja({ mensaje }: { mensaje: UIMessage }) {
  const [nueva] = useState(() => {
    const primera = !vistos.has(mensaje.id)
    vistos.add(mensaje.id)
    return primera
  })
  const texto = textoDe(mensaje)
  const propio = mensaje.role === "user"
  if (!texto) return null
  return (
    <li
      className={cn(
        "flex",
        nueva && "motion-safe:animate-[subir_250ms_cubic-bezier(.2,.8,.2,1)]",
        propio ? "justify-end" : "justify-start"
      )}
    >
      <p
        className={cn(
          "max-w-[78%] rounded-burbuja px-3.5 py-2 text-cuerpo whitespace-pre-wrap",
          propio ? "rounded-br-md bg-ink text-bg" : "rounded-bl-md bg-subtle"
        )}
      >
        {texto}
      </p>
    </li>
  )
}

function LineaDeAviso({ texto }: { texto: string }) {
  return (
    <li className="py-2 text-center text-ui text-ink-2 motion-safe:animate-[aparecer_300ms_ease-out]">
      {texto}
    </li>
  )
}

/** Who you are talking to, with the call time while on a call. */
function Contacto({ detalle }: { detalle?: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Marca className="size-10 rounded-full text-base" />
      <div className="flex min-w-0 flex-col">
        <h1 className="truncate text-cuerpo font-semibold">
          {ENTREVISTA.nombre}
        </h1>
        {detalle && (
          <p className="flex items-center gap-1.5 text-ui text-green motion-safe:animate-[aparecer_300ms_ease-out]">
            {detalle}
          </p>
        )}
      </div>
    </div>
  )
}

/**
 * The one screen: a header, the body and the composer, on the same 16 px gutter and 48 px
 * controls. Header and composer float over the body on a fade of the page colour.
 */
function Pantalla({
  accion,
  detalle,
  cuerpo,
  pie,
}: {
  accion: ReactNode
  detalle?: ReactNode
  cuerpo: ReactNode
  pie: ReactNode
}) {
  return (
    <div className="relative h-full">
      <div className="absolute inset-0 flex flex-col pt-[calc(max(0.75rem,env(safe-area-inset-top))+3.75rem)] pb-[calc(max(0.75rem,env(safe-area-inset-bottom))+3.75rem)] lg:pt-[6.5rem] lg:pb-[5.25rem]">
        {cuerpo}
      </div>
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-[calc(max(0.75rem,env(safe-area-inset-top))+3.75rem)] items-center justify-between gap-3 bg-linear-to-b from-bg from-60% to-transparent px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 lg:h-[6.5rem] lg:pt-12">
        <Contacto detalle={detalle} />
        <div className="pointer-events-auto flex shrink-0 gap-2">{accion}</div>
      </header>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-bg from-60% to-transparent px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-6">
        {pie}
      </div>
    </div>
  )
}

function Compositor({
  borrador,
  setBorrador,
  enviar,
  onFoco,
  extra,
}: {
  borrador: string
  setBorrador: (texto: string) => void
  enviar: (texto: string) => void
  onFoco: () => void
  extra?: ReactNode
}) {
  const [enfocado, setEnfocado] = useState(false)
  const conEnviar = enfocado || !!borrador
  return (
    <form
      className="flex items-center"
      onSubmit={(e) => {
        e.preventDefault()
        enviar(borrador)
      }}
    >
      {/* The glass sits behind the field, not around it: when the engine loads it replaces its
          CSS stand-in, and a field inside would remount and drop focus and the keyboard. */}
      <div className="pointer-events-auto relative flex h-12 min-w-0 flex-1 items-center px-2">
        <Tarjeta aria-hidden="true" className="absolute inset-0 rounded-full" />
        <Input
          value={borrador}
          onValueChange={setBorrador}
          onFocus={() => {
            setEnfocado(true)
            onFoco()
          }}
          onBlur={() => setEnfocado(false)}
          placeholder="Message"
          aria-label="Message"
          autoComplete="off"
          enterKeyHint="send"
          data-variant="en-vidrio"
          className="relative flex-1"
        />
      </div>
      {/* Shows up while typing: before that there is nothing to send. */}
      <div
        className={cn(
          "flex justify-end transition-[width,opacity] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
          conEnviar
            ? "w-14 opacity-100"
            : "pointer-events-none w-0 overflow-hidden opacity-0"
        )}
      >
        {/* Mounted while typing: the glass is not drawn while hidden. */}
        {conEnviar && (
          <BotonDeVidrio
            type="submit"
            material="tinted"
            size="lg"
            aria-label="Send message"
            disabled={!borrador.trim()}
            // Tapping the button keeps focus in the field until the click lands.
            onPointerDown={(e) => e.preventDefault()}
            className="pointer-events-auto w-12 bg-ink !px-0 text-bg"
          >
            <ArrowUp weight="bold" />
          </BotonDeVidrio>
        )}
      </div>
      {extra}
    </form>
  )
}

function ControlesDeLlamada({ llamada }: { llamada: Llamada }) {
  return (
    <div className="flex gap-2 pl-2">
      <BotonDeVidrio
        material="tinted"
        size="lg"
        aria-label="Mute"
        aria-pressed={llamada.silenciado}
        onClick={() => llamada.silenciar(!llamada.silenciado)}
        className={cn(
          "pointer-events-auto w-12 !px-0",
          llamada.silenciado ? "bg-ink text-bg" : "bg-subtle text-ink"
        )}
      >
        <MicrophoneSlash weight="fill" />
      </BotonDeVidrio>
      <BotonDeVidrio
        material="tinted"
        size="lg"
        aria-label="End call"
        onClick={llamada.colgar}
        className="pointer-events-auto w-12 bg-colgar !px-0 text-white"
      >
        <PhoneDisconnect weight="fill" />
      </BotonDeVidrio>
    </div>
  )
}

const aTurnos = (mensajes: UIMessage[]): Turno[] =>
  mensajes
    .map((m) => ({
      quien:
        m.role === "user" ? ("candidate" as const) : ("interviewer" as const),
      texto: textoDe(m),
    }))
    .filter((t) => t.texto)

export function ChatDelCelular() {
  const [{ messages, status, error }, setEstado] = useState<EstadoDelChat>({
    messages: [],
    status: "ready",
  })
  const [conMotor, setConMotor] = useState(false)
  const acciones = useRef<AccionesDelChat>(null)
  // What happens before the SDK loads waits here and goes in when it is ready.
  const cola = useRef<{ texto?: string; turnos: UIMessage[] }>({ turnos: [] })
  // Motor reports its state before it takes the queue, so that first report would drop what
  // is already on screen. While something waits, reports are skipped.
  const alEstado = useCallback((nuevo: EstadoDelChat) => {
    const { texto, turnos } = cola.current
    if (!texto && !turnos.length) setEstado(nuevo)
  }, [])
  const alListo = useCallback((listas: AccionesDelChat) => {
    acciones.current = listas
    const { texto, turnos } = cola.current
    cola.current = { turnos: [] }
    if (turnos.length) listas.agregar(turnos)
    if (texto) listas.enviar(texto)
  }, [])
  const [borrador, setBorrador] = useState("")
  const [avisos, setAvisos] = useState<Aviso[]>([])
  // The call module, while a call is on.
  const [llamada, setLlamada] = useState<ModuloDeLlamada>()
  const [marcando, setMarcando] = useState(false)
  // The greeting arrives like any reply, after a moment of typing, so the candidate sees the
  // interviewer start the conversation. Picked here and not in render to keep SSR stable.
  const [saludando, setSaludando] = useState(true)
  const saludo = useRef<ReturnType<typeof setTimeout>>(undefined)
  const dejarDeSaludar = () => {
    clearTimeout(saludo.current)
    setSaludando(false)
  }
  useEffect(() => {
    saludo.current = setTimeout(() => {
      setSaludando(false)
      const mensaje = saludoNuevo()
      if (acciones.current) return acciones.current.agregar([mensaje])
      cola.current.turnos.push(mensaje)
      setEstado((e) => ({ ...e, messages: [...e.messages, mensaje] }))
    }, ESPERA_DEL_SALUDO)
    return () => clearTimeout(saludo.current)
  }, [])

  const ocupado = status === "submitted" || status === "streaming"
  const ultimo = messages.at(-1)
  const escribiendo =
    saludando ||
    status === "submitted" ||
    (status === "streaming" && ultimo?.role === "assistant" && !textoDe(ultimo))
  // The model can finish a turn with no text, which would leave the candidate waiting on nothing.
  const fallo =
    error ||
    (status === "ready" && ultimo?.role === "assistant" && !textoDe(ultimo))

  function enviar(texto: string) {
    const limpio = texto.trim()
    if (!limpio || ocupado) return
    dejarDeSaludar()
    setBorrador("")
    if (acciones.current) return acciones.current.enviar(limpio)
    cola.current.texto = limpio
    setConMotor(true)
    setEstado((e) => ({
      status: "submitted",
      messages: [
        ...e.messages,
        {
          id: "pendiente",
          role: "user",
          parts: [{ type: "text", text: limpio }],
        },
      ],
    }))
  }

  async function llamar() {
    if (marcando || llamada) return
    dejarDeSaludar()
    setMarcando(true)
    // The chat SDK loads too, so the call's transcript can join the thread when it ends.
    setConMotor(true)
    const modulo = await cargarLlamada()
    setMarcando(false)
    setLlamada(modulo)
  }

  function alColgar({ mensajes, aviso }: FinDeLlamada) {
    setLlamada(undefined)
    const total = messages.length + mensajes.length
    setAvisos((a) => [...a, { despuesDe: total, texto: aviso }])
    if (!mensajes.length) return
    if (acciones.current) return acciones.current.agregar(mensajes)
    cola.current.turnos.push(...mensajes)
    setEstado((e) => ({ ...e, messages: [...e.messages, ...mensajes] }))
  }

  // One thread for chat and call: what the call says joins it live.
  const hilo = (enVivo: UIMessage[] = []) => (
    <Desplazable nombre="Conversation" alFinal>
      <ol aria-live="polite" className="flex flex-col gap-2 px-4 py-2">
        {messages.map((m, i) => (
          // By position: the queued bubble becomes the SDK's message without replaying its entrance.
          <Fila key={i} mensaje={m} avisos={avisos} posicion={i + 1} />
        ))}
        {enVivo.map((m) => (
          <Burbuja key={m.id} mensaje={m} />
        ))}
        {escribiendo && <Escribiendo />}
        {fallo && (
          <li role="alert" className="flex items-center gap-2 text-ui text-red">
            Couldn&apos;t reach the interviewer.
            <Button
              onClick={() => acciones.current?.reintentar()}
              data-variant="ghost"
            >
              Try again
            </Button>
          </li>
        )}
      </ol>
    </Desplazable>
  )

  const propsDelCompositor = {
    borrador,
    setBorrador,
    onFoco: () => setConMotor(true),
  }

  return (
    <>
      {conMotor && <Motor onEstado={alEstado} onListo={alListo} />}
      {llamada ? (
        <llamada.SesionDeVoz previo={aTurnos(messages)} onFin={alColgar}>
          {(enCurso) => (
            <Pantalla
              detalle={
                <>
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-green motion-safe:animate-pulse"
                  />
                  {enCurso.inicio ? (
                    <llamada.Duracion inicio={enCurso.inicio} />
                  ) : (
                    "Calling…"
                  )}
                </>
              }
              accion={null}
              cuerpo={
                <div className="flex h-full flex-col">
                  <llamada.Orbe llamada={enCurso} />
                  {/* Older turns slide up under the orb and fade out. */}
                  <div className="flex min-h-0 flex-1 flex-col [mask-image:linear-gradient(to_bottom,transparent,black_3rem)]">
                    {hilo(enCurso.mensajes)}
                  </div>
                </div>
              }
              pie={
                <Compositor
                  {...propsDelCompositor}
                  enviar={(texto) => {
                    const limpio = texto.trim()
                    if (!limpio) return
                    setBorrador("")
                    enCurso.escribir(limpio)
                  }}
                  extra={<ControlesDeLlamada llamada={enCurso} />}
                />
              }
            />
          )}
        </llamada.SesionDeVoz>
      ) : (
        <Pantalla
          accion={
            <BotonDeVidrio
              size="lg"
              onClick={llamar}
              aria-label="Call"
              aria-busy={marcando}
              // Starts loading the call while the finger is still down.
              onPointerDown={() => void cargarLlamada()}
              className="w-12 !px-0"
            >
              <Phone weight="fill" />
            </BotonDeVidrio>
          }
          cuerpo={hilo()}
          pie={<Compositor {...propsDelCompositor} enviar={enviar} />}
        />
      )}
    </>
  )
}

function Fila({
  mensaje,
  avisos,
  posicion,
}: {
  mensaje: UIMessage
  avisos: Aviso[]
  posicion: number
}) {
  return (
    <>
      <Burbuja mensaje={mensaje} />
      {avisos
        .filter((a) => a.despuesDe === posicion)
        .map((a, i) => (
          <LineaDeAviso key={`${posicion}-${i}`} texto={a.texto} />
        ))}
    </>
  )
}
