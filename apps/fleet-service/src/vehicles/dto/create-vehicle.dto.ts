import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

export class CreateVehicleDto {
  @ApiProperty({ example: 'WZ12345', minLength: 2, maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @Length(2, 20)
  registrationNumber: string;

  @ApiProperty({ example: 'Volvo', minLength: 2, maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @Length(2, 50)
  make: string;

  @ApiProperty({ example: 'FH', minLength: 1, maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  model: string;

  @ApiProperty({ example: 2024, minimum: 1980, maximum: new Date().getFullYear() })
  @IsInt()
  @Min(1980)
  @Max(new Date().getFullYear())
  year: number;
}
