import type { ChatStatus, UIMessage } from "ai"

import { elegirSaludo } from "@/entrevista/entrevista"

export const textoDe = (m: UIMessage) =>
  m.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join("")
    .trim()

/** The interviewer's first message, a different greeting on each visit. */
export const saludoNuevo = (): UIMessage => ({
  id: "saludo",
  role: "assistant",
  parts: [{ type: "text", text: elegirSaludo() }],
})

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
