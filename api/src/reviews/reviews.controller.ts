import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
interface AuthRequest {
  user: { userId: number; role: string };
}
interface AuthRequest {
  user: { userId: number; role: string };
}

@Controller()
export class ReviewsController {
  constructor(private reviews: ReviewsService) {}

  @Get('books/:bookId/reviews')
  findForBook(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviews.findForBook(bookId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('books/:bookId/reviews')
  create(@Param('bookId', ParseIntPipe) bookId: number, @Req() req: AuthRequest, @Body() dto: CreateReviewDto) {
    return this.reviews.create(bookId, req.user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('reviews/:id')
  update(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest, @Body() dto: CreateReviewDto) {
    return this.reviews.update(id, req.user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('reviews/:id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.reviews.remove(id, req.user.userId, req.user.role);
  }
}