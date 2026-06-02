import { IsEnum } from 'class-validator';
import { StudentStatus } from '../../common/roles';

export class UpdateStatusDto {
  @IsEnum(StudentStatus)
  status!: StudentStatus;
}
