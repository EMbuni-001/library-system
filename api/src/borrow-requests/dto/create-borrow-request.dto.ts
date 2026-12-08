import { ArrayMinSize, IsArray, IsInt, IsOptional, Min } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  bookId?: number;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1, { message: 'Provide at least one book ID' })
  @IsInt({ each: true })
  @Min(1, { each: true })
  bookIds?: number[];
}
