import { createColorScheme, createLocalStorage } from "@ui-sdk/core"

export const esquema = createColorScheme({
  defaultValue: "system",
  global: true,
  storage: createLocalStorage("screening-interview:esquema"),
})
