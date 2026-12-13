import Link from "next/link"

import { Marca } from "@/components/marca"
import { ENTREVISTA } from "@/entrevista/entrevista"
import { PAGINAS, type RutaDePagina } from "@/lib/paginas"

const FOCO =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-ring-border)"
const ENLACE = `${FOCO} underline decoration-line underline-offset-4 transition-[color,text-decoration-color] duration-150 hover:text-ink hover:decoration-ink`

/** Los enlaces a las páginas de texto, con el pie de cada una y de la portada en escritorio. */
export function EnlacesDelSitio({ className }: { className?: string }) {
  return (
    <nav aria-label="Site" className={className}>
      <ul className="flex gap-5 text-ui text-ink-2">
        {Object.entries(PAGINAS).map(([ruta, p]) => (
          <li key={ruta}>
            <Link
              href={ruta}
              className={`inline-flex min-h-11 items-center ${ENLACE}`}
            >
              {p.titulo}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function Pagina({ ruta }: { ruta: RutaDePagina }) {
  const { titulo, descripcion, secciones } = PAGINAS[ruta]
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col gap-10 px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <header>
        <Link
          href="/"
          className={`inline-flex min-h-11 items-center gap-2.5 text-cuerpo font-medium no-underline ${FOCO}`}
        >
          <Marca className="size-7 rounded-full text-ui" />
          {ENTREVISTA.nombre}
        </Link>
      </header>
      <main className="flex flex-col gap-8">
        <hgroup className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            {titulo}
          </h1>
          <p className="text-destacado text-pretty text-ink-2">{descripcion}</p>
        </hgroup>
        {secciones.map((s) => (
          <section key={s.titulo} className="flex flex-col gap-3">
            <h2 className="text-destacado font-semibold">{s.titulo}</h2>
            {s.parrafos.map((texto) => (
              <p key={texto} className="text-cuerpo text-pretty">
                {texto}
              </p>
            ))}
          </section>
        ))}
      </main>
      <footer className="mt-auto flex items-center justify-between gap-4 border-t pt-6">
        <Link
          href="/"
          className={`inline-flex min-h-11 items-center text-ui text-ink-2 ${ENLACE}`}
        >
          Take the interview
        </Link>
        <EnlacesDelSitio />
      </footer>
    </div>
  )
}
