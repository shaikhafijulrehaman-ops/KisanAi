import { Language } from '../../types';
import { getLocalizedVisionEntry } from '../vision/visionTranslations';
import { invokeSecureApi } from '../api/apiGateway';

export interface GeminiVisionReasoningResult {
  condition: string;
  observation: string;
  possible_meaning: string;
  what_to_check: string;
  next_action: string;
  why: string;
  confidence: string;
  uncertainty: string;
  source: 'GEMINI_AI' | 'EXPERT_RULES_FALLBACK';
}

async function encodeCompactLeafBase64(source?: string | Blob): Promise<{ base64: string; mimeType: string } | null> {
  if (!source || typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const objectUrl = typeof source === 'string' ? null : URL.createObjectURL(source);
    const cleanup = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    img.onload = () => {
      try {
        const maxDim = 512;
        const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim));
        const w = Math.max(64, Math.round((img.width || maxDim) * scale));
        const h = Math.max(64, Math.round((img.height || maxDim) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          cleanup();
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
        cleanup();
        resolve({ base64, mimeType: 'image/jpeg' });
      } catch {
        cleanup();
        resolve(null);
      }
    };
    img.onerror = () => {
      cleanup();
      resolve(null);
    };
    img.src = typeof source === 'string' ? source : (objectUrl as string);
  });
}

/**
 * Executes second-stage agronomic reasoning via server-side Gemini gateway.
 * Translates low-level MobileNetV3-Small class predictions into structured,
 * actionable, farmer-friendly advice in the farmer's native language.
 * Optionally attaches the resized leaf image so Gemini 3.5 Flash can visually verify symptoms.
 * Zero API keys are stored or referenced in browser JavaScript.
 */
