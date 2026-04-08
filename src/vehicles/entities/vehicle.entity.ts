import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';

export enum VehicleType {
  SEDAN = 'sedan',
  SUV = 'suv',
  HATCHBACK = 'hatchback',
  COUPE = 'coupe',
  CONVERTIBLE = 'convertible',
  WAGON = 'wagon',
  VAN = 'van',
  TRUCK = 'truck',
  LORRY = 'lorry',
  PICKUP = 'pickup',
  MOTORCYCLE = 'motorcycle',
  BUS = 'bus',
  MINIBUS = 'minibus',
}

@Entity('vehicles')
@Index(['userId'])
export class Vehicle {
  @ApiProperty({ example: '1', description: 'Vehicle ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ApiProperty({ example: 'Toyota', description: 'Vehicle make/brand' })
  @Column({ type: 'varchar' })
  make: string;

  @ApiProperty({ example: 'Camry', description: 'Vehicle model' })
  @Column({ type: 'varchar' })
  model: string;

  @ApiProperty({ example: 2020, description: 'Vehicle year' })
  @Column({ type: 'int' })
  year: number;

  @ApiProperty({ example: 'ABC-1234', description: 'License plate number' })
  @Column({ type: 'varchar', name: 'license_plate', unique: true })
  licensePlate: string;

  @ApiProperty({
    example: 'sedan',
    description: 'Vehicle type',
    enum: VehicleType,
  })
  @Column({
    type: 'varchar',
    enum: VehicleType,
    name: 'vehicle_type',
  })
  vehicleType: VehicleType;

  @ApiProperty({ example: 'Blue', description: 'Vehicle color' })
  @Column({ type: 'varchar', nullable: true })
  color: string;

  @ApiProperty({ example: 4, description: 'Total number of seats' })
  @Column({ type: 'int', name: 'total_seats' })
  totalSeats: number;

  @ApiProperty({ example: 'VIN123456789', description: 'Vehicle Identification Number' })
  @Column({ type: 'varchar', nullable: true, name: 'vin' })
  vin: string | null;

  @ApiProperty({ example: true, description: 'Whether vehicle is active' })
  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @ApiProperty({ description: 'Vehicle creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Vehicle last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
