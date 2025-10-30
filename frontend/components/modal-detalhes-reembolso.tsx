import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import { X } from "lucide-react"
import type { Reembolso } from "@/lib/api/reembolsos"

interface ModalDetalhesReembolsoProps {
  reembolso: Reembolso | null
  isOpen: boolean
  onClose: () => void
  onAprovar?: (id: number) => void
  onRejeitar?: (id: number) => void
}

export function ModalDetalhesReembolso({
  reembolso,
  isOpen,
  onClose,
  onAprovar,
  onRejeitar
}: ModalDetalhesReembolsoProps) {
  if (!reembolso) return null

  const formatarData = (dataString: string) => {
    return new Date(dataString).toLocaleDateString("pt-BR")
  }

  const formatarValor = (valor: number) => {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-black border-gray-800">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-white">
                Reembolso #{reembolso.id}
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Detalhes da solicitação de reembolso
              </DialogDescription>
            </div>
            <StatusBadge status={reembolso.status} />
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informações principais */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-300">Colaborador</label>
              <p className="text-white mt-1">{((reembolso.tipo ?? 'membro').charAt(0).toUpperCase() + (reembolso.tipo ?? 'membro').slice(1))}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Nome</label>
              <p className="text-white mt-1">{reembolso.membro}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Data da Despesa</label>
              <p className="text-white mt-1">{formatarData(reembolso.dataDespesa)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Categoria</label>
              <p className="text-white mt-1 capitalize">{reembolso.categoria}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Valor</label>
              <p className="text-white mt-1 font-semibold">{formatarValor(reembolso.valor)}</p>
            </div>
          </div>

          {/* Descrição */}
          <div>
            <label className="text-sm font-medium text-gray-300">Descrição</label>
            <p className="text-white mt-1 bg-gray-950 p-3 rounded border border-gray-800">
              {reembolso.descricao}
            </p>
          </div>

          {/* Justificativa */}
          {reembolso.justificativa && (
            <div>
              <label className="text-sm font-medium text-gray-300">Justificativa Comercial</label>
              <p className="text-white mt-1 bg-gray-950 p-3 rounded border border-gray-800">
                {reembolso.justificativa}
              </p>
            </div>
          )}

          {/* Anexos */}
          {reembolso.anexos && reembolso.anexos.length > 0 && (
            <div>
              <label className="text-sm font-medium text-gray-300">Anexos</label>
              <div className="mt-2 space-y-2">
                {reembolso.anexos.map((anexo, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-950 p-2 rounded border border-gray-800">
                    <span className="text-white text-sm">{anexo}</span>
                    <Button size="sm" variant="outline" className="border-gray-700 text-gray-300">
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Informações de sistema */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-800">
            <div>
              <label className="text-sm font-medium text-gray-300">Criado em</label>
              <p className="text-gray-400 text-sm mt-1">{formatarData(reembolso.criadoEm)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Atualizado em</label>
              <p className="text-gray-400 text-sm mt-1">{formatarData(reembolso.atualizadoEm)}</p>
            </div>
          </div>

          {/* Ações */}
          {reembolso.status === "pendente" && (onAprovar || onRejeitar) && (
            <div className="flex gap-3 pt-4 border-t border-gray-800">
              {onAprovar && (
                <Button 
                  onClick={() => onAprovar(reembolso.id)}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Aprovar
                </Button>
              )}
              {onRejeitar && (
                <Button 
                  onClick={() => onRejeitar(reembolso.id)}
                  variant="outline"
                  className="border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
                >
                  Rejeitar
                </Button>
              )}
              <Button 
                onClick={onClose}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Fechar
              </Button>
            </div>
          )}

          {reembolso.status !== "pendente" && (
            <div className="flex justify-end pt-4 border-t border-gray-800">
              <Button 
                onClick={onClose}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Fechar
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}