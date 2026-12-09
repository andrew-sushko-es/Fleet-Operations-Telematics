import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { TransformToBoolean } from '../../common/transformers.js';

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

  @ApiProperty({
    example: 2024,
    minimum: 1980,
    maximum: new Date().getFullYear(),
  })
  @IsInt()
  @Min(1980)
  @Max(new Date().getFullYear())
  year: number;
}

export class UpdateVehicleDto extends PartialType(CreateVehicleDto, {
  skipNullProperties: false,
}) {}

export class ListVehicleQueryDto {
  @IsOptional()
  @IsBoolean()
  @TransformToBoolean()
  isActive?: boolean;
}

export class ChangeOdometerDto {
  @ApiProperty({
    example: 200,
    required: true,
    minimum: 0,
    maximum: 2_147_483_647,
  })
  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  @Min(0)
  @Max(2_147_483_647)
  currentOdometer: number;
}
