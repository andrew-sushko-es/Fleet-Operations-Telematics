import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { VehiclesService } from './vehicles.service.js';
import { VehicleCreateDTO } from './dto/vehicleCreate.dto.js';
import { VehicleUpdateDTO } from './dto/vehicleUpdate.dto.js';

@Controller('vehicles')
export class VehiclesController {
  constructor(private vehiclesService: VehiclesService) {}

  @Get()
  getVehicles() {
    return this.vehiclesService.getList();
  }

  @Get(':id')
  getVehicle(@Param('id') id: string) {
    return this.vehiclesService.getOne(id);
  }

  @Post()
  createVehicle(@Body() createDto: VehicleCreateDTO) {
    return this.vehiclesService.addItem(createDto);
  }

  @Put(':id')
  updateVehicle(@Param('id') id: string, @Body() updateDto: VehicleUpdateDTO) {
    return this.vehiclesService.updateItem(id, updateDto);
  }

  @Delete(':id')
  deleteVehicle(@Param('id') id: string) {
    return this.vehiclesService.deleteItem(id);
  }

  @Patch(':id/activate')
  activateVehicle(@Param('id') id: string) {
    return this.vehiclesService.activateVehicle(id);
  }

  @Patch(':id/deactivate')
  deactivateVehicle(@Param('id') id: string) {
    return this.vehiclesService.deactivateVehicle(id);
  }
}
