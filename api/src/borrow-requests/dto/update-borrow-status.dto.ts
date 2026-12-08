import { BorrowStatus } from '@prisma/client';
import { IsIn } from 'class-validator';

export const ALLOWED_BORROW_STATUS_UPDATES = [
  BorrowStatus.APPROVED,
  BorrowStatus.BORROWED,
  BorrowStatus.RETURNED,
  BorrowStatus.CANCELLED,
] as const;

export class UpdateBorrowStatusDto {
  @IsIn(ALLOWED_BORROW_STATUS_UPDATES, {
    message:
      'Status must be one of APPROVED, BORROWED, RETURNED, or CANCELLED',
  })
  status!: BorrowStatus;
}
