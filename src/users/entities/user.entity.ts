import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('users')
@Index(['email'], { unique: true })
export class User {
  @ApiProperty({ example: '1', description: 'User ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'john.doe@example.com', description: 'User email' })
  @Column({ unique: true })
  email: string;

  @Column({ type: 'varchar', nullable: true })
  password: string | null;

  @ApiProperty({
    example: 'google',
    description: 'Authentication provider (email, google, facebook, apple)',
  })
  @Column({ type: 'varchar', default: 'email', name: 'provider' })
  provider: string;

  @Column({ type: 'varchar', nullable: true, name: 'provider_id' })
  providerId: string | null;

  @ApiProperty({ example: 'John', description: 'User first name' })
  @Column({ name: 'first_name', nullable: true })
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'User last name' })
  @Column({ name: 'last_name', nullable: true })
  lastName: string;

  @ApiProperty({ example: '+1234567890', description: 'User phone number' })
  @Column({ nullable: true })
  phone: string;

  @ApiProperty({ example: true, description: 'Whether user email is verified' })
  @Column({ default: false, name: 'is_email_verified' })
  isEmailVerified: boolean;

  @Column({ type: 'varchar', nullable: true, name: 'email_verification_token' })
  emailVerificationToken: string | null;

  @Column({ type: 'timestamp', nullable: true, name: 'email_verification_token_expires' })
  emailVerificationTokenExpires: Date | null;

  @Column({ type: 'varchar', nullable: true, name: 'password_reset_token' })
  passwordResetToken: string | null;

  @Column({ type: 'timestamp', nullable: true, name: 'password_reset_token_expires' })
  passwordResetTokenExpires: Date | null;

  @ApiProperty({ example: true, description: 'Whether user account is active' })
  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @ApiProperty({ description: 'Account creation date' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Account last update date' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
