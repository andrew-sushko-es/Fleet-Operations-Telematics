import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';
import { VehiclesService } from './vehicles.service.js';

@ApiTags('vehicles')
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  getVehicles() {
    return this.vehiclesService.getList();
  }

  @Get(':id')
  getVehicle(@Param('id') id: string) {
    return this.vehiclesService.getOne(id);
  }

  @Post()
  createVehicle(@Body() createDto: CreateVehicleDto) {
    return this.vehiclesService.addItem(createDto);
  }

  @Patch(':id')
  updateVehicle(@Param('id') id: string, @Body() updateDto: UpdateVehicleDto) {
    return this.vehiclesService.updateItem(id, updateDto);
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
