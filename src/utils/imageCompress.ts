import type { DiagnosticImagePayload } from '../types/diagnostic';

export interface CompressedImageResult {
  payload: DiagnosticImagePayload;
  previewUrl: string;
  sizeKb: number;
}

const MAX_BYTES = 750 * 1024; // Keep well under 800KB for fast Vercel Serverless Function payloads
const MAX_DIMENSION = 1280;

function estimateBase64Bytes(base64: string): number {
  return Math.floor((base64.length * 3) / 4);
}

export async function compressDiagnosticImage(file: File): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload a valid image file (JPG, PNG, or WEBP).');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const imageEl = new Image();
      imageEl.onload = () => resolve(imageEl);
      imageEl.onerror = () => reject(new Error('Could not read the selected image.'));
      imageEl.src = objectUrl;
    });

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }

    let quality = 0.84;
    let dataUrl = '';
    let base64Data = '';

    for (let attempt = 0; attempt < 6; attempt++) {
      canvas.width = width;
      canvas.height = height;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      dataUrl = canvas.toDataURL('image/jpeg', quality);
      base64Data = dataUrl.split(',')[1] || '';

      if (estimateBase64Bytes(base64Data) <= MAX_BYTES) {
        break;
      }

      if (quality > 0.56) {
        quality -= 0.12;
      } else {
        width = Math.max(480, Math.round(width * 0.78));
        height = Math.max(480, Math.round(height * 0.78));
      }
    }

    const sizeKb = Math.max(1, Math.round(estimateBase64Bytes(base64Data) / 1024));
    if (estimateBase64Bytes(base64Data) > 800 * 1024) {
      throw new Error('Image is still too large after compression. Please try a closer crop.');
    }

    return {
      payload: {
        data: base64Data,
        mimeType: 'image/jpeg',
      },
      previewUrl: dataUrl,
      sizeKb,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
