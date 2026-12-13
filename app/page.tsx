import { Demo } from "@/components/demo/demo"
import { EnlacesDelSitio } from "@/components/pagina"
import { MODELOS } from "@/lib/modelos"
import { PAGINAS } from "@/lib/paginas"
import { SITIO, URL_DEL_SITIO } from "@/lib/sitio"

const DATOS_ESTRUCTURADOS = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITIO.nombre,
  description: SITIO.descripcion,
  url: URL_DEL_SITIO.href,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  inLanguage: "en",
  isAccessibleForFree: true,
  provider: { "@type": "Organization", name: "Acme" },
}

export default function Page() {
  return (
    <Demo modeloVoz={MODELOS.voz} voz={MODELOS.vozNombre}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(DATOS_ESTRUCTURADOS).replace(/</g, "\\u003c"),
        }}
      />
      <div className="sr-only">
        <p>{SITIO.descripcion}</p>
        {PAGINAS["/about"].secciones[1].parrafos.map((texto) => (
          <p key={texto}>{texto}</p>
        ))}
      </div>
      <EnlacesDelSitio className="absolute right-8 bottom-6 hidden lg:block" />
    </Demo>
  )
}
