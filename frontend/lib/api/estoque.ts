// Interface que define a estrutura de um produto no estoque
export interface Produto {
  id: number
  codigo: string
  nome: string
  categoria: string
  quantidade: number
  precoUnitario: number
  precoVenda: number
  descricao?: string
  fornecedor?: string
  dataCadastro: string
  dataUltimaMovimentacao?: string
  status: "em_estoque" | "estoque_baixo" | "sem_estoque"
  estoqueMinimo: number
  estoqueMaximo: number
  localizacao?: string
}

// Interface para criar um novo produto
export interface CreateProdutoDto {
  codigo: string
  nome: string
  categoria: string
  quantidade: number
  precoUnitario: number
  precoVenda: number
  descricao?: string
  fornecedor?: string
  estoqueMinimo: number
  estoqueMaximo: number
  localizacao?: string
}

// Interface para atualizar um produto existente
export interface UpdateProdutoDto {
  codigo?: string
  nome?: string
  categoria?: string
  quantidade?: number
  precoUnitario?: number
  precoVenda?: number
  descricao?: string
  fornecedor?: string
  estoqueMinimo?: number
  estoqueMaximo?: number
  localizacao?: string
}

// Interface para movimentação de estoque
export interface MovimentacaoEstoque {
  id: number
  produtoId: number
  produto: string
  tipo: "entrada" | "saida" | "ajuste"
  quantidade: number
  quantidadeAnterior: number
  quantidadeAtual: number
  motivo: string
  responsavel: string
  dataMovimentacao: string
  observacoes?: string
}

// Interface para criar uma movimentação
export interface CreateMovimentacaoDto {
  produtoId: number
  tipo: "entrada" | "saida" | "ajuste"
  quantidade: number
  motivo: string
  responsavel: string
  observacoes?: string
}

// Base URL da API - igual ao padrão das vendas
const API_BASE_URL = 'http://localhost:3001'

// Objeto com todas as funções para gerenciar produtos
export const produtoApi = {
  // Buscar todos os produtos
  async findAll(): Promise<Produto[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/produtos`)
      if (!response.ok) {
        throw new Error(`Erro ao buscar produtos: ${response.status} ${response.statusText}`)
      }
      const data = await response.json()
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Erro na API findAll:', error)
      throw error
    }
  },

  // Buscar produto por ID
  async findById(id: number): Promise<Produto> {
    const response = await fetch(`${API_BASE_URL}/produtos/${id}`)
    if (!response.ok) {
      throw new Error(`Erro ao buscar produto: ${response.status}`)
    }
    return await response.json()
  },

  // Criar novo produto
  async create(produto: CreateProdutoDto): Promise<Produto> {
    const response = await fetch(`${API_BASE_URL}/produtos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(produto),
    })
    if (!response.ok) {
      throw new Error(`Erro ao criar produto: ${response.status}`)
    }
    return await response.json()
  },

  // Atualizar produto existente
  async update(id: number, produto: UpdateProdutoDto): Promise<Produto> {
    const response = await fetch(`${API_BASE_URL}/produtos/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(produto),
    })
    if (!response.ok) {
      throw new Error(`Erro ao atualizar produto: ${response.status}`)
    }
    return await response.json()
  },

  // Deletar produto
  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/produtos/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) {
      throw new Error(`Erro ao deletar produto: ${response.status}`)
    }
  }
}

// Objeto com todas as funções para gerenciar movimentações de estoque
export const movimentacaoApi = {
  // Buscar todas as movimentações
  async findAll(): Promise<MovimentacaoEstoque[]> {
    const response = await fetch(`${API_BASE_URL}/movimentacoes`)
    if (!response.ok) {
      throw new Error(`Erro ao buscar movimentações: ${response.status}`)
    }
    return await response.json()
  },

  // Buscar movimentações por produto
  async findByProduto(produtoId: number): Promise<MovimentacaoEstoque[]> {
    const response = await fetch(`${API_BASE_URL}/movimentacoes/produto/${produtoId}`)
    if (!response.ok) {
      throw new Error(`Erro ao buscar movimentações do produto: ${response.status}`)
    }
    return await response.json()
  },

  // Criar nova movimentação
  async create(movimentacao: CreateMovimentacaoDto): Promise<MovimentacaoEstoque> {
    const response = await fetch(`${API_BASE_URL}/movimentacoes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(movimentacao),
    })
    if (!response.ok) {
      throw new Error(`Erro ao criar movimentação: ${response.status}`)
    }
    return await response.json()
  }
}