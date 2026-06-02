import { StudentStatus } from '../../common/roles';

export class StudentResponseDto {
  studentId!: string;
  name!: string;
  email!: string;
  mobileNumber!: string;
  module!: string;
  status!: StudentStatus;
  profileUrl?: string;
  studyMaterials!: string[];
  examResults!: unknown[];
}
