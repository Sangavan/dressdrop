import { fetch } from 'expo/fetch';
import { File } from 'expo-file-system';
import { api } from './api';

type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  uploadUrl: string;
};

type CloudinaryResponse = {
  secure_url?: string;
  error?: { message?: string };
};

export const MAX_PHOTOS = 8; // same limit as the API (CreateProductDto)
const UPLOAD_TIMEOUT_MS = 120_000; // photos can be slow on mobile data

/** Uploads one photo from the phone straight to Cloudinary and returns its https link. */
export async function uploadPhoto(uri: string): Promise<string> {
  // Ask OUR API for a signature (staff only)
  const sig = await api<UploadSignature>('/uploads/signature', {
    method: 'POST',
  });

  const form = new FormData();
  form.append('file', new File(uri));
  form.append('api_key', sig.apiKey);
  form.append('timestamp', String(sig.timestamp));
  form.append('folder', sig.folder);
  form.append('signature', sig.signature);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);

  try {
    // Plain fetch, NOT api(): our login token must never go to Cloudinary
    const response = await fetch(sig.uploadUrl, {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });
    const data = (await response
      .json()
      .catch(() => null)) as CloudinaryResponse | null;

    if (!response.ok || !data?.secure_url) {
      throw new Error(data?.error?.message ?? 'Photo upload failed');
    }
    return data.secure_url;
  } catch (err) {
    if (controller.signal.aborted) {
      throw new Error('The upload took too long. Check your internet connection');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
