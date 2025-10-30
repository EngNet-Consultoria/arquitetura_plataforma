import { Controller, Get, Post, Body, Param, Put } from '@nestjs/common';
import { ReembolsoService } from '../application/reembolso/reembolso.service';

interface CriarReembolsoDto {
  membro: string;
  tipo?: 'membro' | 'cliente';
  dataDespesa: string;
  categoria: string;
  valor: number;
  descricao: string;
  justificativa?: string;
  anexos?: string[];
}

interface AtualizarStatusDto {
  status: 'aprovado' | 'rejeitado';
}

@Controller('reembolsos')
export class ReembolsosController {
  constructor(private readonly service: ReembolsoService) {}

  @Get()
  listar() {
    return this.service.findAll();
  }

  @Get(':id')
  buscar(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

  @Post()
  criar(@Body() data: CriarReembolsoDto) {
    return this.service.create({
      ...data,
      dataDespesa: new Date(data.dataDespesa),
    });
  }

  @Put(':id/status')
  atualizarStatus(@Param('id') id: string, @Body() data: AtualizarStatusDto) {
    return this.service.updateStatus(Number(id), data.status);
  }

  @Put(':id/aprovar')
  aprovar(@Param('id') id: string) {
    return this.service.updateStatus(Number(id), 'aprovado');
  }

  @Put(':id/rejeitar')
  rejeitar(@Param('id') id: string) {
    return this.service.updateStatus(Number(id), 'rejeitado');
  }
}
