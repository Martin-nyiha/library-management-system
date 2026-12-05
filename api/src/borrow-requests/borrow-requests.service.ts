import { Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });
    if (!book) throw new NotFoundException('Book not found');

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, status: BorrowStatus) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException('Borrow request not found');

    const data: Prisma.BorrowRequestUpdateInput = { status };

    if (status === BorrowStatus.APPROVED && !request.dueDate) {
      const due = new Date();
      due.setDate(due.getDate() + 14);
      data.dueDate = due;
    }

    if (status === BorrowStatus.RETURNED) {
      const returnDate = new Date();
      data.returnDate = returnDate;
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, returnDate)
        : 0;
    }

    return this.prisma.borrowRequest.update({ where: { id }, data });
  }
}