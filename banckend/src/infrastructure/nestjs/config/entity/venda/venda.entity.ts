import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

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
  produto!: string;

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

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;
}