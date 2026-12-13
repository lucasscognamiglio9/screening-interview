import type { ChatStatus, UIMessage } from "ai"

import { APERTURA } from "@/entrevista/entrevista"

export const textoDe = (m: UIMessage) =>
  m.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join("")
    .trim()

/** The interviewer's first message, shown before the chat SDK loads. */
export const MENSAJE_DE_APERTURA: UIMessage = {
  id: "apertura",
  role: "assistant",
  parts: [{ type: "text", text: APERTURA }],
}

/** What the conversation shows, whether the chat SDK has loaded or not. */
export type EstadoDelChat = {
  messages: UIMessage[]
  status: ChatStatus
  error?: Error
}

export type AccionesDelChat = {
  enviar: (texto: string) => void
  reintentar: () => void
  /** Adds turns that happened elsewhere (the call) so the chat continues after them. */
  agregar: (mensajes: UIMessage[]) => void
}
