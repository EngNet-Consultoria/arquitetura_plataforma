"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader } from "@/components/page-header"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowUp, ArrowDown, DollarSign, ShoppingCart, TrendingUp, Users } from 'lucide-react'
import { vendaApi, type Venda } from "@/lib/api/vendas"
import { ModalDetalhesVenda } from "@/components/modal-detalhes-venda"
import { ModalRegistrarParcela } from "@/components/modal-registrar-parcela"
import { useToast } from "@/hooks/use-toast"

function fmtBRL(n: number) { return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) }
function parseDateLocal(dateStr: string) {
  const m = /^\d{4}-\d{2}-\d{2}$/.exec(dateStr)
  if (m) {
    const [y, mth, d] = dateStr.split('-').map(Number)
    return new Date(y, (mth - 1), d)
  }
  return new Date(dateStr)
}
function extractYMDAsLocal(dateStr: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr)
  if (m) {
    const y = Number(m[1]); const mm = Number(m[2]); const dd = Number(m[3])
    return new Date(y, mm - 1, dd)
  }
  return null
}
function isToday(dateStr: string) {
  const d = extractYMDAsLocal(dateStr) ?? parseDateLocal(dateStr)
  const now = new Date()
  return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
}
function formatDateCell(dateStr: string) {
  const d = extractYMDAsLocal(dateStr) ?? parseDateLocal(dateStr)
  return d.toLocaleDateString('pt-BR')
}
function formatDateTime(dateStr: string) {
  const d = extractYMDAsLocal(dateStr) ?? parseDateLocal(dateStr)
  return d.toLocaleString('pt-BR')
}

