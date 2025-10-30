"use client"

import Link from "next/link"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Filter, Loader2, Receipt, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { PageHeader } from "@/components/page-header"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { StatusBadge } from "@/components/status-badge"
import { useAppContext } from "@/app/context/AppContext"
import { useEffect, useState } from "react"
import { reembolsoAPI, type Reembolso } from "@/lib/api/reembolsos"
import { useToast } from "@/hooks/use-toast"
import { ModalDetalhesReembolso } from "@/components/modal-detalhes-reembolso"

export default function ReembolsosPage() {
  const { addNotification } = useAppContext()
  const { toast } = useToast()
  const [reembolsos, setReembolsos] = useState<Reembolso[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filtroStatus, setFiltroStatus] = useState<string>("todas")
  const [filtroTexto, setFiltroTexto] = useState("")
  const [reembolsosFiltrados, setReembolsosFiltrados] = useState<Reembolso[]>([])
  const [reembolsoSelecionado, setReembolsoSelecionado] = useState<Reembolso | null>(null)
  const [modalAberto, setModalAberto] = useState(false)

  // Buscar reembolsos do banco quando a página carregar
  useEffect(() => {
    carregarReembolsos()
  }, [])

  const carregarReembolsos = async () => {
    try {
      setIsLoading(true)
      const dados = await reembolsoAPI.listarReembolsos()
      setReembolsos(dados)
    } catch (error) {
      console.error("Erro ao carregar reembolsos:", error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar os reembolsos. Verifique se o backend está rodando.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAprovar = async (id: number) => {
    try {
      await reembolsoAPI.aprovarReembolso(id)
      toast({
        title: "Reembolso aprovado",
        description: `O reembolso #${id} foi aprovado com sucesso.`,
      })
      await carregarReembolsos() // Recarregar lista
      setModalAberto(false) // Fechar modal se estiver aberto
    } catch (error) {
      console.error("Erro ao aprovar reembolso:", error)
      toast({
        title: "Erro",
        description: "Não foi possível aprovar o reembolso. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleRejeitar = async (id: number) => {
    try {
      await reembolsoAPI.rejeitarReembolso(id)
      toast({
        title: "Reembolso rejeitado",
        description: `O reembolso #${id} foi rejeitado.`,
      })
      await carregarReembolsos() // Recarregar lista
      setModalAberto(false) // Fechar modal se estiver aberto
    } catch (error) {
      console.error("Erro ao rejeitar reembolso:", error)
      toast({
        title: "Erro",
        description: "Não foi possível rejeitar o reembolso. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleVerDetalhes = async (id: number) => {
    try {
      const reembolso = await reembolsoAPI.buscarReembolso(id)
      setReembolsoSelecionado(reembolso)
      setModalAberto(true)
    } catch (error) {
      console.error("Erro ao buscar reembolso:", error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar os detalhes do reembolso.",
        variant: "destructive",
      })
    }
  }

  // Filtro combinado: status + texto
  useEffect(() => {
    const porStatus = reembolsos.filter(r => {
      if (filtroStatus === "todas") return true
      if (filtroStatus === "pendentes") return r.status === "pendente"
      if (filtroStatus === "aprovadas") return r.status === "aprovado"
      if (filtroStatus === "rejeitadas") return r.status === "rejeitado"
      return true
    })
    if (!filtroTexto.trim()) {
      setReembolsosFiltrados(porStatus)
    } else {
      const t = filtroTexto.toLowerCase()
      setReembolsosFiltrados(
        porStatus.filter(r =>
          [ r.membro, r.categoria, r.descricao, String(r.id)].some(v => String(v || '').toLowerCase().includes(t))
        )
      )
    }
  }, [reembolsos, filtroStatus, filtroTexto])

  const formatarData = (dataString: string) => {
    return new Date(dataString).toLocaleDateString("pt-BR")
  }

  const formatarValor = (valor: number) => {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    })
  }

  

  // KPIs derivados
  const totalValor = reembolsos.reduce((acc, r) => acc + (r.valor || 0), 0)
  const pendentes = reembolsos.filter(r => r.status === 'pendente')
  const aprovados = reembolsos.filter(r => r.status === 'aprovado')
  const rejeitados = reembolsos.filter(r => r.status === 'rejeitado')

  return (
    <DashboardLayout>
      <PageHeader
        title="Reembolsos"
        description="Gerencie solicitações de reembolso de despesas"
        breadcrumbs={[{ label: "Início", href: "/" }, { label: "Reembolsos" }]}
        actions={
          <div className="flex gap-2">
            <Button className="bg-orange-500 hover:bg-orange-600" asChild>
              <Link href="/reembolsos/novo">
                <Plus className="mr-2 h-4 w-4" />
                Nova Solicitação
              </Link>
            </Button>
          </div>
        }
      />

      {/* KPIs */}
      <div className="mb-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Total em Reembolsos</CardTitle>
              <Receipt className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{totalValor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            <p className="mt-1 text-xs text-gray-400">{reembolsos.length} solicitações</p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Pendentes</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{pendentes.length}</div>
            <p className="mt-1 text-xs text-yellow-400">{pendentes.reduce((a,r)=>a+(r.valor||0),0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Aprovados</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{aprovados.length}</div>
            <p className="mt-1 text-xs text-green-400">{aprovados.reduce((a,r)=>a+(r.valor||0),0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Rejeitados</CardTitle>
              <XCircle className="h-4 w-4 text-red-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{rejeitados.length}</div>
            <p className="mt-1 text-xs text-red-400">{rejeitados.reduce((a,r)=>a+(r.valor||0),0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-gray-800 bg-black">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white">Solicitações de Reembolso</CardTitle>
            <div className="flex gap-2">
              <Input
                placeholder="Buscar reembolsos..."
                className="w-64 bg-gray-900 border-gray-800 text-white placeholder:text-gray-500"
                value={filtroTexto}
                onChange={(e) => setFiltroTexto(e.target.value)}
              />
              <Button className="bg-orange-500 hover:bg-orange-600">Filtrar</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <Tabs value={filtroStatus} onValueChange={setFiltroStatus}>
            <TabsList className="grid w-full grid-cols-4 bg-gray-900 text-gray-300">
              {[
                { v: "todas", l: "Todas" },
                { v: "pendentes", l: "Pendentes" },
                { v: "aprovadas", l: "Aprovadas" },
                { v: "rejeitadas", l: "Rejeitadas" },
              ].map((t) => (
                <TabsTrigger key={t.v} value={t.v} className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
                  {t.l}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value={filtroStatus} className="mt-4">
              <div className="rounded-lg border border-gray-800">
                <div className="max-h-[480px] overflow-auto">
                  {isLoading ? (
                    <div className="flex items-center justify-center p-8">
                      <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
                      <span className="ml-2 text-gray-300">Carregando reembolsos...</span>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader className="sticky top-0 z-10 bg-black">
              <TableRow className="border-gray-800">
                <TableHead className="text-gray-300">Colaborador</TableHead>
                          <TableHead className="text-gray-300">Nome</TableHead>
                <TableHead className="text-gray-300">Categoria</TableHead>
                          <TableHead className="text-gray-300">Descrição</TableHead>
                          <TableHead className="text-gray-300">Valor</TableHead>
                          <TableHead className="text-gray-300">Data</TableHead>
                          <TableHead className="text-gray-300">Status</TableHead>
                          <TableHead className="text-gray-300">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reembolsosFiltrados.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center py-8 text-gray-400">
                              {reembolsos.length === 0 
                                ? "Nenhum reembolso encontrado. Crie sua primeira solicitação!"
                                : "Nenhum reembolso encontrado para este filtro."
                              }
                            </TableCell>
                          </TableRow>
                        ) : (
                          reembolsosFiltrados.map((reembolso, idx) => (
                            <TableRow
                              key={reembolso.id}
                              className={`border-gray-800 hover:bg-gray-950 ${idx % 2 === 0 ? "bg-black" : "bg-gray-950/60"}`}
                            >
                              <TableCell className="font-mono text-white">{((reembolso.tipo ?? 'membro').charAt(0).toUpperCase() + (reembolso.tipo ?? 'membro').slice(1))}</TableCell>
                              <TableCell className="text-white">{reembolso.membro}</TableCell>
                              <TableCell className="text-white capitalize">{reembolso.categoria}</TableCell>
                              <TableCell className="text-white max-w-[200px] truncate" title={reembolso.descricao}>
                                {reembolso.descricao}
                              </TableCell>
                              <TableCell className="text-white">{formatarValor(reembolso.valor)}</TableCell>
                              <TableCell className="text-white">{formatarData(reembolso.dataDespesa)}</TableCell>
                              <TableCell className="text-white">
                                <StatusBadge status={reembolso.status} />
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  {reembolso.status === "pendente" && (
                                    <>
                                      <Button 
                                        size="sm" 
                                        className="bg-green-600 text-white hover:bg-green-700"
                                        onClick={() => handleAprovar(reembolso.id)}
                                      >
                                        Aprovar
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-red-600 text-red-400 hover:bg-red-600/10"
                                        onClick={() => handleRejeitar(reembolso.id)}
                                      >
                                        Rejeitar
                                      </Button>
                                    </>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-gray-800 text-gray-300 hover:bg-gray-950"
                                    onClick={() => handleVerDetalhes(reembolso.id)}
                                  >
                                    Ver
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  )}
                </div>

                {/* Paginação simples */}
                {reembolsosFiltrados.length > 0 && (
                  <div className="flex items-center justify-between border-t border-gray-800 bg-black px-3 py-2 text-sm text-gray-400">
                    <span>Mostrando {reembolsosFiltrados.length} de {reembolsos.length} reembolsos</span>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="border-gray-800 text-gray-300 hover:bg-gray-950" disabled>
                        Anterior
                      </Button>
                      <Button variant="outline" size="sm" className="border-gray-800 text-gray-300 hover:bg-gray-950" disabled>
                        Próximo
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Modal de detalhes */}
      <ModalDetalhesReembolso
        reembolso={reembolsoSelecionado}
        isOpen={modalAberto}
        onClose={() => {
          setModalAberto(false)
          setReembolsoSelecionado(null)
        }}
        onAprovar={handleAprovar}
        onRejeitar={handleRejeitar}
      />
    </DashboardLayout>
  )
}
