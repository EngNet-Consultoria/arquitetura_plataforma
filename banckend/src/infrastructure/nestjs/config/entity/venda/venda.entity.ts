import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Parcela } from './parcela.entity';

@Entity('vendas')
export class Venda {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  cliente!: string;

  @Column()
  vendedor!: string;

  @Column('date')
  dataVenda!: string;

  @Column()
  software!: string;

  @Column()
  categoria!: string;

  @Column('int')
  quantidade!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  valorUnitario!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  valorTotal!: number;

  @Column({ default: 'ativa' })
  status!: string;

  @Column('text', { nullable: true })
  observacoes?: string;

  @Column()
  formaPagamento!: string;

  // Pagamentos
  @Column({ default: 'pendente' })
  paymentStatus!: string; // 'pendente' | 'parcial' | 'pago'

  @Column('int', { nullable: true })
  installments?: number; // parcelas (ex: 12)

  @Column('int', { default: 0 })
  installmentsPaid!: number; // quantas parcelas já pagas

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  amountPaid!: number; // total já pago

  @Column({ default: 'pendente' })
  statusPagamento!: string; // 'pendente' | 'pago' | 'parcelado'

  @Column('int', { nullable: true })
  numeroParcelas?: number;

  @OneToMany(() => Parcela, (parcela) => parcela.venda, { cascade: true })
  parcelas?: Parcela[];

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;
}