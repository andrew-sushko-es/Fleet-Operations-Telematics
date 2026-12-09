import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Not, Repository } from 'typeorm';
import { VehicleEntity } from './entities/vehicle.entity.js';
import {
  ChangeOdometerDto,
  CreateVehicleDto,
  ListVehicleQueryDto,
  UpdateVehicleDto,
} from './dto/vehicle.dto.js';
import { VehicleStatusEnum } from './models/vehicle.model.js';
import { ErrorCodes } from '../common/exceptions/error-codes.js';
import {
  conflictException,
  notFoundException,
} from '../common/exceptions/http-exceptions.js';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(VehicleEntity)
    private vehiclesRepository: Repository<VehicleEntity>,
    private dataSource: DataSource,
  ) {}

  private async findItem(id: string) {
    const vehicle = await this.vehiclesRepository.findOneBy({ id });

    if (!vehicle) {
      throw notFoundException(
        `Vehicle with ID ${id} not found`,
        ErrorCodes.VEHICLE_NOT_FOUND,
      );
    }

    return vehicle;
  }

  private async isRegistrationNumberUnique(
    registrationNumber: string,
    id?: string,
  ) {
    const vehicle = await this.vehiclesRepository.findOneBy({
      registrationNumber,
      id: id ? Not(id) : undefined,
    });
    return !vehicle;
  }

  async getList(query: ListVehicleQueryDto) {
    return this.vehiclesRepository.find({
      where: {
        isActive: query.isActive,
      },
    });
  }

  async getOne(id: string) {
    return this.findItem(id);
  }

  async addItem(item: CreateVehicleDto) {
    const isUnique = await this.isRegistrationNumberUnique(
      item.registrationNumber,
    );

    if (!isUnique) {
      throw conflictException(
        'Vehicle with this registration number already exists',
        ErrorCodes.VEHICLE_REGISTRATION_ALREADY_EXISTS,
      );
    }

    const vehicle = new VehicleEntity();
    Object.assign(vehicle, item);
    return this.vehiclesRepository.save(vehicle);
  }

  async updateItem(id: string, item: UpdateVehicleDto) {
    const vehicle = await this.findItem(id);

    if (
      item.registrationNumber &&
      !(await this.isRegistrationNumberUnique(item.registrationNumber, id))
    ) {
      throw conflictException(
        'Vehicle with this registration number already exists',
        ErrorCodes.VEHICLE_REGISTRATION_ALREADY_EXISTS,
      );
    }

    Object.assign(vehicle, item);
    return this.vehiclesRepository.save(vehicle);
  }

  async deactivateVehicle(id: string) {
    return this.dataSource.transaction(async (manager) => {
      const vehicle = await manager.findOne(VehicleEntity, {
        where: { id },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!vehicle) {
        throw notFoundException(
          `Vehicle with ID ${id} not found`,
          ErrorCodes.VEHICLE_NOT_FOUND,
        );
      }

      if (vehicle.status === VehicleStatusEnum.ASSIGNED) {
        throw conflictException(
          'Vehicle has an active assignment',
          ErrorCodes.VEHICLE_HAS_ACTIVE_ASSIGNMENT,
        );
      }

      vehicle.isActive = false;
      return manager.save(vehicle);
    });
  }

  async activateVehicle(id: string) {
    const vehicle = await this.findItem(id);
    vehicle.isActive = true;
    return this.vehiclesRepository.save(vehicle);
  }

  async changeOdometer(id: string, payload: ChangeOdometerDto) {
    const vehicle = await this.findItem(id);
    if (
      vehicle.currentOdometer !== null &&
      vehicle.currentOdometer > payload.currentOdometer
    ) {
      throw conflictException(
        'The new odometer value cannot be lower than the current value',
        ErrorCodes.ODOMETER_DECREASE_NOT_ALLOWED,
      );
    }
    vehicle.currentOdometer = payload.currentOdometer;

    return this.vehiclesRepository.save(vehicle);
  }
}
