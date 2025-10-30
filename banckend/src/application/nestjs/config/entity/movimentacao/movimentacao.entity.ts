import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Produto } from '../produto/produto.entity';

@Entity('movimentacoes_estoque')
export class MovimentacaoEstoque {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  produtoId!: number;

  @ManyToOne(() => Produto)
  @JoinColumn({ name: 'produtoId' })
  produto!: Produto;

  @Column({ type: 'enum', enum: ['entrada', 'saida', 'ajuste'] })
  tipo!: 'entrada' | 'saida' | 'ajuste';

  @Column('int')
  quantidade!: number;

  @Column('int')
  quantidadeAnterior!: number;

  @Column('int')
  quantidadeAtual!: number;

  @Column()
  motivo!: string;

  @Column()
  responsavel!: string;

  @Column('text', { nullable: true })
  observacoes?: string;

  @CreateDateColumn()
  dataMovimentacao!: Date;
}