export async function executeGeminiVisionReasoning(
  predictedClass: string,
  detectedCrop: string,
  confidenceScore: number,
  differentials: { candidateClass: string; confidence: number }[],
  language: Language = 'te',
  farmContext?: {
    stage?: string;
    soilMoisture?: string;
    village?: string;
    district?: string;
    plantScientificName?: string | null;
    plantNetScore?: number | null;
  },
  imageSource?: string | Blob
): Promise<GeminiVisionReasoningResult> {
  const localizedFallback = getLocalizedVisionEntry(predictedClass, detectedCrop, language);
  const langNames: Record<Language, string> = {
    te: 'Telugu (తెలుగు)',
    hi: 'Hindi (हिन्दी)',
    en: 'English',
    ta: 'Tamil (தமிழ்)',
    kn: 'Kannada (ಕನ್ನಡ)',
    mr: 'Marathi (मराठी)',
  };
  const targetLanguageName = langNames[language] || 'Telugu';

  const fallbackResult: GeminiVisionReasoningResult = {
    condition: localizedFallback.displayName,
    observation: localizedFallback.visibleSigns.join('. '),
    possible_meaning: localizedFallback.whatItMayIndicate,
    what_to_check: localizedFallback.whatToCheck,
    next_action: localizedFallback.safeNextStep,
    why: localizedFallback.whyMatters,
    confidence: confidenceScore >= 0.8 ? 'High' : confidenceScore >= 0.6 ? 'Medium' : 'Low',
    uncertainty:
      confidenceScore < 0.8
        ? 'Early symptom stage; confirm by checking leaf underside or next 24h progression.'
        : 'Visual observation confirms surface signs; laboratory diagnosis required for microscopic confirmation.',
    source: 'EXPERT_RULES_FALLBACK',
  };

  try {
    const prompt = `You are KisanAI Agricultural Vision Reasoning Agent.
Primary ML Classification:
- Model: MobileNetV3-Small (Trained on PlantVillage + Paddy Doctor)
- Predicted Class: ${predictedClass}
- Detected Crop: ${detectedCrop}
- Confidence Score: ${Math.round(confidenceScore * 100)}%
- Differentials: ${differentials.map((d) => `${d.candidateClass} (${Math.round(d.confidence * 100)}%)`).join(', ') || 'None'}
- Farm Location: ${farmContext?.village || 'Local'}, ${farmContext?.district || 'India'}
- Plot Growth Stage: ${farmContext?.stage || 'Active Growth'}
- PlantNet Species Verification: ${farmContext?.plantScientificName ? `${farmContext.plantScientificName} (${Math.round((farmContext.plantNetScore || 0) * 100)}%)` : 'Unavailable or skipped'}

Visually inspect the attached leaf image alongside the MobileNetV3 classification. Produce Second-Stage Agronomic Reasoning in ${targetLanguageName}.
If the leaf appears mostly healthy or differs subtly from the top MobileNetV3 class, honestly reflect visual uncertainty rather than exaggerating disease severity.
Respond ONLY with a valid JSON object matching this schema:
{
  "condition": "Foliar condition or disease title in ${targetLanguageName}",
  "observation": "What visible signs are observed on the leaves in ${targetLanguageName}",
  "possible_meaning": "What this foliar issue indicates biologically in ${targetLanguageName}",
  "what_to_check": "What the farmer should physically inspect in adjacent field rows in ${targetLanguageName}",
  "next_action": "Safe immediate action in ${targetLanguageName} (never prescribe toxic chemicals without safety disclaimer)",
  "why": "Scientific and agronomic rationale in ${targetLanguageName}",
  "confidence": "High" | "Medium" | "Low",
  "uncertainty": "Agronomic uncertainty or disclaimer in ${targetLanguageName}"
}`;

    const compactImage = await encodeCompactLeafBase64(imageSource);
    const res = await invokeSecureApi<{ ok: boolean; text?: string }>(
      'ai-reasoning',
      '/api/ai-reasoning',
      {
        prompt,
        ...(compactImage ? { imageBase64: compactImage.base64, imageMimeType: compactImage.mimeType } : {}),
      },
      { timeoutMs: 14000 }
    );

    if (res.ok && res.data?.text) {
      const parsed = JSON.parse(res.data.text);
      if (parsed.condition && parsed.next_action) {
        return {
          condition: parsed.condition,
          observation: parsed.observation || fallbackResult.observation,
          possible_meaning: parsed.possible_meaning || fallbackResult.possible_meaning,
          what_to_check: parsed.what_to_check || fallbackResult.what_to_check,
          next_action: parsed.next_action || fallbackResult.next_action,
          why: parsed.why || fallbackResult.why,
          confidence: parsed.confidence || fallbackResult.confidence,
          uncertainty: parsed.uncertainty || fallbackResult.uncertainty,
          source: 'GEMINI_AI',
        };
      }
    }
  } catch (err) {
    console.warn('Server AI vision reasoning unavailable, using ICAR/KVK expert rules fallback:', err);
  }

  return fallbackResult;
}

export interface GeminiDirectVisualResult {
  isHealthy: boolean;
  condition: string;
  confidenceScore: number;
  visibleSigns: string[];
  possibleMeaning: string;
  whatToCheck: string;
  nextAction: string;
  why: string;
  uncertainty: string;
}

/**
 * Direct Multimodal Gemini Vision visual leaf inspection for PlantNet-confirmed crops
 * that do not yet have a dedicated local MobileNetV3 disease classifier (e.g., Groundnut, Cotton, Indian Chilli).
 * Never runs in SSR/Node without a real browser-encoded image, and clearly labels output as Gemini Vision AI.
 */
