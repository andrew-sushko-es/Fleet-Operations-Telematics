import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import {
  VehicleStatusEnum,
  type VehicleStatus,
} from '../models/vehicle.model.js';

@Entity()
export class VehicleEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('varchar', { length: 50 })
  registrationNumber: string;
  @Column('varchar', { length: 50 })
  make: string;
  @Column('varchar', { length: 50 })
  model: string;
  @Column('smallint')
  year: number;
  @Column({ type: 'enum', enum: VehicleStatusEnum })
  status: VehicleStatus;
  @Column('boolean')
  isActive: boolean;
}
