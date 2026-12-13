"use client"

import { gateway } from "@ai-sdk/gateway"
import { experimental_useRealtime as useRealtime } from "@ai-sdk/react"
import {
  ChatCircle,
  MicrophoneSlash,
  Phone,
  PhoneDisconnect,
} from "@phosphor-icons/react"
import { cn } from "@/lib/cn"
import dynamic from "next/dynamic"
import { useEffect, useMemo, useRef, useState } from "react"

import type { PersonaState } from "@/components/ai-elements/persona"
import { useDemo } from "@/components/demo/contexto"
import { BotonDeVidrio, Tarjeta } from "@/components/vidrio"
import { instrucciones } from "@/entrevista/entrevista"
import { minutosYSegundos } from "@/lib/formato"
import { textoDe } from "@/lib/mensajes"

type Fase = "conectando" | "escuchando" | "pensando" | "hablando"

const ETIQUETAS: Record<Fase, string> = {
  conectando: "Connecting…",
  escuchando: "Listening",
  pensando: "Thinking",
  hablando: "Speaking",
}

const MUESTRAS_POR_SEGUNDO = 24_000

type Llamada = ReturnType<typeof useLlamada>

function useLlamada({ onTerminar }: { onTerminar: () => void }) {
  const { modeloVoz, voz } = useDemo()
  const [fase, setFase] = useState<Fase>("conectando")
  const [silenciado, setSilenciado] = useState(false)
  const [inicio, setInicio] = useState<number>()
  const [falla, setFalla] = useState<string>()
  const microfono = useRef<MediaStream | null>(null)
  // connect() reports a failed setup through onError and resolves anyway.
  const conError = useRef(false)

  const enLlamada = inicio !== undefined

  const modelo = useMemo(
    () => gateway.experimental_realtime(modeloVoz),
    [modeloVoz]
  )
  const sessionConfig = useMemo(
    () => ({
      instructions: instrucciones("voz"),
      voice: voz,
      turnDetection: { type: "server-vad" as const },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    }),
    [voz]
  )

  const rt = useRealtime({
    model: modelo,
    api: { token: "/api/voz/token" },
    sessionConfig,
    sampleRate: MUESTRAS_POR_SEGUNDO,
    onEvent: (evento) => {
      if (evento.type === "speech-started") setFase("escuchando")
      else if (evento.type === "speech-stopped") setFase("pensando")
      else if (evento.type === "audio-delta") setFase("hablando")
      else if (evento.type === "response-done") setFase("escuchando")
    },
    onError: (error) => {
      conError.current = true
      console.error(error)
      setFalla(
        rt.status === "connected"
          ? "The call dropped."
          : "Couldn't reach the interviewer."
      )
    },
  })

  const conectado = rt.status === "connected"
  const fallo = rt.status === "error" && enLlamada
  useEffect(() => {
    if (fallo) cortar({ volver: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallo])

  const mensajes = rt.messages

  async function iniciar() {
    if (enLlamada) return
    setFalla(undefined)
    conError.current = false
    setFase("conectando")
    setInicio(Date.now())
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      microfono.current = stream
      await rt.connect()
      if (conError.current) return
      rt.startAudioCapture(stream)
      // The interviewer speaks first: greeting and question 1.
      rt.requestResponse()
      setFase("pensando")
    } catch (e) {
      console.error(e)
      setFalla(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Allow microphone access to start the call."
          : "Couldn't reach the interviewer."
      )
      cortar({ volver: false })
    }
  }

  function cortar({ volver = true }: { volver?: boolean } = {}) {
    rt.stopAudioCapture()
    rt.stopPlayback()
    void rt.close()
    microfono.current?.getTracks().forEach((t) => t.stop())
    microfono.current = null
    setSilenciado(false)
    setInicio(undefined)
    if (volver) onTerminar()
  }

  function silenciar(silencio: boolean) {
    const pista = microfono.current?.getAudioTracks()[0]
    if (!pista) return
    pista.enabled = !silencio
    setSilenciado(silencio)
  }

  const momento: Fase = !conectado
    ? "conectando"
    : rt.isPlaying
      ? "hablando"
      : fase

  return {
    enLlamada,
    conectado,
    inicio,
    falla,
    silenciado,
    momento,
    mensajes,
    iniciar,
    cortar,
    silenciar,
  }
}

function Duracion({ inicio }: { inicio: number }) {
  const [ahora, setAhora] = useState(inicio)
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 500)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="tabular-nums">
      {minutosYSegundos(Math.max(0, ahora - inicio))}
    </span>
  )
}

// The orb (Rive, ~400 KB) loads only when the call opens.
const Persona = dynamic(
  () => import("@/components/ai-elements/persona").then((m) => m.Persona),
  {
    ssr: false,
    loading: () => <span className="size-56 rounded-full bg-subtle" />,
  }
)

const PERSONA: Record<Fase, PersonaState> = {
  conectando: "thinking",
  escuchando: "listening",
  pensando: "thinking",
  hablando: "speaking",
}

