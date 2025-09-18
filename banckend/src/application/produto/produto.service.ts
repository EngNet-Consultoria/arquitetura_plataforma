import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Produto } from '../../infrastructure/nestjs/config/entity/produto/produto.entity';

@Injectable()
export class ProdutoService {
  constructor(
    @InjectRepository(Produto)
    private repo: Repository<Produto>,
  ) {}

  findAll() {
    return this.repo.find({
      order: { criadoEm: 'DESC' }
    });
  }

  findOne(id: number) {
    return this.repo.findOneBy({ id });
  }

  async create(data: Partial<Produto>) {
    // Calcula o status baseado na quantidade e estoque mínimo
    const status = this.calcularStatus(data.quantidade || 0, data.estoqueMinimo || 0);
    
    const novo = this.repo.create({
      ...data,
      status,
      dataUltimaMovimentacao: new Date()
    });
    
    return this.repo.save(novo);
  }

  async update(id: number, data: Partial<Produto>) {
    const produto = await this.repo.findOneBy({ id });
    if (!produto) {
      throw new Error('Produto não encontrado');
    }
    
    // Recalcula o status se a quantidade foi alterada
    if (data.quantidade !== undefined) {
      data.status = this.calcularStatus(data.quantidade, produto.estoqueMinimo);
      data.dataUltimaMovimentacao = new Date();
    }
    
    Object.assign(produto, data);
    return this.repo.save(produto);
  }

  async delete(id: number) {
    const produto = await this.repo.findOneBy({ id });
    if (!produto) {
      throw new Error('Produto não encontrado');
    }
    
    return this.repo.remove(produto);
  }

  // Buscar produtos com estoque baixo
  findEstoqueBaixo() {
    return this.repo.find({
      where: { status: 'estoque_baixo' },
      order: { criadoEm: 'DESC' }
    });
  }

  // Buscar produtos por categoria
  findByCategoria(categoria: string) {
    return this.repo.find({
      where: { categoria },
      order: { nome: 'ASC' }
    });
  }

  private calcularStatus(quantidade: number, estoqueMinimo: number): 'em_estoque' | 'estoque_baixo' | 'sem_estoque' {
    if (quantidade === 0) {
      return 'sem_estoque';
    } else if (quantidade <= estoqueMinimo) {
      return 'estoque_baixo';
    } else {
      return 'em_estoque';
    }
  }
}