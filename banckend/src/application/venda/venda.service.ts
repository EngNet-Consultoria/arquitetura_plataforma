import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Venda } from '../../infrastructure/nestjs/config/entity/venda/venda.entity';
import { Parcela } from '../../infrastructure/nestjs/config/entity/venda/parcela.entity';

@Injectable()
export class VendaService {
  constructor(
    @InjectRepository(Venda)
    private repo: Repository<Venda>,
  ) {}

  findAll() {
    return this.repo.find({
      order: { criadoEm: 'DESC' }
    });
  }

  findOne(id: number) {
    return this.repo.findOneBy({ id });
  }

  create(data: Partial<Venda>) {
    // Keep backward compatibility: if numeroParcelas provided, generate parcelas
    const nova = this.repo.create({ ...data });

    // If numeroParcelas present and > 0, create parcelas array
    const numeroParcelas = (data.numeroParcelas as number) ?? undefined
    if (numeroParcelas && numeroParcelas > 0) {
      nova.numeroParcelas = numeroParcelas
      nova.statusPagamento = numeroParcelas === 1 ? 'pago' : 'parcelado'
      nova.parcelas = []
      const valorTotal = Number(data.valorTotal ?? data.valorUnitario ?? 0)
      const valorParcela = Number((valorTotal / numeroParcelas).toFixed(2))

      for (let i = 1; i <= numeroParcelas; i++) {
        const parcela = new Parcela()
        parcela.numeroParcela = i
        parcela.valor = valorParcela
        const dv = new Date((data.dataVenda as any) ?? new Date())
        dv.setMonth(dv.getMonth() + i - 1)
        parcela.dataVencimento = dv
        parcela.status = numeroParcelas === 1 ? 'pago' : 'pendente'
        if (parcela.status === 'pago') parcela.dataPagamento = new Date()
        nova.parcelas.push(parcela)
      }
      nova.installments = numeroParcelas
      nova.installmentsPaid = nova.parcelas.filter(p => p.status === 'pago').length
      nova.amountPaid = nova.parcelas.filter(p => p.status === 'pago').reduce((sum, p) => sum + Number(p.valor), 0)
    }

    return this.repo.save(nova);
  }

  async update(id: number, data: Partial<Venda>) {
    const venda = await this.repo.findOneBy({ id });
    if (!venda) {
      throw new Error('Venda não encontrada');
    }
    
    Object.assign(venda, data);
    return this.repo.save(venda);
  }

  async updateStatus(id: number, status: 'ativa' | 'cancelada' | 'finalizada') {
    const venda = await this.repo.findOneBy({ id });
    if (!venda) {
      throw new Error('Venda não encontrada');
    }
    
    venda.status = status;
    return this.repo.save(venda);
  }

  async registerInstallment(id: number, amount: number) {
    const venda = await this.repo.findOne({ where: { id }, relations: ['parcelas'] });
    if (!venda) {
      throw new Error('Venda não encontrada');
    }
    // marca a próxima parcela pendente como paga
    if (!venda.parcelas || venda.parcelas.length === 0) {
      // venda não parcelada: trata como pagamento à vista
      venda.amountPaid = Number((Number(venda.amountPaid ?? 0) + Number(amount)).toFixed(2))
      venda.installmentsPaid = (venda.installmentsPaid ?? 0) + 1
    } else {
      const pendente = venda.parcelas.sort((a, b) => a.numeroParcela - b.numeroParcela).find(p => p.status === 'pendente')
      if (!pendente) throw new Error('Não há parcelas pendentes')
      pendente.status = 'pago'
      pendente.dataPagamento = new Date()
      venda.installmentsPaid = (venda.installmentsPaid ?? 0) + 1
      venda.amountPaid = Number((Number(venda.amountPaid ?? 0) + Number(pendente.valor)).toFixed(2))
    }

    // ajusta statusPagamento
    if (venda.numeroParcelas && venda.installmentsPaid && venda.installmentsPaid >= venda.numeroParcelas) {
      venda.statusPagamento = 'pago'
    } else if (venda.amountPaid && venda.amountPaid > 0) {
      venda.statusPagamento = 'parcial'
    } else {
      venda.statusPagamento = 'pendente'
    }

    return this.repo.save(venda);
  }

  async delete(id: number) {
    const venda = await this.repo.findOneBy({ id });
    if (!venda) {
      throw new Error('Venda não encontrada');
    }
    
    return this.repo.remove(venda);
  }
}