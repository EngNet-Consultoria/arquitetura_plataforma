import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { MovimentacaoService } from '../application/movimentacao/movimentacao.service';
import type { CreateMovimentacaoDto } from '../application/movimentacao/movimentacao.service';

@Controller('movimentacoes')
export class MovimentacaoController {
  constructor(private readonly movimentacaoService: MovimentacaoService) {}

  @Get()
  findAll() {
    return this.movimentacaoService.findAll();
  }

  @Get('produto/:id')
  findByProduto(@Param('id') id: string) {
    return this.movimentacaoService.findByProduto(+id);
  }

  @Post()
  create(@Body() createMovimentacaoDto: CreateMovimentacaoDto) {
    return this.movimentacaoService.create(createMovimentacaoDto);
  }
}