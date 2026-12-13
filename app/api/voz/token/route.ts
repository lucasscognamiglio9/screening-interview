import { gateway } from "@ai-sdk/gateway"

import { MODELOS } from "@/lib/modelos"

export async function POST() {
  try {
    const { token, url } = await gateway.experimental_realtime.getToken({
      model: MODELOS.voz,
    })
    return Response.json({ token, url })
  } catch (error) {
    console.error("Could not create the voice session", error)
    return Response.json(
      { error: "Could not create the voice session" },
      { status: 503 }
    )
  }
}
