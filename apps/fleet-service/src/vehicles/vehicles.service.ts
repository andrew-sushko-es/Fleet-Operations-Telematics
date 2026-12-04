import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { VehicleEntity } from './entities/vehicle.entity.js';
import { Repository } from 'typeorm';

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
    const vehicles = await this.vehiclesRepository.findBy({
      registrationNumber,
    });
    return !vehicles.some(
      (vehicle) =>
        vehicle.id !== id && vehicle.registrationNumber === registrationNumber,
    );
  }

  async getList() {
    return this.vehiclesRepository.find({
      where: {
        isActive: true,
      },
    });
  }

  async getOne(id: string) {
    return this.findItem(id);
  }

  async addItem(item: CreateVehicleDto) {
    if (!(await this.isRegistrationNumberUnique(item.registrationNumber))) {
      throw new ConflictException(
        'Vehicle with this registration number already exists',
      );
    }
    const vehicle = new VehicleEntity();
    Object.assign(vehicle, item);
    this.vehiclesRepository.save(vehicle);
    return vehicle;
  }

  async updateItem(id: string, item: UpdateVehicleDto) {
    const vehicle = await this.findItem(id);

    if (
      item.registrationNumber &&
      !this.isRegistrationNumberUnique(item.registrationNumber, id)
    ) {
      throw new ConflictException(
        'Vehicle with this registration number already exists',
      );
    }

    Object.assign(vehicle, item);
    this.vehiclesRepository.save(vehicle);
    return vehicle;
  }

  async deactivateVehicle(id: string) {
    const vehicle = await this.findItem(id);
    vehicle.isActive = false;
    this.vehiclesRepository.save(vehicle);
    return vehicle;
  }

  async activateVehicle(id: string) {
    const vehicle = await this.findItem(id);
    vehicle.isActive = true;
    this.vehiclesRepository.save(vehicle);
    return vehicle;
  }
}
