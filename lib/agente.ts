import { instrucciones } from "@/entrevista/entrevista"
import { modeloDeTexto } from "@/lib/modelos"

/** How the chat interviewer runs, shared by /api/chat and the evals so they can't drift. */
export const ajustesDelChat = () => ({
  model: modeloDeTexto(),
  instructions: instrucciones("chat"),
  maxOutputTokens: 400,
  reasoning: "minimal" as const,
})
