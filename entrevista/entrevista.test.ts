import { expect, test } from "vitest"

import {
  ENTREVISTA,
  elegirSaludo,
  instrucciones,
  type Canal,
} from "./entrevista"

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

test("every greeting can come up, and each one asks if they are ready without asking question 1", () => {
  const n = ENTREVISTA.saludos.length
  const salidos = new Set(
    Array.from({ length: n }, (_, i) => elegirSaludo((i + 0.5) / n))
  )
  expect(salidos.size).toBe(n)
  expect(elegirSaludo(0.999999)).toBe(ENTREVISTA.saludos.at(-1))
  for (const saludo of ENTREVISTA.saludos) {
    expect(saludo).toMatch(/\?|ready/i)
    expect(saludo).not.toContain(ENTREVISTA.preguntas[0])
    expect(saludo).not.toMatch(/[—–]/)
  }
})

test("a call before any reply says the greeting the chat already showed", () => {
  const saludo = ENTREVISTA.saludos[2]
  const prompt = instrucciones("voz", [{ quien: "interviewer", texto: saludo }])
  expect(prompt).toContain(`Say exactly: "${saludo}"`)
})

test("a call with no chat at all opens with one of the greetings", () => {
  const prompt = instrucciones("voz")
  expect(ENTREVISTA.saludos.some((s) => prompt.includes(s))).toBe(true)
})

test("a call after chat turns picks up the transcript instead of greeting again", () => {
  const prompt = instrucciones("voz", [
    { quien: "interviewer", texto: ENTREVISTA.preguntas[0] },
    { quien: "candidate", texto: "I build Next.js apps." },
  ])
  expect(prompt).toContain("Candidate: I build Next.js apps.")
  expect(prompt).not.toContain("Say exactly")
})

test("voice-only situations stay out of the chat prompt", () => {
  expect(instrucciones("voz")).toContain("you didn't catch what they said")
  expect(instrucciones("chat")).not.toContain("you didn't catch what they said")
})

test("the chat prompt forbids markdown and the voice prompt does not mention it", () => {
  expect(instrucciones("chat")).toMatch(/no headings.*markdown/i)
  expect(instrucciones("voz")).not.toMatch(/markdown/i)
})
