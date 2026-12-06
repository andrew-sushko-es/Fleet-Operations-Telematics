import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { VehiclesModule } from './vehicles/vehicles.module.js';
import { AppConfigModule } from './config/config.module.js';
import { ConfigService } from '@nestjs/config';
import { DriversModule } from './drivers/drivers.module.js';
import { VehicleAssignmentsModule } from './vehicle-assignments/vehicle-assignments.module.js';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [AppConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          type: 'postgres',
          host: configService.get('db.host'),
          port: Number(configService.get('db.port')),
          username: configService.get('db.username'),
          password: configService.get('db.password'),
          database: configService.get('db.database'),
          autoLoadEntities: true,
          synchronize: false,
        };
      },
    }),
    VehiclesModule,
    DriversModule,
    VehicleAssignmentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
