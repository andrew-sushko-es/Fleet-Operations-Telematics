import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { DriverEntity } from './entities/driver.entity.js';
import {
  CreateDriverDto,
  ListDriverQueryDto,
  UpdateDriverDto,
} from './dto/driver.dto.js';
import { VehicleAssignmentEntity } from '../vehicle-assignments/entities/vehicle-assignment.entity.js';
import { ErrorCodes } from '../common/exceptions/error-codes.js';
import {
  conflictException,
  notFoundException,
} from '../common/exceptions/http-exceptions.js';

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(DriverEntity)
    private driversRepository: Repository<DriverEntity>,
    private dataSource: DataSource,
  ) {}

  async findItem(id: string) {
    const driver = await this.driversRepository.findOneBy({ id });

    if (!driver) {
      throw notFoundException(
        `Driver with ID ${id} not found`,
        ErrorCodes.DRIVER_NOT_FOUND,
      );
    }

    return driver;
  }

  async getList(query: ListDriverQueryDto) {
    return this.driversRepository.find({
      where: {
        isActive: query.isActive,
      },
    });
  }

  async getOne(id: string) {
    return this.findItem(id);
  }

  async createDriver(item: CreateDriverDto) {
    const driver = Object.assign(new DriverEntity(), item);

    const isDriverWithThisLicenseExists =
      await this.driversRepository.findOneBy({
        licenseNumber: driver.licenseNumber,
      });

    if (isDriverWithThisLicenseExists) {
      throw conflictException(
        `Driver with such license number ${driver.licenseNumber} exists`,
        ErrorCodes.DRIVER_LICENSE_NUMBER_ALREADY_EXISTS,
      );
    }

    return this.driversRepository.save(driver);
  }

  async updateDriver(id: string, item: UpdateDriverDto) {
    const driver = await this.findItem(id);
    Object.assign(driver, item);

    const isDriverWithThisLicenseExists =
      await this.driversRepository.findOneBy({
        licenseNumber: driver.licenseNumber,
        id: Not(id),
      });

    if (isDriverWithThisLicenseExists) {
      throw conflictException(
        `Driver with such license number ${driver.licenseNumber} exists`,
        ErrorCodes.DRIVER_LICENSE_NUMBER_ALREADY_EXISTS,
      );
    }

    return this.driversRepository.save(driver);
  }

  async activateDriver(id: string) {
    const driver = await this.findItem(id);
    driver.isActive = true;
    return this.driversRepository.save(driver);
  }

  async deactivateDriver(id: string) {
    return this.dataSource.transaction(async (manager) => {
      const driver = await manager.findOne(DriverEntity, {
        where: { id },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!driver) {
        throw notFoundException(
          `Driver with ID ${id} not found`,
          ErrorCodes.DRIVER_NOT_FOUND,
        );
      }

      const assignment = await manager.findOne(VehicleAssignmentEntity, {
        where: { driver: { id }, unassignedAt: IsNull() },
      });

      if (assignment) {
        throw conflictException(
          'Driver has an active assignment',
          ErrorCodes.DRIVER_HAS_ACTIVE_ASSIGNMENT,
        );
      }

      driver.isActive = false;
      return manager.save(driver);
    });
  }
}
