"use client"

import { useEffect, useMemo, useState } from "react"
import { softwareApi, type Software, type UpdateSoftwareDto, type CreateSoftwareDto, type SoftwareStatus } from "@/lib/api/softwares"
import { DashboardLayout } from "@/components/dashboard-layout"
import { PageHeader } from "@/components/page-header"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Database, DollarSign, Calendar, Timer, Check, ChevronDown } from "lucide-react"

const SOFTWARE_STATUS_LABEL: Record<SoftwareStatus, string> = {
  em_desenvolvimento: "Em desenvolvimento",
  concluido: "Concluído",
  cancelado: "Cancelado"
}

const SOFTWARE_STATUS_BADGE_CLASS: Record<SoftwareStatus, string> = {
  em_desenvolvimento: "bg-blue-500/15 text-blue-300 border-blue-500/40",
  concluido: "bg-green-500/15 text-green-300 border-green-500/40",
  cancelado: "bg-red-500/15 text-red-300 border-red-500/40"
}

type ScheduleStatus = "no_prazo" | "atrasado" | "sem_previsao"

const SOFTWARE_STATUS_ORDER = ["em_desenvolvimento", "concluido", "cancelado"] as const

const SOFTWARE_STATUS_OPTIONS: { value: SoftwareStatus; label: string }[] = SOFTWARE_STATUS_ORDER.map((status) => ({
  value: status,
  label: SOFTWARE_STATUS_LABEL[status]
}))

const SCHEDULE_STATUS_TEXT: Record<ScheduleStatus, string> = {
  no_prazo: "Dentro do prazo",
  atrasado: "Atrasado em relação ao cronograma",
  sem_previsao: "Sem previsão de término"
}

function fmtBRL(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function formatDate(date?: string | null) {
  if (!date) return "—"
  const dt = new Date(date)
  if (Number.isNaN(dt.getTime())) return "—"
  return dt.toLocaleDateString("pt-BR")
}

function getScheduleStatus(software: Software): ScheduleStatus {
  const hoje = new Date()
  const previsao = software.dataPrevisaoTermino ? new Date(software.dataPrevisaoTermino) : null

  if (!previsao) {
    return "sem_previsao"
  }

  const hojeSemHora = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())

  if (Number.isNaN(previsao.getTime())) {
    return "sem_previsao"
  }

  if (previsao < hojeSemHora) {
    return "atrasado"
  }

  return "no_prazo"
}

const initialFormState: CreateSoftwareDto = {
  nome: "",
  versao: "",
  valor: 0,
  dataInicio: "",
  dataPrevisaoTermino: "",
  status: "em_desenvolvimento"
}

