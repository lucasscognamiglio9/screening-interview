"use client"

import { Chat } from "@ai-sdk/react"
import { registerTools } from "@ui-sdk/react/agent"
import { DefaultChatTransport, type UIMessage } from "ai"
import { createContext, use, useEffect, useState } from "react"

import { APERTURA } from "@/entrevista/entrevista"
import { agente } from "./agente"

type Demo = {
  chat: Chat<UIMessage>
  modeloVoz: string
  voz: string
}

const Contexto = createContext<Demo | null>(null)

export function useDemo() {
  const demo = use(Contexto)
  if (!demo) throw new Error("useDemo va dentro de <ProveedorDemo>")
  return demo
}

const crearChat = () =>
  new Chat<UIMessage>({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    messages: [
      {
        id: "apertura",
        role: "assistant",
        parts: [{ type: "text", text: APERTURA }],
      },
    ],
  })

export function ProveedorDemo({
  children,
  modeloVoz,
  voz,
}: {
  children: React.ReactNode
  modeloVoz: string
  voz: string
}) {
  const [chat] = useState(crearChat)

  useEffect(() => registerTools(agente, { allow: () => true }), [])

  return <Contexto value={{ chat, modeloVoz, voz }}>{children}</Contexto>
}
