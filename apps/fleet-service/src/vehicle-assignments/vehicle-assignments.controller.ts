import {
  Body,
  Controller,
  HttpCode,
  Param,
  Patch,
  Post,
  Response,
} from '@nestjs/common';
import { AssignVehicleDto } from './dto/assign-vehicle.dto.js';
import { ApiTags } from '@nestjs/swagger';
import { VehicleAssignmentsService } from './vehicle-assignments.service.js';

@ApiTags('vehicle-assignments')
@Controller('vehicle-assignments')
export class VehicleAssignmentsController {
  constructor(
    private readonly vehicleAssignmentsService: VehicleAssignmentsService,
  ) {}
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
