import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { VehicleEntity } from './entities/vehicle.entity.js';
import { Not, Repository } from 'typeorm';
import {
  CreateVehicleDto,
  ListVehicleQueryDto,
  UpdateVehicleDto,
} from './dto/vehicle.dto.js';
import { VehicleStatusEnum } from './models/vehicle.model.js';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(VehicleEntity)
    private vehiclesRepository: Repository<VehicleEntity>,
  ) {}

  private async findItem(id: string) {
    const vehicle = await this.vehiclesRepository.findOneBy({ id });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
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
      throw new ConflictException(
        'Vehicle with this registration number already exists',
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
      throw new ConflictException(
        'Vehicle with this registration number already exists',
      );
    }

    Object.assign(vehicle, item);
    return this.vehiclesRepository.save(vehicle);
  }

  async deactivateVehicle(id: string) {
    const vehicle = await this.findItem(id);
    if (vehicle.status === VehicleStatusEnum.ASSIGNED) {
      throw new ConflictException('This vehicle is assigned');
    }
    vehicle.isActive = false;

    return this.vehiclesRepository.save(vehicle);
  }

  async activateVehicle(id: string) {
    const vehicle = await this.findItem(id);
    vehicle.isActive = true;
    return this.vehiclesRepository.save(vehicle);
  }
}
