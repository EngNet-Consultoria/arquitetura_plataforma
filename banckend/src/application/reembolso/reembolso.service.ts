import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reembolso } from '../../infrastructure/nestjs/config/entity/reembolso/reembolso.entity';

@Injectable()
export class ReembolsoService {
  constructor(
    @InjectRepository(Reembolso)
    private repo: Repository<Reembolso>,
  ) {}

  findAll() {
    return this.repo.find();
  }

  findOne(id: number) {
    return this.repo.findOneBy({ id });
  }

  create(data: Partial<Reembolso>) {
    const novo = this.repo.create(data);
    return this.repo.save(novo);
  }

  async updateStatus(id: number, status: 'aprovado' | 'rejeitado') {
    const reembolso = await this.repo.findOneBy({ id });
    if (!reembolso) {
      throw new Error('Reembolso não encontrado');
    }
    
    reembolso.status = status;
    return this.repo.save(reembolso);
  }
}
