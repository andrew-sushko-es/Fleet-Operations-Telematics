import { Injectable } from '@nestjs/common';
import {
  DataSource,
  IsNull,
  Repository,
} from 'typeorm';
import {
  AssignVehicleDto,
  VehicleAssignmentsFiltersDto,
} from './dto/assign-vehicle.dto.js';
import { DriverEntity } from '../drivers/entities/driver.entity.js';
import { VehicleEntity } from '../vehicles/entities/vehicle.entity.js';
import { VehicleStatusEnum } from '../vehicles/models/vehicle.model.js';
import { VehicleAssignmentEntity } from './entities/vehicle-assignment.entity.js';
import { ErrorCodes } from '../common/exceptions/error-codes.js';
import {
  conflictException,
  notFoundException,
} from '../common/exceptions/http-exceptions.js';
import { InjectRepository } from '@nestjs/typeorm';
import { GenericQueryService } from '../common/services/GenericQueryService.js';
import { SortOrder } from '../common/constants/query.js';

@Injectable()
export class VehicleAssignmentsService extends GenericQueryService {
  constructor(
    private dataSource: DataSource,
    @InjectRepository(VehicleAssignmentEntity)
    private vehicleAssignmentRepository: Repository<VehicleAssignmentEntity>,
  ) {
    super();
  }

  private isLicenseExpired(expiresAt: string) {
    const today = new Date().toISOString().slice(0, 10);
    return expiresAt < today;
  }

  async getAssignments(params: VehicleAssignmentsFiltersDto) {
    const query = this.vehicleAssignmentRepository
      .createQueryBuilder('assignment')
      .leftJoin('assignment.driver', 'driver')
      .addSelect(['driver.id', 'driver.fullName'])
      .leftJoin('assignment.vehicle', 'vehicle')
      .addSelect([
        'vehicle.id',
        'vehicle.registrationNumber',
        'vehicle.make',
        'vehicle.model',
      ]);

    return this.filterWithPagination(query, params, (query) => {
      query.orderBy('assignment.assignedAt', SortOrder.DESC);

      if (params.driverId) {
        query.andWhere('driver.id = :driverId', { driverId: params.driverId });
      }

      if (params.vehicleId) {
        query.andWhere('vehicle.id = :vehicleId', {
          vehicleId: params.vehicleId,
        });
      }

      if (params.status) {
        query.andWhere(
          params.status === 'active'
            ? 'assignment.unassignedAt IS NULL'
            : 'assignment.unassignedAt IS NOT NULL',
        );
      }
      return query;
    });
  }

  async getCurrentAssignments() {
    return this.vehicleAssignmentRepository.find({
      where: {
        unassignedAt: IsNull(),
      },
      select: {
        id: true,
        assignedAt: true,
        unassignedAt: true,
        driver: {
          id: true,
          fullName: true,
        },
        vehicle: {
          id: true,
          registrationNumber: true,
          make: true,
          model: true,
        },
      },
      relations: {
        driver: true,
        vehicle: true,
      },
      order: {
        assignedAt: SortOrder.DESC,
      },
    });
  }

  async getDriverCurrentAssignment(driverId: string) {
    const assignment = await this.vehicleAssignmentRepository.findOne({
      where: {
        driver: {
          id: driverId,
        },
        unassignedAt: IsNull(),
      },
      select: {
        id: true,
        assignedAt: true,
        unassignedAt: true,
        driver: {
          id: true,
          fullName: true,
        },
        vehicle: {
          id: true,
          registrationNumber: true,
          make: true,
          model: true,
        },
      },
      relations: {
        driver: true,
        vehicle: true,
      },
    });
    if (!assignment) {
      throw notFoundException(
        'Driver has no active assignments',
        ErrorCodes.DRIVER_HAS_NO_ACTIVE_ASSIGNMENT,
      );
    }
    return assignment;
  }

  async getVehicleCurrentAssignment(vehicleId: string) {
    const assignment = await this.vehicleAssignmentRepository.findOne({
      where: {
        vehicle: {
          id: vehicleId,
        },
        unassignedAt: IsNull(),
      },
      select: {
        id: true,
        assignedAt: true,
        unassignedAt: true,
        driver: {
          id: true,
          fullName: true,
        },
        vehicle: {
          id: true,
          registrationNumber: true,
          make: true,
          model: true,
        },
      },
      relations: {
        driver: true,
        vehicle: true,
      },
    });
    if (!assignment) {
      throw notFoundException(
        'Vehicle has no active assignments',
        ErrorCodes.VEHICLE_HAS_NO_ACTIVE_ASSIGNMENT,
      );
    }
    return assignment;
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
      const initialAssignment = await manager.findOne(VehicleAssignmentEntity, {
        where: { id },
        relations: {
          driver: true,
          vehicle: true,
        },
      });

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
