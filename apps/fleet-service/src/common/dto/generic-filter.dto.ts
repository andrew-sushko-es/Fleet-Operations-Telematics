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
  page: number = 1;

  @ApiProperty({ example: 20, minimum: 1, default: 20, required: false })
  @IsInt()
  @Type(() => Number)
  @IsOptional()
  @IsPositive()
  @Min(1)
  @Max(100)
  limit: number = 20;
}

export class GenericFilterDto extends GenericPaginationDto {}
