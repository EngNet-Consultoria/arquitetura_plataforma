import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ProdutoService } from '../application/produto/produto.service';

interface CriarProdutoDto {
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

interface AtualizarProdutoDto {
  codigo?: string;
  nome?: string;
  categoria?: string;
  quantidade?: number;
  precoUnitario?: number;
  precoVenda?: number;
  descricao?: string;
  fornecedor?: string;
  estoqueMinimo?: number;
  estoqueMaximo?: number;
  localizacao?: string;
}

@Controller('produtos')
export class ProdutosController {
  constructor(private readonly service: ProdutoService) {}

  @Get()
  listar() {
    return this.service.findAll();
  }

  @Get('estoque-baixo')
  listarEstoqueBaixo() {
    return this.service.findEstoqueBaixo();
  }

  @Get('categoria/:categoria')
  buscarPorCategoria(@Param('categoria') categoria: string) {
    return this.service.findByCategoria(categoria);
  }

  @Get(':id')
  buscar(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

  @Post()
  criar(@Body() data: CriarProdutoDto) {
    return this.service.create(data);
  }

  @Put(':id')
  atualizar(@Param('id') id: string, @Body() data: AtualizarProdutoDto) {
    return this.service.update(Number(id), data);
  }

  @Delete(':id')
  deletar(@Param('id') id: string) {
    return this.service.delete(Number(id));
  }
}