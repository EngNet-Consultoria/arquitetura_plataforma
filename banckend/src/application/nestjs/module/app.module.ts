import { Module } from '@nestjs/common';
import {ConfigModule, ConfigService} from "@nestjs/config";
import {TypeOrmModule} from "@nestjs/typeorm";
import databaseConfig from "../config/database.config";
import {AuthModule} from "./auth.module";
import {ReembolsoModule} from "./reembolso.module";
import {VendaModule} from "./venda.module";
import {SoftwareModule} from "../../../application/software/software.module";
import {UserModule} from "./user.module";
import {MovimentacaoModule} from "../movimentacao.module";
import { SeedService } from '../seed/seed.service';
import { SeedController } from '../seed/seed.controller';
import { Software } from '../config/entity/software/software.entity';
import { Venda } from '../config/entity/venda/venda.entity';
import { Reembolso } from '../config/entity/reembolso/reembolso.entity';
import { UserEntity } from '../config/entity/user/user.entity';
import { SoftwaresController } from '../../../controllers/softwares.controller';


@Module({
  imports: [
      AuthModule,
  ReembolsoModule,
      VendaModule,
      SoftwareModule,
  UserModule,
      MovimentacaoModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),

      TypeOrmModule.forRootAsync({
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          type: 'postgres',
          host: configService.get<string>('database.host'),
          port: configService.get<number>('database.port'),
            username: configService.get<string>('database.username'),
            password: configService.get<string>('database.password'),
            database: configService.get<string>('database.database'),
            // Corrige caminho das entidades. Pasta real: infrastructure/nestjs/config/entity
            entities: [__dirname + '/../../nestjs/config/entity/**/*.entity.{ts,js}'],
            // Alternativa robusta: autoLoadEntities carrega entidades dos módulos forFeature
            autoLoadEntities: true,
            synchronize: true,
        }),
      }),
      // Repositórios necessários no serviço de seed
      TypeOrmModule.forFeature([Software, Venda, Reembolso, UserEntity])
  ],
  controllers: [SeedController, SoftwaresController],
  providers: [SeedService],
})
export class AppModule {}
