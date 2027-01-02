import { createHash } from 'node:crypto';
import { Injectable, InternalServerErrorException } from '@nestjs/common';

export interface UploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  uploadUrl: string;
}

/**
 * Cloudinary signing rule:
 * sort params A→Z, join as key=value with "&", add the secret at the end, SHA-1 it.
 */
export function signParams(
  params: Record<string, string | number>,
  apiSecret: string,
): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');

  return createHash('sha1')
    .update(toSign + apiSecret)
    .digest('hex');
}

@Injectable()
export class UploadsService {
  createSignature(): UploadSignature {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const folder = process.env.CLOUDINARY_FOLDER ?? 'dressdrop/dev';

    if (!cloudName || !apiKey || !apiSecret) {
      throw new InternalServerErrorException(
        'Photo upload is not set up on the server',
      );
    }

    // Seconds, not milliseconds. Cloudinary accepts it for 1 hour.
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signParams({ folder, timestamp }, apiSecret);

    return {
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    };
  }
}
