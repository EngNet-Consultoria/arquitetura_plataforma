import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type SoftwareStatus = 'em_desenvolvimento' | 'concluido' | 'cancelado';

@Entity('softwares')
export class Software {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  nome!: string;

  @Column()
  versao!: string;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  valor!: number;

  @Column('date', { default: () => 'CURRENT_DATE' })
  dataInicio!: Date;

  @Column('date', { nullable: true })
  dataPrevisaoTermino?: Date;

  @Column({
    type: 'enum',
    enum: ['em_desenvolvimento', 'concluido', 'cancelado'],
    enumName: 'software_status_enum',
    default: 'em_desenvolvimento',
  })
  status!: SoftwareStatus;

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  atualizadoEm!: Date;
}