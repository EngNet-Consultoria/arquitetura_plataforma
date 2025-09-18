import { Controller, Get, Post, Put, Delete, Body, Param, HttpException, HttpStatus } from '@nestjs/common';

// Interface do produto (provisória até ter entidade)
interface Produto {
  id: number;
  codigo: string;
  nome: string;
  categoria: string;
  quantidade: number;
  precoUnitario: number;
  precoVenda: number;
  descricao?: string;
  fornecedor?: string;
  dataCadastro: string;
  dataUltimaMovimentacao?: string;
  status: "em_estoque" | "estoque_baixo" | "sem_estoque";
  estoqueMinimo: number;
  estoqueMaximo: number;
  localizacao?: string;
}

interface CreateProdutoDto {
  codigo: string;
  nome: string;
  categoria: string;
  quantidade: number;
  precoUnitario: number;
  precoVenda: number;
  descricao?: string;
  fornecedor?: string;
  estoqueMinimo: number;
  estoqueMaximo: number;
  localizacao?: string;
}

@Controller('produtos')
export class ProdutosController {
  private produtos: Produto[] = [
    {
      id: 1,
      codigo: "PRD001",
      nome: "Smartphone Galaxy S24",
      categoria: "Eletrônicos",
      quantidade: 45,
      precoUnitario: 2000.00,
      precoVenda: 2999.00,
      descricao: "Smartphone Samsung Galaxy S24 128GB",
      fornecedor: "Samsung",
      dataCadastro: new Date().toISOString(),
      status: "em_estoque",
      estoqueMinimo: 10,
      estoqueMaximo: 100,
      localizacao: "Setor A, Prateleira 1"
    },
    {
      id: 2,
      codigo: "PRD002",
      nome: "Notebook Dell XPS 13",
      categoria: "Informática",
      quantidade: 12,
      precoUnitario: 3500.00,
      precoVenda: 4899.00,
      descricao: "Notebook Dell XPS 13 Intel i7 16GB RAM",
      fornecedor: "Dell",
      dataCadastro: new Date().toISOString(),
      status: "em_estoque",
      estoqueMinimo: 5,
      estoqueMaximo: 50,
      localizacao: "Setor B, Prateleira 2"
    },
    {
      id: 3,
      codigo: "PRD003",
      nome: "Fone Bluetooth JBL",
      categoria: "Acessórios",
      quantidade: 3,
      precoUnitario: 150.00,
      precoVenda: 299.00,
      descricao: "Fone de ouvido Bluetooth JBL Tune 510BT",
      fornecedor: "JBL",
      dataCadastro: new Date().toISOString(),
      status: "estoque_baixo",
      estoqueMinimo: 5,
      estoqueMaximo: 30,
      localizacao: "Setor C, Prateleira 1"
    }
  ];

  private nextId = 4;

  @Get()
  findAll(): Produto[] {
    return this.produtos;
  }

  @Get(':id')
  findOne(@Param('id') id: string): Produto {
    const produto = this.produtos.find(p => p.id === parseInt(id));
    if (!produto) {
      throw new HttpException('Produto não encontrado', HttpStatus.NOT_FOUND);
    }
    return produto;
  }

  @Post()
  create(@Body() createProdutoDto: CreateProdutoDto): Produto {
    // Determina o status baseado na quantidade vs estoque mínimo
    let status: "em_estoque" | "estoque_baixo" | "sem_estoque";
    if (createProdutoDto.quantidade === 0) {
      status = "sem_estoque";
    } else if (createProdutoDto.quantidade <= createProdutoDto.estoqueMinimo) {
      status = "estoque_baixo";
    } else {
      status = "em_estoque";
    }

    const novoProduto: Produto = {
      id: this.nextId++,
      ...createProdutoDto,
      dataCadastro: new Date().toISOString(),
      status
    };

    this.produtos.push(novoProduto);
    return novoProduto;
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateProdutoDto: Partial<CreateProdutoDto>): Produto {
    const index = this.produtos.findIndex(p => p.id === parseInt(id));
    if (index === -1) {
      throw new HttpException('Produto não encontrado', HttpStatus.NOT_FOUND);
    }

    const produtoAtualizado = {
      ...this.produtos[index],
      ...updateProdutoDto,
      dataUltimaMovimentacao: new Date().toISOString()
    };

    // Atualiza o status se a quantidade foi alterada
    if (updateProdutoDto.quantidade !== undefined) {
      if (updateProdutoDto.quantidade === 0) {
        produtoAtualizado.status = "sem_estoque";
      } else if (updateProdutoDto.quantidade <= produtoAtualizado.estoqueMinimo) {
        produtoAtualizado.status = "estoque_baixo";
      } else {
        produtoAtualizado.status = "em_estoque";
      }
    }

    this.produtos[index] = produtoAtualizado;
    return produtoAtualizado;
  }

  @Delete(':id')
  remove(@Param('id') id: string): { message: string } {
    const index = this.produtos.findIndex(p => p.id === parseInt(id));
    if (index === -1) {
      throw new HttpException('Produto não encontrado', HttpStatus.NOT_FOUND);
    }

    this.produtos.splice(index, 1);
    return { message: 'Produto removido com sucesso' };
  }
}