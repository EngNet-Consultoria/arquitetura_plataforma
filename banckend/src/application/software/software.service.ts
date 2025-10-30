import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Software, SoftwareStatus } from '../../infrastructure/nestjs/config/entity/software/software.entity';

@Injectable()
export class SoftwareService {
  constructor(
    @InjectRepository(Software)
    private repo: Repository<Software>,
  ) {}

  findAll() {
    return this.repo.find({
      order: { criadoEm: 'DESC' }
    });
  }

  findOne(id: number) {
    return this.repo.findOneBy({ id });
  }

  async create(data: Partial<Software>) {
    const novo = this.repo.create({
      ...data,
      dataInicio: data.dataInicio || new Date(),
      status: (data.status as SoftwareStatus) || 'em_desenvolvimento',
    });
    
    return this.repo.save(novo);
  }

  async update(id: number, data: Partial<Software>) {
    const software = await this.repo.findOneBy({ id });
    if (!software) {
      throw new Error('Software não encontrado');
    }
    
    Object.assign(software, data);
    return this.repo.save(software);
  }

  async updateStatus(id: number, status: SoftwareStatus) {
    const software = await this.repo.findOneBy({ id });
    if (!software) {
      throw new Error('Software não encontrado');
    }

    software.status = status;
    return this.repo.save(software);
  }

  async delete(id: number) {
    const software = await this.repo.findOneBy({ id });
    if (!software) {
      throw new Error('Software não encontrado');
    }
    
    return this.repo.remove(software);
  }

  async findByStatus() {
    const softwares = await this.repo.find({
      order: { status: 'ASC', criadoEm: 'DESC' }
    });

    return softwares.reduce<Record<SoftwareStatus, Software[]>>((acc, software) => {
      const status = software.status as SoftwareStatus;
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push(software);
      return acc;
    }, {
      em_desenvolvimento: [],
      concluido: [],
      cancelado: [],
    });
  }

  async countByStatus() {
    return this.repo
      .createQueryBuilder('software')
      .select('software.status', 'status')
      .addSelect('COUNT(*)', 'total')
      .groupBy('software.status')
      .getRawMany();
  }
}