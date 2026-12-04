/**
 * Client-side image validation, compression, and safe URL sanitization utilities.
 */

export function sanitizeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function isValidMediaSource(src: string): boolean {
  const s = src.trim();
  if (!s) return false;
  if (/^media:\/\/[a-zA-Z0-9_-]+$/.test(s)) return true;
  if (/^data:image\/(webp|jpeg|png);base64,/i.test(s)) return true;
  return Boolean(sanitizeHttpUrl(s));
}

export interface CompressedImageResult {
  dataUrl: string;
  contentType: 'image/webp' | 'image/jpeg';
  sizeBytes: number;
  width: number;
  height: number;
}

const MAX_SOURCE_FILE_BYTES = 12 * 1024 * 1024; // 12 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function compressImageFile(
  file: File,
  options?: {
    maxDimension?: number;
    maxOutputBytes?: number;
    onProgress?: (pct: number) => void;
  }
): Promise<CompressedImageResult> {
  const maxDimension = options?.maxDimension ?? 1280;
  const maxOutputBytes = options?.maxOutputBytes ?? 340000; // ~340KB char length fits easily in Firestore doc
  const report = options?.onProgress ?? (() => {});

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Formato não suportado. Envie imagens JPG, PNG ou WebP.');
  }

  if (file.size > MAX_SOURCE_FILE_BYTES) {
    throw new Error('A imagem selecionada excede o limite de 12 MB.');
  }

  report(15);

  const fileDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo selecionado.'));
    reader.readAsDataURL(file);
  });

  report(35);

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Arquivo de imagem inválido ou corrompido.'));
    image.src = fileDataUrl;
  });

  report(55);

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width <= 0 || height <= 0) {
    throw new Error('Dimensões inválidas na imagem selecionada.');
  }

  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Navegador sem suporte para processamento de imagem.');
  }

  const encode = (w: number, h: number, mime: 'image/webp' | 'image/jpeg', q: number) => {
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL(mime, q);
  };

  // Prefer WebP when browser supports it; fallback to JPEG
  let mime: 'image/webp' | 'image/jpeg' = 'image/webp';
  let resultUrl = encode(width, height, 'image/webp', 0.84);
  if (!resultUrl.startsWith('data:image/webp')) {
    mime = 'image/jpeg';
    resultUrl = encode(width, height, 'image/jpeg', 0.82);
  }

  report(70);

  // Iterative quality & dimension reduction if needed to stay safely below Firestore 1MB cap
  let quality = 0.74;
  let scale = 1;
  while (resultUrl.length > maxOutputBytes && quality >= 0.42) {
    if (resultUrl.length > maxOutputBytes * 1.4 && scale > 0.65) {
      scale = Number((scale * 0.82).toFixed(2));
    }
    const tw = Math.max(320, Math.round(width * scale));
    const th = Math.max(240, Math.round(height * scale));
    resultUrl = encode(tw, th, mime, quality);
    quality -= 0.1;
  }

  if (resultUrl.length > maxOutputBytes) {
    throw new Error('Imagem ainda muito pesada após otimização. Escolha uma imagem menor.');
  }

  report(82);

  return {
    dataUrl: resultUrl,
    contentType: mime,
    sizeBytes: resultUrl.length,
    width: canvas.width,
    height: canvas.height,
  };
}
