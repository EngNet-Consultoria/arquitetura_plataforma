import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { VendaService } from '../application/venda/venda.service';

interface CriarVendaDto {
  cliente: string;
  vendedor: string;
  dataVenda: string;
  software: string;
  categoria: string;
  quantidade: number;
  valorUnitario: number;
  formaPagamento: string;
  observacoes?: string;
  installments?: number;
  amountPaid?: number;
}

interface AtualizarVendaDto {
  cliente?: string;
  vendedor?: string;
  dataVenda?: string;
  software?: string;
  categoria?: string;
  quantidade?: number;
  valorUnitario?: number;
  formaPagamento?: string;
  observacoes?: string;
  installments?: number;
  installmentsPaid?: number;
  amountPaid?: number;
}

interface AtualizarStatusDto {
  status: 'ativa' | 'cancelada' | 'finalizada';
}

@Controller('vendas')
export class VendasController {
  constructor(private readonly service: VendaService) {}

  @Get()
  listar() {
    return this.service.findAll();
  }

  @Get(':id')
  buscar(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

  @Post()
  criar(@Body() data: CriarVendaDto) {
    const valorTotal = data.quantidade * data.valorUnitario;
    return this.service.create({
      ...data,
      // Importante: não converter para Date aqui. Enviar string 'YYYY-MM-DD' para coluna 'date'
      dataVenda: data.dataVenda as any,
      valorTotal,
      numeroParcelas: (data as any).numeroParcelas ?? undefined,
    });
  }

  @Put(':id')
  atualizar(@Param('id') id: string, @Body() data: AtualizarVendaDto) {
    const dadosAtualizados: any = { ...data };
    
    if (data.dataVenda) {
      // Não converter para Date; manter string 'YYYY-MM-DD' para evitar shift de timezone
      dadosAtualizados.dataVenda = data.dataVenda as any;
    }
    
    if (data.quantidade && data.valorUnitario) {
      dadosAtualizados.valorTotal = data.quantidade * data.valorUnitario;
    }
    
    return this.service.update(Number(id), dadosAtualizados);
  }

  @Put(':id/status')
  atualizarStatus(@Param('id') id: string, @Body() data: AtualizarStatusDto) {
    return this.service.updateStatus(Number(id), data.status);
  }

  @Post(':id/installment')
  registrarParcela(@Param('id') id: string, @Body() body: { amount: number }) {
    return this.service.registerInstallment(Number(id), body.amount);
  }

  @Delete(':id')
  deletar(@Param('id') id: string) {
    return this.service.delete(Number(id));
  }
}