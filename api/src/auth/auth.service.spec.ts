import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { jest } from '@jest/globals';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const fn = () => jest.fn<(...args: any[]) => any>();

describe('AuthService', () => {
  let service: AuthService;

  const prismaMock = {
    user: { create: fn(), findUnique: fn() },
  };
  const jwtMock = { sign: fn() };

  const PASSWORD = 'Passw0rd!123';

  beforeEach(async () => {
    jest.resetAllMocks();
    jwtMock.sign.mockReturnValue('signed-token');
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: jwtMock },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  describe('register', () => {
    const dto = {
      name: 'Amina',
      email: 'Amina@Example.com',
      password: PASSWORD,
    } as RegisterDto;

    beforeEach(() => {
      prismaMock.user.create.mockImplementation(
        async ({ data }: { data: { name: string; email: string } }) => ({
          id: 1,
          name: data.name,
          email: data.email,
          role: 'PATRON',
          createdAt: new Date(),
        }),
      );
    });

    it('stores a bcrypt hash, never the plain password', async () => {
      await service.register(dto);

      const saved = prismaMock.user.create.mock.calls[0][0].data;
      expect(saved.password).not.toBe(PASSWORD);
      expect(await bcrypt.compare(PASSWORD, saved.password)).toBe(true);
    });

    it('lowercases the email', async () => {
      await service.register(dto);
      const saved = prismaMock.user.create.mock.calls[0][0].data;
      expect(saved.email).toBe('amina@example.com');
    });

    it('returns a token and a user without the password', async () => {
      const result = await service.register(dto);

      expect(result.accessToken).toBe('signed-token');
      expect(jwtMock.sign).toHaveBeenCalledWith({ sub: 1, role: 'PATRON' });
      expect(result.user).not.toHaveProperty('password');
    });

    it('throws ConflictException when the email already exists', async () => {
      prismaMock.user.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('duplicate', {
          code: 'P2002',
          clientVersion: 'test',
        }),
      );
      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });

    it('rethrows unexpected database errors', async () => {
      prismaMock.user.create.mockRejectedValue(new Error('db down'));
      await expect(service.register(dto)).rejects.toThrow('db down');
    });
  });

  describe('login', () => {
    const dto = { email: 'Ken@Example.com', password: PASSWORD } as LoginDto;

    it('returns a token for valid credentials', async () => {
      const hash = await bcrypt.hash(PASSWORD, 4);
      prismaMock.user.findUnique.mockResolvedValue({
        id: 2,
        name: 'Ken',
        email: 'ken@example.com',
        role: 'LIBRARIAN',
        password: hash,
      });

      const result = await service.login(dto);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'ken@example.com' },
      });
      expect(result.accessToken).toBe('signed-token');
      expect(jwtMock.sign).toHaveBeenCalledWith({ sub: 2, role: 'LIBRARIAN' });
      expect(result.user).not.toHaveProperty('password');
    });

    it('rejects a wrong password', async () => {
      const hash = await bcrypt.hash('some-other-password', 4);
      prismaMock.user.findUnique.mockResolvedValue({
        id: 2,
        name: 'Ken',
        email: 'ken@example.com',
        role: 'PATRON',
        password: hash,
      });

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('gives the same error for an unknown email', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(service.login(dto)).rejects.toThrow(
        'Invalid email or password',
      );
    });
  });
});