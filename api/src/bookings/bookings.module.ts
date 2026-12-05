import { Module } from '@nestjs/common';
import {
  BookingsController,
  AdminBookingsController,
} from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  controllers: [BookingsController, AdminBookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}