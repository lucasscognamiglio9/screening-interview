import type { MetadataRoute } from "next"

import { PAGINAS } from "@/lib/paginas"
import { URL_DEL_SITIO } from "@/lib/sitio"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: URL_DEL_SITIO.href, changeFrequency: "weekly", priority: 1 },
    ...Object.keys(PAGINAS).map((ruta) => ({
      url: new URL(ruta, URL_DEL_SITIO).href,
      priority: 0.6,
    })),
    { url: new URL("/llms.txt", URL_DEL_SITIO).href, priority: 0.5 },
  ]
}
