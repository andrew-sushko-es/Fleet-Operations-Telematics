import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Response,
} from '@nestjs/common';
import {
  AssignVehicleDto,
  VehicleAssignmentsFiltersDto,
} from './dto/assign-vehicle.dto.js';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { VehicleAssignmentsService } from './vehicle-assignments.service.js';

@ApiTags('vehicle-assignments')
@Controller('vehicle-assignments')
export class VehicleAssignmentsController {
  constructor(
    private readonly vehicleAssignmentsService: VehicleAssignmentsService,
  ) {}

  @Get()
  async getAllAssignments(@Query() query: VehicleAssignmentsFiltersDto) {
    return this.vehicleAssignmentsService.getAssignments(query);
  }

  @Get('current')
  async getCurrentAssignments() {
    return this.vehicleAssignmentsService.getCurrentAssignments();
  }

  @Get('current/driver/:driverId')
  async getCurrentDriverAssignment(@Param('driverId') driverId: string) {
    return this.vehicleAssignmentsService.getDriverCurrentAssignment(driverId);
  }

  @Get('/current/vehicle/:vehicleId')
  async getCurrentVehicleAssignment(@Param('vehicleId') vehicleId: string) {
    return this.vehicleAssignmentsService.getVehicleCurrentAssignment(
      vehicleId,
    );
  }

  @Post()
  async createVehicleAssignment(@Body() vehicleAssignment: AssignVehicleDto) {
    return this.vehicleAssignmentsService.assignVehicleToDriver(
      vehicleAssignment,
    );
  }

  @Patch(':id/unassign')
  async completeAssignment(@Param('id') id: string) {
    return this.vehicleAssignmentsService.unassignVehicleFromDriver(id);
  }
}
