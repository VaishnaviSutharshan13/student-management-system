import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateStudentDto } from './dto/create-student.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post('register')
  register(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.register(createStudentDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.studentsService.login(loginDto);
  }

  @Get()
  findAll() {
    return this.studentsService.findAll();
  }

  @Get(':studentId')
  findOne(@Param('studentId') studentId: string) {
    return this.studentsService.findByStudentId(studentId);
  }

  @Patch(':studentId/password')
  changePassword(@Param('studentId') studentId: string, @Body() changePasswordDto: ChangePasswordDto) {
    return this.studentsService.changePassword(studentId, changePasswordDto);
  }

  @Patch(':studentId/status')
  updateStatus(@Param('studentId') studentId: string, @Body() updateStatusDto: UpdateStatusDto) {
    return this.studentsService.updateStatus(studentId, updateStatusDto.status);
  }

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  importStudents(@UploadedFile() file: { buffer: Uint8Array }) {
    return this.studentsService.importFromExcel(file);
  }

  @Get(':studentId/qr')
  downloadQr(@Param('studentId') studentId: string) {
    return this.studentsService.downloadQrCode(studentId);
  }
}

@Controller('public/students')
export class PublicStudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get(':studentId')
  async openStudentProfile(@Param('studentId') studentId: string) {
    const student = await this.studentsService.findByStudentId(studentId);

    return `
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>CourseWeb Student Profile</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 24px; background: #f8f5ef; color: #111827; }
            .card { max-width: 760px; margin: 0 auto; background: #fff; border-radius: 24px; padding: 24px; box-shadow: 0 24px 80px rgba(15, 23, 42, 0.12); }
            h1 { margin: 0 0 8px; font-size: 28px; }
            .muted { color: #6b7280; }
            .grid { display: grid; gap: 12px; margin-top: 20px; }
            .row { padding: 14px 16px; border: 1px solid #e5e7eb; border-radius: 16px; background: #fafafa; }
            .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #0f766e; margin-bottom: 4px; }
            .value { font-size: 16px; font-weight: 600; }
            .results { display: grid; gap: 10px; margin-top: 8px; }
            .result { padding: 14px 16px; border: 1px solid #e5e7eb; border-radius: 16px; background: #fff; }
            .empty { color: #6b7280; font-size: 14px; }
            ul { margin: 8px 0 0; padding-left: 18px; }
          </style>
        </head>
        <body>
          <div class="card">
            <p class="label">CourseWeb Student</p>
            <h1>${student.name} (${student.studentId})</h1>
            <p class="muted">Scan result opened successfully. Profile details are shown below.</p>
            <div class="grid">
              <div class="row"><div class="label">Email</div><div class="value">${student.email}</div></div>
              <div class="row"><div class="label">Mobile</div><div class="value">${student.mobileNumber}</div></div>
              <div class="row"><div class="label">Module</div><div class="value">${student.module}</div></div>
              <div class="row"><div class="label">Status</div><div class="value">${student.status}</div></div>
              <div class="row"><div class="label">Study Materials</div><ul>${(student.studyMaterials ?? []).map((item) => `<li>${item}</li>`).join('')}</ul></div>
              <div class="row">
                <div class="label">Exam Results</div>
                <div class="results">
                  ${(student.examResults ?? []).length > 0
                    ? [...student.examResults]
                        .sort((left, right) => new Date(right.examDate).getTime() - new Date(left.examDate).getTime())
                        .map((result) => `
                          <div class="result">
                            <div class="value">${result.examName}</div>
                            <div>Module: ${result.module}</div>
                            <div>Marks: ${result.marks} | Grade: ${result.grade} | Status: ${result.resultStatus}</div>
                            <div>Date: ${new Date(result.examDate).toLocaleDateString()}</div>
                          </div>
                        `)
                        .join('')
                    : '<div class="empty">No exam results available yet.</div>'}
                </div>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}
