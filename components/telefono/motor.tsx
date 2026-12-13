"use client"

import { useChat } from "@ai-sdk/react"
import { useEffect } from "react"

import {
  MENSAJE_DE_APERTURA,
  type AccionesDelChat,
  type EstadoDelChat,
} from "@/lib/mensajes"

/**
 * The chat SDK, with no UI of its own. ChatDelCelular loads it when the field gets focus
 * or a message goes out, so `ai` stays out of the page load.
 */
export function Motor({
  onEstado,
  onListo,
}: {
  onEstado: (estado: EstadoDelChat) => void
  onListo: (acciones: AccionesDelChat) => void
}) {
  // The default transport posts to /api/chat.
  const { messages, status, error, sendMessage, regenerate, setMessages } =
    useChat({
      messages: [MENSAJE_DE_APERTURA],
    })

  // Order matters: ChatDelCelular skips this first report while a message waits for onListo.
  useEffect(
    () => onEstado({ messages, status, error }),
    [messages, status, error, onEstado]
  )
  useEffect(
    () =>
      onListo({
        enviar: (text) => void sendMessage({ text }),
        reintentar: () => void regenerate(),
        agregar: (nuevos) => setMessages((previos) => [...previos, ...nuevos]),
      }),
    [sendMessage, regenerate, setMessages, onListo]
  )

  return null
}
