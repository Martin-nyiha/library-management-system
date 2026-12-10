import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { BorrowStatus } from '@prisma/client';
import { jest } from '@jest/globals';
import { PrismaService } from '../prisma/prisma.service';
import { BorrowRequestsService } from './borrow-requests.service';

const fn = () => jest.fn<(...args: any[]) => any>();

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  const prismaMock = {
    book: { findUnique: fn() },
    borrowRequest: {
      create: fn(),
      findMany: fn(),
      findUnique: fn(),
      update: fn(),
    },
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();
    service = moduleRef.get(BorrowRequestsService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('create', () => {
    it('throws NotFoundException when the book does not exist', async () => {
      prismaMock.book.findUnique.mockResolvedValue(null);
      await expect(service.create(1, { bookId: 99 })).rejects.toThrow(
        NotFoundException,
      );
      expect(prismaMock.borrowRequest.create).not.toHaveBeenCalled();
    });

    it('stores a snapshot of the book title and author', async () => {
      prismaMock.book.findUnique.mockResolvedValue({
        id: 3,
        title: 'Clean Code',
        author: 'Robert C. Martin',
      });
      prismaMock.borrowRequest.create.mockResolvedValue({ id: 1 });

      await service.create(5, { bookId: 3 });

      expect(prismaMock.borrowRequest.create).toHaveBeenCalledWith({
        data: {
          userId: 5,
          bookId: 3,
          bookTitle: 'Clean Code',
          bookAuthor: 'Robert C. Martin',
        },
      });
    });
  });

  describe('updateStatus', () => {
    it('throws NotFoundException for an unknown request', async () => {
      prismaMock.borrowRequest.findUnique.mockResolvedValue(null);
      await expect(
        service.updateStatus(5, BorrowStatus.APPROVED),
      ).rejects.toThrow(NotFoundException);
      expect(prismaMock.borrowRequest.update).not.toHaveBeenCalled();
    });

    it('sets a due date 14 days ahead when a request is approved', async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-12-01T10:00:00.000Z'));
      prismaMock.borrowRequest.findUnique.mockResolvedValue({
        id: 5,
        dueDate: null,
      });
      prismaMock.borrowRequest.update.mockResolvedValue({});

      await service.updateStatus(5, BorrowStatus.APPROVED);

      const args = prismaMock.borrowRequest.update.mock.calls[0][0];
      const due: Date = args.data.dueDate;
      const days = (due.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      expect(args.data.status).toBe(BorrowStatus.APPROVED);
      expect(Math.round(days)).toBe(14);
    });

    it('does not overwrite an existing due date on approval', async () => {
      prismaMock.borrowRequest.findUnique.mockResolvedValue({
        id: 5,
        dueDate: new Date('2026-12-20T00:00:00.000Z'),
      });
      prismaMock.borrowRequest.update.mockResolvedValue({});

      await service.updateStatus(5, BorrowStatus.APPROVED);

      const args = prismaMock.borrowRequest.update.mock.calls[0][0];
      expect(args.data.dueDate).toBeUndefined();
    });

    it('charges a fine from the stored due date when returned late', async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-12-04T00:00:00.000Z'));
      prismaMock.borrowRequest.findUnique.mockResolvedValue({
        id: 5,
        dueDate: new Date('2026-12-01T00:00:00.000Z'),
      });
      prismaMock.borrowRequest.update.mockResolvedValue({});

      await service.updateStatus(5, BorrowStatus.RETURNED);

      expect(prismaMock.borrowRequest.update).toHaveBeenCalledWith({
        where: { id: 5 },
        data: {
          status: BorrowStatus.RETURNED,
          returnDate: new Date('2026-12-04T00:00:00.000Z'),
          fineAmount: 30,
        },
      });
    });

    it('charges no fine when returned on time', async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-12-04T00:00:00.000Z'));
      prismaMock.borrowRequest.findUnique.mockResolvedValue({
        id: 5,
        dueDate: new Date('2026-12-10T00:00:00.000Z'),
      });
      prismaMock.borrowRequest.update.mockResolvedValue({});

      await service.updateStatus(5, BorrowStatus.RETURNED);

      const args = prismaMock.borrowRequest.update.mock.calls[0][0];
      expect(args.data.fineAmount).toBe(0);
    });

    it('charges no fine when there is no due date', async () => {
      prismaMock.borrowRequest.findUnique.mockResolvedValue({
        id: 5,
        dueDate: null,
      });
      prismaMock.borrowRequest.update.mockResolvedValue({});

      await service.updateStatus(5, BorrowStatus.RETURNED);

      const args = prismaMock.borrowRequest.update.mock.calls[0][0];
      expect(args.data.fineAmount).toBe(0);
    });

    it('only changes the status for other transitions', async () => {
      prismaMock.borrowRequest.findUnique.mockResolvedValue({
        id: 5,
        dueDate: null,
      });
      prismaMock.borrowRequest.update.mockResolvedValue({});

      await service.updateStatus(5, BorrowStatus.BORROWED);

      expect(prismaMock.borrowRequest.update).toHaveBeenCalledWith({
        where: { id: 5 },
        data: { status: BorrowStatus.BORROWED },
      });
    });
  });
});