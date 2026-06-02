import { Injectable } from '@nestjs/common';
import QRCode from 'qrcode';

@Injectable()
export class QrService {
  async generateDataUrl(text: string) {
    return QRCode.toDataURL(text, { margin: 1, width: 300 });
  }

  async generateBuffer(text: string) {
    return QRCode.toBuffer(text, { margin: 1, width: 512 });
  }
}