/** A call button with its name below, as in the iPhone Phone app. */
function Control({
  texto,
  children,
}: {
  texto: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      {children}
      <span aria-hidden="true" className="text-xs text-ink-2">
        {texto}
      </span>
    </div>
  )
}

function PantallaLlamada({
  llamada,
  onChat,
  onLlamar,
}: {
  llamada: Llamada
  onChat: () => void
  onLlamar: () => void
}) {
  const { voz } = useDemo()
  const [desde] = useState(() => Date.now())
  const {
    enLlamada,
    inicio,
    falla,
    silenciado,
    momento,
    mensajes,
    cortar,
    silenciar,
  } = llamada

  const ultimo = mensajes.findLast((m) => textoDe(m))
  const estado: PersonaState = !enLlamada
    ? "idle"
    : silenciado
      ? "asleep"
      : PERSONA[momento]

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-bg">
      <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] lg:pt-14">
        <Tarjeta className="flex h-8 items-center gap-2 rounded-full px-3 text-xs font-medium">
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              enLlamada ? "bg-green motion-safe:animate-pulse" : "bg-red"
            )}
          />
          {enLlamada && inicio ? <Duracion inicio={inicio} /> : "Call ended"}
        </Tarjeta>
        <Tarjeta className="flex h-8 items-center rounded-full px-3 text-xs capitalize">
          <span className="text-ink-2">Voice {voz}</span>
        </Tarjeta>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        <Persona state={estado} variant="obsidian" className="size-56" />
        <div className="flex min-h-28 flex-col items-center gap-2 text-center">
          <p role="status" className="text-sm font-medium text-ink-2">
            {falla ?? (enLlamada ? ETIQUETAS[momento] : "")}
          </p>
          <p
            aria-live="polite"
            key={ultimo?.id ?? desde}
            className="line-clamp-3 max-w-72 text-destacado leading-snug text-pretty motion-safe:animate-[aparecer_300ms_ease-out]"
          >
            {ultimo
              ? textoDe(ultimo)
              : enLlamada
                ? "Speak whenever you're ready."
                : ""}
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label={enLlamada ? "Call controls" : "After the call"}
        className="flex justify-center gap-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:pb-8"
      >
        {enLlamada ? (
          <>
            <Control texto="Mute">
              <BotonDeVidrio
                size="xl"
                material="tinted"
                aria-label="Mute"
                aria-pressed={silenciado}
                onClick={() => silenciar(!silenciado)}
                className={cn(
                  "w-16 !px-0",
                  silenciado ? "bg-ink text-bg" : "bg-subtle text-ink"
                )}
              >
                <MicrophoneSlash weight="fill" className="!size-7" />
              </BotonDeVidrio>
            </Control>
            <Control texto="Chat">
              <BotonDeVidrio
                size="xl"
                material="tinted"
                aria-label="Show chat"
                onClick={onChat}
                className="w-16 bg-subtle !px-0 text-ink"
              >
                <ChatCircle weight="fill" className="!size-7" />
              </BotonDeVidrio>
            </Control>
            <Control texto="End">
              <BotonDeVidrio
                size="xl"
                material="tinted"
                aria-label="End call"
                onClick={() => cortar()}
                className="w-16 bg-colgar !px-0 text-white"
              >
                <PhoneDisconnect weight="fill" className="!size-8" />
              </BotonDeVidrio>
            </Control>
          </>
        ) : (
          <>
            <Control texto="Chat">
              <BotonDeVidrio
                size="xl"
                material="tinted"
                aria-label="Back to chat"
                onClick={onChat}
                className="w-16 bg-subtle !px-0 text-ink"
              >
                <ChatCircle weight="fill" className="!size-7" />
              </BotonDeVidrio>
            </Control>
            <Control texto="Call">
              <BotonDeVidrio
                size="xl"
                material="tinted"
                aria-label="Call again"
                onClick={onLlamar}
                className="w-16 bg-llamar !px-0 text-white"
              >
                <Phone weight="fill" className="!size-7" />
              </BotonDeVidrio>
            </Control>
          </>
        )}
      </div>
    </div>
  )
}

/**
 * One call: it dials on mount and keeps the session while the chat is in front.
 * Telefono loads this module on the first call, so the realtime SDK stays out of the page load.
 */
export function Llamada({
  onChat,
  onLlamar,
  onTerminar,
  onEnLlamada,
}: {
  onChat: () => void
  onLlamar: () => void
  onTerminar: () => void
  onEnLlamada: (enLlamada: boolean) => void
}) {
  const llamada = useLlamada({ onTerminar })
  const marco = useRef(false)
  useEffect(() => {
    if (marco.current) return
    marco.current = true
    void llamada.iniciar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(
    () => onEnLlamada(llamada.enLlamada),
    [llamada.enLlamada, onEnLlamada]
  )

  return (
    <PantallaLlamada llamada={llamada} onChat={onChat} onLlamar={onLlamar} />
  )
}
