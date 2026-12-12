import { invokeSecureApi } from '../api/apiGateway';
import {
  evaluatePlantNetAgainstSelectedCrop,
  PlantIdentificationSummary,
} from './cropIdentityRegistry';

const clientHashCache = new Map<string, { timestamp: number; rawResponse: any }>();

async function sha256Hex(buffer: ArrayBuffer): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hash = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return String(buffer.byteLength);
}

/**
 * Compresses large smartphone photos without destroying foliar lesion details (max 1280px, JPEG 0.88).
 */
async function prepareImageForPlantNet(
  source: string | Blob
): Promise<{ base64: string; mimeType: string; filename: string; hash: string }> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('Browser canvas unavailable for image preparation.');
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  const objectUrl = typeof source === 'string' ? source : URL.createObjectURL(source);

  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not decode uploaded image.'));
      img.src = objectUrl;
    });

    const maxDim = 768;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to create 2D canvas context.');
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Image encoding failed.'))),
        'image/jpeg',
        0.82
      );
    });

    const buf = await blob.arrayBuffer();
    const hash = await sha256Hex(buf);
    const bytes = new Uint8Array(buf);
    const chunks: string[] = [];
    for (let i = 0; i < bytes.length; i += 0x8000) {
      chunks.push(String.fromCharCode(...bytes.subarray(i, i + 0x8000)));
    }
    const base64 = btoa(chunks.join(''));

    return {
      base64,
      mimeType: 'image/jpeg',
      filename: `crop_${hash.slice(0, 8)}.jpg`,
      hash,
    };
  } finally {
    if (typeof source !== 'string') {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

export async function identifyPlantFromImage(params: {
  source: string | Blob;
  selectedCrop: string;
  organ?: 'leaf' | 'flower' | 'fruit' | 'bark' | 'auto';
  project?: string;
  lang?: string;
  forceReanalyze?: boolean;
  signal?: AbortSignal;
}): Promise<PlantIdentificationSummary> {
  try {
    const prepared = await prepareImageForPlantNet(params.source);
    const project = params.project || 'all';
    const cacheKey = `${project}:${prepared.hash}`;

    if (!params.forceReanalyze) {
      const hit = clientHashCache.get(cacheKey);
      if (hit && Date.now() - hit.timestamp < 10 * 60_000) {
        const evaluated = evaluatePlantNetAgainstSelectedCrop(hit.rawResponse, params.selectedCrop);
        return { ...evaluated, cached: true };
      }
    }

    const res = await invokeSecureApi<any>(
      'plant-identify',
      '/api/plant-identify',
      {
        imageBase64: prepared.base64,
        filename: prepared.filename,
        mimeType: prepared.mimeType,
        organ: params.organ || 'leaf',
        project,
        lang: params.lang || 'en',
        forceRefresh: Boolean(params.forceReanalyze),
      },
      { signal: params.signal, timeoutMs: 9_500 }
    );

    if (!res.ok || !res.data) {
      return evaluatePlantNetAgainstSelectedCrop(
        { ok: false, errorCode: res.errorCode, error: res.error },
        params.selectedCrop
      );
    }

    clientHashCache.set(cacheKey, { timestamp: Date.now(), rawResponse: res.data });
    return evaluatePlantNetAgainstSelectedCrop(res.data, params.selectedCrop);
  } catch (err: any) {
    return evaluatePlantNetAgainstSelectedCrop(
      { ok: false, errorCode: 'PLANTNET_CLIENT_ERR', error: err?.message || 'Failed to prepare image for PlantNet.' },
      params.selectedCrop
    );
  }
}
