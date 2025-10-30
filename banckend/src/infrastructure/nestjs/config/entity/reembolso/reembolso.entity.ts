import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('reembolsos')
export class Reembolso {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  membro!: string;

  @Column({ default: 'membro' })
  tipo!: string;

  @Column('date')
  dataDespesa!: Date;

  @Column()
  categoria!: string;

  @Column('decimal', { precision: 10, scale: 2 })
  valor!: number;

  @Column('text')
  descricao!: string;

  @Column('text', { nullable: true })
  justificativa?: string;

  @Column({ default: 'pendente' })
  status!: string;

  @Column('simple-array', { nullable: true })
  anexos?: string[];

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;
}
