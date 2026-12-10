import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

// Patron routes
@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBookingDto) {
    return this.service.create(req.user.userId, dto);
  }
    @Get('spaces')
  findSpaces() {
    return this.service.findSpaces();
  }
}

// Admin (librarian-only) routes
@Controller('admin/bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminBookingsController {
  constructor(private readonly service: BookingsService) {}

  @Get()
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }
}