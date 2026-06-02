import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import * as ExcelJS from 'exceljs';
import { Model } from 'mongoose';
import { StudentStatus } from '../common/roles';
import { EmailsService } from '../emails/emails.service';
import { QrService } from '../qr/qr.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { Student, StudentDocument } from './schemas/student.schema';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(Student.name) private readonly studentModel: Model<StudentDocument>,
    private readonly emailsService: EmailsService,
    private readonly qrService: QrService,
  ) {}

  async register(createStudentDto: CreateStudentDto) {
    const selectedModules = (createStudentDto.modules ?? []).map((module) => module.trim()).filter(Boolean);
    const primaryModule = createStudentDto.module?.trim() ?? selectedModules[0] ?? '';

    if (!primaryModule) {
      throw new BadRequestException('Select at least one module');
    }

    const existing = await this.studentModel.findOne({
      $or: [{ email: createStudentDto.email.toLowerCase() }, { mobileNumber: createStudentDto.mobileNumber }],
    });

    if (existing) {
      throw new BadRequestException('Email or mobile number already exists');
    }

    const studentId = await this.generateStudentId();
    const passwordHash = await bcrypt.hash(createStudentDto.password, 12);
    const student = await this.studentModel.create({
      ...createStudentDto,
      email: createStudentDto.email.toLowerCase(),
      passwordHash,
      studentId,
      module: primaryModule,
      modules: selectedModules.length > 0 ? selectedModules : [primaryModule],
      status: StudentStatus.PENDING,
      studyMaterials: ['Orientation handbook', 'Module overview', 'Learning path guide'],
    });

    await this.emailsService.sendRegistrationEmail(student);

    return this.toResponse(student);
  }

  async login(loginDto: LoginDto) {
    const identifier = loginDto.identifier.trim().toLowerCase();
    const student = await this.studentModel
      .findOne({ $or: [{ email: identifier }, { studentId: loginDto.identifier.trim() }] })
      .select('+passwordHash');

    if (!student) {
      throw new BadRequestException('Invalid credentials');
    }

    const isValid = await bcrypt.compare(loginDto.password, student.passwordHash);
    if (!isValid) {
      throw new BadRequestException('Invalid credentials');
    }

    return {
      token: Buffer.from(`${student.studentId}:${Date.now()}`).toString('base64'),
      student: this.toResponse(student),
    };
  }

  async findAll() {
    const students = await this.studentModel.find().sort({ createdAt: -1 });
    return students.map((student) => this.toResponse(student));
  }

  async findByStudentId(studentId: string) {
    const student = await this.studentModel.findOne({ studentId });
    if (!student) {
      throw new NotFoundException('Student not found');
    }
    return this.toResponse(student);
  }

  async changePassword(studentId: string, changePasswordDto: ChangePasswordDto) {
    const student = await this.studentModel.findOne({ studentId }).select('+passwordHash');

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const isValid = await bcrypt.compare(changePasswordDto.currentPassword, student.passwordHash);
    if (!isValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    student.passwordHash = await bcrypt.hash(changePasswordDto.newPassword, 12);
    await student.save();

    return { message: 'Password updated successfully' };
  }

  async updateStatus(studentId: string, status: StudentStatus) {
    const student = await this.studentModel.findOne({ studentId });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    student.status = status;
    student.verifiedAt = status === StudentStatus.VERIFIED ? new Date() : student.verifiedAt ?? null;
    await student.save();

    if (status === StudentStatus.VERIFIED && !student.verificationEmailSent) {
      await this.emailsService.sendVerificationEmail(student);
      student.verificationEmailSent = true;
      await student.save();
    }

    return this.toResponse(student);
  }

  async importFromExcel(file?: { buffer: Uint8Array }) {
    if (!file) {
      return { message: 'No file uploaded', imported: [], errors: [] };
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(file.buffer as any);
    const sheet = workbook.worksheets[0];
    const imported: string[] = [];
    const errors: Array<{ row: number; reason: string }> = [];

    for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber += 1) {
      const row = sheet.getRow(rowNumber);
      const name = String(row.getCell(1).value ?? '').trim();
      const email = String(row.getCell(2).value ?? '').trim().toLowerCase();
      const mobileNumber = String(row.getCell(3).value ?? '').trim();
      const module = String(row.getCell(4).value ?? '').trim();
      const password = String(row.getCell(5).value ?? '').trim();

      if (!name || !email || !mobileNumber || !module || !password) {
        errors.push({ row: rowNumber, reason: 'Missing required fields' });
        continue;
      }

      const duplicate = await this.studentModel.findOne({ $or: [{ email }, { mobileNumber }] });
      if (duplicate) {
        errors.push({ row: rowNumber, reason: 'Duplicate email or mobile number' });
        continue;
      }

      const student = await this.studentModel.create({
        name,
        email,
        mobileNumber,
        module,
        passwordHash: await bcrypt.hash(password, 12),
        studentId: await this.generateStudentId(),
        status: StudentStatus.PENDING,
      });

      imported.push(student.studentId);
      await this.emailsService.sendRegistrationEmail(student);
    }

    return { message: 'Student import completed', imported, errors };
  }

  async downloadQrCode(studentId: string) {
    const student = await this.studentModel.findOne({ studentId });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    if (student.status !== StudentStatus.VERIFIED) {
      throw new BadRequestException('QR can be created only after student is verified');
    }

    const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:3000';
    const qrText = `${frontendUrl}/student/${student.studentId}`;
    const dataUrl = await this.qrService.generateDataUrl(qrText);
    return { studentId: student.studentId, dataUrl, downloadUrl: `${qrText}.png` };
  }

  async addExamResult(payload: {
    studentId: string;
    studentName: string;
    email: string;
    module: string;
    examName: string;
    marks: number;
    grade: string;
    resultStatus: string;
    examDate: Date;
  }) {
    const student = await this.studentModel.findOne({ $or: [{ studentId: payload.studentId }, { email: payload.email }] });

    if (!student) {
      return { error: `Student not found for ${payload.studentId || payload.email}` };
    }

    const duplicate = student.examResults.some(
      (result) => result.module === payload.module && result.examName === payload.examName,
    );

    if (duplicate) {
      return { error: `Duplicate result for ${student.studentId} / ${payload.module} / ${payload.examName}` };
    }

    student.examResults.push({
      examName: payload.examName,
      module: payload.module,
      marks: payload.marks,
      grade: payload.grade,
      resultStatus: payload.resultStatus,
      examDate: payload.examDate,
      email: payload.email,
    });

    await student.save();
    return { studentId: student.studentId };
  }

  async upsertModuleMark(payload: { studentId: string; module: string; marks: number }) {
    const student = await this.studentModel.findOne({ studentId: payload.studentId });

    if (!student) {
      return { error: `Student not found for ${payload.studentId}` };
    }

    const examName = 'Imported Module Marks';
    const grade = this.getGradeFromMarks(payload.marks);
    const resultStatus = payload.marks >= 35 ? 'PASS' : 'FAIL';
    const examDate = new Date();

    const existingIndex = student.examResults.findIndex(
      (result) => result.module.toLowerCase() === payload.module.toLowerCase() && result.examName === examName,
    );

    const examResult = {
      examName,
      module: payload.module,
      marks: payload.marks,
      grade,
      resultStatus,
      examDate,
      email: student.email,
    };

    if (existingIndex >= 0) {
      student.examResults[existingIndex] = examResult;
    } else {
      student.examResults.push(examResult);
    }

    await student.save();
    return { studentId: student.studentId, module: payload.module };
  }

  async generateStudentId() {
    const count = await this.studentModel.countDocuments();
    return `CW${String(count + 1).padStart(5, '0')}`;
  }

  private toResponse(student: StudentDocument | any) {
    return {
      studentId: student.studentId,
      name: student.name,
      email: student.email,
      mobileNumber: student.mobileNumber,
      module: student.module,
      modules: student.modules ?? (student.module ? [student.module] : []),
      status: student.status,
      profileUrl: student.profileUrl ?? `/student/${student.studentId}`,
      studyMaterials: student.studyMaterials ?? [],
      examResults: student.examResults ?? [],
      verifiedAt: student.verifiedAt ?? null,
    };
  }

  private getGradeFromMarks(marks: number) {
    if (marks >= 90) return 'A+';
    if (marks >= 80) return 'A';
    if (marks >= 70) return 'B';
    if (marks >= 60) return 'C';
    if (marks >= 50) return 'D';
    if (marks >= 35) return 'E';
    return 'F';
  }
}