export async function executeGeminiLeafVisualInspection(
  detectedCrop: string,
  imageSource: string | Blob,
  language: Language = 'te',
  farmContext?: {
    stage?: string;
    soilMoisture?: string;
    village?: string;
    district?: string;
    plantScientificName?: string | null;
    plantNetScore?: number | null;
  }
): Promise<GeminiDirectVisualResult | null> {
  const compactImage = await encodeCompactLeafBase64(imageSource);
  if (!compactImage) return null;

  const langNames: Record<Language, string> = {
    te: 'Telugu (తెలుగు)',
    hi: 'Hindi (हिन्दी)',
    en: 'English',
    ta: 'Tamil (தமிழ்)',
    kn: 'Kannada (ಕನ್ನಡ)',
    mr: 'Marathi (मराठी)',
  };
  const targetLanguageName = langNames[language] || 'English';

  try {
    const prompt = `You are KisanAI Agricultural Visual Observation Assistant guided by ICAR/ANGRAU/KVK practices.
Verified Plant Context:
- Farmer Crop / Detected Plant: ${detectedCrop} (${farmContext?.plantScientificName || 'Verified species'}, PlantNet match ${Math.round((farmContext?.plantNetScore || 0.7) * 100)}%)
- Plot Growth Stage: ${farmContext?.stage || 'Active Growth'}
- Farm Location: ${farmContext?.village || 'Local'}, ${farmContext?.district || 'India'}
- Note: Local MobileNetV3 model does not cover ${detectedCrop} yet; inspect this photograph carefully with visual honesty.

Examine the attached leaf photograph directly. Respond in ${targetLanguageName}.
Never guess a severe disease if the leaves look lush green and healthy. Only report symptoms you actually observe visually (spots, chlorosis, curling, necrosis, pustules, rust, blight, sucking pest damage). Never invent chemical dosages.
Respond ONLY with valid JSON:
{
  "is_healthy": true or false,
  "condition": "Clear foliar status title in ${targetLanguageName}",
  "confidence_score": 0.72,
  "visible_signs": ["Observed leaf sign 1 in ${targetLanguageName}", "Observed leaf sign 2 in ${targetLanguageName}"],
  "possible_meaning": "Agronomic explanation in ${targetLanguageName}",
  "what_to_check": "What farmer should physically check on leaves/roots/adjacent rows in ${targetLanguageName}",
  "next_action": "Safe actionable immediate advice in ${targetLanguageName}",
  "why": "Brief agronomic rationale in ${targetLanguageName}",
  "uncertainty": "Visual AI observation disclaimer in ${targetLanguageName}"
}`;

    const res = await invokeSecureApi<{ ok: boolean; text?: string }>(
      'ai-reasoning',
      '/api/ai-reasoning',
      {
        prompt,
        imageBase64: compactImage.base64,
        imageMimeType: compactImage.mimeType,
      },
      { timeoutMs: 11_000 }
    );

    if (res.ok && res.data?.text) {
      const parsed = JSON.parse(res.data.text);
      if (parsed.condition && parsed.next_action) {
        const rawScore = Number(parsed.confidence_score);
        const boundedScore = Number.isFinite(rawScore)
          ? Math.max(0.55, Math.min(0.84, rawScore))
          : 0.72;
        return {
          isHealthy: Boolean(parsed.is_healthy),
          condition: String(parsed.condition),
          confidenceScore: Number(boundedScore.toFixed(2)),
          visibleSigns: Array.isArray(parsed.visible_signs) && parsed.visible_signs.length > 0
            ? parsed.visible_signs.map((s: any) => String(s)).slice(0, 4)
            : [String(parsed.condition)],
          possibleMeaning: String(parsed.possible_meaning || parsed.condition),
          whatToCheck: String(parsed.what_to_check || 'Inspect both upper and lower leaf surfaces across 4-5 plants.'),
          nextAction: String(parsed.next_action),
          why: String(parsed.why || 'Early field scouting helps protect crop vigor.'),
          uncertainty: String(
            parsed.uncertainty ||
              `Visual AI observation via PlantNet + Gemini Vision (no dedicated local MobileNetV3 model for ${detectedCrop} yet). Confirm with local KVK before spraying.`
          ),
        };
      }
    }
  } catch (err) {
    console.warn('Gemini direct visual leaf inspection unavailable:', err);
  }

  return null;
}
