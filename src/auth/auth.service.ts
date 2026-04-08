import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import type { StringValue } from 'ms';
import { User } from '../users/entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { EmailService } from '../email/email.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ message: string }> {
    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(registerDto.password, saltRounds);

    // Generate email verification token
    const verificationToken = randomBytes(32).toString('hex');
    const tokenExpires = new Date();
    tokenExpires.setHours(tokenExpires.getHours() + 24); // 24 hours expiry

    // Create new user
    const user = this.userRepository.create({
      email: registerDto.email.toLowerCase(),
      password: hashedPassword,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      phone: registerDto.phone,
      emailVerificationToken: verificationToken,
      emailVerificationTokenExpires: tokenExpires,
      isEmailVerified: false,
    });

    const savedUser = await this.userRepository.save(user);

    // Send verification email
    try {
      await this.emailService.sendVerificationEmail(
        savedUser.email,
        verificationToken,
      );
    } catch (error) {
      // Log error but don't fail registration
      console.error('Failed to send verification email:', error);
    }

    return {
      message:
        'Registration successful! Please check your email to verify your account.',
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    // Find user by email
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      throw new UnauthorizedException(
        'Please verify your email address before logging in. Check your inbox for the verification link.',
      );
    }

    // Verify password (only for email/password users)
    if (!user.password) {
      throw new UnauthorizedException(
        'This account uses social login. Please use Google, Facebook, or Apple to sign in.',
      );
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  async verifyEmail(token: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({
      where: { emailVerificationToken: token },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    // Check if token is expired
    if (
      !user.emailVerificationTokenExpires ||
      user.emailVerificationTokenExpires < new Date()
    ) {
      throw new BadRequestException('Verification token has expired');
    }

    // Check if already verified
    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    // Verify email
    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationTokenExpires = null;
    await this.userRepository.save(user);

    return {
      message: 'Email verified successfully! You can now log in.',
    };
  }

  async resendVerificationEmail(email: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    // Generate new verification token
    const verificationToken = randomBytes(32).toString('hex');
    const tokenExpires = new Date();
    tokenExpires.setHours(tokenExpires.getHours() + 24);

    user.emailVerificationToken = verificationToken;
    user.emailVerificationTokenExpires = tokenExpires;
    await this.userRepository.save(user);

    // Send verification email
    try {
      await this.emailService.sendVerificationEmail(user.email, verificationToken);
    } catch (error) {
      console.error('Failed to send verification email:', error);
      throw new BadRequestException('Failed to send verification email');
    }

    return {
      message: 'Verification email sent! Please check your inbox.',
    };
  }

  async validateUser(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId, isActive: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return user;
  }

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
    });

    // Don't reveal if user exists or not (security best practice)
    if (!user) {
      // Return success message even if user doesn't exist to prevent email enumeration
      return {
        message:
          'If an account with that email exists, a password reset link has been sent.',
      };
    }

    // Check if user is active
    if (!user.isActive) {
      return {
        message:
          'If an account with that email exists, a password reset link has been sent.',
      };
    }

    // Generate password reset token
    const resetToken = randomBytes(32).toString('hex');
    const tokenExpires = new Date();
    tokenExpires.setHours(tokenExpires.getHours() + 1); // 1 hour expiry

    // Save reset token
    user.passwordResetToken = resetToken;
    user.passwordResetTokenExpires = tokenExpires;
    await this.userRepository.save(user);

    // Send password reset email
    try {
      await this.emailService.sendPasswordResetEmail(user.email, resetToken);
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      // Don't throw error to prevent email enumeration
    }

    return {
      message:
        'If an account with that email exists, a password reset link has been sent.',
    };
  }

  async resetPassword(
    token: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    // Find user by reset token
    const user = await this.userRepository.findOne({
      where: { passwordResetToken: token },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Check if token is expired
    if (
      !user.passwordResetTokenExpires ||
      user.passwordResetTokenExpires < new Date()
    ) {
      throw new BadRequestException('Reset token has expired');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new BadRequestException('Account is deactivated');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password and clear reset token
    user.password = hashedPassword;
    user.passwordResetToken = null;
    user.passwordResetTokenExpires = null;
    await this.userRepository.save(user);

    return {
      message: 'Password has been reset successfully. You can now log in with your new password.',
    };
  }

  async oauthLogin(
    provider: string,
    providerId: string,
    email: string,
    firstName?: string,
    lastName?: string,
  ): Promise<AuthResponseDto> {
    // Check if user exists with this provider
    let user = await this.userRepository.findOne({
      where: { provider, providerId },
    });

    // If user doesn't exist, check if email exists (account linking)
    if (!user) {
      user = await this.userRepository.findOne({
        where: { email: email.toLowerCase() },
      });

      if (user) {
        // Link OAuth account to existing email account
        user.provider = provider;
        user.providerId = providerId;
        user.isEmailVerified = true; // OAuth emails are pre-verified
        await this.userRepository.save(user);
      }
    }

    // Create new user if doesn't exist
    if (!user) {
      user = this.userRepository.create({
        email: email.toLowerCase(),
        provider,
        providerId,
        firstName,
        lastName,
        password: null, // OAuth users don't have passwords
        isEmailVerified: true, // OAuth emails are pre-verified
      });
      user = await this.userRepository.save(user);
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  async appleLogin(
    identityToken: string,
    firstName?: string,
    lastName?: string,
  ): Promise<AuthResponseDto> {
    try {
      // Verify Apple identity token
      const AppleSignIn = require('apple-signin-auth');
      const clientId = this.configService.get<string>('APPLE_CLIENT_ID');

      const decoded = await AppleSignIn.verifyIdToken(identityToken, {
        audience: clientId,
      });

      const { sub: providerId, email } = decoded;

      if (!email) {
        throw new BadRequestException('Email not provided in Apple token');
      }

      return this.oauthLogin('apple', providerId, email, firstName, lastName);
    } catch (error) {
      throw new UnauthorizedException('Invalid Apple identity token');
    }
  }

  async refreshAccessToken(
    refreshToken: string,
  ): Promise<AuthResponseDto> {
    // Find refresh token
    const token = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken },
      relations: ['user'],
    });

    if (!token) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Check if token is revoked
    if (token.isRevoked) {
      throw new UnauthorizedException('Refresh token has been revoked');
    }

    // Check if token is expired
    if (token.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token has expired');
    }

    // Check if user is active
    if (!token.user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Generate new access token and refresh token (rotation)
    const accessToken = this.generateAccessToken(token.user);
    
    // Revoke old refresh token
    token.isRevoked = true;
    await this.refreshTokenRepository.save(token);

    // Generate new refresh token
    const newRefreshToken = await this.generateRefreshToken(token.user);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: token.user.id,
        email: token.user.email,
        firstName: token.user.firstName,
        lastName: token.user.lastName,
        isEmailVerified: token.user.isEmailVerified,
      },
    };
  }

  async revokeRefreshToken(refreshToken: string): Promise<{ message: string }> {
    const token = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken },
    });

    if (!token) {
      throw new BadRequestException('Invalid refresh token');
    }

    token.isRevoked = true;
    await this.refreshTokenRepository.save(token);

    return {
      message: 'Refresh token revoked successfully',
    };
  }

  async revokeAllUserTokens(userId: string): Promise<{ message: string }> {
    await this.refreshTokenRepository.update(
      { userId, isRevoked: false },
      { isRevoked: true },
    );

    return {
      message: 'All refresh tokens revoked successfully',
    };
  }

  private generateAccessToken(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      type: 'access',
    };

    // Short-lived access token (15 minutes)
    const expiresIn = this.configService.get<string>('JWT_ACCESS_EXPIRES_IN', '15m') as StringValue;
    return this.jwtService.sign(payload, {
      expiresIn,
    });
  }

  private async generateRefreshToken(user: User): Promise<string> {
    // Generate secure random token
    const token = randomBytes(64).toString('hex');
    const expiresInDays = parseInt(
      this.configService.get<string>('JWT_REFRESH_EXPIRES_IN_DAYS', '7'),
    );
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    // Save refresh token to database
    const refreshToken = this.refreshTokenRepository.create({
      token,
      userId: user.id,
      expiresAt,
      isRevoked: false,
    });

    await this.refreshTokenRepository.save(refreshToken);

    return token;
  }
}
