import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: "Pendente" | "Aprovado" | "Rejeitado" | "Em análise" | "pendente" | "aprovado" | "rejeitado" | "em_analise"
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const map: Record<string, { bg: string; dot: string; text: string; label: string }> = {
    "Pendente": { bg: "bg-yellow-500/15", dot: "bg-yellow-400", text: "text-yellow-400", label: "Pendente" },
    "pendente": { bg: "bg-yellow-500/15", dot: "bg-yellow-400", text: "text-yellow-400", label: "Pendente" },
    "Aprovado": { bg: "bg-green-500/15", dot: "bg-green-400", text: "text-green-400", label: "Aprovado" },
    "aprovado": { bg: "bg-green-500/15", dot: "bg-green-400", text: "text-green-400", label: "Aprovado" },
    "Rejeitado": { bg: "bg-red-500/15", dot: "bg-red-400", text: "text-red-400", label: "Rejeitado" },
    "rejeitado": { bg: "bg-red-500/15", dot: "bg-red-400", text: "text-red-400", label: "Rejeitado" },
    "Em análise": { bg: "bg-blue-500/15", dot: "bg-blue-400", text: "text-blue-400", label: "Em análise" },
    "em_analise": { bg: "bg-blue-500/15", dot: "bg-blue-400", text: "text-blue-400", label: "Em análise" },
  }
  
  const c = map[status] || map["pendente"] // fallback para pendente se não encontrar
  
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs", c.bg, c.text, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", c.dot)} aria-hidden="true" />
      {c.label}
    </span>
  )
}
