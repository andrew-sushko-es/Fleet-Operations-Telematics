import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Length, Max, Min } from 'class-validator';

export class VehicleCreateDTO {
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => String(value).toUpperCase())
  @Length(2, 20)
  registrationNumber: string;

  @IsString()
  @IsNotEmpty()
  @Length(2, 50)
  make: string;

  @IsString()
  @IsNotEmpty()
  model: string;

  @IsInt()
  @IsNotEmpty()
  @Min(1980)
  @Max(new Date().getFullYear())
  year: number;
}
