import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { jest } from '@jest/globals';
import { PrismaService } from '../prisma/prisma.service';
import { ReviewsService } from './reviews.service';

const fn = () => jest.fn<(...args: any[]) => any>();

describe('ReviewsService', () => {
  let service: ReviewsService;

  const prismaMock = {
    book: { findUnique: fn() },
    review: {
      findUnique: fn(),
      findMany: fn(),
      create: fn(),
      update: fn(),
      delete: fn(),
    },
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ReviewsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();
    service = moduleRef.get(ReviewsService);
  });

  describe('create', () => {
    const dto = { rating: 5, comment: 'Great read' };

    it('throws NotFoundException when the book does not exist', async () => {
      prismaMock.book.findUnique.mockResolvedValue(null);
      await expect(service.create(1, 2, dto)).rejects.toThrow(NotFoundException);
    });

    it('throws ConflictException when the user already reviewed the book', async () => {
      prismaMock.book.findUnique.mockResolvedValue({ id: 1 });
      prismaMock.review.findUnique.mockResolvedValue({ id: 8 });

      await expect(service.create(1, 2, dto)).rejects.toThrow(
        ConflictException,
      );
      expect(prismaMock.review.create).not.toHaveBeenCalled();
    });

    it('creates a review when none exists', async () => {
      prismaMock.book.findUnique.mockResolvedValue({ id: 1 });
      prismaMock.review.findUnique.mockResolvedValue(null);
      prismaMock.review.create.mockResolvedValue({ id: 9 });

      const result = await service.create(1, 2, dto);

      expect(prismaMock.review.findUnique).toHaveBeenCalledWith({
        where: { userId_bookId: { userId: 2, bookId: 1 } },
      });
      expect(prismaMock.review.create).toHaveBeenCalledWith({
        data: { bookId: 1, userId: 2, rating: 5, comment: 'Great read' },
      });
      expect(result).toEqual({ id: 9 });
    });
  });

  describe('findForBook', () => {
    it('calculates the average rating rounded to one decimal', async () => {
      prismaMock.review.findMany.mockResolvedValue([
        { rating: 5 },
        { rating: 4 },
        { rating: 4 },
      ]);

      const result = await service.findForBook(1);

      expect(result.count).toBe(3);
      expect(result.average).toBe(4.3);
    });

    it('returns an average of 0 when there are no reviews', async () => {
      prismaMock.review.findMany.mockResolvedValue([]);

      const result = await service.findForBook(1);

      expect(result).toEqual({ average: 0, count: 0, reviews: [] });
    });
  });

  describe('update', () => {
    it('throws NotFoundException for an unknown review', async () => {
      prismaMock.review.findUnique.mockResolvedValue(null);
      await expect(service.update(1, 2, { rating: 3 })).rejects.toThrow(
        NotFoundException,
      );
    });

    it("does not let a user edit someone else's review", async () => {
      prismaMock.review.findUnique.mockResolvedValue({ id: 1, userId: 99 });
      await expect(service.update(1, 2, { rating: 3 })).rejects.toThrow(
        ForbiddenException,
      );
      expect(prismaMock.review.update).not.toHaveBeenCalled();
    });

    it('lets the owner edit their review', async () => {
      prismaMock.review.findUnique.mockResolvedValue({ id: 1, userId: 2 });
      prismaMock.review.update.mockResolvedValue({ id: 1, rating: 3 });

      await service.update(1, 2, { rating: 3 });

      expect(prismaMock.review.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { rating: 3 },
      });
    });
  });

  describe('remove', () => {
    it('throws NotFoundException for an unknown review', async () => {
      prismaMock.review.findUnique.mockResolvedValue(null);
      await expect(service.remove(1, 2, 'PATRON')).rejects.toThrow(
        NotFoundException,
      );
    });

    it("blocks a patron from deleting another user's review", async () => {
      prismaMock.review.findUnique.mockResolvedValue({ id: 1, userId: 99 });
      await expect(service.remove(1, 2, 'PATRON')).rejects.toThrow(
        ForbiddenException,
      );
      expect(prismaMock.review.delete).not.toHaveBeenCalled();
    });

    it('lets the owner delete their review', async () => {
      prismaMock.review.findUnique.mockResolvedValue({ id: 1, userId: 2 });
      await expect(service.remove(1, 2, 'PATRON')).resolves.toEqual({
        deleted: true,
      });
    });

    it('lets a librarian delete any review', async () => {
      prismaMock.review.findUnique.mockResolvedValue({ id: 1, userId: 99 });
      await expect(service.remove(1, 2, 'LIBRARIAN')).resolves.toEqual({
        deleted: true,
      });
      expect(prismaMock.review.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });
  });
});