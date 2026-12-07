import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, Max, Min } from 'class-validator';

export class GenericPaginationDto {
  @ApiProperty({ example: 1, minimum: 1, default: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @Min(1)
  page?: number;

  @ApiProperty({ example: 10, minimum: 1, default: 10, required: false })
  @IsInt()
  @Type(() => Number)
  @IsOptional()
  @IsPositive()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class GenericFilterDto extends GenericPaginationDto {}
