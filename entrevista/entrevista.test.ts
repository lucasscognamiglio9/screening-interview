import { expect, test } from "vitest"

import { APERTURA, ENTREVISTA, instrucciones, type Canal } from "./entrevista"

test.each<Canal>(["chat", "voz"])(
  "the %s prompt asks every question verbatim, in order, then closes",
  (canal) => {
    const prompt = instrucciones(canal)
    const posiciones = ENTREVISTA.preguntas.map((p) => prompt.indexOf(p))
    expect(posiciones.every((i) => i >= 0)).toBe(true)
    expect(posiciones).toEqual([...posiciones].sort((a, b) => a - b))
    expect(prompt).toContain(ENTREVISTA.cierre)
  }
)

test("the voice interviewer opens with the same greeting and question 1 as the chat", () => {
  expect(APERTURA.startsWith(ENTREVISTA.saludo)).toBe(true)
  expect(APERTURA.endsWith(ENTREVISTA.preguntas[0])).toBe(true)
  expect(instrucciones("voz")).toContain(
    `${ENTREVISTA.saludo} ${ENTREVISTA.preguntas[0]}`
  )
})

test("a call after chat turns picks up the transcript instead of greeting again", () => {
  const prompt = instrucciones("voz", [
    { quien: "interviewer", texto: ENTREVISTA.preguntas[0] },
    { quien: "candidate", texto: "I build Next.js apps." },
  ])
  expect(prompt).toContain("Candidate: I build Next.js apps.")
  expect(prompt).not.toContain("Say exactly")
})
