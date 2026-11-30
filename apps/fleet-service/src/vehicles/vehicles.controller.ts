import { Controller, Get } from '@nestjs/common';
import { VehiclesService } from './vehicles.service.js';

@Controller('vehicles')
export class VehiclesController {
  constructor(private vehiclesService: VehiclesService) {}

  @Get()
  getVehicles() {
    return this.vehiclesService.getVehicles();
  }
}
