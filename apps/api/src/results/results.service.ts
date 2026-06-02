import { Injectable, NotFoundException } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { StudentsService } from '../students/students.service';

@Injectable()
export class ResultsService {
  constructor(private readonly studentsService: StudentsService) {}

  async importResultsFromExcel(file?: { buffer: Uint8Array }) {
    if (!file) {
      return { message: 'No file uploaded', errors: [] };
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(file.buffer as any);
    const sheet = workbook.worksheets[0];
    const errors: Array<{ row: number; reason: string }> = [];
    const imported: string[] = [];
    const headerRow = sheet.getRow(1);
    const headerValues = Array.isArray(headerRow.values) ? headerRow.values : [];
    const headers = headerValues.slice(1).map((value) => String(value ?? '').trim());

    const studentIdIndex = headers.findIndex((header) => ['student id', 'studentid', 'id'].includes(header.toLowerCase()));

    if (studentIdIndex < 0) {
      return { message: 'Invalid result sheet: Student ID column is required', imported, errors: [{ row: 1, reason: 'Missing Student ID header' }] };
    }

    for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber += 1) {
      const row = sheet.getRow(rowNumber);
      const studentId = String(row.getCell(studentIdIndex + 1).value ?? '').trim();

      if (!studentId) {
        errors.push({ row: rowNumber, reason: 'Missing Student ID' });
        continue;
      }

      const marksToImport = headers
        .map((header, index) => ({ header, index }))
        .filter(({ header }) => header && !['student id', 'studentid', 'id', 'name', 'student name', 'email'].includes(header.toLowerCase()))
        .map(({ header, index }) => ({ module: header, marks: Number(row.getCell(index + 1).value ?? NaN) }))
        .filter(({ marks }) => Number.isFinite(marks));

      if (marksToImport.length === 0) {
        errors.push({ row: rowNumber, reason: 'No module marks found in row' });
        continue;
      }

      for (const entry of marksToImport) {
        const result = await this.studentsService.upsertModuleMark({
          studentId,
          module: entry.module,
          marks: entry.marks,
        });

        if ('error' in result) {
          errors.push({ row: rowNumber, reason: result.error ?? 'Unknown error' });
          continue;
        }

        imported.push(`${result.studentId}:${result.module}`);
      }
    }

    return { message: 'Result import processed', imported, errors };
  }

  async createStudentResultPdf(studentId: string) {
    const student = await this.studentsService.findByStudentId(studentId);
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const result = student.examResults.at(-1);
    if (!result) {
      throw new NotFoundException('No exam results available');
    }

    const pdf = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks: Buffer[] = [];
    pdf.on('data', (chunk) => chunks.push(chunk));
    pdf.fontSize(22).text('CourseWeb Result Sheet', { align: 'center' });
    pdf.moveDown();
    pdf.fontSize(12).text(`Student Name: ${student.name}`);
    pdf.text(`Student ID: ${student.studentId}`);
    pdf.text(`Email: ${student.email}`);
    pdf.text(`Module: ${result.module}`);
    pdf.text(`Exam Name: ${result.examName}`);
    pdf.text(`Marks: ${result.marks}`);
    pdf.text(`Grade: ${result.grade}`);
    pdf.text(`Result Status: ${result.resultStatus}`);
    pdf.text(`Exam Date: ${new Date(result.examDate).toLocaleDateString()}`);
    pdf.end();

    const buffer = await new Promise<Buffer>((resolve) => {
      pdf.on('end', () => resolve(Buffer.concat(chunks)));
    });

    return {
      filename: `${student.studentId}-result.pdf`,
      contentType: 'application/pdf',
      buffer,
    };
  }
}
