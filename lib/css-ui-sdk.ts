import { globSync, readFileSync, writeFileSync } from "node:fs"
import postcss from "postcss"

// UI SDK ships one stylesheet for all of its ~50 components, and inlineCss puts it in the
// HTML three times. This keeps only the rules that can match a component the app imports.

const componentesImportados = (patrones: string[]) => {
  const nombres = new Set<string>()
  for (const archivo of patrones.flatMap((p) => globSync(p))) {
    for (const [, nombre] of readFileSync(archivo, "utf8").matchAll(
      /"@ui-sdk\/react\/([a-z-]+)"/g
    )) {
      nombres.add(nombre)
    }
  }
  return [...nombres]
}

const separarArgumentos = (lista: string) => {
  const partes: string[] = []
  let profundidad = 0
  let actual = ""
  for (const c of lista) {
    if (c === "(") profundidad++
    if (c === ")") profundidad--
    if (c === "," && profundidad === 0) {
      partes.push(actual)
      actual = ""
    } else actual += c
  }
  return [...partes, actual]
}

const puedeCoincidir = (
  selector: string,
  slotUsado: (slot: string) => boolean
): boolean => {
  let resto = ""
  let i = 0
  while (i < selector.length) {
    const pseudo = /^:(not|is|where|has)\(/.exec(selector.slice(i))
    if (!pseudo) {
      resto += selector[i++]
      continue
    }
    let profundidad = 1
    let fin = i + pseudo[0].length
    for (; profundidad; fin++) {
      if (selector[fin] === "(") profundidad++
      if (selector[fin] === ")") profundidad--
    }
    const lista = separarArgumentos(
      selector.slice(i + pseudo[0].length, fin - 1)
    )
    if (pseudo[1] !== "not" && !lista.some((s) => puedeCoincidir(s, slotUsado)))
      return false
    i = fin
  }
  return [...resto.matchAll(/\[data-slot="([^"]+)"\]/g)].every(([, slot]) =>
    slotUsado(slot)
  )
}

export function podarCssUiSdk({
  fuentes,
  salida,
}: {
  fuentes: string[]
  salida: string
}) {
  const usados = componentesImportados(fuentes)
  const slotUsado = (slot: string) =>
    usados.some((c) => slot === c || slot.startsWith(`${c}-`))
  const raiz = postcss.parse(
    readFileSync("node_modules/@ui-sdk/core/dist/web.css", "utf8")
  )
  raiz.walkRules((regla) => {
    const vivos = regla.selectors.filter((s) => puedeCoincidir(s, slotUsado))
    if (vivos.length) regla.selectors = vivos
    else regla.remove()
  })
  for (let quedanVacias = true; quedanVacias;) {
    quedanVacias = false
    raiz.walkAtRules((regla) => {
      if (regla.nodes?.length === 0) {
        regla.remove()
        quedanVacias = true
      }
    })
  }
  writeFileSync(salida, raiz.toString())
}
