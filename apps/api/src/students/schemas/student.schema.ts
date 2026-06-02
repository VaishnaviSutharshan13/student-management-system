import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { StudentStatus } from '../../common/roles';

@Schema({ _id: false })
export class ExamResult {
  @Prop({ required: true })
  examName!: string;

  @Prop({ required: true })
  module!: string;

  @Prop({ required: true })
  marks!: number;

  @Prop({ required: true })
  grade!: string;

  @Prop({ required: true })
  resultStatus!: string;

  @Prop({ required: true })
  examDate!: Date;

  @Prop()
  email?: string;
}

export const ExamResultSchema = SchemaFactory.createForClass(ExamResult);

@Schema({ timestamps: true })
export class Student {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, lowercase: true, unique: true, index: true })
  email!: string;

  @Prop({ required: true, unique: true, index: true })
  mobileNumber!: string;

  @Prop({ required: true, trim: true })
  module!: string;

  @Prop({ type: [String], default: [] })
  modules!: string[];

  @Prop({ required: true, select: false })
  passwordHash!: string;

  @Prop({ enum: Object.values(StudentStatus), default: StudentStatus.PENDING })
  status!: StudentStatus;

  @Prop({ required: true, unique: true, index: true })
  studentId!: string;

  @Prop()
  profileUrl?: string;

  @Prop({ type: [String], default: [] })
  studyMaterials!: string[];

  @Prop({ type: [ExamResultSchema], default: [] })
  examResults!: ExamResult[];

  @Prop({ default: false })
  verificationEmailSent!: boolean;

  @Prop({ type: Date, default: null })
  verifiedAt?: Date | null;
}

export type StudentDocument = HydratedDocument<Student>;
export const StudentSchema = SchemaFactory.createForClass(Student);

StudentSchema.pre('save', function syncProfileUrl(next) {
  if (!this.profileUrl) {
    this.profileUrl = `/students/${this.studentId}`;
  }
  next();
});

StudentSchema.index({ email: 1, mobileNumber: 1 }, { unique: true });
