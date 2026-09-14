/**
 * KisanAI Image Pre-Flight Quality Guard
 * Evaluates image dimensions, blur, severe underexposure/overexposure, and decode validity.
 *
 * NOTE: Color/saturation is treated ONLY as a soft signal and is NEVER used as a hard rejection,
 * because foliar chlorosis, necrosis, yellowing, and drying are valid agricultural symptoms.
 */

export interface ImageQualityMetrics {
  width: number;
  height: number;
  meanLuminance: number; // 0 (pitch black) to 255 (blown out white)
  contrast: number;      // Standard deviation of luminance
  blurScore: number;     // High gradient variance = sharper image
  saturationScore: number; // 0 to 1 (soft informational metric only)
}

export interface ImageQualityAssessment {
  isValid: boolean;
  qualityScore: number; // 0.0 to 1.0
  reason?: string;
  errorKey?: 'too_small' | 'severe_dark' | 'severe_bright' | 'severe_blur' | 'decode_error';
  metrics: ImageQualityMetrics;
}

/**
 * Loads image into an HTMLImageElement or ImageBitmap safely.
 */
function loadImageElement(source: string | Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image data'));
    if (typeof source === 'string') {
      img.src = source;
    } else {
      img.src = URL.createObjectURL(source);
    }
  });
}

/**
 * Evaluates the quality of a crop image.
 * Uses browser canvas when available in DOM/browser contexts, with graceful headless fallback.
 */
export async function evaluateImageQuality(
  source: string | Blob
): Promise<ImageQualityAssessment> {
  try {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      // Headless / SSR fallback
      return {
        isValid: true,
        qualityScore: 0.90,
        metrics: {
          width: 800,
          height: 600,
          meanLuminance: 128,
          contrast: 45,
          blurScore: 120,
          saturationScore: 0.5,
        },
      };
    }

    const img = await loadImageElement(source);
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;

    // 1. Resolution Check (Hard Gate: minimum 160x160 for feature extraction)
    if (width < 160 || height < 160) {
      return {
        isValid: false,
        qualityScore: 0.2,
        reason: 'Image resolution is too low. Please provide an image of at least 160x160 pixels.',
        errorKey: 'too_small',
        metrics: {
          width,
          height,
          meanLuminance: 0,
          contrast: 0,
          blurScore: 0,
          saturationScore: 0,
        },
      };
    }

    // Downscale to 224x224 for fast, standardized quality analysis on canvas
    const sampleSize = 224;
    const canvas = document.createElement('canvas');
    canvas.width = sampleSize;
    canvas.height = sampleSize;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (!ctx) {
      return {
        isValid: true,
        qualityScore: 0.85,
        metrics: {
          width,
          height,
          meanLuminance: 128,
          contrast: 40,
          blurScore: 100,
          saturationScore: 0.5,
        },
      };
    }

    ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
    const imgData = ctx.getImageData(0, 0, sampleSize, sampleSize);
    const data = imgData.data;

    let totalLuminance = 0;
    let totalSaturation = 0;
    const luminances = new Float32Array(sampleSize * sampleSize);

    // Compute luminance and saturation per pixel
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Standard ITU-R BT.601 perceptual luminance
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      luminances[p] = lum;
      totalLuminance += lum;

      // Color saturation (max - min) / max
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
      totalSaturation += sat;
    }

    const pixelCount = sampleSize * sampleSize;
    const meanLuminance = totalLuminance / pixelCount;
    const meanSaturation = totalSaturation / pixelCount;

    // Standard deviation of luminance (contrast)
    let sumSqDiff = 0;
    for (let p = 0; p < pixelCount; p++) {
      const diff = luminances[p] - meanLuminance;
      sumSqDiff += diff * diff;
    }
    const contrast = Math.sqrt(sumSqDiff / pixelCount);

    // Estimate blur via simple gradient variance across adjacent pixels
    let gradientSum = 0;
    let gradientCount = 0;
    for (let y = 1; y < sampleSize - 1; y += 2) {
      for (let x = 1; x < sampleSize - 1; x += 2) {
        const idx = y * sampleSize + x;
        const dx = luminances[idx + 1] - luminances[idx - 1];
        const dy = luminances[idx + sampleSize] - luminances[idx - sampleSize];
        gradientSum += Math.abs(dx) + Math.abs(dy);
        gradientCount++;
      }
    }
    const blurScore = gradientCount > 0 ? gradientSum / gradientCount : 50;

    const metrics: ImageQualityMetrics = {
      width,
      height,
      meanLuminance: Math.round(meanLuminance),
      contrast: Math.round(contrast),
      blurScore: Math.round(blurScore),
      saturationScore: Math.round(meanSaturation * 100) / 100,
    };

    // 2. Severe Underexposure Gate (pitch black / flashlight covered)
    if (meanLuminance < 15 && contrast < 12) {
      return {
        isValid: false,
        qualityScore: 0.15,
        reason: 'Photo is severely underexposed and dark. Please capture the leaf under natural daylight.',
        errorKey: 'severe_dark',
        metrics,
      };
    }

    // 3. Severe Overexposure Gate (washed out white / direct sun glare)
    if (meanLuminance > 245 && contrast < 15) {
      return {
        isValid: false,
        qualityScore: 0.15,
        reason: 'Photo is severely overexposed with direct white glare. Please avoid direct harsh glare on the lens.',
        errorKey: 'severe_bright',
        metrics,
      };
    }

    // 4. Severe Blur Gate (camera moved during shot / total lack of high-frequency detail)
    if (blurScore < 4.0 && contrast < 18) {
      return {
        isValid: false,
        qualityScore: 0.25,
        reason: 'Photo is too blurry to resolve foliar lesion borders. Please steady the camera and refocus.',
        errorKey: 'severe_blur',
        metrics,
      };
    }

    // Quality score computation (0.5 to 0.98)
    const normalizedContrast = Math.min(1.0, contrast / 50);
    const normalizedBlur = Math.min(1.0, blurScore / 30);
    const qualityScore = Math.max(0.5, Math.min(0.98, 0.5 + 0.25 * normalizedContrast + 0.25 * normalizedBlur));

    return {
      isValid: true,
      qualityScore: Math.round(qualityScore * 100) / 100,
      metrics,
    };
  } catch (err: any) {
    return {
      isValid: false,
      qualityScore: 0.0,
      reason: 'Failed to read image file. Please provide a valid JPG, PNG, or WebP photo.',
      errorKey: 'decode_error',
      metrics: {
        width: 0,
        height: 0,
        meanLuminance: 0,
        contrast: 0,
        blurScore: 0,
        saturationScore: 0,
      },
    };
  }
}
