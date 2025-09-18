"use client"

import { useEffect, useMemo, useState } from "react"
import { produtoApi, type Produto, type UpdateProdutoDto, type CreateProdutoDto } from "@/lib/api/estoque"
import { DashboardLayout } from "@/components/dashboard-layout"
import { PageHeader } from "@/components/page-header"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { ArrowUp, ArrowDown, Package, DollarSign, AlertTriangle, Boxes } from "lucide-react"

function StatusBadge({ status }: { status: Produto["status"] }) {
  const classes =
    status === "em_estoque"
      ? "bg-green-500/15 text-green-400 border-green-500/20"
      : status === "estoque_baixo"
      ? "bg-yellow-500/15 text-yellow-400 border-yellow-500/20"
      : "bg-red-500/15 text-red-400 border-red-500/20"
  const label = status === "em_estoque" ? "Em estoque" : status === "estoque_baixo" ? "Estoque baixo" : "Sem estoque"
  return <Badge className={classes}>{label}</Badge>
}

export default function EstoquePage() {
  // Dados
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [produtosFiltrados, setProdutosFiltrados] = useState<Produto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filtro
  const [filtroTexto, setFiltroTexto] = useState("")
  const [aba, setAba] = useState<"todas" | Produto["status"]>("todas")

  // Modais
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null)
  const [isDetalhesOpen, setIsDetalhesOpen] = useState(false)
  const [produtoEditando, setProdutoEditando] = useState<Produto | null>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [salvando, setSalvando] = useState(false)

  // Criação
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [criando, setCriando] = useState(false)
  const [novo, setNovo] = useState({
    codigo: "",
    nome: "",
    categoria: "",
    quantidade: "",
    precoUnitario: "",
    precoVenda: "",
    estoqueMinimo: "",
    estoqueMaximo: "",
    fornecedor: "",
    localizacao: "",
    descricao: "",
  })

  // Form de edição
  const [edicao, setEdicao] = useState({
    nome: "",
    categoria: "",
    quantidade: "",
    precoUnitario: "",
    precoVenda: "",
    estoqueMinimo: "",
    estoqueMaximo: "",
    fornecedor: "",
    localizacao: "",
    descricao: "",
  })

  // Carregar produtos
  useEffect(() => {
    let cancelado = false
    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await produtoApi.findAll()
        if (!cancelado) {
          const arr = Array.isArray(data) ? data : []
          setProdutos(arr)
          setProdutosFiltrados(arr)
        }
      } catch (e: any) {
        if (!cancelado) setError(e?.message ?? "Falha ao carregar produtos")
      } finally {
        if (!cancelado) setLoading(false)
      }
    })()
    return () => {
      cancelado = true
    }
  }, [])

  // Aplicar filtro de texto
  useEffect(() => {
    if (!filtroTexto.trim()) {
      setProdutosFiltrados(produtos)
    } else {
      const t = filtroTexto.toLowerCase()
      setProdutosFiltrados(
        produtos.filter((p) =>
          [p.nome, p.codigo, p.categoria, p.fornecedor]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(t))
        )
      )
    }
  }, [filtroTexto, produtos])

  // Filtra por aba (status)
  const produtosDaAba = useMemo(() => {
    if (aba === "todas") return produtosFiltrados
    return produtosFiltrados.filter((p) => p.status === aba)
  }, [aba, produtosFiltrados])

  // Métricas
  const totalItens = useMemo(() => produtos.reduce((acc, p) => acc + (p.quantidade || 0), 0), [produtos])
  const totalProdutos = produtos.length
  const itensBaixos = produtos.filter((p) => p.status === "estoque_baixo").length
  const itensSem = produtos.filter((p) => p.status === "sem_estoque").length
  const valorEmEstoque = useMemo(
    () =>
      produtos.reduce((acc, p) => acc + (p.quantidade || 0) * (p.precoVenda || p.precoUnitario || 0), 0),
    [produtos]
  )

  function handleVerProduto(p: Produto) {
    setProdutoSelecionado(p)
    setIsDetalhesOpen(true)
  }

  function handleEditarProduto(p: Produto) {
    setProdutoEditando(p)
    setEdicao({
      nome: p.nome || "",
      categoria: p.categoria || "",
      quantidade: String(p.quantidade ?? ""),
      precoUnitario: String(p.precoUnitario ?? ""),
      precoVenda: String(p.precoVenda ?? ""),
      estoqueMinimo: String(p.estoqueMinimo ?? ""),
      estoqueMaximo: String(p.estoqueMaximo ?? ""),
      fornecedor: p.fornecedor || "",
      localizacao: p.localizacao || "",
      descricao: p.descricao || "",
    })
    setIsEditOpen(true)
  }

  function setCampoEdicao<K extends keyof typeof edicao>(campo: K, valor: string) {
    setEdicao((prev) => ({ ...prev, [campo]: valor }))
  }

  async function handleSalvarEdicao() {
    if (!produtoEditando) return
    setSalvando(true)
    try {
      const payload: UpdateProdutoDto = {
        nome: edicao.nome || undefined,
        categoria: edicao.categoria || undefined,
        quantidade: edicao.quantidade ? Number(edicao.quantidade) : undefined,
        precoUnitario: edicao.precoUnitario ? Number(edicao.precoUnitario) : undefined,
        precoVenda: edicao.precoVenda ? Number(edicao.precoVenda) : undefined,
        estoqueMinimo: edicao.estoqueMinimo ? Number(edicao.estoqueMinimo) : undefined,
        estoqueMaximo: edicao.estoqueMaximo ? Number(edicao.estoqueMaximo) : undefined,
        fornecedor: edicao.fornecedor || undefined,
        localizacao: edicao.localizacao || undefined,
        descricao: edicao.descricao || undefined,
      }
      const atualizado = await produtoApi.update(produtoEditando.id, payload)
      // Atualiza a lista local
      setProdutos((prev) => prev.map((p) => (p.id === atualizado.id ? atualizado : p)))
      setIsEditOpen(false)
      setProdutoEditando(null)
    } catch (e) {
      console.error("Erro ao atualizar produto", e)
      // Mantemos o modal aberto para o usuário tentar novamente
    } finally {
      setSalvando(false)
    }
  }

  return (
    <DashboardLayout>
      <PageHeader
        title="Estoque"
        description="Gerencie e monitore o estoque de produtos"
        actions={
          <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => setIsCreateOpen(true)}>
            Adicionar Produto
          </Button>
        }
      />

      {error && (
        <div className="mb-4 rounded border border-red-600/30 bg-red-900/20 p-3 text-red-300">
          Erro ao carregar produtos: {error}
        </div>
      )}

      {/* Indicadores rápidos */}
      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Produtos Cadastrados</CardTitle>
              <Package className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{totalProdutos}</div>
            <p className="mt-1 flex items-center text-xs text-green-400">
              <ArrowUp className="mr-1 h-3 w-3" />
              Atualizado em tempo real
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Itens em Estoque</CardTitle>
              <Boxes className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{totalItens}</div>
            <p className="mt-1 flex items-center text-xs text-green-400">
              <ArrowUp className="mr-1 h-3 w-3" />
              Estoque total
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Valor em Estoque</CardTitle>
              <DollarSign className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{valorEmEstoque.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            <p className="mt-1 flex items-center text-xs text-green-400">
              <ArrowUp className="mr-1 h-3 w-3" />
              Preço de venda estimado
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-800 bg-black">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Atenção</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-white">{itensBaixos + itensSem}</div>
            <p className="mt-1 flex items-center text-xs text-red-400">
              <ArrowDown className="mr-1 h-3 w-3" />
              {itensBaixos} baixo • {itensSem} sem
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Abas por status */}
      <Tabs defaultValue="todas" className="w-full" onValueChange={(v) => setAba(v as any)}>
        <TabsList className="grid w-full grid-cols-4 bg-gray-900 text-gray-300">
          <TabsTrigger value="todas" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Todos</TabsTrigger>
          <TabsTrigger value="em_estoque" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Em estoque</TabsTrigger>
          <TabsTrigger value="estoque_baixo" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Baixo</TabsTrigger>
          <TabsTrigger value="sem_estoque" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Sem</TabsTrigger>
        </TabsList>

        <TabsContent value="todas" className="mt-6">
          <Card className="border-gray-800 bg-black">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Todos os Produtos</CardTitle>
                <div className="flex gap-2">
                  <Input
                    placeholder="Buscar produtos..."
                    className="w-64 bg-gray-900 border-gray-800 text-white placeholder:text-gray-500"
                    value={filtroTexto}
                    onChange={(e) => setFiltroTexto(e.target.value)}
                  />
                  <Button className="bg-orange-500 hover:bg-orange-600">Filtrar</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="p-6 text-gray-400">Carregando produtos…</div>
              ) : produtosDaAba.length === 0 ? (
                <div className="p-6 text-gray-400">Nenhum produto encontrado.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-800">
                      <TableHead className="text-gray-300">Código</TableHead>
                      <TableHead className="text-gray-300">Produto</TableHead>
                      <TableHead className="text-gray-300">Categoria</TableHead>
                      <TableHead className="text-gray-300">Fornecedor</TableHead>
                      <TableHead className="text-gray-300 text-right">Qtd</TableHead>
                      <TableHead className="text-gray-300 text-right">Preço Unit.</TableHead>
                      <TableHead className="text-gray-300 text-right">Preço Venda</TableHead>
                      <TableHead className="text-gray-300">Status</TableHead>
                      <TableHead className="text-gray-300">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {produtosDaAba.map((p) => (
                      <TableRow key={p.id} className="border-gray-800 hover:bg-gray-900">
                        <TableCell className="text-white font-medium">{p.codigo}</TableCell>
                        <TableCell className="text-white">{p.nome}</TableCell>
                        <TableCell className="text-gray-300">{p.categoria}</TableCell>
                        <TableCell className="text-gray-300">{p.fornecedor}</TableCell>
                        <TableCell className="text-right text-white">{p.quantidade}</TableCell>
                        <TableCell className="text-right text-white">{(p.precoUnitario ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                        <TableCell className="text-right text-white">{(p.precoVenda ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                        <TableCell><StatusBadge status={p.status} /></TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleVerProduto(p)}>
                              Ver
                            </Button>
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleEditarProduto(p)}>
                              Editar
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* As outras abas reutilizam a mesma lista filtrada por status via state "aba" */}
        <TabsContent value="em_estoque" className="mt-6">
          <Card className="border-gray-800 bg-black">
            <CardHeader>
              <CardTitle className="text-white">Produtos em Estoque</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="p-6 text-gray-400">Carregando…</div>
              ) : produtosDaAba.length === 0 ? (
                <div className="p-6 text-gray-400">Nenhum produto nesta categoria.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-800">
                      <TableHead className="text-gray-300">Código</TableHead>
                      <TableHead className="text-gray-300">Produto</TableHead>
                      <TableHead className="text-gray-300">Categoria</TableHead>
                      <TableHead className="text-gray-300">Qtd</TableHead>
                      <TableHead className="text-gray-300">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {produtosDaAba.map((p) => (
                      <TableRow key={p.id} className="border-gray-800 hover:bg-gray-900">
                        <TableCell className="text-white font-medium">{p.codigo}</TableCell>
                        <TableCell className="text-white">{p.nome}</TableCell>
                        <TableCell className="text-gray-300">{p.categoria}</TableCell>
                        <TableCell className="text-white">{p.quantidade}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleVerProduto(p)}>Ver</Button>
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleEditarProduto(p)}>Editar</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="estoque_baixo" className="mt-6">
          <Card className="border-gray-800 bg-black">
            <CardHeader>
              <CardTitle className="text-white">Estoque Baixo</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="p-6 text-gray-400">Carregando…</div>
              ) : produtosDaAba.length === 0 ? (
                <div className="p-6 text-gray-400">Nenhum produto com estoque baixo.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-800">
                      <TableHead className="text-gray-300">Código</TableHead>
                      <TableHead className="text-gray-300">Produto</TableHead>
                      <TableHead className="text-gray-300">Qtd</TableHead>
                      <TableHead className="text-gray-300">Mínimo</TableHead>
                      <TableHead className="text-gray-300">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {produtosDaAba.map((p) => (
                      <TableRow key={p.id} className="border-gray-800 hover:bg-gray-900">
                        <TableCell className="text-white font-medium">{p.codigo}</TableCell>
                        <TableCell className="text-white">{p.nome}</TableCell>
                        <TableCell className="text-white">{p.quantidade}</TableCell>
                        <TableCell className="text-gray-300">{p.estoqueMinimo}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleVerProduto(p)}>Ver</Button>
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleEditarProduto(p)}>Repor</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sem_estoque" className="mt-6">
          <Card className="border-gray-800 bg-black">
            <CardHeader>
              <CardTitle className="text-white">Sem Estoque</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="p-6 text-gray-400">Carregando…</div>
              ) : produtosDaAba.length === 0 ? (
                <div className="p-6 text-gray-400">Nenhum produto sem estoque.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-800">
                      <TableHead className="text-gray-300">Código</TableHead>
                      <TableHead className="text-gray-300">Produto</TableHead>
                      <TableHead className="text-gray-300">Categoria</TableHead>
                      <TableHead className="text-gray-300">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {produtosDaAba.map((p) => (
                      <TableRow key={p.id} className="border-gray-800 hover:bg-gray-900">
                        <TableCell className="text-white font-medium">{p.codigo}</TableCell>
                        <TableCell className="text-white">{p.nome}</TableCell>
                        <TableCell className="text-gray-300">{p.categoria}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleVerProduto(p)}>Ver</Button>
                            <Button size="sm" variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => handleEditarProduto(p)}>Editar</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal de criação */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-black border-gray-800 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Novo Produto</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300" htmlFor="cr-codigo">Código</Label>
                <Input id="cr-codigo" className="bg-gray-900 border-gray-700 text-white" value={novo.codigo} onChange={(e) => setNovo((p) => ({ ...p, codigo: e.target.value }))} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="cr-nome">Nome</Label>
                <Input id="cr-nome" className="bg-gray-900 border-gray-700 text-white" value={novo.nome} onChange={(e) => setNovo((p) => ({ ...p, nome: e.target.value }))} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300" htmlFor="cr-categoria">Categoria</Label>
                <Input id="cr-categoria" className="bg-gray-900 border-gray-700 text-white" value={novo.categoria} onChange={(e) => setNovo((p) => ({ ...p, categoria: e.target.value }))} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="cr-fornecedor">Fornecedor</Label>
                <Input id="cr-fornecedor" className="bg-gray-900 border-gray-700 text-white" value={novo.fornecedor} onChange={(e) => setNovo((p) => ({ ...p, fornecedor: e.target.value }))} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-gray-300" htmlFor="cr-quantidade">Quantidade</Label>
                <Input id="cr-quantidade" type="number" className="bg-gray-900 border-gray-700 text-white" value={novo.quantidade} onChange={(e) => setNovo((p) => ({ ...p, quantidade: e.target.value }))} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="cr-precoUnitario">Preço Unitário</Label>
                <Input id="cr-precoUnitario" type="number" step="0.01" className="bg-gray-900 border-gray-700 text-white" value={novo.precoUnitario} onChange={(e) => setNovo((p) => ({ ...p, precoUnitario: e.target.value }))} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="cr-precoVenda">Preço de Venda</Label>
                <Input id="cr-precoVenda" type="number" step="0.01" className="bg-gray-900 border-gray-700 text-white" value={novo.precoVenda} onChange={(e) => setNovo((p) => ({ ...p, precoVenda: e.target.value }))} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-gray-300" htmlFor="cr-min">Estoque Mínimo</Label>
                <Input id="cr-min" type="number" className="bg-gray-900 border-gray-700 text-white" value={novo.estoqueMinimo} onChange={(e) => setNovo((p) => ({ ...p, estoqueMinimo: e.target.value }))} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="cr-max">Estoque Máximo</Label>
                <Input id="cr-max" type="number" className="bg-gray-900 border-gray-700 text-white" value={novo.estoqueMaximo} onChange={(e) => setNovo((p) => ({ ...p, estoqueMaximo: e.target.value }))} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="cr-localizacao">Localização</Label>
                <Input id="cr-localizacao" className="bg-gray-900 border-gray-700 text-white" value={novo.localizacao} onChange={(e) => setNovo((p) => ({ ...p, localizacao: e.target.value }))} />
              </div>
            </div>

            <div>
              <Label className="text-gray-300" htmlFor="cr-descricao">Descrição</Label>
              <Input id="cr-descricao" className="bg-gray-900 border-gray-700 text-white" value={novo.descricao} onChange={(e) => setNovo((p) => ({ ...p, descricao: e.target.value }))} placeholder="Detalhes do produto" />
            </div>

            <div className="mt-2 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsCreateOpen(false)} className="border-gray-700 text-gray-300 hover:bg-gray-800">
                Cancelar
              </Button>
              <Button
                onClick={async () => {
                  setCriando(true)
                  try {
                    const payload: CreateProdutoDto = {
                      codigo: novo.codigo,
                      nome: novo.nome,
                      categoria: novo.categoria,
                      quantidade: Number(novo.quantidade),
                      precoUnitario: Number(novo.precoUnitario),
                      precoVenda: Number(novo.precoVenda),
                      estoqueMinimo: Number(novo.estoqueMinimo),
                      estoqueMaximo: Number(novo.estoqueMaximo),
                      fornecedor: novo.fornecedor || undefined,
                      localizacao: novo.localizacao || undefined,
                      descricao: novo.descricao || undefined,
                    }
                    const criado = await produtoApi.create(payload)
                    setProdutos((prev) => [criado, ...prev])
                    setProdutosFiltrados((prev) => [criado, ...prev])
                    setIsCreateOpen(false)
                    setNovo({
                      codigo: "",
                      nome: "",
                      categoria: "",
                      quantidade: "",
                      precoUnitario: "",
                      precoVenda: "",
                      estoqueMinimo: "",
                      estoqueMaximo: "",
                      fornecedor: "",
                      localizacao: "",
                      descricao: "",
                    })
                  } catch (e) {
                    console.error("Erro ao criar produto", e)
                  } finally {
                    setCriando(false)
                  }
                }}
                disabled={
                  criando ||
                  !novo.codigo ||
                  !novo.nome ||
                  !novo.categoria ||
                  !novo.quantidade ||
                  !novo.precoUnitario ||
                  !novo.precoVenda ||
                  !novo.estoqueMinimo ||
                  !novo.estoqueMaximo
                }
                className="bg-orange-500 hover:bg-orange-600"
              >
                {criando ? "Salvando..." : "Adicionar Produto"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de detalhes */}
      <Dialog open={isDetalhesOpen} onOpenChange={setIsDetalhesOpen}>
        <DialogContent className="bg-black border-gray-800 text-white max-w-3xl">
          <DialogHeader>
            <DialogTitle>Detalhes do Produto {produtoSelecionado ? `#${produtoSelecionado.codigo}` : ""}</DialogTitle>
          </DialogHeader>
          {produtoSelecionado && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-lg border border-gray-700 bg-gray-800/50 p-4">
                  <p className="text-sm text-gray-400">Produto</p>
                  <p className="text-lg font-semibold text-white">{produtoSelecionado.nome}</p>
                </div>
                <div className="rounded-lg border border-gray-700 bg-gray-800/50 p-4">
                  <p className="text-sm text-gray-400">Categoria</p>
                  <p className="text-white">{produtoSelecionado.categoria}</p>
                </div>
                <div className="rounded-lg border border-gray-700 bg-gray-800/50 p-4">
                  <p className="text-sm text-gray-400">Status</p>
                  <div className="mt-1"><StatusBadge status={produtoSelecionado.status} /></div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-gray-700 bg-gray-800/50 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">
                    <Boxes className="h-5 w-5 text-blue-400" />
                    Estoque
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-400">Qtd</p>
                      <p className="text-2xl font-bold text-white">{produtoSelecionado.quantidade}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-400">Mínimo</p>
                      <p className="text-2xl font-bold text-white">{produtoSelecionado.estoqueMinimo}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-400">Máximo</p>
                      <p className="text-2xl font-bold text-white">{produtoSelecionado.estoqueMaximo}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-700 bg-gray-800/50 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">
                    <DollarSign className="h-5 w-5 text-green-400" />
                    Precificação
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-400">Preço Unitário</p>
                      <p className="text-2xl font-bold text-white">{(produtoSelecionado.precoUnitario ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Preço de Venda</p>
                      <p className="text-2xl font-bold text-green-300">{(produtoSelecionado.precoVenda ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-gray-700 bg-gray-800/50 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-white">Informações adicionais</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <p className="text-sm text-gray-400">Fornecedor</p>
                    <p className="text-white">{produtoSelecionado.fornecedor || "—"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Localização</p>
                    <p className="text-white">{produtoSelecionado.localizacao || "—"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Cadastro</p>
                    <p className="text-white">{new Date(produtoSelecionado.dataCadastro).toLocaleString()}</p>
                  </div>
                  {produtoSelecionado.dataUltimaMovimentacao && (
                    <div>
                      <p className="text-sm text-gray-400">Última Movimentação</p>
                      <p className="text-white">{new Date(produtoSelecionado.dataUltimaMovimentacao).toLocaleString()}</p>
                    </div>
                  )}
                </div>
                {produtoSelecionado.descricao && (
                  <div className="mt-3 rounded-lg border border-gray-700 bg-gray-900/50 p-3 text-gray-300">
                    {produtoSelecionado.descricao}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de edição */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-black border-gray-800 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Produto {produtoEditando ? `#${produtoEditando.codigo}` : ""}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300" htmlFor="ed-nome">Nome</Label>
                <Input id="ed-nome" className="bg-gray-900 border-gray-700 text-white" value={edicao.nome} onChange={(e) => setCampoEdicao("nome", e.target.value)} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="ed-categoria">Categoria</Label>
                <Input id="ed-categoria" className="bg-gray-900 border-gray-700 text-white" value={edicao.categoria} onChange={(e) => setCampoEdicao("categoria", e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-gray-300" htmlFor="ed-quantidade">Quantidade</Label>
                <Input id="ed-quantidade" type="number" className="bg-gray-900 border-gray-700 text-white" value={edicao.quantidade} onChange={(e) => setCampoEdicao("quantidade", e.target.value)} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="ed-precoUnitario">Preço Unitário</Label>
                <Input id="ed-precoUnitario" type="number" step="0.01" className="bg-gray-900 border-gray-700 text-white" value={edicao.precoUnitario} onChange={(e) => setCampoEdicao("precoUnitario", e.target.value)} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="ed-precoVenda">Preço de Venda</Label>
                <Input id="ed-precoVenda" type="number" step="0.01" className="bg-gray-900 border-gray-700 text-white" value={edicao.precoVenda} onChange={(e) => setCampoEdicao("precoVenda", e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300" htmlFor="ed-min">Estoque Mínimo</Label>
                <Input id="ed-min" type="number" className="bg-gray-900 border-gray-700 text-white" value={edicao.estoqueMinimo} onChange={(e) => setCampoEdicao("estoqueMinimo", e.target.value)} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="ed-max">Estoque Máximo</Label>
                <Input id="ed-max" type="number" className="bg-gray-900 border-gray-700 text-white" value={edicao.estoqueMaximo} onChange={(e) => setCampoEdicao("estoqueMaximo", e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300" htmlFor="ed-fornecedor">Fornecedor</Label>
                <Input id="ed-fornecedor" className="bg-gray-900 border-gray-700 text-white" value={edicao.fornecedor} onChange={(e) => setCampoEdicao("fornecedor", e.target.value)} />
              </div>
              <div>
                <Label className="text-gray-300" htmlFor="ed-localizacao">Localização</Label>
                <Input id="ed-localizacao" className="bg-gray-900 border-gray-700 text-white" value={edicao.localizacao} onChange={(e) => setCampoEdicao("localizacao", e.target.value)} />
              </div>
            </div>

            <div>
              <Label className="text-gray-300" htmlFor="ed-descricao">Descrição</Label>
              <Input id="ed-descricao" className="bg-gray-900 border-gray-700 text-white" value={edicao.descricao} onChange={(e) => setCampoEdicao("descricao", e.target.value)} placeholder="Detalhes do produto" />
            </div>

            <div className="mt-2 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsEditOpen(false)} className="border-gray-700 text-gray-300 hover:bg-gray-800">
                Cancelar
              </Button>
              <Button onClick={handleSalvarEdicao} disabled={salvando || !edicao.nome} className="bg-orange-500 hover:bg-orange-600">
                {salvando ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