export default function SoftwaresPage() {
  const [softwares, setSoftwares] = useState<Software[]>([])
  const [softwaresFiltrados, setSoftwaresFiltrados] = useState<Software[]>([])
  const [filtroNome, setFiltroNome] = useState("")
  const [statusSelecionado, setStatusSelecionado] = useState<"todos" | SoftwareStatus>("todos")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [softwareEditando, setSoftwareEditando] = useState<Software | null>(null)
  const [dadosEdicao, setDadosEdicao] = useState<Partial<UpdateSoftwareDto>>({})
  const [novoSoftware, setNovoSoftware] = useState<CreateSoftwareDto>(initialFormState)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true)
        const data = await softwareApi.findAll()
        const arr = Array.isArray(data) ? data : []
        setSoftwares(arr)
        setSoftwaresFiltrados(arr)
      } catch (error) {
        console.error("Erro ao carregar softwares:", error)
        setSoftwares([])
        setSoftwaresFiltrados([])
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [])

  useEffect(() => {
    const termo = filtroNome.trim().toLowerCase()
    const filtrados = softwares.filter((software) => {
      const matchesTerm = !termo ||
        software.nome.toLowerCase().includes(termo) ||
        software.versao.toLowerCase().includes(termo)

      const matchesStatus = statusSelecionado === "todos" || software.status === statusSelecionado

      return matchesTerm && matchesStatus
    })

    setSoftwaresFiltrados(filtrados)
  }, [softwares, filtroNome, statusSelecionado])

  const stats = useMemo(() => {
    if (softwares.length === 0) {
      return {
        total: 0,
        valorTotal: 0,
        noPrazo: 0,
        atrasados: 0,
        emDesenvolvimento: 0,
        proximaEntrega: null as Software | null
      }
    }

    const hoje = new Date()
    const total = softwares.length
    const valorTotal = softwares.reduce((sum, s) => sum + Number(s.valor ?? 0), 0)

  const comStatus = softwares.map((s) => getScheduleStatus(s))
  const noPrazo = comStatus.filter((status) => status === "no_prazo").length
  const atrasados = comStatus.filter((status) => status === "atrasado").length
  const emDesenvolvimento = softwares.filter((s) => s.status === "em_desenvolvimento").length

    const proximasEntregas = softwares
      .filter((s) => {
        if (!s.dataPrevisaoTermino) return false
        const previsao = new Date(s.dataPrevisaoTermino)
        return !Number.isNaN(previsao.getTime()) && previsao >= hoje
      })
      .sort((a, b) => {
        const aDate = new Date(a.dataPrevisaoTermino ?? 0).getTime()
        const bDate = new Date(b.dataPrevisaoTermino ?? 0).getTime()
        return aDate - bDate
      })

    return {
      total,
      valorTotal,
      noPrazo,
      atrasados,
      emDesenvolvimento,
      proximaEntrega: proximasEntregas[0] ?? null
    }
  }, [softwares])

  const handleCriarSoftware = async () => {
    const payload: CreateSoftwareDto = {
      nome: novoSoftware.nome,
      versao: novoSoftware.versao,
      valor: Number(novoSoftware.valor) || 0,
      dataInicio: novoSoftware.dataInicio || new Date().toISOString().slice(0, 10),
      ...(novoSoftware.dataPrevisaoTermino
        ? { dataPrevisaoTermino: novoSoftware.dataPrevisaoTermino }
        : {}),
      status: novoSoftware.status ?? "em_desenvolvimento"
    }

    try {
      setIsLoading(true)
      const criado = await softwareApi.create(payload)
      setSoftwares((prev) => [...prev, criado])
      setIsModalOpen(false)
      setNovoSoftware(initialFormState)
    } catch (error) {
      console.error("Erro ao criar software:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditarSoftware = (software: Software) => {
    setSoftwareEditando(software)
    setDadosEdicao({
      nome: software.nome,
      versao: software.versao,
      valor: Number(software.valor) ?? 0,
      dataInicio: software.dataInicio,
      dataPrevisaoTermino: software.dataPrevisaoTermino ?? "",
      status: software.status
    })
    setIsEditModalOpen(true)
  }

  const handleSalvarEdicao = async () => {
    if (!softwareEditando) return

    const payload: UpdateSoftwareDto = {
      ...dadosEdicao,
      valor: dadosEdicao.valor !== undefined ? Number(dadosEdicao.valor) : undefined,
      dataPrevisaoTermino: dadosEdicao.dataPrevisaoTermino
        ? dadosEdicao.dataPrevisaoTermino
        : undefined,
      dataInicio: dadosEdicao.dataInicio || undefined
    }

    try {
      setIsLoading(true)
      const atualizado = await softwareApi.update(softwareEditando.id, payload)
      setSoftwares((prev) => prev.map((s) => (s.id === softwareEditando.id ? atualizado : s)))
      setIsEditModalOpen(false)
      setSoftwareEditando(null)
      setDadosEdicao({})
    } catch (error) {
      console.error("Erro ao atualizar software:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoverSoftware = async (id: number) => {
    if (!confirm("Tem certeza que deseja remover este software?")) return

    try {
      setIsLoading(true)
      await softwareApi.delete(id)
      setSoftwares((prev) => prev.filter((s) => s.id !== id))
    } catch (error) {
      console.error("Erro ao remover software:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAlterarStatus = async (software: Software, novoStatus: SoftwareStatus) => {
    if (software.status === novoStatus) return

    try {
      setIsLoading(true)
      const atualizado = await softwareApi.updateStatus(software.id, novoStatus)
      setSoftwares((prev) => prev.map((s) => (s.id === software.id ? atualizado : s)))

      if (softwareEditando?.id === software.id) {
        setSoftwareEditando(atualizado)
        setDadosEdicao((prev) => ({ ...prev, status: atualizado.status }))
      }
    } catch (error) {
      console.error("Erro ao alterar status:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChangeNovoSoftware = (field: keyof CreateSoftwareDto, value: string | number) => {
    setNovoSoftware((prev) => ({
      ...prev,
      [field]: typeof value === "number" ? value : value
    }))
  }

  const handleChangeDadosEdicao = (field: keyof UpdateSoftwareDto, value: string | number) => {
    setDadosEdicao((prev) => ({
      ...prev,
      [field]: typeof value === "number" ? value : value
    }))
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="Gestão de Softwares"
          description="Acompanhe o ciclo de desenvolvimento e prazos dos softwares internos"
        />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-gray-800 bg-black">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Total de Softwares</CardTitle>
              <Database className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.total}</div>
              <p className="text-xs text-gray-500">{stats.emDesenvolvimento} em desenvolvimento contínuo</p>
            </CardContent>
          </Card>

          <Card className="border-gray-800 bg-black">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Valor Investido</CardTitle>
              <DollarSign className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{fmtBRL(stats.valorTotal)}</div>
              <p className="text-xs text-gray-500">Orçamento somado dos projetos ativos</p>
            </CardContent>
          </Card>

          <Card className="border-gray-800 bg-black">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Projetos no Prazo</CardTitle>
              <Timer className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.noPrazo}</div>
              <p className="text-xs text-gray-500">{stats.atrasados} atrasados</p>
            </CardContent>
          </Card>

          <Card className="border-gray-800 bg-black">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Próxima Entrega</CardTitle>
              <Calendar className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-semibold text-white truncate">
                {stats.proximaEntrega ? stats.proximaEntrega.nome : "Sem previsão"}
              </div>
              <p className="text-xs text-gray-500">
                {stats.proximaEntrega ? formatDate(stats.proximaEntrega.dataPrevisaoTermino ?? undefined) : ""}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 gap-4">
            <Input
              placeholder="Buscar por nome ou versão..."
              value={filtroNome}
              onChange={(e) => setFiltroNome(e.target.value)}
              className="max-w-sm bg-gray-900 border-gray-700 text-white"
            />
            <select
              value={statusSelecionado}
              onChange={(e) => setStatusSelecionado(e.target.value as "todos" | SoftwareStatus)}
              className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white"
            >
              <option value="todos">Todos os status</option>
              {SOFTWARE_STATUS_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="bg-orange-500 hover:bg-orange-600">
            Adicionar Software
          </Button>
        </div>

        <Card className="border-gray-800 bg-black">
          <CardHeader>
            <CardTitle className="text-white">
              Softwares ({softwaresFiltrados.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-800">
                    <TableHead className="text-gray-300">Nome</TableHead>
                    <TableHead className="text-gray-300">Versão</TableHead>
                    <TableHead className="text-gray-300">Valor</TableHead>
                    <TableHead className="text-gray-300">Data de Início</TableHead>
                    <TableHead className="text-gray-300">Previsão de Término</TableHead>
                    <TableHead className="text-gray-300">Status</TableHead>
                    <TableHead className="text-gray-300">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {softwaresFiltrados.map((software) => {
                    const scheduleStatus = getScheduleStatus(software)

                    return (
                      <TableRow key={software.id} className="border-gray-800">
                        <TableCell className="text-white font-medium">{software.nome}</TableCell>
                        <TableCell className="text-gray-300">{software.versao}</TableCell>
                        <TableCell className="text-gray-300">{fmtBRL(Number(software.valor))}</TableCell>
                        <TableCell className="text-gray-300">{formatDate(software.dataInicio)}</TableCell>
                        <TableCell className="text-gray-300">{formatDate(software.dataPrevisaoTermino)}</TableCell>
                        <TableCell className="space-y-1">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 px-2 text-sm text-white hover:bg-gray-800"
                                disabled={isLoading}
                              >
                                <Badge className={`border ${SOFTWARE_STATUS_BADGE_CLASS[software.status]} mr-1`}>
                                  {SOFTWARE_STATUS_LABEL[software.status]}
                                </Badge>
                                <ChevronDown className="h-4 w-4 text-gray-400" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-black border border-gray-800 text-white">
                              <DropdownMenuLabel>Alterar status</DropdownMenuLabel>
                              {SOFTWARE_STATUS_OPTIONS.map(({ value, label }) => (
                                <DropdownMenuItem
                                  key={value}
                                  disabled={value === software.status || isLoading}
                                  onClick={() => handleAlterarStatus(software, value)}
                                  className="focus:bg-gray-800 focus:text-white"
                                >
                                  <div className="flex w-full items-center justify-between">
                                    <span>{label}</span>
                                    {value === software.status ? <Check className="h-4 w-4 text-green-400" /> : null}
                                  </div>
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                          {/* schedule status text removed as requested */}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditarSoftware(software)}
                              className="border-gray-700 text-gray-300 hover:bg-gray-800"
                            >
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleRemoverSoftware(software.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Remover
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-2xl border-gray-800 bg-black text-white">
            <DialogHeader>
              <DialogTitle>Adicionar Novo Software</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nome" className="text-gray-300">Nome do Software</Label>
                  <Input
                    id="nome"
                    value={novoSoftware.nome}
                    onChange={(e) => handleChangeNovoSoftware("nome", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white"
                    placeholder="Ex: Plataforma de Integrações"
                  />
                </div>
                <div>
                  <Label htmlFor="versao" className="text-gray-300">Versão</Label>
                  <Input
                    id="versao"
                    value={novoSoftware.versao}
                    onChange={(e) => handleChangeNovoSoftware("versao", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white"
                    placeholder="Ex: 2.0.1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="valor" className="text-gray-300">Valor Estimado</Label>
                  <Input
                    id="valor"
                    type="number"
                    step="0.01"
                    value={novoSoftware.valor}
                    onChange={(e) => handleChangeNovoSoftware("valor", Number(e.target.value))}
                    className="bg-gray-900 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="dataInicio" className="text-gray-300">Data de Início</Label>
                  <Input
                    id="dataInicio"
                    type="date"
                    value={novoSoftware.dataInicio || ""}
                    onChange={(e) => handleChangeNovoSoftware("dataInicio", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="dataPrevisaoTermino" className="text-gray-300">Previsão de Término</Label>
                <Input
                  id="dataPrevisaoTermino"
                  type="date"
                  value={novoSoftware.dataPrevisaoTermino || ""}
                  onChange={(e) => handleChangeNovoSoftware("dataPrevisaoTermino", e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white"
                />
                <p className="mt-1 text-xs text-gray-500">Deixe em branco para projetos contínuos.</p>
              </div>
              <div>
                <Label htmlFor="status" className="text-gray-300">Status inicial</Label>
                <select
                  id="status"
                  value={novoSoftware.status ?? "em_desenvolvimento"}
                  onChange={(e) => handleChangeNovoSoftware("status", e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-white"
                >
                  {SOFTWARE_STATUS_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsModalOpen(false)
                    setNovoSoftware(initialFormState)
                  }}
                  className="border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Cancelar
                </Button>
                <Button onClick={handleCriarSoftware} disabled={isLoading} className="bg-orange-500 hover:bg-orange-600">
                  {isLoading ? "Criando..." : "Criar Software"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="max-w-2xl border-gray-800 bg-black text-white">
            <DialogHeader>
              <DialogTitle>Editar Software</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-nome" className="text-gray-300">Nome do Software</Label>
                  <Input
                    id="edit-nome"
                    value={dadosEdicao.nome ?? ""}
                    onChange={(e) => handleChangeDadosEdicao("nome", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-versao" className="text-gray-300">Versão</Label>
                  <Input
                    id="edit-versao"
                    value={dadosEdicao.versao ?? ""}
                    onChange={(e) => handleChangeDadosEdicao("versao", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-valor" className="text-gray-300">Valor Estimado</Label>
                  <Input
                    id="edit-valor"
                    type="number"
                    step="0.01"
                    value={dadosEdicao.valor ?? 0}
                    onChange={(e) => handleChangeDadosEdicao("valor", Number(e.target.value))}
                    className="bg-gray-900 border-gray-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-dataInicio" className="text-gray-300">Data de Início</Label>
                  <Input
                    id="edit-dataInicio"
                    type="date"
                    value={dadosEdicao.dataInicio ?? ""}
                    onChange={(e) => handleChangeDadosEdicao("dataInicio", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-dataPrevisaoTermino" className="text-gray-300">Previsão de Término</Label>
                <Input
                  id="edit-dataPrevisaoTermino"
                  type="date"
                  value={dadosEdicao.dataPrevisaoTermino ?? ""}
                  onChange={(e) => handleChangeDadosEdicao("dataPrevisaoTermino", e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white"
                />
              </div>
              <div>
                <Label htmlFor="edit-status" className="text-gray-300">Status</Label>
                <select
                  id="edit-status"
                  value={dadosEdicao.status ?? softwareEditando?.status ?? "em_desenvolvimento"}
                  onChange={(e) => handleChangeDadosEdicao("status", e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-white"
                >
                  {SOFTWARE_STATUS_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditModalOpen(false)
                    setSoftwareEditando(null)
                    setDadosEdicao({})
                  }}
                  className="border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Cancelar
                </Button>
                <Button onClick={handleSalvarEdicao} disabled={isLoading} className="bg-orange-500 hover:bg-orange-600">
                  {isLoading ? "Salvando..." : "Salvar Alterações"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}