import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

interface RequestWithUser {
  user: AuthenticatedUser;
}

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Req() req: RequestWithUser,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(bookId, req.user.id, dto);
  }
}
