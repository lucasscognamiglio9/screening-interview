import { createCn } from "cn/engine"

import tables from "./cn-tables"

/**
 * `cn` sobre tablas que `withCn` (next.config.ts) compila en el build a partir de las clases
 * del proyecto y los tokens de app/globals.css, como `text-cuerpo` o `rounded-burbuja`.
 */
export const cn = createCn(tables)
