import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { IMAGE_SIZES } from '../lib/image';
import { MAX_PHOTO_MB, MAX_PHOTOS, uploadPhoto } from '../lib/upload';
import { DressImage } from './DressImage';
import { Icon } from './Icon';

type PhotoUploaderProps = {
  value: string[];
  onChange: Dispatch<SetStateAction<string[]>>;
  onBusyChange: (busy: boolean) => void;
};

export function PhotoUploader({
  value,
  onChange,
  onBusyChange,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pending = useRef(0);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const full = value.length + uploading >= MAX_PHOTOS;

  function changePending(delta: number) {
    pending.current += delta;
    setUploading(pending.current);
    onBusyChange(pending.current > 0);
  }

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    // Allow picking the same file again later
    if (inputRef.current) inputRef.current.value = '';
    if (files.length === 0) return;
    setError(null);

    const valid = files.filter(
      (file) =>
        file.type.startsWith('image/') &&
        file.size <= MAX_PHOTO_MB * 1024 * 1024,
    );
    const room = Math.max(0, MAX_PHOTOS - value.length - pending.current);
    const accepted = valid.slice(0, room);

    changePending(accepted.length);
    const results = await Promise.allSettled(accepted.map(uploadPhoto));
    changePending(-accepted.length);

    const urls: string[] = [];
    const reasons = new Set<string>();
    for (const result of results) {
      if (result.status === 'fulfilled') {
        urls.push(result.value);
      } else {
        reasons.add(
          result.reason instanceof Error
            ? result.reason.message
            : 'Photo upload failed',
        );
      }
    }

    // Functional update: safe even if staff removed a photo meanwhile
    onChange((current) => [...current, ...urls]);

    const problems: string[] = [];
    const invalid = files.length - valid.length;
    const extra = valid.length - accepted.length;
    const failed = results.length - urls.length;
    if (invalid > 0) {
      problems.push(
        `${invalid} skipped (not a photo, or over ${MAX_PHOTO_MB} MB)`,
      );
    }
    if (extra > 0) {
      problems.push(`${extra} skipped (up to ${MAX_PHOTOS} photos per dress)`);
    }
    if (failed > 0) {
      problems.push(`${failed} failed to upload (${[...reasons].join(', ')})`);
    }
    if (problems.length > 0) setError(problems.join('. '));
  }

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => void handleFiles(event.target.files)}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          disabled={full}
          onClick={() => inputRef.current?.click()}
          className="btn btn-quiet"
        >
          <Icon name="plus" />
          Add photos
        </button>
        <p className="text-muted">
          Up to {MAX_PHOTOS} photos, {MAX_PHOTO_MB} MB each
        </p>
      </div>

      {value.length + uploading > 0 ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {value.map((url, index) => (
            <div
              key={url}
              className="relative aspect-[3/4] overflow-hidden rounded-md bg-line"
            >
              <DressImage
                url={url}
                alt={`Photo ${index + 1}`}
                width={IMAGE_SIZES.preview}
              />
              {index === 0 ? (
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-plum px-2 py-0.5 text-sm font-semibold text-white">
                  Main
                </span>
              ) : null}
              <button
                type="button"
                onClick={() =>
                  onChange((current) => current.filter((u) => u !== url))
                }
                aria-label={`Remove photo ${index + 1}`}
                className="absolute right-1 top-1 flex size-11 items-center justify-center rounded-full bg-plum/80 text-white hover:bg-plum"
              >
                <Icon name="close" />
              </button>
            </div>
          ))}
          {Array.from({ length: uploading }, (_, index) => (
            <div
              key={`uploading-${index}`}
              className="flex aspect-[3/4] animate-pulse items-center justify-center rounded-md bg-line text-sm text-muted"
            >
              Uploading…
            </div>
          ))}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="font-semibold text-rose-dark">
          {error}
        </p>
      ) : null}
    </div>
  );
}
