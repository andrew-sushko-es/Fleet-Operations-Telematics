import { Injectable } from '@nestjs/common';
import { Vehicle } from './vehicles.entity.js';

@Injectable()
export class VehiclesService {
  vehicles: Vehicle[] = [
    {
      id: 'vehicle-001',
      registrationNumber: 'WZ12345',
      make: 'Volvo',
      model: 'FH',
      year: 2024,
      status: 'available',
    },
    {
      id: 'vehicle-002',
      registrationNumber: 'WZ12335',
      make: 'Mersedes',
      model: 'FH',
      year: 2025,
      status: 'assigned',
    },
  ];
  getVehicles() {
    return this.vehicles;
  }
}