export default function VendasClient() {
  const search = useSearchParams()
  const [vendas, setVendas] = useState<Venda[]>([])
  const [erro, setErro] = useState<string | null>(null)

  // Create
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [novaVenda, setNovaVenda] = useState({
    cliente: "",
    vendedor: "",
    software: "",
    categoria: "",
    quantidade: "",
    valorUnitario: "",
    formaPagamento: "",
    observacoes: "",
    numeroParcelas: "1"
  })
  const handleInputChange = (campo: keyof typeof novaVenda, valor: string) => {
    setNovaVenda(prev => ({ ...prev, [campo]: valor }))
  }
  const [isLoading, setIsLoading] = useState(false)

  // Filters
  const [filtroTexto, setFiltroTexto] = useState("")
  const [vendasFiltradas, setVendasFiltradas] = useState<Venda[]>([])

  // Details
  const [vendaSelecionada, setVendaSelecionada] = useState<Venda | null>(null)
  const [isDetalhesModalOpen, setIsDetalhesModalOpen] = useState(false)

  // Edit
  const [vendaEditando, setVendaEditando] = useState<Venda | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [dadosEdicao, setDadosEdicao] = useState<{
    cliente: string
    vendedor: string
    software: string
    categoria: string
    quantidade: string
    valorUnitario: string
    formaPagamento: string
    observacoes: string
    numeroParcelas?: string
    status: 'ativa' | 'cancelada' | 'finalizada'
  }>({
    cliente: "",
    vendedor: "",
    software: "",
    categoria: "",
    quantidade: "",
    valorUnitario: "",
    formaPagamento: "",
    observacoes: "",
    numeroParcelas: "1",
    status: 'ativa'
  })

  useEffect(() => {
    let cancel = false
    ;(async () => {
      try {
        const data = await vendaApi.findAll()
        const normalizadas = data.map((v: any) => ({
          ...v,
          valorUnitario: typeof v.valorUnitario === 'string' ? Number(v.valorUnitario) : v.valorUnitario,
          valorTotal: typeof v.valorTotal === 'string' ? Number(v.valorTotal) : v.valorTotal,
        }))
        if (!cancel) {
          setVendas(normalizadas as Venda[])
          setVendasFiltradas(normalizadas as Venda[])
          setErro(null)
        }
      } catch (e) {
        console.error("Erro ao buscar vendas:", e)
        if (!cancel) setErro('Não foi possível carregar as vendas do servidor. Verifique se o backend está rodando.')
      }
    })()
    return () => { cancel = true }
  }, [])

  // Quick action ?novo=1
  useEffect(() => {
    const novo = search.get('novo')
    if (novo === '1') setIsModalOpen(true)
  }, [search])

  // Text filter
  useEffect(() => {
    if (!filtroTexto.trim()) {
      setVendasFiltradas(vendas)
    } else {
      const t = filtroTexto.toLowerCase()
      setVendasFiltradas(
        vendas.filter(v =>
          (v.cliente || "").toLowerCase().includes(t) ||
          (v.software || "").toLowerCase().includes(t) ||
          (v.vendedor || "").toLowerCase().includes(t) ||
          String(v.id).includes(filtroTexto)
        )
      )
    }
  }, [filtroTexto, vendas])

  // Registrar parcela modal
  const [isRegistrarModalOpen, setIsRegistrarModalOpen] = useState(false)
  const [registrarVendaId, setRegistrarVendaId] = useState<string | null>(null)
  const { toast } = useToast()

  const handleCriarVenda = async () => {
    setIsLoading(true)
    try {
      const hojeLocal = new Date()
      const yyyy = hojeLocal.getFullYear()
      const mm = String(hojeLocal.getMonth() + 1).padStart(2, '0')
      const dd = String(hojeLocal.getDate()).padStart(2, '0')
      const vendaParaCriar = {
        cliente: novaVenda.cliente,
  vendedor: novaVenda.vendedor || "",
        software: novaVenda.software,
        categoria: novaVenda.categoria,
        quantidade: novaVenda.quantidade ? parseInt(novaVenda.quantidade) : 1,
        valorUnitario: parseFloat(novaVenda.valorUnitario || '0'),
        formaPagamento: novaVenda.formaPagamento,
        // enviar como 'YYYY-MM-DD' para persistência exata no campo 'date'
        dataVenda: `${yyyy}-${mm}-${dd}`,
        observacoes: novaVenda.observacoes,
        numeroParcelas: novaVenda.numeroParcelas ? Number(novaVenda.numeroParcelas) : undefined
      }
      const criada = await vendaApi.create(vendaParaCriar)
      // normaliza imediatamente
      const criadaNorm = {
        ...criada,
        valorUnitario: typeof criada.valorUnitario === 'string' ? Number(criada.valorUnitario) : criada.valorUnitario,
        valorTotal: typeof criada.valorTotal === 'string' ? Number(criada.valorTotal) : criada.valorTotal,
      } as Venda
      setVendas(prev => [...prev, criadaNorm])
      setIsModalOpen(false)
      setNovaVenda({ cliente: "", vendedor: "", software: "", categoria: "", quantidade: "", valorUnitario: "", formaPagamento: "", observacoes: "", numeroParcelas: "1" })
    } catch (e) {
      console.error("Erro ao criar venda:", e)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerVenda = (v: Venda) => {
    setVendaSelecionada(v)
    setIsDetalhesModalOpen(true)
  }

  const handleEditarVenda = (v: Venda) => {
    setVendaEditando(v)
    setDadosEdicao({
      cliente: v.cliente,
      vendedor: v.vendedor,
      software: v.software,
      categoria: v.categoria,
      quantidade: String(v.quantidade ?? 1),
      valorUnitario: String(v.valorUnitario ?? 0),
      formaPagamento: v.formaPagamento,
      observacoes: v.observacoes || "",
      numeroParcelas: v.numeroParcelas ? String(v.numeroParcelas) : "1",
      status: v.status
    })
    setIsEditModalOpen(true)
  }

  const handleEdicaoChange = (campo: keyof typeof dadosEdicao, valor: string) => {
    setDadosEdicao(prev => ({ ...prev, [campo]: valor }))
  }

  const handleSalvarEdicao = async () => {
    if (!vendaEditando) return
    setIsLoading(true)
    try {
      const atualizada = await vendaApi.update(vendaEditando.id, {
        cliente: dadosEdicao.cliente,
        vendedor: dadosEdicao.vendedor,
        software: dadosEdicao.software,
        categoria: dadosEdicao.categoria,
        quantidade: parseInt(dadosEdicao.quantidade || '0'),
        valorUnitario: parseFloat(dadosEdicao.valorUnitario || '0'),
        formaPagamento: dadosEdicao.formaPagamento,
        observacoes: dadosEdicao.observacoes,
        numeroParcelas: dadosEdicao.numeroParcelas ? Number(dadosEdicao.numeroParcelas) : undefined,
        status: dadosEdicao.status
      })
      setVendas(prev => prev.map(x => x.id === atualizada.id ? atualizada : x))
      setIsEditModalOpen(false)
      setVendaEditando(null)
    } catch (e) {
      console.error("Erro ao salvar edição:", e)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateStatus = async (venda: Venda, status: 'ativa' | 'cancelada' | 'finalizada') => {
    try {
      const atualizada = await vendaApi.updateStatus(venda.id, status)
      // Preserva a data da venda e demais campos locais; troca apenas status e campos relacionados
      setVendas(prev => prev.map(v => {
        if (v.id !== atualizada.id) return v
        return {
          ...v,
          status: atualizada.status,
          // Se o backend retornar valorTotal/valorUnitario recalculado, mantenha-os se vierem numéricos,
          // mas SEM alterar dataVenda para evitar mudança indesejada.
          valorTotal: typeof (atualizada as any).valorTotal === 'number' ? (atualizada as any).valorTotal : v.valorTotal,
          valorUnitario: typeof (atualizada as any).valorUnitario === 'number' ? (atualizada as any).valorUnitario : v.valorUnitario,
          atualizadoEm: (atualizada as any).atualizadoEm || v.atualizadoEm,
        }
      }))
      // Se a modal estiver aberta e esta for a venda selecionada, atualiza a seleção
      setVendaSelecionada(prev => (prev && prev.id === atualizada.id ? { ...prev, status: atualizada.status } : prev))
    } catch (e) {
      console.error('Erro ao atualizar status:', e)
    }
  }

  // KPIs (do dia)
  const vendasHoje = useMemo(() => vendas.filter(v => isToday(v.dataVenda)), [vendas])
  const vendasHojeValidas = useMemo(() => vendasHoje.filter(v => v.status !== 'cancelada'), [vendasHoje])
  const vendasHojeFinalizadas = useMemo(() => vendasHoje.filter(v => v.status === 'finalizada'), [vendasHoje])
  // Vendas Hoje: conta ativas e finalizadas (exclui canceladas)
  const qtdVendasHoje = vendasHojeValidas.length
  // Receita e Ticket: apenas finalizadas
  const receitaHoje = vendasHojeFinalizadas.reduce((acc, v) => acc + (v.valorTotal ?? v.valorUnitario * (v.quantidade ?? 1)), 0)
  const ticketMedioHoje = vendasHojeFinalizadas.length ? receitaHoje / vendasHojeFinalizadas.length : 0
  // Clientes únicos do dia: consideramos vendas válidas (ativas e finalizadas)
  const clientesUnicosHoje = new Set(vendasHojeValidas.map(v => v.cliente)).size

  const concluidas = vendas.filter(v => v.status === 'finalizada')
  const ativas = vendas.filter(v => v.status === 'ativa')
  const canceladas = vendas.filter(v => v.status === 'cancelada')

  return (
    <DashboardLayout>
      {erro && (
        <div className="mb-4 rounded border border-yellow-600/30 bg-yellow-900/20 p-3 text-yellow-300">
          {erro}
        </div>
      )}
      <PageHeader
        title="Vendas"
        description="Gerencie suas vendas diárias"
        actions={
          <div className="flex gap-2">
            <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => setIsModalOpen(true)}>Nova Venda</Button>
          </div>
        }
        breadcrumbs={[{ label: "Início", href: "/" }, { label: "Vendas" }]}
      />

      {/* KPIs */}
      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Vendas Hoje</CardTitle>
              <ShoppingCart className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{qtdVendasHoje}</div>
            <p className="mt-1 flex items-center text-xs text-green-400">
              <ArrowUp className="mr-1 h-3 w-3" />
              
            </p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Receita Hoje</CardTitle>
              <DollarSign className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{fmtBRL(receitaHoje)}</div>
            <p className="mt-1 flex items-center text-xs text-green-400">
              <ArrowUp className="mr-1 h-3 w-3" />
              
            </p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Ticket Médio</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{fmtBRL(ticketMedioHoje)}</div>
            <p className="mt-1 flex items-center text-xs text-red-400">
              <ArrowDown className="mr-1 h-3 w-3" />
             
            </p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Clientes Únicos</CardTitle>
              <Users className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{clientesUnicosHoje}</div>
            <p className="mt-1 flex items-center text-xs text-green-400">
              <ArrowUp className="mr-1 h-3 w-3" />
              
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="todas" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-gray-900 text-gray-300">
          <TabsTrigger value="todas" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Todas</TabsTrigger>
          <TabsTrigger value="concluidas" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Concluídas</TabsTrigger>
          <TabsTrigger value="ativas" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Ativas</TabsTrigger>
          <TabsTrigger value="canceladas" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Canceladas</TabsTrigger>
        </TabsList>

        {/* Todas */}
        <TabsContent value="todas" className="mt-6">
          <Card className="border-gray-800 bg-black">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Todas as Vendas</CardTitle>
                <div className="flex gap-2">
                  <Input
                    placeholder="Buscar vendas..."
                    className="w-64 bg-gray-900 border-gray-800 text-white placeholder:text-gray-500"
                    value={filtroTexto}
                    onChange={(e) => setFiltroTexto(e.target.value)}
                  />
                  <Button className="bg-orange-500 hover:bg-orange-600">Filtrar</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-800">
                    <TableHead className="text-gray-300">Cliente</TableHead>
                    <TableHead className="text-gray-300">Software</TableHead>
                    <TableHead className="text-gray-300">Preço</TableHead>
                    <TableHead className="text-gray-300">Restante</TableHead>
                    <TableHead className="text-gray-300">Data</TableHead>
                    <TableHead className="text-gray-300">Status</TableHead>
                    <TableHead className="text-gray-300">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendasFiltradas.map((v) => {
                    const total = v.valorTotal ?? v.valorUnitario * (v.quantidade ?? 1)
                    const paid = typeof v.amountPaid === 'number'
                      ? v.amountPaid
                      : (v.parcelas ? v.parcelas.filter(p => p.status === 'pago').reduce((s, p) => s + (p.valor || 0), 0) : 0)
                    // Restante is only meaningful for parcelado (installments > 0)
                    const isParcelado = !!(v.installments && v.installments > 0) || !!(v.numeroParcelas && Number(v.numeroParcelas) > 1)
                    const restante = isParcelado ? Math.max(0, (total || 0) - (paid || 0)) : 0
                    return (
                      <TableRow key={v.id} className="border-gray-800 hover:bg-gray-900">
                        <TableCell className="text-white">{v.cliente}</TableCell>
                        <TableCell className="text-gray-300">{v.software}</TableCell>
                        <TableCell className="text-white font-medium">{fmtBRL(total)}</TableCell>
                        <TableCell className="text-white font-medium">{fmtBRL(restante)}</TableCell>
                        <TableCell className="text-gray-300">{formatDateCell(v.dataVenda)}</TableCell>
                        <TableCell className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge className={v.status === 'finalizada' ? 'bg-green-500/15 text-green-400 border-green-500/20' : v.status === 'cancelada' ? 'bg-red-500/15 text-red-400 border-red-500/20' : 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20'}>
                              {v.status}
                            </Badge>
                            {/* Payment summary */}
                            <div className="text-xs text-gray-400">
                              {v.installments ? `${v.installmentsPaid ?? 0}/${v.installments} parcelas` : null}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleVerVenda(v)}>Ver</Button>
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleEditarVenda(v)}>Editar</Button>
                            {v.status === 'ativa' && (
                              <>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleUpdateStatus(v, 'finalizada')}>Finalizar</Button>
                                <Button size="sm" variant="outline" className="border-red-600 text-red-400 hover:bg-red-600/10" onClick={() => handleUpdateStatus(v, 'cancelada')}>Cancelar</Button>
                                <Button size="sm" variant="secondary" onClick={() => { setRegistrarVendaId(v.id); setIsRegistrarModalOpen(true); }}>Registrar Parcela</Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Concluídas */}
        <TabsContent value="concluidas" className="mt-6">
          <Card className="border-gray-800 bg-black">
            <CardHeader>
              <CardTitle className="text-white">Vendas Concluídas</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-800">
                    <TableHead className="text-gray-300">Cliente</TableHead>
                    <TableHead className="text-gray-300">Preço</TableHead>
                    <TableHead className="text-gray-300">Restante</TableHead>
                    <TableHead className="text-gray-300">Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {canceladas.map((v) => {
                        const total = v.valorTotal ?? v.valorUnitario * (v.quantidade ?? 1)
                        const paid = typeof v.amountPaid === 'number'
                          ? v.amountPaid
                          : (v.parcelas ? v.parcelas.filter(p => p.status === 'pago').reduce((s, p) => s + (p.valor || 0), 0) : 0)
                        const restante = Math.max(0, (total || 0) - (paid || 0))
                        return (
                          <TableRow key={v.id} className="border-gray-800 hover:bg-gray-900">
                          <TableCell className="text-white">{v.cliente}</TableCell>
                          <TableCell className="text-white font-medium">{fmtBRL(total)}</TableCell>
                          <TableCell className="text-white font-medium">{fmtBRL(restante)}</TableCell>
                          <TableCell className="text-gray-300">{formatDateCell(v.dataVenda)}</TableCell>
                        </TableRow>
                        )
                    })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Ativas */}
        <TabsContent value="ativas" className="mt-6">
          <Card className="border-gray-800 bg-black">
            <CardHeader>
              <CardTitle className="text-white">Vendas Ativas</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-800">
                    <TableHead className="text-gray-300">Cliente</TableHead>
                    <TableHead className="text-gray-300">Preço</TableHead>
                    <TableHead className="text-gray-300">Restante</TableHead>
                    <TableHead className="text-gray-300">Data</TableHead>
                    <TableHead className="text-gray-300">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ativas.map((v) => {
                    const total = v.valorTotal ?? v.valorUnitario * (v.quantidade ?? 1)
                    const paid = typeof v.amountPaid === 'number'
                      ? v.amountPaid
                      : (v.parcelas ? v.parcelas.filter(p => p.status === 'pago').reduce((s, p) => s + (p.valor || 0), 0) : 0)
                    const restante = Math.max(0, (total || 0) - (paid || 0))
                    return (
                      <TableRow key={v.id} className="border-gray-800 hover:bg-gray-900">
                        <TableCell className="text-white">{v.cliente}</TableCell>
                        <TableCell className="text-white font-medium">{fmtBRL(total)}</TableCell>
                        <TableCell className="text-white font-medium">{fmtBRL(restante)}</TableCell>
                        <TableCell className="text-gray-300">{formatDateCell(v.dataVenda)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleUpdateStatus(v, 'finalizada')}>Finalizar</Button>
                            <Button size="sm" variant="outline" className="border-red-600 text-red-400 hover:bg-red-600/10" onClick={() => handleUpdateStatus(v, 'cancelada')}>Cancelar</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Canceladas */}
        <TabsContent value="canceladas" className="mt-6">
          <Card className="border-gray-800 bg-black">
            <CardHeader>
              <CardTitle className="text-white">Vendas Canceladas</CardTitle>
            </CardHeader>
            <CardContent>
              {canceladas.length === 0 ? (
                <div className="py-8 text-center text-gray-400">Nenhuma venda cancelada.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-800">
                      <TableHead className="text-gray-300">Cliente</TableHead>
                      <TableHead className="text-gray-300">Total</TableHead>
                      <TableHead className="text-gray-300">Data</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {canceladas.map((v) => (
                        <TableRow key={v.id} className="border-gray-800 hover:bg-gray-900">
                        <TableCell className="text-white">{v.cliente}</TableCell>
                        <TableCell className="text-white font-medium">{fmtBRL(v.valorTotal ?? v.valorUnitario * (v.quantidade ?? 1))}</TableCell>
                        <TableCell className="text-gray-300">{formatDateCell(v.dataVenda)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Nova Venda */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl border-gray-800 bg-black text-white">
          <DialogHeader>
            <DialogTitle>Nova Venda</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="cliente" className="text-gray-300">Cliente</Label>
                <Input id="cliente" className="bg-gray-900 border-gray-700 text-white" value={novaVenda.cliente} onChange={e => handleInputChange('cliente', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="software" className="text-gray-300">Software</Label>
                <Input id="software" className="bg-gray-900 border-gray-700 text-white" value={novaVenda.software} onChange={e => handleInputChange('software', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="categoria" className="text-gray-300">Categoria</Label>
                <Input id="categoria" className="bg-gray-900 border-gray-700 text-white" value={novaVenda.categoria} onChange={e => handleInputChange('categoria', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="valorUnitario" className="text-gray-300">Preço</Label>
                <Input id="valorUnitario" type="number" step="0.01" className="bg-gray-900 border-gray-700 text-white" value={novaVenda.valorUnitario} onChange={e => handleInputChange('valorUnitario', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="formaPagamento" className="text-gray-300">Forma de Pagamento</Label>
                <Select value={novaVenda.formaPagamento} onValueChange={(v) => handleInputChange('formaPagamento', v)}>
                  <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    <SelectItem value="dinheiro">Dinheiro</SelectItem>
                    <SelectItem value="cartao_credito">Cartão de Crédito</SelectItem>
                    <SelectItem value="cartao_debito">Cartão de Débito</SelectItem>
                    <SelectItem value="pix">PIX</SelectItem>
                    <SelectItem value="boleto">Boleto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {/* Mostrar número de parcelas somente para cartão de crédito (na edição) */}
            {dadosEdicao.formaPagamento === 'cartao_credito' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-numeroParcelas" className="text-gray-300">Número de Parcelas</Label>
                  <Input id="edit-numeroParcelas" type="number" min={1} value={dadosEdicao.numeroParcelas} onChange={(e) => handleEdicaoChange('numeroParcelas' as any, e.target.value)} className="bg-gray-900 border-gray-700 text-white" />
                  <p className="text-xs text-gray-500 mt-1">Defina 1 para pagamento à vista.</p>
                </div>
              </div>
            )}
            {/* Mostrar número de parcelas somente para cartão de crédito */}
            {novaVenda.formaPagamento === 'cartao_credito' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="numeroParcelas" className="text-gray-300">Número de Parcelas</Label>
                  <Input id="numeroParcelas" type="number" min={1} value={novaVenda.numeroParcelas} onChange={(e) => handleInputChange('numeroParcelas' as any, e.target.value)} className="bg-gray-900 border-gray-700 text-white" />
                  <p className="text-xs text-gray-500 mt-1">Defina 1 para pagamento à vista.</p>
                </div>
              </div>
            )}
            <div>
              <Label htmlFor="observacoes" className="text-gray-300">Observações (Opcional)</Label>
              <Input id="observacoes" className="bg-gray-900 border-gray-700 text-white" value={novaVenda.observacoes} onChange={e => handleInputChange('observacoes', e.target.value)} />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
              <Button className="bg-orange-500 hover:bg-orange-600" onClick={handleCriarVenda} disabled={isLoading || !novaVenda.cliente || !novaVenda.software || !novaVenda.valorUnitario}>{isLoading ? 'Criando...' : 'Criar Venda'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Editar Venda */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl border-gray-800 bg-black text-white">
          <DialogHeader>
            <DialogTitle>Editar Venda #{vendaEditando?.id}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-cliente" className="text-gray-300">Cliente</Label>
                <Input id="edit-cliente" className="bg-gray-900 border-gray-700 text-white" value={dadosEdicao.cliente} onChange={(e) => handleEdicaoChange('cliente', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="edit-vendedor" className="text-gray-300">Vendedor</Label>
                <Input id="edit-vendedor" className="bg-gray-900 border-gray-700 text-white" value={dadosEdicao.vendedor} onChange={(e) => handleEdicaoChange('vendedor', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-software" className="text-gray-300">Software</Label>
                <Input id="edit-software" className="bg-gray-900 border-gray-700 text-white" value={dadosEdicao.software} onChange={(e) => handleEdicaoChange('software', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="edit-categoria" className="text-gray-300">Categoria</Label>
                <Input id="edit-categoria" className="bg-gray-900 border-gray-700 text-white" value={dadosEdicao.categoria} onChange={(e) => handleEdicaoChange('categoria', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="edit-quantidade" className="text-gray-300">Quantidade</Label>
                <Input id="edit-quantidade" type="number" className="bg-gray-900 border-gray-700 text-white" value={dadosEdicao.quantidade} onChange={(e) => handleEdicaoChange('quantidade', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="edit-valorUnitario" className="text-gray-300">Valor Unitário</Label>
                <Input id="edit-valorUnitario" type="number" step="0.01" className="bg-gray-900 border-gray-700 text-white" value={dadosEdicao.valorUnitario} onChange={(e) => handleEdicaoChange('valorUnitario', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="edit-formaPagamento" className="text-gray-300">Forma de Pagamento</Label>
                <Select value={dadosEdicao.formaPagamento} onValueChange={(v) => handleEdicaoChange('formaPagamento', v)}>
                  <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    <SelectItem value="dinheiro">Dinheiro</SelectItem>
                    <SelectItem value="cartao_credito">Cartão de Crédito</SelectItem>
                    <SelectItem value="cartao_debito">Cartão de Débito</SelectItem>
                    <SelectItem value="pix">PIX</SelectItem>
                    <SelectItem value="boleto">Boleto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="edit-observacoes" className="text-gray-300">Observações (Opcional)</Label>
              <Input id="edit-observacoes" className="bg-gray-900 border-gray-700 text-white" value={dadosEdicao.observacoes} onChange={(e) => handleEdicaoChange('observacoes', e.target.value)} />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => setIsEditModalOpen(false)}>Cancelar</Button>
              <Button className="bg-orange-500 hover:bg-orange-600" onClick={handleSalvarEdicao} disabled={isLoading || !dadosEdicao.cliente || !dadosEdicao.software || !dadosEdicao.quantidade || !dadosEdicao.valorUnitario}>{isLoading ? 'Salvando...' : 'Salvar Alterações'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detalhes da Venda - modal com design padronizado */}
      <ModalRegistrarParcela
        vendaId={registrarVendaId}
        isOpen={isRegistrarModalOpen}
        onOpenChange={(o) => setIsRegistrarModalOpen(o)}
        onRegistered={async (atualizado) => {
          // Atualiza lista local
          setVendas(prev => prev.map(x => x.id === atualizado.id ? atualizado : x))
          // Se for parcelado e já tiver pago todas as parcelas, finalize automaticamente
          const installments = atualizado.installments ?? atualizado.numeroParcelas
          const paid = atualizado.installmentsPaid ?? (atualizado.parcelas ? atualizado.parcelas.filter(p => p.status === 'pago').reduce((s, p) => s + (p.valor || 0), 0) : atualizado.amountPaid ?? 0)
          if (installments && Number(installments) > 0) {
            // installmentsPaid may be a count; if both are counts, use them, otherwise compare by value
            if (typeof atualizado.installmentsPaid === 'number' && typeof atualizado.installments === 'number' && atualizado.installmentsPaid >= atualizado.installments) {
              // Se backend ainda não marcou como finalizada, atualiza status
              if (atualizado.status !== 'finalizada') {
                const v = atualizado as Venda
                try {
                  await handleUpdateStatus(v, 'finalizada')
                  toast({ title: 'Venda finalizada', description: `Venda #${v.id} finalizada automaticamente.` })
                } catch (e) {
                  console.error('Erro ao finalizar automaticamente após parcelas:', e)
                }
              }
            }
          }
        }}
      />
      <ModalDetalhesVenda
        venda={vendaSelecionada}
        isOpen={isDetalhesModalOpen}
        onClose={() => setIsDetalhesModalOpen(false)}
        onFinalizar={id => {
          const v = vendas.find(x => x.id === id)
          if (v) handleUpdateStatus(v, 'finalizada')
        }}
        onCancelar={id => {
          const v = vendas.find(x => x.id === id)
          if (v) handleUpdateStatus(v, 'cancelada')
        }}
      />
    </DashboardLayout>
  )
}
