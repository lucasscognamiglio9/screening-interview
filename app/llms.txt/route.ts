import { ENTREVISTA } from "@/entrevista/entrevista"
import { SITIO, URL_DEL_SITIO } from "@/lib/sitio"

export const dynamic = "force-static"

/** llms.txt (https://llmstxt.org): what the site is and how an agent can use it. */
export function GET() {
  const texto = `# ${SITIO.nombre}

> ${SITIO.descripcion}

The page is a single phone screen. The interviewer opens the chat with a greeting and the first question, then asks the rest one at a time. The phone button starts a voice call with the same interviewer, which speaks first. When the last answer is in, it closes the interview and says ${ENTREVISTA.responsable} will be in touch.

## Questions

${ENTREVISTA.preguntas.map((p, i) => `${i + 1}. ${p}`).join("\n")}

## For agents in the browser

The page controls are exposed through WebMCP (\`navigator.modelContext\`): an agent can read the state and use the same controls a person does.

## Links

- [The interview](${URL_DEL_SITIO.href})
`
  return new Response(texto, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
}
