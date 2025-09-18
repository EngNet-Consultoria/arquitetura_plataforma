import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MovimentacaoEstoque } from '../../infrastructure/nestjs/config/entity/movimentacao/movimentacao.entity';
import { Produto } from '../../infrastructure/nestjs/config/entity/produto/produto.entity';

export interface CreateMovimentacaoDto {
  produtoId: number;
  tipo: 'entrada' | 'saida' | 'ajuste';
  quantidade: number;
  motivo: string;
  responsavel: string;
  observacoes?: string;
}

@Injectable()
export class MovimentacaoService {
  constructor(
    @InjectRepository(MovimentacaoEstoque)
    private movimentacaoRepository: Repository<MovimentacaoEstoque>,
    @InjectRepository(Produto)
    private produtoRepository: Repository<Produto>,
  ) {}

  async findAll(): Promise<MovimentacaoEstoque[]> {
    return this.movimentacaoRepository.find({
      relations: ['produto'],
      order: { dataMovimentacao: 'DESC' }
    });
  }

  async findByProduto(produtoId: number): Promise<MovimentacaoEstoque[]> {
    return this.movimentacaoRepository.find({
      where: { produtoId },
      relations: ['produto'],
      order: { dataMovimentacao: 'DESC' }
    });
  }

  async create(createMovimentacaoDto: CreateMovimentacaoDto): Promise<MovimentacaoEstoque> {
    // Busca o produto
    const produto = await this.produtoRepository.findOne({
      where: { id: createMovimentacaoDto.produtoId }
    });

    if (!produto) {
      throw new Error('Produto não encontrado');
    }

    const quantidadeAnterior = produto.quantidade;
    let quantidadeAtual = quantidadeAnterior;

    // Calcula a nova quantidade baseada no tipo de movimentação
    switch (createMovimentacaoDto.tipo) {
      case 'entrada':
        quantidadeAtual = quantidadeAnterior + createMovimentacaoDto.quantidade;
        break;
      case 'saida':
        quantidadeAtual = Math.max(0, quantidadeAnterior - createMovimentacaoDto.quantidade);
        break;
      case 'ajuste':
        quantidadeAtual = createMovimentacaoDto.quantidade;
        break;
    }

    // Atualiza a quantidade do produto
    await this.produtoRepository.update(produto.id, {
      quantidade: quantidadeAtual,
      dataUltimaMovimentacao: new Date()
    });

    // Cria a movimentação
    const movimentacao = this.movimentacaoRepository.create({
      ...createMovimentacaoDto,
      quantidadeAnterior,
      quantidadeAtual,
    });

    return this.movimentacaoRepository.save(movimentacao);
  }
}