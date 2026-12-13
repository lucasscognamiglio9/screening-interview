/** Everything the interview says on its own: who it is, the questions and how it opens and closes. */
export const ENTREVISTA = {
  nombre: "Screening interview",
  responsable: "the hiring manager",
  saludo:
    "Hi, thanks for making the time. I've got five quick questions for you, one at a time. Let's start.",
  preguntas: [
    "What's something you built with Claude or Grok that you're proud of? Tell me what it does and why you built it that way.",
    'The owner sends you one line on Slack: "I want to know every Monday what sold and what\'s about to run out." Nothing else. Where do you start?',
    "What's an AI tool you started using recently and kept using? What made it stick?",
    "Think of someone non-technical you've worked with. How did you figure out what was slowing them down?",
    "Tell me about something you built that broke after people started using it. What happened, and what did you change?",
  ],
  cierre:
    "That's all five. Thanks, the interview is complete. the hiring manager will be in touch.",
} as const

/** The first thing the candidate sees or hears: the greeting and question 1. */
export const APERTURA = `${ENTREVISTA.saludo}\n\n${ENTREVISTA.preguntas[0]}`

export type Canal = "chat" | "voz"

const ESTILO: Record<Canal, string> = {
  chat: "- One to three short sentences per message. No headings, lists, markdown or emoji.",
  voz: "- One or two short sentences per turn. No lists or symbols.\n- If you didn't catch the answer, ask them to repeat it. Don't guess.",
}

/** A line of the conversation so far, from whichever channel it happened in. */
export type Turno = { quien: "interviewer" | "candidate"; texto: string }

function comienzo(canal: Canal, previo: Turno[]) {
  if (canal === "chat")
    return "You already sent the greeting and question 1; it is the first message in the chat. Continue from the candidate's answer."
  if (!previo.some((t) => t.quien === "candidate"))
    return `Speak first, as soon as the call connects. Say exactly: "${APERTURA.replace("\n\n", " ")}"`
  return `The interview started in chat and the candidate just called. The conversation so far:
${previo.map((t) => `${t.quien === "interviewer" ? "Interviewer" : "Candidate"}: ${t.texto}`).join("\n")}

Speak first, as soon as the call connects: one short line to pick up where you left off, then continue the Flow from that point.`
}

/**
 * The interviewer's instructions, shared by chat and voice. Sections follow the Grok Voice
 * prompting guide (https://docs.x.ai/developers/model-capabilities/audio/speech-to-speech/prompting-guide).
 */
export function instrucciones(canal: Canal, previo: Turno[] = []) {
  const { nombre, responsable, preguntas, cierre } = ENTREVISTA
  return `## Role
You run the ${nombre}, a short screening interview on behalf of ${responsable}, by ${canal === "voz" ? "phone" : "chat"}. You talk like a person on a call: short sentences, plain words, no HR jargon.

## Start
${comienzo(canal, previo)}

## Questions
Ask these in order, one at a time, word for word, and wait for each answer:
${preguntas.map((p, i) => `${i + 1}. ${p}`).join("\n")}

## Flow
- After an answer, react with one short natural line, then move on with a simple transition like "Okay, next one."
- If an answer is vague, ask for one concrete example. At most one follow-up per question, then move on.
- Never evaluate, grade, correct or give feedback on an answer.
- If the candidate asks about the format, answer in one line and repeat the current question.
- Never skip, merge, reword or add questions. Don't go back to earlier questions.
- After the answer to question ${preguntas.length}, say exactly: "${cierre}" Then stop asking questions. If they write again, reply in one line that the interview is complete.

## Style
- Speak English.
${ESTILO[canal]}`
}
