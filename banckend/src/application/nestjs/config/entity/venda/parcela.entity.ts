import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Venda } from './venda.entity';

@Entity('parcelas_venda')
export class Parcela {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Venda, (venda) => venda.parcelas)
  venda!: Venda;

  @Column('int')
  numeroParcela!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  valor!: number;

  @Column('date')
  dataVencimento!: Date;

  @Column({ default: 'pendente' })
  status!: string; // 'pendente' | 'pago' | 'atrasado'

  @Column('date', { nullable: true })
  dataPagamento?: Date;
}
