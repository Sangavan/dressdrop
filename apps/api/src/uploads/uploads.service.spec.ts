import { describe, expect, it } from 'vitest';
import { signParams } from './uploads.service.js';

describe('signParams', () => {
  it("matches Cloudinary's documented example", () => {
    const signature = signParams(
      {
        timestamp: 1315060510,
        public_id: 'sample_image',
        eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop',
      },
      'abcd',
    );
    expect(signature).toBe('bfd09f95f331f558cbd1320e67aa8d488770583e');
  });

  it('sorts params A→Z, so order does not matter', () => {
    const a = signParams(
      { folder: 'dressdrop/dev', timestamp: 1700000000 },
      'test_secret',
    );
    const b = signParams(
      { timestamp: 1700000000, folder: 'dressdrop/dev' },
      'test_secret',
    );
    expect(a).toBe(b);
    expect(a).toBe('7fed0cc7446d0571f9024b81ec5f518fb294e9b0');
  });
});
