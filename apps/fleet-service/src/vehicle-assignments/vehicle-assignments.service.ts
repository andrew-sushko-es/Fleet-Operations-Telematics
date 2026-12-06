import {
  HttpException,
  HttpStatus,
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AssignVehicleDto } from './dto/assign-vehicle.dto.js';
import { DriverEntity } from '../drivers/entities/driver.entity.js';
import { VehicleEntity } from '../vehicles/entities/vehicle.entity.js';
import { VehicleStatusEnum } from '../vehicles/models/vehicle.model.js';
import { VehicleAssignmentEntity } from './entities/vehicle-assignment.entity.js';

@Injectable()
export class VehicleAssignmentsService {
  constructor(private dataSource: DataSource) {}

  private isLicenseExpired(date: string) {
    const [year, month, day] = date.split('-').map((item) => parseInt(item));
    const currentDate = new Date();

    return (
      currentDate.getFullYear() > year &&
      currentDate.getMonth() > month &&
      currentDate.getDate() > day
    );
  }

  async assignVehicleToDriver(vehicleAssignment: AssignVehicleDto) {
    const { driverId, vehicleId } = vehicleAssignment;

    return this.dataSource.transaction(async (manager) => {
      const driver = await manager.findOne(DriverEntity, {
        where: { id: driverId },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!driver) {
        throw new NotFoundException(`Driver with ID ${driverId} not found`);
      }

      if (!driver.isActive) {
        throw new HttpException('Driver is not active', HttpStatus.BAD_REQUEST);
      }
      if (this.isLicenseExpired(driver.licenseExpiresAt)) {
        throw new HttpException(
          'Driver has no valid license',
          HttpStatus.BAD_REQUEST,
        );
      }

      const vehicle = await manager.findOne(VehicleEntity, {
        where: { id: vehicleId },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!vehicle) {
        throw new NotFoundException(`Vehicle with ID ${driverId} not found`);
      }

      if (!vehicle.isActive) {
        throw new HttpException(
          'Vehicle is not active',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (vehicle.status !== VehicleStatusEnum.AVAILABLE) {
        throw new HttpException(
          'Vehicle is not available',
          HttpStatus.BAD_REQUEST,
        );
      }
      vehicle.status = VehicleStatusEnum.ASSIGNED;

      const assignment = new VehicleAssignmentEntity();
      assignment.driver = driver;
      assignment.vehicle = vehicle;
      assignment.unassignedAt = null;

      await manager.save([vehicle, assignment]);
    });
  }

  async unassignVehicleFromDriver(id: string) {}
}
