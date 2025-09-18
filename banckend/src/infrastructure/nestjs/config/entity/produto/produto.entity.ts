import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('produtos')
export class Produto {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  codigo!: string;

  @Column()
  nome!: string;

  @Column()
  categoria!: string;

  @Column('int', { default: 0 })
  quantidade!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  precoUnitario!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  precoVenda!: number;

  @Column('text', { nullable: true })
  descricao?: string;

  @Column({ nullable: true })
  fornecedor?: string;

  @Column('int', { default: 0 })
  estoqueMinimo!: number;

  @Column('int', { default: 0 })
  estoqueMaximo!: number;

  @Column({ nullable: true })
  localizacao?: string;

  @Column({ default: 'em_estoque' })
  status!: 'em_estoque' | 'estoque_baixo' | 'sem_estoque';

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;

  @Column({ type: 'timestamp', nullable: true })
  dataUltimaMovimentacao?: Date;
}