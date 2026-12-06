import { Module } from '@nestjs/common';
import { VehicleAssignmentsController } from './vehicle-assignments.controller.js';
import { VehicleAssignmentsService } from './vehicle-assignments.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleAssignmentEntity } from './entities/vehicle-assignment.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleAssignmentEntity])],
  controllers: [VehicleAssignmentsController],
  providers: [VehicleAssignmentsService],
})
export class VehicleAssignmentsModule {}
