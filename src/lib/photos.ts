export type PhotosMap = Record<number, string>;

export const PHOTO_SLOT_LABELS: Record<number, string> = {
  1: 'Polaroid 1 · Ribbon · Gallery',
  2: 'Polaroid 2 · ID Card · Ribbon · Gallery',
  3: 'Polaroid 3 · Her Smile · Ribbon · Gallery',
  4: 'Polaroid 4 · Ribbon · Gallery',
  5: 'Polaroid 5 · Us · Ribbon · Gallery',
  6: 'Polaroid 6 · Ribbon · Gallery',
  7: 'Photo Diary 1 · Ribbon · Gallery',
  8: 'Photo Diary 2 · Ribbon · Gallery',
  9: 'Photo Diary 3 · Gallery',
  10: 'Photo Diary 4 · Gallery',
  11: 'Gallery',
  12: 'Expanding Feature · Gallery',
};

const MAX_DATA_URL_BYTES = 700_000;

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read this image file. Please try a JPG, PNG, or WebP photo.'));
    };
    img.src = objectUrl;
  });
}

export async function compressImageToDataUrl(
  file: File,
  maxDimension = 1000,
): Promise<{ dataUrl: string; approxKb: number }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).');
  }

  const img = await loadImageElement(file);
  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  let width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
  let height = Math.max(1, Math.round((img.naturalHeight || 800) * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser does not support image processing.');
  }

  const attempts = [
    { scale: 1, quality: 0.8 },
    { scale: 1, quality: 0.65 },
    { scale: 0.8, quality: 0.58 },
    { scale: 0.65, quality: 0.5 },
  ];

  for (const attempt of attempts) {
    canvas.width = Math.max(1, Math.round(width * attempt.scale));
    canvas.height = Math.max(1, Math.round(height * attempt.scale));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', attempt.quality);
    if (dataUrl.length <= MAX_DATA_URL_BYTES) {
      return {
        dataUrl,
        approxKb: Math.max(1, Math.round((dataUrl.length * 0.75) / 1024)),
      };
    }
  }

  throw new Error('This image is too large even after compression. Please try a smaller photo.');
}

export function isValidExternalPhotoUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  return /^https:\/\/.+/i.test(trimmed) || /^http:\/\/.+/i.test(trimmed);
}
