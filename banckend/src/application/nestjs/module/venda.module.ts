import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Venda } from '../config/entity/venda/venda.entity';
import { VendaService } from '../../../application/venda/venda.service';
import { VendasController } from '../../../controllers/vendas.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Venda])],
  providers: [VendaService],
  controllers: [VendasController],
  exports: [VendaService],
})
export class VendaModule {}