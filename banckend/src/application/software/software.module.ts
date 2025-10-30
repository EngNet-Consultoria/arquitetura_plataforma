import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Software } from '../../infrastructure/nestjs/config/entity/software/software.entity';
import { SoftwareService } from './software.service';

@Module({
  imports: [TypeOrmModule.forFeature([Software])],
  providers: [SoftwareService],
  exports: [SoftwareService],
})
export class SoftwareModule {}