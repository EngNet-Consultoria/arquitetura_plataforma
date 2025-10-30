import { Controller, Get, Post, Put, Delete, Patch, Body, Param } from '@nestjs/common';
import { SoftwareService } from '../application/software/software.service';
import { SoftwareStatus } from '../infrastructure/nestjs/config/entity/software/software.entity';

interface CriarSoftwareDto {
  nome: string;
  versao: string;
  valor: number;
  dataInicio?: Date;
  dataPrevisaoTermino?: Date;
  status?: SoftwareStatus;
}

interface AtualizarSoftwareDto {
  nome?: string;
  versao?: string;
  valor?: number;
  dataInicio?: Date;
  dataPrevisaoTermino?: Date;
  status?: SoftwareStatus;
}

interface AtualizarStatusDto {
  status: SoftwareStatus;
}

@Controller('softwares')
export class SoftwaresController {
  constructor(private readonly service: SoftwareService) {}

  @Get()
  listar() {
    return this.service.findAll();
  }

  @Get(':id')
  buscar(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

  @Post()
  criar(@Body() data: CriarSoftwareDto) {
    return this.service.create(data);
  }

  @Put(':id')
  atualizar(@Param('id') id: string, @Body() data: AtualizarSoftwareDto) {
    return this.service.update(Number(id), data);
  }

  @Delete(':id')
  remover(@Param('id') id: string) {
    return this.service.delete(Number(id));
  }

  @Patch(':id/status')
  alterarStatus(@Param('id') id: string, @Body() body: AtualizarStatusDto) {
    return this.service.updateStatus(Number(id), body.status);
  }

  @Get('stats/status')
  buscarPorStatus() {
    return this.service.findByStatus();
  }

  @Get('stats/contadores')
  estatisticasStatus() {
    return this.service.countByStatus();
  }
}