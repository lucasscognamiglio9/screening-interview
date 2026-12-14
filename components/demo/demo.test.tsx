// @vitest-environment jsdom
import { render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, test } from "vitest"

import { ENTREVISTA } from "@/entrevista/entrevista"
import { Demo } from "./demo"

const agente = createAgent()

const saludo = ENTREVISTA.saludos[1]

test("the greeting is on screen from the first render, before the first question", () => {
  render(
    <Demo modeloVoz="spacexai/grok-voice-3.0" voz="carina" saludo={saludo} />
  )
  expect(
    screen.getByRole("heading", { level: 1, name: ENTREVISTA.nombre })
  ).toBeTruthy()
  expect(screen.getByText(saludo)).toBeTruthy()
  expect(screen.queryByLabelText("Typing")).toBeNull()
  expect(screen.queryByText(ENTREVISTA.preguntas[0])).toBeNull()
})

test("an agent finds and uses the phone controls", async () => {
  render(
    <Demo modeloVoz="spacexai/grok-voice-3.0" voz="carina" saludo={saludo} />
  )

  const componentes = agente
    .snapshot()
    .filter(
      (e) => !e.offPage && e.component !== "more" && e.component !== "closed"
    )
  for (const e of componentes)
    expect(e.label, `${e.component} ${e.ref} has no name`).toBeTruthy()
  const nombres = componentes.map((e) => e.label)
  for (const nombre of ["Message", "Call"])
    expect(nombres, `missing ${nombre}`).toContain(nombre)

  const escribir = await agente.act({
    steps: [{ ref: "Message", action: "setValue", args: ["Hi"] }],
  })
  expect(escribir.ok, escribir.error?.message).toBe(true)
  expect(
    screen.getByRole<HTMLButtonElement>("button", { name: "Send message" })
      .disabled
  ).toBe(false)
})
