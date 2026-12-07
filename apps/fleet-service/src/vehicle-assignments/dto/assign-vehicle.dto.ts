import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { randomUUID } from 'crypto';
import { GenericFilterDto } from '../../common/dto/generic-filter.dto.js';

export enum AssignmentStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
}

export class AssignVehicleDto {
  @ApiProperty({ example: randomUUID() })
  @IsUUID()
  driverId: string;
  @ApiProperty({ example: randomUUID() })
  @IsUUID()
  vehicleId: string;
}

export class VehicleAssignmentsFiltersDto extends GenericFilterDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  driverId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  vehicleId?: string;

  @ApiProperty({ required: false, enum: AssignmentStatus })
  @IsOptional()
  @IsEnum(AssignmentStatus)
  status?: `${AssignmentStatus}`;
}
