import type { ChatStatus, UIMessage } from "ai"

export const textoDe = (m: UIMessage) =>
  m.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join("")
    .trim()

export const ID_DEL_SALUDO = "saludo"

/** The interviewer's first message, already on screen when the page loads. */
export const mensajeDeSaludo = (texto: string): UIMessage => ({
  id: ID_DEL_SALUDO,
  role: "assistant",
  parts: [{ type: "text", text: texto }],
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
