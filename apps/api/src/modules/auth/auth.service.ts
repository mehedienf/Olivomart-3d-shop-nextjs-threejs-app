import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import type { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, type UserDocument } from './schemas/user.schema';
import type { LoginDto, RegisterDto } from './dto/auth.dto';
import type { AuthUserPayload } from '../../common/guards/jwt-auth.guard';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.userModel.findOne({ email }).lean();
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.userModel.create({
      email,
      passwordHash,
      name: dto.name.trim(),
      phone: dto.phone?.trim(),
      role: 'CUSTOMER',
    });

    return this.buildAuthResponse(created);
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.buildAuthResponse(user);
  }

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId).lean();
    if (!user) {
      throw new UnauthorizedException('User account not found');
    }
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      phone: user.phone ?? null,
      role: user.role,
    };
  }

  private async buildAuthResponse(user: UserDocument) {
    const payload: AuthUserPayload = {
      sub: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    };
    const accessToken = await this.jwtService.signAsync(payload);
    return {
      accessToken,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        phone: user.phone ?? null,
        role: user.role,
      },
    };
  }
}
