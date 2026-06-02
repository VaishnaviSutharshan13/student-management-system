import { Controller, Get, Param, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ResultsService } from './results.service';

@Controller('results')
export class ResultsController {
  constructor(private readonly resultsService: ResultsService) {}

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  importResults(@UploadedFile() file: { buffer: Uint8Array }) {
    return this.resultsService.importResultsFromExcel(file);
  }

  @Get(':studentId/pdf')
  async downloadPdf(@Param('studentId') studentId: string) {
    const pdf = await this.resultsService.createStudentResultPdf(studentId);
    return new StreamableFile(pdf.buffer, {
      type: pdf.contentType,
      disposition: `attachment; filename="${pdf.filename}"`,
    });
  }
}
