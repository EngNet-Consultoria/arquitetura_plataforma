"use client"

import Link from "next/link"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowDown, ArrowUp, DollarSign, Package, Receipt, Users, Loader2 } from 'lucide-react'
import { PageHeader } from "@/components/page-header"
import { useAppContext } from "@/app/context/AppContext"
import { useSPANavigation } from "@/hooks/use-spa-navigation"
import { useEffect, useMemo, useState } from "react"
import { vendaApi, type Venda } from "@/lib/api/vendas"
import { produtoApi, type Produto } from "@/lib/api/estoque"
import { reembolsoAPI, type Reembolso } from "@/lib/api/reembolsos"

export default function Dashboard() {
  const { addNotification, userInfo, setUserInfo } = useAppContext()
  const { navigate } = useSPANavigation()
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [vendas, setVendas] = useState<Venda[]>([])
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [reembolsos, setReembolsos] = useState<Reembolso[]>([])
  const [ativos, setAtivos] = useState<number | null>(null)

  const handleWelcomeUser = () => {
    if (!userInfo) {
      setUserInfo({
        id: "1",
        name: "João Silva", 
        email: "joao@empresa.com",
        role: "admin"
      })
      addNotification({
        type: "success",
        message: "Bem-vindo ao Sistema ERP!"
      })
    }
  }

  const handleNavigateToReports = () => {
    navigate("/reembolsos", true)
  }

  // Carregar dados do backend
  useEffect(() => {
    let cancelado = false
    ;(async () => {
      try {
        setLoading(true)
        setErro(null)
        const [rvendas, rprodutos, rreembolsos, rusuarios] = await Promise.allSettled([
          vendaApi.findAll(),
          produtoApi.findAll(),
          reembolsoAPI.listarReembolsos(),
          fetch('http://localhost:3001/users/active-count').then(r => r.ok ? r.json() : Promise.reject(new Error('users'))),
        ])

        if (cancelado) return

        if (rvendas.status === "fulfilled") {
          const normalizadas = (rvendas.value as any[]).map((v) => ({
            ...v,
            quantidade: typeof v.quantidade === 'string' ? Number(v.quantidade) : v.quantidade,
            valorUnitario: typeof v.valorUnitario === 'string' ? Number(v.valorUnitario) : v.valorUnitario,
            valorTotal: typeof v.valorTotal === 'string' ? Number(v.valorTotal) : v.valorTotal,
          }))
          setVendas(normalizadas as Venda[])
        }
        if (rprodutos.status === "fulfilled") setProdutos(Array.isArray(rprodutos.value) ? rprodutos.value : [])
  if (rreembolsos.status === "fulfilled") setReembolsos(rreembolsos.value)
  if (rusuarios.status === "fulfilled") setAtivos(typeof rusuarios.value === 'number' ? rusuarios.value : Number(rusuarios.value))

        if (rvendas.status === "rejected" || rprodutos.status === "rejected" || rreembolsos.status === "rejected" || rusuarios.status === "rejected") {
          setErro("Nem todos os dados puderam ser carregados. Verifique o backend.")
        }
      } catch (e: any) {
        if (!cancelado) setErro(e?.message ?? "Falha ao carregar dados do dashboard")
      } finally {
        if (!cancelado) setLoading(false)
      }
    })()
    return () => {
      cancelado = true
    }
  }, [])

  // KPIs calculadas
  const receitaTotal = useMemo(() => {
    // considera apenas vendas finalizadas; se não houver status, soma todas
    const vendasConsideradas = vendas.some(v => v.status)
      ? vendas.filter(v => v.status === 'finalizada')
      : vendas
    return vendasConsideradas.reduce((acc, v) => acc + (v.valorTotal ?? v.valorUnitario * (v.quantidade ?? 1)), 0)
  }, [vendas])

  const reembolsosPendentes = useMemo(() => reembolsos.filter(r => r.status === 'pendente'), [reembolsos])
  const totalReembolsosPendentes = useMemo(() => reembolsosPendentes.reduce((acc, r) => acc + (r.valor || 0), 0), [reembolsosPendentes])

  const totalItensEstoque = useMemo(() => produtos.reduce((acc, p) => acc + (p.quantidade || 0), 0), [produtos])
  const baixoEstoqueCount = useMemo(() => produtos.filter(p => p.status === 'estoque_baixo').length, [produtos])

  // Reembolsos recentes (até 5)
  const reembolsosRecentes = useMemo(() => {
    const itens = [...reembolsos]
    itens.sort((a, b) => new Date(b.atualizadoEm || b.criadoEm).getTime() - new Date(a.atualizadoEm || a.criadoEm).getTime())
    return itens.slice(0, 5)
  }, [reembolsos])

  const fmtBRL = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <DashboardLayout>
      <PageHeader
        title="Dashboard"
        description="Visão geral do desempenho da empresa"
       
      />

      {erro && (
        <div className="mb-4 rounded border border-yellow-600/30 bg-yellow-900/20 p-3 text-yellow-300">
          {erro}
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Receita Total */}
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Receita Total</CardTitle>
              <DollarSign className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">
              {loading ? <span className="inline-flex items-center text-gray-400"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Carregando…</span> : fmtBRL(receitaTotal)}
            </div>
            <p className="mt-1 flex items-center text-xs text-green-400">
              <ArrowUp className="mr-1 h-3 w-3" />
              Dinâmica baseada em vendas finalizadas
            </p>
          </CardContent>
        </Card>

        {/* Reembolsos Pendentes */}
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Reembolsos Pendentes</CardTitle>
              <Receipt className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">
              {loading ? <span className="inline-flex items-center text-gray-400"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Carregando…</span> : fmtBRL(totalReembolsosPendentes)}
            </div>
            <p className="mt-1 flex items-center text-xs text-yellow-400">
              {reembolsosPendentes.length} solicitações
            </p>
          </CardContent>
        </Card>

        {/* Produtos em Estoque */}
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Produtos em Estoque</CardTitle>
              <Package className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">
              {loading ? <span className="inline-flex items-center text-gray-400"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Carregando…</span> : totalItensEstoque}
            </div>
            <p className="mt-1 flex items-center text-xs text-red-400">
              <ArrowDown className="mr-1 h-3 w-3" />
              {baixoEstoqueCount} com estoque baixo
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Seções */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <CardTitle className="text-white">Reembolsos Recentes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="flex items-center justify-center py-6 text-gray-400">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Carregando...
              </div>
            ) : reembolsosRecentes.length === 0 ? (
              <div className="py-6 text-center text-gray-400">Nenhum reembolso recente.</div>
            ) : (
              reembolsosRecentes.map((r) => {
                const classe = r.status === 'aprovado'
                  ? 'text-green-400 bg-green-500/15'
                  : r.status === 'rejeitado'
                  ? 'text-red-400 bg-red-500/15'
                  : 'text-yellow-400 bg-yellow-500/15'
                const quando = new Date(r.atualizadoEm || r.criadoEm).toLocaleString('pt-BR')
                return (
                  <div key={r.id} className="flex items-center justify-between rounded-lg bg-gray-950 p-3">
                    <div>
                      <p className="font-medium text-white">{r.funcionario} - {r.categoria}</p>
                      <p className="text-xs text-gray-500">{quando}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-white">{fmtBRL(r.valor)}</p>
                      <span className={`mt-1 inline-block rounded px-2 py-0.5 text-xs capitalize ${classe}`}>{r.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <CardTitle className="text-white">Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start bg-orange-500 text-white hover:bg-orange-600" asChild>
              <a href="/reembolsos/novo">Solicitar Reembolso</a>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start border-gray-800 text-gray-300 hover:bg-gray-950"
              asChild
            >
              <a href="/vendas?novo=1">Nova Venda</a>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start border-gray-800 text-gray-300 hover:bg-gray-950"
              asChild
            >
              <a href="/estoque">Gerenciar Estoque</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
