import type { Metadata } from "next"

import { Pagina } from "@/components/pagina"
import { PAGINAS } from "@/lib/paginas"

const RUTA = "/privacy"

export const metadata: Metadata = {
  title: PAGINAS[RUTA].titulo,
  description: PAGINAS[RUTA].descripcion,
  alternates: { canonical: RUTA },
}

export default function Page() {
  return <Pagina ruta={RUTA} />
}
