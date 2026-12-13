import { ENTREVISTA } from "@/entrevista/entrevista"
import { cn } from "@/lib/cn"

export function Marca({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center bg-ink font-medium text-bg",
        className
      )}
    >
      {ENTREVISTA.nombre[0]}
    </span>
  )
}
