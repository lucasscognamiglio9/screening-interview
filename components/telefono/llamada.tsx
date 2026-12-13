"use client"

import { gateway } from "@ai-sdk/gateway"
import { experimental_useRealtime as useRealtime } from "@ai-sdk/react"
import type { UIMessage } from "ai"
import dynamic from "next/dynamic"
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"

import type { PersonaState } from "@/components/ai-elements/persona"
import { useDemo } from "@/components/demo/contexto"
import { instrucciones, type Turno } from "@/entrevista/entrevista"
import { minutosYSegundos } from "@/lib/formato"
import { textoDe } from "@/lib/mensajes"

type Fase = "conectando" | "escuchando" | "pensando" | "hablando"

const ETIQUETAS: Record<Fase, string> = {
  conectando: "Connecting…",
  escuchando: "Listening",
  pensando: "Thinking",
  hablando: "Speaking",
}

const PERSONA: Record<Fase, PersonaState> = {
  conectando: "thinking",
  escuchando: "listening",
  pensando: "thinking",
  hablando: "speaking",
}

const MUESTRAS_POR_SEGUNDO = 24_000
const NO_CONECTA = "Call failed. Try again in a moment."

/** How a call ended: what was said, and the line the thread shows where it happened. */
export type FinDeLlamada = { mensajes: UIMessage[]; aviso: string }

export type Llamada = ReturnType<typeof useLlamada>

function useLlamada({
  previo,
  onFin,
}: {
  previo: Turno[]
  onFin: (fin: FinDeLlamada) => void
}) {
  const { modeloVoz, voz } = useDemo()
  const [fase, setFase] = useState<Fase>("conectando")
  const [silenciado, setSilenciado] = useState(false)
  const [inicio, setInicio] = useState<number>()
  const microfono = useRef<MediaStream | null>(null)
  // connect() reports a failed setup through onError and resolves anyway.
  const falla = useRef<string>(null)
  const terminada = useRef(false)

  const modelo = useMemo(
    () => gateway.experimental_realtime(modeloVoz),
    [modeloVoz]
  )
  // The call picks up the interview where the chat left it.
  const [sessionConfig] = useState(() => ({
    instructions: instrucciones("voz", previo),
    voice: voz,
    turnDetection: { type: "server-vad" as const },
    inputAudioTranscription: {},
    outputAudioTranscription: {},
  }))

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
      // Closing races the socket shutdown; errors after hanging up change nothing.
      if (terminada.current) return
      console.error(error)
      falla.current =
        rt.status === "connected" ? "The call dropped." : NO_CONECTA
    },
  })

  const conectado = rt.status === "connected"
  const mensajes = rt.messages.filter((m) => textoDe(m))

  function terminar(aviso: string) {
    if (terminada.current) return
    terminada.current = true
    rt.stopAudioCapture()
    rt.stopPlayback()
    void rt.close()
    microfono.current?.getTracks().forEach((t) => t.stop())
    microfono.current = null
    onFin({ mensajes, aviso })
  }

  function colgar() {
    terminar(
      inicio === undefined || !conectado
        ? "Call cancelled"
        : `Call · ${minutosYSegundos(Date.now() - inicio)}`
    )
  }

  const caida = rt.status === "error"
  useEffect(() => {
    if (caida) terminar(falla.current ?? NO_CONECTA)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caida])

  async function iniciar() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      if (terminada.current) return stream.getTracks().forEach((t) => t.stop())
      microfono.current = stream
      await rt.connect()
      if (falla.current) return terminar(falla.current)
      rt.startAudioCapture(stream)
      rt.requestResponse()
      setInicio(Date.now())
      setFase("pensando")
    } catch (e) {
      console.error(e)
      terminar(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Allow microphone access to call."
          : NO_CONECTA
      )
    }
  }

  const marco = useRef(false)
  useEffect(() => {
    if (marco.current) return
    marco.current = true
    void iniciar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
    inicio,
    silenciado,
    momento,
    mensajes,
    estado: (silenciado ? "asleep" : PERSONA[momento]) as PersonaState,
    etiqueta: silenciado ? "Muted" : ETIQUETAS[momento],
    // Typing during the call goes into the same conversation, and the interviewer answers out loud.
    escribir: (texto: string) => conectado && rt.sendTextMessage(texto),
    colgar,
    silenciar,
  }
}

/**
 * One call. It dials on mount and hangs up through `colgar`; the screen around it comes
 * from `children`, so the chat stays on screen while the call runs.
 * The chat imports this module on the first call, so the realtime SDK stays out of the page load.
 */
export function SesionDeVoz({
  previo,
  onFin,
  children,
}: {
  previo: Turno[]
  onFin: (fin: FinDeLlamada) => void
  children: (llamada: Llamada) => ReactNode
}) {
  return children(useLlamada({ previo, onFin }))
}

export function Duracion({ inicio }: { inicio: number }) {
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

// The orb (Rive, ~400 KB) loads with the call.
const Persona = dynamic(
  () => import("@/components/ai-elements/persona").then((m) => m.Persona),
  {
    ssr: false,
    loading: () => <span className="size-28 rounded-full bg-subtle" />,
  }
)

/** The orb over the thread while on a call, with what it is doing. */
export function Orbe({ llamada }: { llamada: Llamada }) {
  return (
    <div className="flex shrink-0 flex-col items-center gap-2 pt-2 pb-3 motion-safe:animate-[aparecer_300ms_ease-out]">
      <Persona state={llamada.estado} variant="obsidian" className="size-28" />
      <p role="status" className="text-ui font-medium text-ink-2">
        {llamada.etiqueta}
      </p>
    </div>
  )
}
