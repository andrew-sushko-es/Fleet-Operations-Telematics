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
import {
  CreateDriverDto,
  ListDriverQueryDto,
  UpdateDriverDto,
} from './dto/driver.dto.js';
import { DriversService } from './drivers.service.js';

@ApiTags('drivers')
@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @ApiQuery({ type: 'boolean', name: 'isActive', required: false })
  @Get()
  async getDrivers(@Query() query: ListDriverQueryDto) {
    return this.driversService.getList(query);
  }

  @Get(':id')
  async getDriver(@Param('id') id: string) {
    return this.driversService.getOne(id);
  }

  @Post()
  async createDriver(@Body() driver: CreateDriverDto) {
    return this.driversService.createDriver(driver);
  }

  @Patch(':id')
  async updateDriver(@Param('id') id: string, @Body() driver: UpdateDriverDto) {
    return this.driversService.updateDriver(id, driver);
  }

  @Patch(':id/activate')
  async activateDriver(@Param('id') id: string) {
    return this.driversService.activateDriver(id);
  }

  @Patch(':id/deactivate')
  async deactivateDriver(@Param('id') id: string) {
    return this.driversService.deactivateDriver(id);
  }
}
