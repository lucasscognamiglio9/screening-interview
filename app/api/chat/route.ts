import { convertToModelMessages, streamText, type UIMessage } from "ai"

import { instrucciones } from "@/entrevista/entrevista"
import { modeloDeTexto } from "@/lib/modelos"

const MAX_MENSAJES = 40
const MAX_CARACTERES = 2_000

export const maxDuration = 30

export async function POST(request: Request) {
  const cuerpo = (await request.json().catch(() => null)) as {
    messages?: UIMessage[]
  } | null
  const mensajes = Array.isArray(cuerpo?.messages)
    ? cuerpo.messages.slice(-MAX_MENSAJES)
    : []
  const largo = JSON.stringify(mensajes.at(-1) ?? "").length
  if (!mensajes.length || largo > MAX_CARACTERES * 4)
    return Response.json({ error: "Invalid message" }, { status: 400 })

  const resultado = streamText({
    model: modeloDeTexto(),
    instructions: instrucciones("chat"),
    messages: await convertToModelMessages(mensajes),
    maxOutputTokens: 400,
    reasoning: "minimal",
  })

  return resultado.toUIMessageStreamResponse()
}
