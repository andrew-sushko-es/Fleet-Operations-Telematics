import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { DriverEntity } from './entities/driver.entity.js';
import {
  CreateDriverDto,
  ListDriverQueryDto,
  UpdateDriverDto,
} from './dto/driver.dto.js';

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(DriverEntity)
    private driversRepository: Repository<DriverEntity>,
  ) {}

  async findItem(id: string) {
    const driver = await this.driversRepository.findOneBy({ id });

    if (!driver) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }

    return driver;
  }

  async getList(query: ListDriverQueryDto) {
    console.log(query);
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
    const driver = new DriverEntity();
    Object.assign(driver, item);

    const isDriverWithThisLicenseExists =
      await this.driversRepository.findOneBy({
        licenseNumber: driver.licenseNumber,
      });

    if (isDriverWithThisLicenseExists) {
      throw new ConflictException(
        `Driver with such license number ${driver.licenseNumber} exists`,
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
      throw new ConflictException(
        `Driver with such license number ${driver.licenseNumber} exists`,
      );
    }

    return this.driversRepository.save(driver);
  }

  async activateDriver(id: string) {
    const driver = await this.findItem(id);
    driver.isActive = true;
    return await this.driversRepository.save(driver);
  }

  async deactivateDriver(id: string) {
    const driver = await this.findItem(id);
    driver.isActive = false;
    return this.driversRepository.save(driver);
  }
}
