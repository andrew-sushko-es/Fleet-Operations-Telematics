import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { VehicleEntity } from '../../vehicles/entities/vehicle.entity.js';
import { DriverEntity } from '../../drivers/entities/driver.entity.js';

@Entity('vehicle_assignments')
export class VehicleAssignmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('UQ_vehicle_assignments_active_driver', {
    unique: true,
    where: '"unassignedAt" IS NULL',
  })
  @ManyToOne(() => DriverEntity, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  driver: DriverEntity;

  @Index('UQ_vehicle_assignments_active_vehicle', {
    unique: true,
    where: '"unassignedAt" IS NULL',
  })
  @ManyToOne(() => VehicleEntity, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  vehicle: VehicleEntity;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  assignedAt: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  unassignedAt: Date | null;
}
