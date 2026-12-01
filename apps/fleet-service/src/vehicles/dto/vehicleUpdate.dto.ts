import { IsBoolean } from 'class-validator';
import { VehicleCreateDTO } from './vehicleCreate.dto.js';

export class VehicleUpdateDTO extends VehicleCreateDTO {
  @IsBoolean()
  isActive: boolean;
}
