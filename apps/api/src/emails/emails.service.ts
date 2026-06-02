import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';
import { Student } from '../students/schemas/student.schema';

@Injectable()
export class EmailsService {
  private readonly logger = new Logger(EmailsService.name);
  private readonly transporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    const smtpHost = this.configService.get<string>('SMTP_HOST') ?? 'smtp.gmail.com';
    const smtpUser = this.configService.get<string>('SMTP_USER');
    const smtpPass = (this.configService.get<string>('SMTP_PASS') ?? '').replace(/\s+/g, '');

    this.transporter = nodemailer.createTransport(
      smtpHost.includes('gmail.com')
        ? {
            service: 'gmail',
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          }
        : {
            host: smtpHost,
            port: Number(this.configService.get<string>('SMTP_PORT') ?? 587),
            secure: false,
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          },
    );

    this.transporter.verify((error) => {
      if (error) {
        this.logger.warn(`SMTP verification failed: ${error.message}`);
      } else {
        this.logger.log('SMTP transporter ready');
      }
    });
  }

  async sendRegistrationEmail(student: Pick<Student, 'name' | 'email' | 'studentId'>) {
    await this.sendMail({
      to: student.email,
      subject: 'Registration successful',
      html: `<p>Hello ${student.name},</p><p>Your registration is successful. Your student ID is <b>${student.studentId}</b>.</p>`,
    });
  }

  async sendVerificationEmail(student: Pick<Student, 'name' | 'email' | 'studentId'>) {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') ?? 'http://localhost:3000';
    await this.sendMail({
      to: student.email,
      subject: 'Your verification has been completed',
      html: `
        <p>Hello ${student.name},</p>
        <p>Your verification has been completed.</p>
        <p><a href="${frontendUrl}/login">Login here</a></p>
        <p><a href="${frontendUrl}/login?forgot=true">Change password / forgot password</a></p>
        <p>Your student ID: <b>${student.studentId}</b></p>
      `,
    });
  }

  private async sendMail(options: { to: string; subject: string; html: string }) {
    try {
      await this.transporter.sendMail({
        from: this.configService.get<string>('SMTP_FROM') ?? 'CourseWeb <noreply@courseweb.local>',
        ...options,
      });
      this.logger.log(`Email sent to ${options.to}: ${options.subject}`);
    } catch (error) {
      this.logger.error(`Email send failed for ${options.to}: ${(error as Error).message}`);
      throw error;
    }
  }
}
