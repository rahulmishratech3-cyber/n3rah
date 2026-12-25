export interface CompressedPortraitResult {
  dataUrl: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  byteSize: number;
  width: number;
  height: number;
}

const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB input file cap
const MAX_DATA_URL_LENGTH = 110_000; // Safely below Firestore rule's 120,000 char ceiling
const MAX_BINARY_BYTES = 90_000; // Safely below Firestore rule's 95,000 byte ceiling

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const b64 = dataUrl.slice(commaIdx + 1);
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file. Please try another JPG, PNG, or WebP photo.'));
    };
    img.src = objectUrl;
  });
}

/**
 * Center-crops (upper-biased for headshots), resizes, and compresses a local
 * image file so it fits crisply and compactly for team avatars.
 */
export async function compressPortraitFile(
  file: File
): Promise<CompressedPortraitResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Image is larger than 10 MB. Please choose a smaller photo.');
  }

  const img = await loadImageFromFile(file);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) {
    throw new Error('Could not determine image dimensions.');
  }

  // Square crop biased toward the top (keeps faces well-framed in portrait shots)
  const cropSide = Math.min(srcW, srcH);
  const sx = Math.max(0, Math.round((srcW - cropSide) / 2));
  const sy =
    srcH > srcW
      ? Math.max(0, Math.round((srcH - cropSide) * 0.2))
      : Math.max(0, Math.round((srcH - cropSide) / 2));

  const attempts: Array<{ size: number; quality: number }> = [
    { size: 320, quality: 0.82 },
    { size: 300, quality: 0.74 },
    { size: 256, quality: 0.72 },
    { size: 224, quality: 0.65 },
    { size: 192, quality: 0.58 },
  ];

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser does not support image processing.');
  }

  for (const attempt of attempts) {
    canvas.width = attempt.size;
    canvas.height = attempt.size;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, attempt.size, attempt.size);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      sx,
      sy,
      cropSide,
      cropSide,
      0,
      0,
      attempt.size,
      attempt.size
    );

    const dataUrl = canvas.toDataURL('image/jpeg', attempt.quality);
    const byteSize = estimateBase64Bytes(dataUrl);

    if (
      dataUrl.length <= MAX_DATA_URL_LENGTH &&
      byteSize >= 100 &&
      byteSize <= MAX_BINARY_BYTES
    ) {
      return {
        dataUrl,
        mimeType: 'image/jpeg',
        byteSize,
        width: attempt.size,
        height: attempt.size,
      };
    }
  }

  throw new Error('Could not compress this image small enough. Please try a different photo.');
}

export function formatBytesKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${Math.round(bytes / 1024)} KB`;
}
