import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { TransformToBoolean } from '../../common/transformers.js';

export class CreateDriverDto {
  @ApiProperty({ example: 'Andrei Sushko', minLength: 1, maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  fullName: string;

  @ApiProperty({ example: '75435698', minLength: 1, maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @Length(1, 20)
  licenseNumber: string;

  @ApiProperty({
    example: '2027-04-15',
    format: 'date',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  licenseExpiresAt: string;
}

export class UpdateDriverDto extends PartialType(CreateDriverDto, {
  skipNullProperties: false,
}) {}

export class ListDriverQueryDto {
  @IsOptional()
  @IsBoolean()
  @TransformToBoolean()
  isActive?: boolean;
}
