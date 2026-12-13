"use client"

import type { UIMessage } from "ai"
import { ArrowUp, Phone } from "@phosphor-icons/react"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import { cn } from "@/lib/cn"
import dynamic from "next/dynamic"
import { useCallback, useRef, useState } from "react"

import { Desplazable } from "@/components/desplazable"
import { BotonDeVidrio, Tarjeta } from "@/components/vidrio"
import { Marca } from "@/components/marca"
import { ENTREVISTA } from "@/entrevista/entrevista"
import {
  MENSAJE_DE_APERTURA,
  textoDe,
  type AccionesDelChat,
  type EstadoDelChat,
} from "@/lib/mensajes"

const Motor = dynamic(() => import("./motor").then((m) => m.Motor), {
  ssr: false,
})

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

function Burbuja({ mensaje }: { mensaje: UIMessage }) {
  const texto = textoDe(mensaje)
  const propio = mensaje.role === "user"
  if (!texto) return null
  return (
    <li
      className={cn(
        "flex",
        // The opening message is already there on load; new ones slide in.
        mensaje.id !== MENSAJE_DE_APERTURA.id &&
          "motion-safe:animate-[subir_250ms_cubic-bezier(.2,.8,.2,1)]",
        propio ? "justify-end" : "justify-start"
      )}
    >
      <p
        className={cn(
          "max-w-[80%] rounded-burbuja px-3.5 py-2 text-cuerpo leading-snug whitespace-pre-wrap",
          propio ? "rounded-br-md bg-ink text-bg" : "rounded-bl-md bg-subtle"
        )}
      >
        {texto}
      </p>
    </li>
  )
}

/** The contact at the top of the thread, as in Messages. */
function Contacto() {
  return (
    <li className="flex flex-col items-center gap-2 pb-4 text-center">
      <Marca className="size-14 rounded-full text-xl" />
      <h1 className="text-cuerpo font-semibold">{ENTREVISTA.nombre}</h1>
    </li>
  )
}

export function ChatDelCelular({
  enLlamada,
  onLlamar,
  onVolverALlamada,
}: {
  enLlamada: boolean
  onLlamar: () => void
  onVolverALlamada: () => void
}) {
  const [{ messages, status, error }, setEstado] = useState<EstadoDelChat>({
    messages: [MENSAJE_DE_APERTURA],
    status: "ready",
  })
  const [conMotor, setConMotor] = useState(false)
  const acciones = useRef<AccionesDelChat>(null)
  // A message sent before the SDK loads waits here and goes out when it is ready.
  const pendiente = useRef<string>(null)
  // Motor reports its state before it takes the queued message, so that first report would
  // drop the bubble already on screen. While a message waits, reports are skipped.
  const alEstado = useCallback((nuevo: EstadoDelChat) => {
    if (!pendiente.current) setEstado(nuevo)
  }, [])
  const alListo = useCallback((listas: AccionesDelChat) => {
    acciones.current = listas
    if (pendiente.current) listas.enviar(pendiente.current)
    pendiente.current = null
  }, [])
  const [borrador, setBorrador] = useState("")
  const [escribiendoAca, setEscribiendoAca] = useState(false)

  const ocupado = status === "submitted" || status === "streaming"
  const ultimo = messages.at(-1)
  const escribiendo =
    status === "submitted" ||
    (status === "streaming" && ultimo?.role === "assistant" && !textoDe(ultimo))

  function enviar(texto: string) {
    const limpio = texto.trim()
    if (!limpio || ocupado) return
    setBorrador("")
    if (acciones.current) return acciones.current.enviar(limpio)
    pendiente.current = limpio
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

  return (
    <div className="relative h-full">
      {conMotor && <Motor onEstado={alEstado} onListo={alListo} />}
      <Desplazable nombre="Conversation" alFinal className="h-full">
        <ol
          aria-live="polite"
          className="flex flex-col gap-2 px-3 pt-20 pb-24 lg:pt-24"
        >
          <Contacto />
          {messages.map((m, i) => (
            // By position: the queued bubble becomes the SDK's message without replaying its entrance.
            <Burbuja key={i} mensaje={m} />
          ))}
          {escribiendo && <Escribiendo />}
          {error && (
            <li
              role="alert"
              className="flex items-center gap-2 px-1 text-ui text-red"
            >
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

      {/* No bar: only the call button, in glass over the conversation. */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-end gap-3 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] lg:pt-12">
        {enLlamada ? (
          <BotonDeVidrio
            material="tinted"
            size="lg"
            onClick={onVolverALlamada}
            icon={<Phone weight="fill" aria-hidden="true" />}
            iconPosition="start"
            className="pointer-events-auto bg-green text-white"
          >
            On call
          </BotonDeVidrio>
        ) : (
          <BotonDeVidrio
            size="lg"
            onClick={onLlamar}
            aria-label="Call"
            className="pointer-events-auto w-12 !px-0"
          >
            <Phone weight="fill" />
          </BotonDeVidrio>
        )}
      </header>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2.5 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-6">
        <form
          className="flex items-center"
          onSubmit={(e) => {
            e.preventDefault()
            enviar(borrador)
          }}
        >
          <Tarjeta className="pointer-events-auto flex h-12 min-w-0 flex-1 items-center rounded-full px-2">
            <Input
              value={borrador}
              onValueChange={setBorrador}
              onFocus={() => {
                setEscribiendoAca(true)
                setConMotor(true)
              }}
              onBlur={() => setEscribiendoAca(false)}
              placeholder="Message"
              aria-label="Message"
              autoComplete="off"
              enterKeyHint="send"
              data-variant="en-vidrio"
              className="flex-1"
            />
          </Tarjeta>
          {/* Shows up while typing: before that there is nothing to send. */}
          <div
            className={cn(
              "flex justify-end transition-[width,opacity] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
              escribiendoAca || borrador
                ? "w-14 opacity-100"
                : "pointer-events-none w-0 overflow-hidden opacity-0"
            )}
          >
            {/* Mounted while typing: the glass is not drawn while hidden. */}
            {(escribiendoAca || borrador) && (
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
        </form>
      </div>
    </div>
  )
}
