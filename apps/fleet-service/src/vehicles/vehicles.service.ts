import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';
import { Vehicle } from './models/vehicle.model.js';
import { InjectRepository } from '@nestjs/typeorm';
import { VehicleEntity } from './entities/vehicle.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class VehiclesService {
  private readonly vehicles: Vehicle[] = [
    {
      id: randomUUID(),
      registrationNumber: 'WZ12345',
      make: 'Volvo',
      model: 'FH',
      year: 2024,
      status: 'available',
      isActive: true,
    },
    {
      id: randomUUID(),
      registrationNumber: 'WZ12335',
      make: 'Mercedes',
      model: 'Actros',
      year: 2025,
      status: 'assigned',
      isActive: true,
    },
  ];

  constructor(
    @InjectRepository(VehicleEntity)
    private usersRepository: Repository<VehicleEntity>,
  ) {}

  private findItem(id: string) {
    const vehicle = this.vehicles.find((item) => item.id === id);

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }

    return vehicle;
  }

  private isRegistrationNumberUnique(registrationNumber: string, id?: string) {
    return !this.vehicles.some(
      (vehicle) =>
        vehicle.id !== id && vehicle.registrationNumber === registrationNumber,
    );
  }

  getList() {
    return this.vehicles.filter((vehicle) => vehicle.isActive);
  }

  getOne(id: string) {
    return this.findItem(id);
  }

  addItem(item: CreateVehicleDto) {
    if (!this.isRegistrationNumberUnique(item.registrationNumber)) {
      throw new ConflictException(
        'Vehicle with this registration number already exists',
      );
    }

    const vehicle: Vehicle = {
      id: randomUUID(),
      ...item,
      status: 'available',
      isActive: true,
    };

    this.vehicles.push(vehicle);
    return vehicle;
  }

  updateItem(id: string, item: UpdateVehicleDto) {
    const vehicle = this.findItem(id);

    if (
      item.registrationNumber &&
      !this.isRegistrationNumberUnique(item.registrationNumber, id)
    ) {
      throw new ConflictException(
        'Vehicle with this registration number already exists',
      );
    }

    Object.assign(vehicle, item);
    return vehicle;
  }

  deactivateVehicle(id: string) {
    const vehicle = this.findItem(id);
    vehicle.isActive = false;
    return vehicle;
  }

  activateVehicle(id: string) {
    const vehicle = this.findItem(id);
    vehicle.isActive = true;
    return vehicle;
  }
}
