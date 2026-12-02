import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength } from 'class-validator';
export class CreateStaffDto {
  @IsString() @IsNotEmpty() @MaxLength(120) name: string;
  @IsEmail() @MaxLength(180) email: string;
  @IsIn(['admin', 'agent']) role: 'admin' | 'agent';
}
