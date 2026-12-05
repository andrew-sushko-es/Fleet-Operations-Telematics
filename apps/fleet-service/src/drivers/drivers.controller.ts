import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  CreateDriverDto,
  ListDriverQueryDto,
  UpdateDriverDto,
} from './dto/driver.dto.js';
import { ApiQuery } from '@nestjs/swagger';
import { DriversService } from './drivers.service.js';

@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @ApiQuery({ type: 'boolean', name: 'isActive', required: false })
  @Get()
  async getDrivers(@Query() query: ListDriverQueryDto) {
    return await this.driversService.getList(query);
  }

  @Get(':id')
  async getDriver(@Param('id') id: string) {
    return await this.driversService.getOne(id);
  }

  @Post()
  async createDriver(@Body() driver: CreateDriverDto) {
    return await this.driversService.createDriver(driver);
  }

  @Patch(':id')
  async updateDriver(@Param('id') id: string, @Body() driver: UpdateDriverDto) {
    return await this.driversService.updateDriver(id, driver);
  }

  @Patch(':id/activate')
  async activateDriver(@Param('id') id: string) {
    return await this.driversService.activateDriver(id);
  }

  @Patch(':id/deactivate')
  async deactivateDriver(@Param('id') id: string) {
    return await this.driversService.deactivateDriver(id);
  }
}
