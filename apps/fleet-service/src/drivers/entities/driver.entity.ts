import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('drivers')
export class DriverEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('varchar', { length: 100, nullable: false })
  fullName: string;

  @Column('varchar', { length: 20, nullable: false, unique: true })
  licenseNumber: string;

  @Column('timestamp with time zone', { nullable: false })
  licenseExpiresAt: Date;

  @Column('boolean', { nullable: false, default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
