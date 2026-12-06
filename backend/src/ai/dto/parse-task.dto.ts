import {
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

export class ParseTaskDto {
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  text: string;
}