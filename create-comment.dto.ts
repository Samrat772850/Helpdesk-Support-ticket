import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
export class CreateCommentDto {
  @IsString() @IsNotEmpty() @MaxLength(5000) message: string;
  @IsOptional() @IsBoolean() isInternal?: boolean;
  @IsOptional() @IsString() @MaxLength(120) authorName?: string;
}
