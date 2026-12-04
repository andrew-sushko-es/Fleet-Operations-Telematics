import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  VehicleStatusEnum,
  type VehicleStatus,
} from '../models/vehicle.model.js';

@Entity('vehicles')
export class VehicleEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('varchar', { length: 20, nullable: false, unique: true })
  registrationNumber: string;
  @Column('varchar', { length: 50, nullable: false })
  make: string;
  @Column('varchar', { length: 50, nullable: false })
  model: string;
  @Column('smallint', { nullable: false })
  year: number;
  @Column({
    type: 'enum',
    enum: VehicleStatusEnum,
    nullable: false,
    default: VehicleStatusEnum.AVAILABLE,
  })
  status: VehicleStatus;
  @Column('boolean', { default: true })
  isActive: boolean;
  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
