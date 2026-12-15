
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PersonaModule } from './persona/persona.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RolModule } from './rol/rol.module.js';
import { AuthModule } from './auth/auth.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Cargar las variables de entorno desde el .env ubicado en la raíz del proyecto.
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),

    // Módulo de autenticación.
    AuthModule,

    // Instrumentación y observabilidad.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),

    // Configuración de conexión a PostgreSQL.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST') ?? 'localhost',
        port: Number(configService.get<string>('DB_PORT') ?? 5434),
        username: configService.get<string>('DB_USER') ?? 'biblioteca',
        password: configService.getOrThrow<string>('POSTGRES_PASSWORD'),
        database: configService.get<string>('DB_NAME') ?? 'biblioteca_db',
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),

    // Módulos de la aplicación.
    PersonaModule,
    RolModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
