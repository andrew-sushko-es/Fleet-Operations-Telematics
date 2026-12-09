import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { VehiclesService } from './vehicles.service.js';
import {
  ChangeOdometerDto,
  CreateVehicleDto,
  ListVehicleQueryDto,
  UpdateVehicleDto,
} from './dto/vehicle.dto.js';

@ApiTags('vehicles')
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @ApiQuery({ type: 'boolean', name: 'isActive', required: false })
  @Get()
  async getVehicles(@Query() query: ListVehicleQueryDto) {
    return await this.vehiclesService.getList(query);
  }

  @Get(':id')
  async getVehicle(@Param('id') id: string) {
    return await this.vehiclesService.getOne(id);
  }

  @Post()
  async createVehicle(@Body() createDto: CreateVehicleDto) {
    return await this.vehiclesService.addItem(createDto);
  }

  @Patch(':id')
  async updateVehicle(
    @Param('id') id: string,
    @Body() updateDto: UpdateVehicleDto,
  ) {
    return await this.vehiclesService.updateItem(id, updateDto);
  }

  @Patch(':id/activate')
  async activateVehicle(@Param('id') id: string) {
    return await this.vehiclesService.activateVehicle(id);
  }

  @Patch(':id/deactivate')
  async deactivateVehicle(@Param('id') id: string) {
    return await this.vehiclesService.deactivateVehicle(id);
  }

  @Patch(':id/odometer')
  async changeOdometer(
    @Param('id') id: string,
    @Body() updateOdometerValue: ChangeOdometerDto,
  ) {
    return await this.vehiclesService.changeOdometer(id, updateOdometerValue);
  }
}
