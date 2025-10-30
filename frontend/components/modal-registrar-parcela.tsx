"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { vendaApi, type Venda } from "@/lib/api/vendas"
import { useToast } from "@/hooks/use-toast"

interface ModalRegistrarParcelaProps {
  vendaId: string | null
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onRegistered?: (v: Venda) => void
}

export function ModalRegistrarParcela({ vendaId, isOpen, onOpenChange, onRegistered }: ModalRegistrarParcelaProps) {
  const [amount, setAmount] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async () => {
    if (!vendaId) return
    const parsed = Number(amount.replace(',', '.'))
    if (!parsed || Number.isNaN(parsed) || parsed <= 0) return alert('Informe um valor válido')
    try {
      setIsLoading(true)
      const atualizado = await vendaApi.registerInstallment(vendaId, parsed)
      onRegistered?.(atualizado)
      // feedback
      toast({ title: 'Parcela registrada', description: `Parcela registrada com sucesso para venda #${atualizado.id}` })
      onOpenChange(false)
    } catch (e) {
      console.error('Falha ao registrar parcela', e)
      toast({ title: 'Erro', description: 'Falha ao registrar parcela. Tente novamente.', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-black border-gray-800">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-white">Registrar Parcela</DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div>
            <Label className="text-gray-300">Valor pago</Label>
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="bg-gray-900 border-gray-700 text-white" />
            <p className="text-xs text-gray-500 mt-1">Use ponto ou vírgula para decimais.</p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button className="bg-orange-500 hover:bg-orange-600" onClick={handleSubmit} disabled={isLoading}>{isLoading ? 'Registrando...' : 'Registrar'}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
