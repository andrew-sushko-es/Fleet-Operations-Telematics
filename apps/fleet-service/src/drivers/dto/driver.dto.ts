import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  Length,
} from 'class-validator';
import { TransformToBoolean } from '../../common/transformers.js';

export class CreateDriverDto {
  @ApiProperty({ example: 'Andrei Sushko', minLength: 1, maxLength: 100 })
  @IsNotEmpty()
  @Length(1, 100)
  fullName: string;
  @ApiProperty({ example: '75435698', minLength: 1, maxLength: 20 })
  @IsNotEmpty()
  @Length(1, 20)
  licenseNumber: string;
  @ApiProperty({ example: new Date().toISOString() })
  @IsNotEmpty()
  @IsDateString()
  licenseExpiredAt: string;
}

export class UpdateDriverDto extends PartialType(CreateDriverDto) {}

export class ListDriverQueryDto {
  @IsOptional()
  @IsBoolean()
  @TransformToBoolean()
  isActive?: boolean;
}
