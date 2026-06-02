import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StudentsController } from './students.controller';
import { PublicStudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { Student, StudentSchema } from './schemas/student.schema';
import { EmailsModule } from '../emails/emails.module';
import { QrModule } from '../qr/qr.module';

@Module({
  imports: [MongooseModule.forFeature([{ name: Student.name, schema: StudentSchema }]), EmailsModule, QrModule],
  controllers: [StudentsController, PublicStudentsController],
  providers: [StudentsService],
  exports: [StudentsService],
})
export class StudentsModule {}
