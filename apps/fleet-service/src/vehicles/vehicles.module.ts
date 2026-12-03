import { Module } from '@nestjs/common';
import { VehiclesService } from './vehicles.service.js';
import { VehiclesController } from './vehicles.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleEntity } from './entities/vehicle.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleEntity])],
  providers: [VehiclesService],
  controllers: [VehiclesController],
})
export class VehiclesModule {}
