import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from './jwt-payload.js';

@Injectable()
export class AuthService {
  private readonly googleClient: OAuth2Client;
  private readonly googleClientId: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      throw new Error('GOOGLE_CLIENT_ID is not set in apps/api/.env');
    }
    this.googleClientId = clientId;
    this.googleClient = new OAuth2Client(clientId);
  }

  async loginWithGoogle(idToken: string) {
    // 1. Ask Google: is this token real, and was it made for OUR app?
    const google = await this.verifyGoogleToken(idToken);

    // 2. Find the user (by Google ID or email), or create them
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ googleId: google.googleId }, { email: google.email }] },
    });

    const user = existing
      ? await this.prisma.user.update({
          where: { id: existing.id },
          data: {
            googleId: google.googleId,
            name: google.name ?? existing.name,
            avatarUrl: google.picture ?? existing.avatarUrl,
          },
        })
      : await this.prisma.user.create({
          data: {
            email: google.email,
            googleId: google.googleId,
            name: google.name,
            avatarUrl: google.picture,
          },
        });

    // 3. Create OUR token (the wristband)
    const payload: JwtPayload = { sub: user.id, role: user.role };
    const accessToken = await this.jwt.signAsync(payload);

    // 4. Send back the token + safe user info
    return {
      accessToken,
      user: this.toSafeUser(user),
    };
  }

  // GET /auth/me  → "Who am I?"
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toSafeUser(user);
  }

  // Only the fields that are safe to send to the app
  private toSafeUser(user: {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
    role: JwtPayload['role'];
    language: string;
  }) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      role: user.role,
      language: user.language,
    };
  }

  private async verifyGoogleToken(idToken: string) {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: this.googleClientId,
      });
      const payload = ticket.getPayload();

      if (!payload?.email || !payload.email_verified) {
        throw new UnauthorizedException('Google account email is not verified');
      }

      return {
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Invalid Google token');
    }
  }
}
