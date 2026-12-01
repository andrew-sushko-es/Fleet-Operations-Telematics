import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Vehicle } from './models/vehicles.model.js';
import { VehicleCreateDTO } from './dto/vehicleCreate.dto.js';
import { VehicleUpdateDTO } from './dto/vehicleUpdate.dto.js';

type UniqueKeys = Extract<keyof Vehicle, 'registrationNumber'>;
type UniqueKeysValues = Vehicle[UniqueKeys];

@Injectable()
export class VehiclesService {
  vehicles: Vehicle[] = [
    {
      id: 'vehicle-1',
      registrationNumber: 'WZ12345',
      make: 'Volvo',
      model: 'FH',
      year: 2024,
      status: 'available',
      isActive: true,
    },
    {
      id: 'vehicle-2',
      registrationNumber: 'WZ12335',
      make: 'Mersedes',
      model: 'FH',
      year: 2025,
      status: 'assigned',
      isActive: true,
    },
  ];

  private findItem(id: string) {
    const vehicle = this.vehicles.find((vehicle) => vehicle.id === id);
    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }
    return vehicle;
  }

  private findItemIndex(id: string) {
    const index = this.vehicles.findIndex((vehicle) => vehicle.id === id);
    if (index < 0) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }
    return index;
  }

  private getNewIndex() {
    const lastItem = this.vehicles.at(-1);
    if (!lastItem) {
      return 'vehicle-1';
    }
    const lastIndex = Number.parseInt(lastItem.id.split('-').at(-1) || '1');
    return `vehicle-${lastIndex + 1}`;
  }

  private isUnique(name: UniqueKeys, value: UniqueKeysValues, id?: string) {
    return !this.vehicles.some((vehicle) => {
      if (id && vehicle.id === id) {
        return false;
      } else {
        return vehicle[name] === value;
      }
    });
  }

  getList() {
    return this.vehicles.filter((vehicle) => vehicle.isActive);
  }

  getOne(id: string) {
    return this.findItem(id);
  }

  addItem(item: VehicleCreateDTO) {
    const id = this.getNewIndex();
    const newItem: Vehicle = {
      id,
      ...item,
      isActive: true,
      status: 'available',
    };
    if (!this.isUnique('registrationNumber', newItem.registrationNumber)) {
      throw new ConflictException(
        'Vehicle with this registration number already exists',
      );
    }
    this.vehicles.push(newItem);
    return newItem;
  }

  updateItem(id: string, item: VehicleUpdateDTO) {
    const index = this.findItemIndex(id);
    if (!this.isUnique('registrationNumber', item.registrationNumber, id)) {
      throw new ConflictException(
        'Vehicle with this registration number already exists',
      );
    }
    this.vehicles[index] = { ...this.vehicles[index], ...item };
    return this.vehicles[index];
  }

  deleteItem(id: string) {
    this.findItemIndex(id);
    this.vehicles.filter((vehicle) => vehicle.id == id);
    return true;
  }

  deactivateVehicle(id: string) {
    const index = this.findItemIndex(id);
    this.vehicles[index].isActive = false;
    return this.vehicles[index];
  }

  activateVehicle(id: string) {
    const index = this.findItemIndex(id);
    this.vehicles[index].isActive = true;
    return this.vehicles[index];
  }
}
