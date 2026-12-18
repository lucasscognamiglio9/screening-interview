import { ENTREVISTA } from "@/entrevista/entrevista"
import { SITIO, URL_DEL_SITIO } from "@/lib/sitio"

type Seccion = { titulo: string; parrafos: readonly string[] }

export type Pagina = {
  titulo: string
  descripcion: string
  secciones: readonly Seccion[]
}

/** Las páginas de texto del sitio. Cada una se sirve como HTML y como markdown. */
export const PAGINAS = {
  "/about": {
    titulo: "About",
    descripcion: `What the ${ENTREVISTA.nombre} is, who it is for and how it works.`,
    secciones: [
      {
        titulo: "What it is",
        parrafos: [
          `${SITIO.descripcion} It replaces the first screening call: the same ${ENTREVISTA.preguntas.length} questions for every candidate, asked in the same order, at whatever time suits the candidate.`,
          `The interview runs on behalf of ${ENTREVISTA.responsable} at ${ENTREVISTA.empresa}. The questions cover what the candidate has built with AI models, how they scope a vague request, which tools they actually use, how they work with non-technical people and what they learned when something broke.`,
        ],
      },
      {
        titulo: "How it works",
        parrafos: [
          "The page is a single phone screen. The interviewer opens the chat with a greeting, waits until the candidate is ready, then asks the questions one at a time. Each answer gets one short reaction and, if it was vague, at most one follow-up question asking for a concrete example.",
          "The phone button starts a voice call with the same interviewer and the same questions. It speaks first, so the candidate only has to listen and answer. Chat and call can be used on any phone or computer with a current browser; the call needs microphone access.",
          `The interviewer never grades or corrects an answer. After question ${ENTREVISTA.preguntas.length} it closes the interview and says ${ENTREVISTA.responsable} will be in touch.`,
        ],
      },
    ],
  },
  "/privacy": {
    titulo: "Privacy",
    descripcion: `What happens to the answers given in the ${ENTREVISTA.nombre}.`,
    secciones: [
      {
        titulo: "What this site keeps",
        parrafos: [
          "Nothing. The site has no accounts, no database, no cookies and no analytics. The conversation lives in the browser tab and is gone when the tab is closed or reloaded.",
          "The site runs on Vercel, which keeps standard request logs (time, path and status code) to operate the service. Those logs do not include the text of the answers.",
        ],
      },
      {
        titulo: "Who processes the answers",
        parrafos: [
          "Chat answers are sent to a Google Gemini model to write the next message. Voice calls stream the candidate's audio to an xAI Grok voice model through Vercel AI Gateway, which returns the interviewer's spoken replies. Each provider handles that data under its own terms.",
          "The microphone is only used while a call is open. Ending the call releases it, and the browser shows when it is in use.",
        ],
      },
    ],
  },
} as const satisfies Record<`/${string}`, Pagina>

export type RutaDePagina = keyof typeof PAGINAS

function markdownDePagina({ titulo, descripcion, secciones }: Pagina) {
  const cuerpo = secciones
    .map((s) => `## ${s.titulo}\n\n${s.parrafos.join("\n\n")}`)
    .join("\n\n")
  return `# ${titulo}\n\n> ${descripcion}\n\n${cuerpo}\n`
}

/** llms.txt (https://llmstxt.org) y la versión markdown de la portada. */
export function llmsTxt() {
  const enlaces = Object.entries(PAGINAS)
    .map(
      ([ruta, p]) =>
        `- [${p.titulo}](${new URL(ruta, URL_DEL_SITIO).href}): ${p.descripcion}`
    )
    .join("\n")
  return `# ${SITIO.nombre}

> ${SITIO.descripcion}

The page is a single phone screen. The interviewer opens the chat with a greeting, waits until the candidate is ready, then asks the questions one at a time. The phone button starts a voice call with the same interviewer, which speaks first. When the last answer is in, it closes the interview and says ${ENTREVISTA.responsable} will be in touch.

## When to use

- A candidate for a role at Acme was sent this link and wants to do the screening interview, by chat or by voice call.
- Someone wants to know which questions the interview asks before taking it.
- Not for job listings, applications or company information beyond this interview.

## Questions

${ENTREVISTA.preguntas.map((p, i) => `${i + 1}. ${p}`).join("\n")}

## For agents in the browser

The page controls are exposed through WebMCP (\`navigator.modelContext\`): an agent can read the state and use the same controls a person does. Any page on this site returns markdown when requested with \`Accept: text/markdown\`.

## Links

- [The interview](${URL_DEL_SITIO.href})
${enlaces}
`
}

export const MARKDOWN_NO_ENCONTRADA = `# Not found

> This page does not exist on the ${SITIO.nombre} site.

- [The interview](${URL_DEL_SITIO.href})
- [llms.txt](${new URL("/llms.txt", URL_DEL_SITIO).href})
`

/** El markdown de una ruta, o undefined si la ruta no existe. */
export function markdownDe(ruta: string) {
  if (ruta === "/") return llmsTxt()
  if (ruta in PAGINAS) return markdownDePagina(PAGINAS[ruta as RutaDePagina])
}
