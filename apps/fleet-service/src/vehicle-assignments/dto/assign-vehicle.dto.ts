import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { randomUUID } from 'crypto';

export class AssignVehicleDto {
  @ApiProperty({ example: randomUUID() })
  @IsUUID()
  driverId: string;
  @ApiProperty({ example: randomUUID() })
  @IsUUID()
  vehicleId: string;
}
