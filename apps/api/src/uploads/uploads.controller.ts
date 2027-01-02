import { Controller, HttpCode, Post } from '@nestjs/common';
import { StaffOnly } from '../auth/decorators/staff-only.decorator.js';
import { UploadsService } from './uploads.service.js';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  // POST /api/uploads/signature → staff only
  @Post('signature')
  @HttpCode(200)
  @StaffOnly()
  createSignature() {
    return this.uploadsService.createSignature();
  }
}
