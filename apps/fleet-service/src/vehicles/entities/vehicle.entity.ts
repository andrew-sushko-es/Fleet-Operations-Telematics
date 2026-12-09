import {
  Check,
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
@Check(
  'CHK_vehicles_current_odometer_non_negative',
  '"currentOdometer" IS NULL OR "currentOdometer" >= 0',
)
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
  @Column('int', { nullable: true, default: null })
  currentOdometer: number | null;
  @Column('boolean', { default: true })
  isActive: boolean;
  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;
  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
