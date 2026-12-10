import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from './bookings.service';

import { jest } from '@jest/globals';

const fn = () => jest.fn<(...args: any[]) => any>();

describe('BookingsService', () => {
  let service: BookingsService;

  const prismaMock = {
    space: { findUnique: fn(), findMany: fn() },
    booking: { findFirst: fn(), create: fn(), findMany: fn() },
  };

  const dto = {
    spaceId: 1,
    date: '2030-06-15T00:00:00.000Z',
    startTime: '2030-06-15T10:00:00.000Z',
    endTime: '2030-06-15T11:00:00.000Z',
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();
    service = moduleRef.get(BookingsService);
  });

  it('rejects a booking whose end time is before its start time', async () => {
    await expect(
      service.create(7, { ...dto, endTime: '2030-06-15T09:00:00.000Z' }),
    ).rejects.toThrow(BadRequestException);
    expect(prismaMock.space.findUnique).not.toHaveBeenCalled();
  });

  it('rejects a booking whose end time equals its start time', async () => {
    await expect(
      service.create(7, { ...dto, endTime: dto.startTime }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when the space does not exist', async () => {
    prismaMock.space.findUnique.mockResolvedValue(null);
    await expect(service.create(7, dto)).rejects.toThrow(NotFoundException);
    expect(prismaMock.booking.create).not.toHaveBeenCalled();
  });

  it('throws ConflictException when the slot overlaps a confirmed booking', async () => {
    prismaMock.space.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.booking.findFirst.mockResolvedValue({ id: 99 });

    await expect(service.create(7, dto)).rejects.toThrow(ConflictException);
    expect(prismaMock.booking.create).not.toHaveBeenCalled();
  });

  it('checks for overlap using the start/end times of the same space', async () => {
    prismaMock.space.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.booking.findFirst.mockResolvedValue(null);
    prismaMock.booking.create.mockResolvedValue({ id: 10 });

    await service.create(7, dto);

    expect(prismaMock.booking.findFirst).toHaveBeenCalledWith({
      where: expect.objectContaining({
        spaceId: 1,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: new Date(dto.endTime) },
        endTime: { gt: new Date(dto.startTime) },
      }),
    });
  });

  it('does not filter the overlap check by the date field', async () => {
    prismaMock.space.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.booking.findFirst.mockResolvedValue(null);
    prismaMock.booking.create.mockResolvedValue({ id: 10 });

    await service.create(7, dto);

    const where = prismaMock.booking.findFirst.mock.calls[0][0].where;
    expect(where).not.toHaveProperty('date');
  });

  it('creates the booking when the slot is free', async () => {
    prismaMock.space.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.booking.findFirst.mockResolvedValue(null);
    prismaMock.booking.create.mockResolvedValue({ id: 10 });

    const result = await service.create(7, dto);

    expect(result).toEqual({ id: 10 });
    expect(prismaMock.booking.create).toHaveBeenCalledWith({
      data: {
        userId: 7,
        spaceId: 1,
        date: new Date(dto.date),
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
      },
    });
  });

  it('lists spaces in name order', async () => {
    prismaMock.space.findMany.mockResolvedValue([{ id: 1 }]);
    await expect(service.findSpaces()).resolves.toEqual([{ id: 1 }]);
    expect(prismaMock.space.findMany).toHaveBeenCalledWith({
      orderBy: { name: 'asc' },
    });
  });
});