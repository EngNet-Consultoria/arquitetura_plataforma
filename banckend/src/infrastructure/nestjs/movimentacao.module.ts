import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MovimentacaoEstoque } from './config/entity/movimentacao/movimentacao.entity';
import { Produto } from './config/entity/produto/produto.entity';
import { MovimentacaoService } from '../../application/movimentacao/movimentacao.service';
import { MovimentacaoController } from '../../controllers/movimentacao.controller';

@Module({
  imports: [TypeOrmModule.forFeature([MovimentacaoEstoque, Produto])],
  controllers: [MovimentacaoController],
  providers: [MovimentacaoService],
  exports: [MovimentacaoService],
})
export class MovimentacaoModule {}