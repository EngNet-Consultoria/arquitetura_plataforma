import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Venda } from "@/lib/api/vendas"

interface ModalDetalhesVendaProps {
  venda: Venda | null
  isOpen: boolean
  onClose: () => void
  onFinalizar?: (id: string) => void
  onCancelar?: (id: string) => void
}

function fmtBRL(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function parseDateLocal(dateStr: string) {
  const m = /^\d{4}-\d{2}-\d{2}$/.exec(dateStr)
  if (m) {
    const [y, mth, d] = dateStr.split('-').map(Number)
    return new Date(y, (mth - 1), d)
  }
  return new Date(dateStr)
}

function formatDate(dateStr?: string) {
  if (!dateStr) return "—"
  return parseDateLocal(dateStr).toLocaleDateString("pt-BR")
}

function formatDateTime(dateStr?: string) {
  if (!dateStr) return "—"
  return new Date(dateStr).toLocaleString("pt-BR")
}

function StatusPill({ status }: { status: Venda["status"] }) {
  const map: Record<string, { bg: string; dot: string; text: string; label: string }> = {
    ativa: { bg: "bg-yellow-500/15", dot: "bg-yellow-400", text: "text-yellow-400", label: "Ativa" },
    finalizada: { bg: "bg-green-500/15", dot: "bg-green-400", text: "text-green-400", label: "Finalizada" },
    cancelada: { bg: "bg-red-500/15", dot: "bg-red-400", text: "text-red-400", label: "Cancelada" },
  }
  const c = map[status] ?? map.ativa
  return (
    <span className={["inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs", c.bg, c.text].join(" ")}>
      <span className={["h-1.5 w-1.5 rounded-full", c.dot].join(" ")} aria-hidden="true" />
      {c.label}
    </span>
  )
}

export function ModalDetalhesVenda({ venda, isOpen, onClose, onFinalizar, onCancelar }: ModalDetalhesVendaProps) {
  if (!venda) return null

  const total = venda.valorTotal ?? venda.valorUnitario * (venda.quantidade ?? 1)

  const podeAgir = venda.status === "ativa" && (onFinalizar || onCancelar)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-black border-gray-800">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-white">Venda #{venda.id}</DialogTitle>
              <DialogDescription className="text-gray-400">Detalhes da venda</DialogDescription>
            </div>
            <StatusPill status={venda.status} />
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informações principais */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-300">Cliente</label>
              <p className="text-white mt-1">{venda.cliente}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Data da Venda</label>
              <p className="text-white mt-1">{formatDate(venda.dataVenda)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Vendedor</label>
              <p className="text-white mt-1">{venda.vendedor}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Forma de Pagamento</label>
              <p className="text-white mt-1 capitalize">{venda.formaPagamento}</p>
            </div>
          </div>

          {/* Produto */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-300">Software</label>
              <p className="text-white mt-1">{venda.software}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Categoria</label>
              <p className="text-white mt-1 capitalize">{venda.categoria}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Quantidade</label>
              <p className="text-white mt-1">{venda.quantidade}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Valor Unitário</label>
              <p className="text-white mt-1 font-semibold">{fmtBRL(venda.valorUnitario)}</p>
            </div>
          </div>

          {/* Total */}
          <div>
            <label className="text-sm font-medium text-gray-300">Valor Total</label>
            <p className="text-white mt-1 bg-gray-950 p-3 rounded border border-gray-800 font-semibold">{fmtBRL(total)}</p>
          </div>

          {/* Observações */}
          {venda.observacoes && (
            <div>
              <label className="text-sm font-medium text-gray-300">Observações</label>
              <p className="text-white mt-1 bg-gray-950 p-3 rounded border border-gray-800">{venda.observacoes}</p>
            </div>
          )}

          {/* Detalhes do Parcelamento */}
          {venda.parcelas && venda.parcelas.length > 0 && (
            <div>
              <h4 className="font-semibold text-white mb-2">Detalhes do Parcelamento</h4>
              <div className="space-y-2">
                {venda.parcelas.sort((a, b) => a.numeroParcela - b.numeroParcela).map((p) => (
                  <div key={p.id} className="flex justify-between items-center p-2 bg-gray-800 rounded-md">
                    <span className="text-sm text-gray-300">Parcela {p.numeroParcela} | Venc: {formatDate(p.dataVencimento)}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{fmtBRL(p.valor)}</span>
                      <Badge className={p.status === 'pago' ? 'bg-green-500/15 text-green-400 border-green-500/20' : p.status === 'atrasado' ? 'bg-red-500/15 text-red-400 border-red-500/20' : 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20'}>{p.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sistema */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-800">
            <div>
              <label className="text-sm font-medium text-gray-300">Criado em</label>
              <p className="text-gray-400 text-sm mt-1">{formatDateTime(venda.criadoEm)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Atualizado em</label>
              <p className="text-gray-400 text-sm mt-1">{formatDateTime(venda.atualizadoEm)}</p>
            </div>
          </div>

          {/* Ações */}
          {podeAgir ? (
            <div className="flex gap-3 pt-4 border-t border-gray-800">
              {onFinalizar && (
                <Button onClick={() => onFinalizar(venda.id)} className="bg-green-600 hover:bg-green-700 text-white">
                  Finalizar
                </Button>
              )}
              {onCancelar && (
                <Button onClick={() => onCancelar(venda.id)} variant="outline" className="border-red-600 text-red-400 hover:bg-red-600 hover:text-white">
                  Cancelar
                </Button>
              )}
              <Button onClick={onClose} variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800 ml-auto">
                Fechar
              </Button>
            </div>
          ) : (
            <div className="flex justify-end pt-4 border-t border-gray-800">
              <Button onClick={onClose} variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                Fechar
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
