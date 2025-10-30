import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReembolsosController } from '../../../controllers/reembolsos.controller';
import { ReembolsoService } from '../../../application/reembolso/reembolso.service';
import { Reembolso } from '../config/entity/reembolso/reembolso.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Reembolso])],
  controllers: [ReembolsosController],
  providers: [ReembolsoService],
})
export class ReembolsoModule {}