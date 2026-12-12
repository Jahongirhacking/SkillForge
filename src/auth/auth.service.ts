import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import { User } from '../users/entities/user.entity.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    if (!!(await this.userRepo.findOneBy({ email: registerDto.email })))
      throw new ConflictException();
    const { password, ...dto } = registerDto;
    const passwordHash = await bcrypt.hash(password, 10);
    const student = this.userRepo.create({ ...dto, passwordHash });
    const { passwordHash: _, ...savedStudent } =
      await this.userRepo.save(student);
    return savedStudent;
  }

  async validate(email: string, password: string): Promise<ICurrentUser> {
    const user = await this.userRepo.findOneBy({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      throw new UnauthorizedException('No matching Email/Password');
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    };
  }

  async login(user: ICurrentUser) {
    const accessToken = await this.jwtService.signAsync(user);
    return {
      accessToken,
    };
  }

  async getMe(userId: ICurrentUser['id']) {
    return this.userRepo.findOne({
      where: { id: userId },
      select: {
        email: true,
        fullName: true,
        id: true,
        role: true,
        status: true,
      },
    });
  }
}
