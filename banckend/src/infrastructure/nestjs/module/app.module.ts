import { Module } from '@nestjs/common';
import {ConfigModule, ConfigService} from "@nestjs/config";
import {TypeOrmModule} from "@nestjs/typeorm";
import databaseConfig from "../config/database.config";
import {AuthModule} from "./auth.module";
import {ReembolsoModule} from "./reembolso.module";
import {VendaModule} from "./venda.module";
import {ProdutoModule} from "./produto.module";
import {UserModule} from "./user.module";
import {MovimentacaoModule} from "../movimentacao.module";


@Module({
  imports: [
      AuthModule,
  ReembolsoModule,
      VendaModule,
      ProdutoModule,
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
      }),],
  controllers: [],
  providers: [],
})
export class AppModule {}
