import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { VehicleEntity } from '../../vehicles/entities/vehicle.entity.js';
import { DriverEntity } from '../../drivers/entities/driver.entity.js';

@Entity('vehicle-assignments')
export class VehicleAssignmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true, where: '"unassignedAt" IS NULL' })
  @ManyToOne(() => DriverEntity, (driver) => driver.id, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  driver: DriverEntity;
  @Index({ unique: true, where: '"unassignedAt" IS NULL' })
  @ManyToOne(() => VehicleEntity, (vehicle) => vehicle.id, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  vehicle: VehicleEntity;

  @Column({ type: 'timestamp with time zone', nullable: false })
  assignedAt: string;
  @Column({ type: 'timestamp with time zone', nullable: true })
  unassignedAt: string;
}
