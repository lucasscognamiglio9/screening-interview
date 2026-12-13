/** La URL pública del deploy: la de producción en Vercel, o la local en desarrollo. */
export const URL_DEL_SITIO = new URL(
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000"
)

export const SITIO = {
  nombre: "Screening interview",
  descripcion:
    "A five-question screening interview for Acme. Answer by chat or by phone call with a voice interviewer.",
} as const
