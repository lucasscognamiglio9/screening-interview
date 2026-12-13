import type { UIMessage } from "ai"

export const textoDe = (m: UIMessage) =>
  m.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join("")
    .trim()
