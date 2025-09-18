import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Venda } from '../../infrastructure/nestjs/config/entity/venda/venda.entity';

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
    const nova = this.repo.create(data);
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

  async delete(id: number) {
    const venda = await this.repo.findOneBy({ id });
    if (!venda) {
      throw new Error('Venda não encontrada');
    }
    
    return this.repo.remove(venda);
  }
}