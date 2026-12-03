import { Module } from '@nestjs/common';
import { BooksService } from './books.service';
import { BooksController } from './books.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  controllers: [BooksController],
  imports: [AuthModule],
  providers: [BooksService],
})
export class BooksModule {}
