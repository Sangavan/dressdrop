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

export const MAX_PHOTO_MB = 10; // Cloudinary free plan limit per image
export const MAX_PHOTOS = 8; // same limit as the API (CreateProductDto)

/** Uploads one photo straight to Cloudinary and returns its https link. */
export async function uploadPhoto(file: File): Promise<string> {
  // Ask OUR API for a signature (staff only)
  const sig = await api<UploadSignature>('/uploads/signature', {
    method: 'POST',
  });

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', sig.apiKey);
  form.append('timestamp', String(sig.timestamp));
  form.append('folder', sig.folder);
  form.append('signature', sig.signature);

  // Plain fetch, NOT api(): our login token must never go to Cloudinary
  const res = await fetch(sig.uploadUrl, { method: 'POST', body: form });
  const data = (await res.json().catch(() => null)) as CloudinaryResponse | null;

  if (!res.ok || !data?.secure_url) {
    throw new Error(data?.error?.message ?? 'Photo upload failed');
  }

  return data.secure_url;
}
