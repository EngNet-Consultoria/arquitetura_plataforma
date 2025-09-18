import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProdutosController } from '../../../controllers/produtos-real.controller';
import { ProdutoService } from '../../../application/produto/produto.service';
import { Produto } from '../config/entity/produto/produto.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Produto])],
  controllers: [ProdutosController],
  providers: [ProdutoService],
  exports: [ProdutoService],
})
export class ProdutoModule {}