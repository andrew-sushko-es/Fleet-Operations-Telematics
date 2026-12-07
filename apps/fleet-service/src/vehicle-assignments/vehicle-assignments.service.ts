import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AssignVehicleDto } from './dto/assign-vehicle.dto.js';
import { DriverEntity } from '../drivers/entities/driver.entity.js';
import { VehicleEntity } from '../vehicles/entities/vehicle.entity.js';
import { VehicleStatusEnum } from '../vehicles/models/vehicle.model.js';
import { VehicleAssignmentEntity } from './entities/vehicle-assignment.entity.js';
import { ErrorCodes } from '../common/exceptions/error-codes.js';
import {
  conflictException,
  notFoundException,
} from '../common/exceptions/http-exceptions.js';

@Injectable()
export class VehicleAssignmentsService {
  constructor(private dataSource: DataSource) {}

  private isLicenseExpired(expiresAt: string) {
    const today = new Date().toISOString().slice(0, 10);
    return expiresAt < today;
  }

  async assignVehicleToDriver(vehicleAssignment: AssignVehicleDto) {
    const { driverId, vehicleId } = vehicleAssignment;

    return this.dataSource.transaction(async (manager) => {
      const driver = await manager.findOne(DriverEntity, {
        where: { id: driverId },
        lock: {
          mode: 'pessimistic_read',
        },
      });

      if (!driver) {
        throw notFoundException(
          `Driver with ID ${driverId} not found`,
          ErrorCodes.DRIVER_NOT_FOUND,
        );
      }

      if (!driver.isActive) {
        throw conflictException(
          'Driver is not active',
          ErrorCodes.DRIVER_INACTIVE,
        );
      }

      if (this.isLicenseExpired(driver.licenseExpiresAt)) {
        throw conflictException(
          'Driver license has expired',
          ErrorCodes.DRIVER_LICENSE_EXPIRED,
        );
      }

      const vehicle = await manager.findOne(VehicleEntity, {
        where: { id: vehicleId },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!vehicle) {
        throw notFoundException(
          `Vehicle with ID ${vehicleId} not found`,
          ErrorCodes.VEHICLE_NOT_FOUND,
        );
      }

      if (!vehicle.isActive) {
        throw conflictException(
          'Vehicle is not active',
          ErrorCodes.VEHICLE_INACTIVE,
        );
      }

      if (vehicle.status !== VehicleStatusEnum.AVAILABLE) {
        throw conflictException(
          'Vehicle is not available',
          ErrorCodes.VEHICLE_NOT_AVAILABLE,
        );
      }

      vehicle.status = VehicleStatusEnum.ASSIGNED;

      const assignment = new VehicleAssignmentEntity();
      assignment.driver = driver;
      assignment.vehicle = vehicle;
      assignment.unassignedAt = null;

      await manager.save([vehicle, assignment]);

      return assignment;
    });
  }

  async unassignVehicleFromDriver(id: string) {
    return this.dataSource.transaction(async (manager) => {
      const initialAssignment = await manager.findOne(
        VehicleAssignmentEntity,
        {
          where: { id },
          relations: {
            driver: true,
            vehicle: true,
          },
        },
      );

      if (!initialAssignment) {
        throw notFoundException(
          `Assignment with ID ${id} not found`,
          ErrorCodes.ASSIGNMENT_NOT_FOUND,
        );
      }

      const driver = await manager.findOne(DriverEntity, {
        where: { id: initialAssignment.driver.id },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!driver) {
        throw notFoundException(
          `Driver with ID ${initialAssignment.driver.id} not found`,
          ErrorCodes.DRIVER_NOT_FOUND,
        );
      }

      const vehicle = await manager.findOne(VehicleEntity, {
        where: { id: initialAssignment.vehicle.id },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!vehicle) {
        throw notFoundException(
          `Vehicle with ID ${initialAssignment.vehicle.id} not found`,
          ErrorCodes.VEHICLE_NOT_FOUND,
        );
      }

      const assignment = await manager.findOne(VehicleAssignmentEntity, {
        where: { id },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!assignment) {
        throw notFoundException(
          `Assignment with ID ${id} not found`,
          ErrorCodes.ASSIGNMENT_NOT_FOUND,
        );
      }

      if (assignment.unassignedAt !== null) {
        throw conflictException(
          'Assignment has already been completed',
          ErrorCodes.ASSIGNMENT_ALREADY_COMPLETED,
        );
      }

      if (vehicle.status !== VehicleStatusEnum.ASSIGNED) {
        throw conflictException(
          'Vehicle status does not match the active assignment',
          ErrorCodes.ASSIGNMENT_STATE_INCONSISTENT,
        );
      }

      assignment.driver = driver;
      assignment.vehicle = vehicle;
      assignment.unassignedAt = new Date();
      vehicle.status = VehicleStatusEnum.AVAILABLE;

      await manager.save([vehicle, assignment]);

      return assignment;
    });
  }
}
