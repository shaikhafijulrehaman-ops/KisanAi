import { Language } from '../../types';

export interface CropIdentityEntry {
  canonicalCrop: string;
  displayName: string;
  scientificNames: string[];
  genera: string[];
  family: string;
  commonNames: string[];
  regionalNames: Record<Language, string>;
  synonyms: string[];
  botanicalAliases: string[];
  diseaseModelSupported: boolean;
  supportedDiseaseModelClasses: string[];
}

export type PlantMatchStatus =
  | 'CONFIRMED_MATCH'
  | 'HIGH_CONFIDENCE_MISMATCH'
  | 'LOW_CONFIDENCE'
  | 'UNKNOWN_PLANT'
  | 'NON_PLANT_IMAGE'
  | 'UNSUPPORTED_CROP'
  | 'MULTIPLE_PLANTS'
  | 'API_UNAVAILABLE';

export interface PlantIdentificationPrediction {
  scientificName: string;
  scientificNameWithoutAuthor: string;
  commonNames: string[];
  family: string;
  genus: string;
  score: number;
}

export interface PlantIdentificationSummary {
  ok: boolean;
  status: PlantMatchStatus;
  selectedCrop: string;
  detectedCrop: string | null;
  bestMatchScientificName: string | null;
  bestMatchCommonName: string | null;
  plantFamily: string | null;
  confidenceScore: number;
  predictedOrgan: string | null;
  alternatives: PlantIdentificationPrediction[];
  apiVersion: string | null;
  remainingRequests: number | null;
  headline: string;
  message: string;
  proceedToDiseaseModel: boolean;
  diseaseModelSupported: boolean;
  requiresUserConfirmation: boolean;
  cached?: boolean;
  errorCode?: string;
}

export interface PlantMatchThresholds {
  /** Minimum PlantNet score to confirm a match with the farmer's selected crop */
  confirmMatchMinScore: number;
  /** Minimum PlantNet score to declare HIGH_CONFIDENCE_MISMATCH */
  highConfidenceMismatchMinScore: number;
  /** Below this score (when species found), treat as LOW_CONFIDENCE */
  lowConfidenceMaxScore: number;
  /** Minimum organ score or result score below which image may be non-plant */
  nonPlantThreshold: number;
}

/**
 * Application-level configurable thresholds for open-world PlantNet softmax probabilities.
 * These are engineering decision boundaries (not claimed as universal clinical thresholds)
 * and should be calibrated continuously on real farmer field images.
 */
export const DEFAULT_PLANT_MATCH_THRESHOLDS: PlantMatchThresholds = {
  confirmMatchMinScore: 0.22,
  highConfidenceMismatchMinScore: 0.35,
  lowConfidenceMaxScore: 0.22,
  nonPlantThreshold: 0.04,
};

export const CROP_IDENTITY_REGISTRY: CropIdentityEntry[] = [
  {
    canonicalCrop: 'Maize',
    displayName: 'Maize',
    scientificNames: ['Zea mays', 'Zea mays subsp. mays'],
    genera: ['Zea'],
    family: 'Poaceae',
    commonNames: ['Maize', 'Corn', 'Sweet corn', 'Field corn'],
    regionalNames: {
      te: 'మొక్కజొన్న',
      hi: 'मक्का',
      en: 'Maize',
      ta: 'மக்காச்சோளம்',
      kn: 'ಮೆಕ್ಕೆಜೋಳ',
      mr: 'मका',
    },
    synonyms: ['corn', 'mokkajonna', 'makka', 'makai'],
    botanicalAliases: ['Zea mays L.'],
    diseaseModelSupported: true,
    supportedDiseaseModelClasses: [
      'maize_common_rust',
      'maize_gray_leaf_spot',
      'maize_healthy',
      'maize_northern_leaf_blight',
    ],
  },
  {
    canonicalCrop: 'Tomato',
    displayName: 'Tomato',
    scientificNames: ['Solanum lycopersicum', 'Lycopersicon esculentum', 'Solanum pimpinellifolium'],
    genera: ['Solanum', 'Lycopersicon'],
    family: 'Solanaceae',
    commonNames: ['Tomato', 'Garden tomato', 'Cherry tomato'],
    regionalNames: {
      te: 'టమోటా',
      hi: 'टमाटर',
      en: 'Tomato',
      ta: 'தக்காளி',
      kn: 'ಟೊಮೆಟೊ',
      mr: 'टोमॅटो',
    },
    synonyms: ['tamatar', 'tamota', 'thakkali'],
    botanicalAliases: ['Lycopersicon lycopersicum', 'Solanum lycopersicum L.'],
    diseaseModelSupported: true,
    supportedDiseaseModelClasses: [
      'tomato_bacterial_spot',
      'tomato_early_blight',
      'tomato_healthy',
      'tomato_late_blight',
      'tomato_leaf_mold',
      'tomato_mosaic_virus',
      'tomato_septoria_leaf_spot',
      'tomato_spider_mites',
      'tomato_target_spot',
      'tomato_yellow_leaf_curl_virus',
    ],
  },
  {
    canonicalCrop: 'Rice/Paddy',
    displayName: 'Rice / Paddy',
    scientificNames: ['Oryza sativa', 'Oryza glaberrima'],
    genera: ['Oryza'],
    family: 'Poaceae',
    commonNames: ['Rice', 'Paddy', 'Asian rice'],
    regionalNames: {
      te: 'వరి',
      hi: 'धान',
      en: 'Rice / Paddy',
      ta: 'நெல்',
      kn: 'ಭತ್ತ',
      mr: 'भात',
    },
    synonyms: ['rice', 'paddy', 'vari', 'dhan', 'dhaan', 'nel', 'bhatta'],
    botanicalAliases: ['Oryza sativa L.'],
    diseaseModelSupported: true,
    supportedDiseaseModelClasses: [
      'rice_bacterial_leaf_blight',
      'rice_bacterial_leaf_streak',
      'rice_bacterial_panicle_blight',
      'rice_blast',
      'rice_brown_spot',
      'rice_dead_heart',
      'rice_downy_mildew',
      'rice_healthy',
      'rice_hispa',
      'rice_tungro',
    ],
  },
  {
    canonicalCrop: 'Groundnut',
    displayName: 'Groundnut',
    scientificNames: ['Arachis hypogaea'],
    genera: ['Arachis'],
    family: 'Fabaceae',
    commonNames: ['Groundnut', 'Peanut', 'Monkey nut', 'Earthnut'],
    regionalNames: {
      te: 'వేరుశనగ',
      hi: 'मूंगफली',
      en: 'Groundnut',
      ta: 'நிலக்கடலை',
      kn: 'ಶೇಂಗಾ',
      mr: 'भुईमूग',
    },
    synonyms: ['peanut', 'verusanaga', 'palli', 'moongphali', 'bhuimug'],
    botanicalAliases: ['Arachis hypogaea L.'],
    diseaseModelSupported: false,
    supportedDiseaseModelClasses: [],
  },
  {
    canonicalCrop: 'Cotton',
    displayName: 'Cotton',
    scientificNames: ['Gossypium hirsutum', 'Gossypium barbadense', 'Gossypium arboreum', 'Gossypium herbaceum'],
    genera: ['Gossypium'],
    family: 'Malvaceae',
    commonNames: ['Cotton', 'Upland cotton', 'Desi cotton'],
    regionalNames: {
      te: 'పత్తి',
      hi: 'कपास',
      en: 'Cotton',
      ta: 'பருத்தி',
      kn: 'ಹತ್ತಿ',
      mr: 'कापूस',
    },
    synonyms: ['prathi', 'patthi', 'kapas', 'paruthi', 'hatti'],
    botanicalAliases: ['Gossypium spp.'],
    diseaseModelSupported: false,
    supportedDiseaseModelClasses: [],
  },
  {
    canonicalCrop: 'Chilli',
    displayName: 'Chilli',
    scientificNames: ['Capsicum annuum', 'Capsicum frutescens', 'Capsicum chinense', 'Capsicum baccatum'],
    genera: ['Capsicum'],
    family: 'Solanaceae',
    commonNames: ['Chilli', 'Chili pepper', 'Hot pepper', 'Cayenne pepper', 'Bell pepper'],
    regionalNames: {
      te: 'మిర్చి',
      hi: 'मिर्च',
      en: 'Chilli',
      ta: 'மிளகாய்',
      kn: 'ಮೆಣಸಿನಕಾಯಿ',
      mr: 'मिरची',
    },
    synonyms: ['mirchi', 'mirch', 'chili', 'pepper', 'green chilli'],
    botanicalAliases: ['Capsicum annuum L.'],
    // Explicitly false: Bell Pepper proxy weights in MobileNetV3-Small must NEVER be exposed as Indian Green Chilli diagnosis
    diseaseModelSupported: false,
    supportedDiseaseModelClasses: [],
  },
  {
    canonicalCrop: 'Onion',
    displayName: 'Onion',
    scientificNames: ['Allium cepa'],
    genera: ['Allium'],
    family: 'Amaryllidaceae',
    commonNames: ['Onion', 'Bulb onion'],
    regionalNames: { te: 'ఉల్లిపాయ', hi: 'प्याज', en: 'Onion', ta: 'வெங்காயம்', kn: 'ಈರುಳ್ಳಿ', mr: 'कांदा' },
    synonyms: ['pyaz', 'ullipaya', 'kanda'],
    botanicalAliases: ['Allium cepa L.'],
    diseaseModelSupported: false,
    supportedDiseaseModelClasses: [],
  },
  {
    canonicalCrop: 'Potato',
    displayName: 'Potato',
    scientificNames: ['Solanum tuberosum'],
    genera: ['Solanum'],
    family: 'Solanaceae',
    commonNames: ['Potato'],
    regionalNames: { te: 'బంగాళాదుంప', hi: 'आलू', en: 'Potato', ta: 'உருளைக்கிழங்கு', kn: 'ಆಲೂಗಡ್ಡೆ', mr: 'बटाटा' },
    synonyms: ['aloo', 'alu', 'batata'],
    botanicalAliases: ['Solanum tuberosum L.'],
    diseaseModelSupported: false,
    supportedDiseaseModelClasses: [],
  },
  {
    canonicalCrop: 'Soybean',
    displayName: 'Soybean',
    scientificNames: ['Glycine max'],
    genera: ['Glycine'],
    family: 'Fabaceae',
    commonNames: ['Soybean', 'Soya bean'],
    regionalNames: { te: 'సోయాబీన్', hi: 'सोयाबीन', en: 'Soybean', ta: 'சோயாபீன்', kn: 'ಸೋಯಾಬೀನ್', mr: 'सोयाबीन' },
    synonyms: ['soya', 'soyabean'],
    botanicalAliases: ['Glycine max (L.) Merr.'],
    diseaseModelSupported: false,
    supportedDiseaseModelClasses: [],
  },
  {
    canonicalCrop: 'Wheat',
    displayName: 'Wheat',
    scientificNames: ['Triticum aestivum', 'Triticum durum'],
    genera: ['Triticum'],
    family: 'Poaceae',
    commonNames: ['Wheat', 'Bread wheat'],
    regionalNames: { te: 'గోధుమ', hi: 'गेहूं', en: 'Wheat', ta: 'கோதுமை', kn: 'ಗೋಧಿ', mr: 'गहू' },
    synonyms: ['gehun', 'godhuma', 'gahu'],
    botanicalAliases: ['Triticum aestivum L.'],
    diseaseModelSupported: false,
    supportedDiseaseModelClasses: [],
  },
];

export function resolveCropRegistryEntry(inputName: string): CropIdentityEntry | null {
  const norm = (inputName || '').toLowerCase().trim();
  if (!norm) return null;

  for (const entry of CROP_IDENTITY_REGISTRY) {
    if (entry.canonicalCrop.toLowerCase() === norm || entry.displayName.toLowerCase() === norm) {
      return entry;
    }
    if (entry.scientificNames.some((s) => norm.includes(s.toLowerCase()))) return entry;
    if (entry.commonNames.some((c) => c.toLowerCase() === norm || norm.includes(c.toLowerCase()))) return entry;
    if (entry.synonyms.some((s) => norm.includes(s.toLowerCase()))) return entry;
    if (Object.values(entry.regionalNames).some((r) => norm.includes(r.toLowerCase()))) return entry;
  }
  return null;
}

export function matchBotanicalResultToRegistry(
  scientificNameWithoutAuthor: string,
  genusName: string,
  commonNames: string[] = []
): CropIdentityEntry | null {
  const sci = (scientificNameWithoutAuthor || '').toLowerCase().trim();
  const genus = (genusName || '').toLowerCase().trim();
  const commons = commonNames.map((c) => c.toLowerCase().trim());

  // 1. Exact scientific name match (highest precision — avoids Solanum tomato vs potato collision)
  for (const entry of CROP_IDENTITY_REGISTRY) {
    if (entry.scientificNames.some((s) => sci === s.toLowerCase() || sci.startsWith(s.toLowerCase()))) {
      return entry;
    }
  }

  // 2. Common name match
  for (const entry of CROP_IDENTITY_REGISTRY) {
    if (commons.some((c) => entry.commonNames.some((ec) => c === ec.toLowerCase()))) {
      return entry;
    }
  }

  // 3. Unique genus match (only when genus uniquely identifies crop: Zea, Oryza, Arachis, Gossypium, Capsicum)
  if (genus && genus !== 'solanum') {
    for (const entry of CROP_IDENTITY_REGISTRY) {
      if (entry.genera.some((g) => g.toLowerCase() === genus)) {
        return entry;
      }
    }
  }

  return null;
}

export function evaluatePlantNetAgainstSelectedCrop(
  rawPlantNetResponse: any,
  selectedCropInput: string,
  thresholds: PlantMatchThresholds = DEFAULT_PLANT_MATCH_THRESHOLDS
): PlantIdentificationSummary {
  const selectedEntry = resolveCropRegistryEntry(selectedCropInput);
  const selectedCrop = selectedEntry?.canonicalCrop || selectedCropInput || 'Crop';
  const selectedDisplay = selectedEntry?.displayName || selectedCrop;

  if (!rawPlantNetResponse || rawPlantNetResponse.ok === false) {
    return {
      ok: false,
      status: 'API_UNAVAILABLE',
      selectedCrop,
      detectedCrop: null,
      bestMatchScientificName: null,
      bestMatchCommonName: null,
      plantFamily: null,
      confidenceScore: 0,
      predictedOrgan: null,
      alternatives: [],
      apiVersion: null,
      remainingRequests: null,
      headline: 'Plant Identification Unavailable',
      message:
        rawPlantNetResponse?.error ||
        'PlantNet plant verification service is temporarily unavailable. Please verify your crop manually or retry shortly.',
      proceedToDiseaseModel: false,
      diseaseModelSupported: Boolean(selectedEntry?.diseaseModelSupported),
      requiresUserConfirmation: true,
      errorCode: rawPlantNetResponse?.errorCode || 'API_UNAVAILABLE',
    };
  }

  const results: any[] = Array.isArray(rawPlantNetResponse.results) ? rawPlantNetResponse.results : [];
  const predictedOrgans: any[] = Array.isArray(rawPlantNetResponse.predictedOrgans)
    ? rawPlantNetResponse.predictedOrgans
    : [];
  const topOrgan = predictedOrgans[0]?.organ ? String(predictedOrgans[0].organ) : null;
  const topOrganScore = Number(predictedOrgans[0]?.score || 0);
  const apiVersion = rawPlantNetResponse.version ? String(rawPlantNetResponse.version) : 'PlantNet v2';
  const remainingRequests =
    typeof rawPlantNetResponse.remainingIdentificationRequests === 'number'
      ? rawPlantNetResponse.remainingIdentificationRequests
      : null;

  if (results.length === 0) {
    const looksNonPlant = topOrganScore > 0 && topOrganScore < thresholds.nonPlantThreshold;
    return {
      ok: true,
      status: looksNonPlant ? 'NON_PLANT_IMAGE' : 'UNKNOWN_PLANT',
      selectedCrop,
      detectedCrop: null,
      bestMatchScientificName: null,
      bestMatchCommonName: null,
      plantFamily: null,
      confidenceScore: 0,
      predictedOrgan: topOrgan,
      alternatives: [],
      apiVersion,
      remainingRequests,
      headline: looksNonPlant ? 'Non-Plant Image Detected' : 'Plant Species Not Recognized',
      message: looksNonPlant
        ? 'This photograph does not clearly show a recognizable plant leaf or crop. Please capture a sharp close-up of a single crop leaf in daylight.'
        : 'PlantNet could not confidently identify the plant species from this image. Please capture a clearer close-up of a single leaf.',
      proceedToDiseaseModel: false,
      diseaseModelSupported: Boolean(selectedEntry?.diseaseModelSupported),
      requiresUserConfirmation: true,
    };
  }

  const mapped: PlantIdentificationPrediction[] = results.slice(0, 5).map((r) => {
    const sp = r.species || {};
    return {
      scientificName: sp.scientificName || sp.scientificNameWithoutAuthor || 'Unknown',
      scientificNameWithoutAuthor: sp.scientificNameWithoutAuthor || sp.scientificName || 'Unknown',
      commonNames: Array.isArray(sp.commonNames) ? sp.commonNames : [],
      family: sp.family?.scientificNameWithoutAuthor || sp.family?.scientificName || 'Unknown',
      genus: sp.genus?.scientificNameWithoutAuthor || '',
      score: Number(r.score || 0),
    };
  });

  const top = mapped[0];
  const detectedEntry = matchBotanicalResultToRegistry(
    top.scientificNameWithoutAuthor,
    top.genus,
    top.commonNames
  );
  const detectedCrop = detectedEntry?.canonicalCrop || null;
  const second = mapped[1];
  const secondEntry = second
    ? matchBotanicalResultToRegistry(second.scientificNameWithoutAuthor, second.genus, second.commonNames)
    : null;

  // Multiple-plant / ambiguous two-crop detection
  if (
    second &&
    detectedEntry &&
    secondEntry &&
    detectedEntry.canonicalCrop !== secondEntry.canonicalCrop &&
    top.score < 0.55 &&
    second.score >= 0.18 &&
    top.score - second.score < 0.12
  ) {
    return {
      ok: true,
      status: 'MULTIPLE_PLANTS',
      selectedCrop,
      detectedCrop,
      bestMatchScientificName: top.scientificNameWithoutAuthor,
      bestMatchCommonName: top.commonNames[0] || top.scientificNameWithoutAuthor,
      plantFamily: top.family,
      confidenceScore: top.score,
      predictedOrgan: topOrgan,
      alternatives: mapped,
      apiVersion,
      remainingRequests,
      headline: 'Multiple or Ambiguous Plants Detected',
      message:
        'The photograph may contain multiple plant species or overlapping foliage. Please upload a focused photograph of a single plant leaf.',
      proceedToDiseaseModel: false,
      diseaseModelSupported: Boolean(selectedEntry?.diseaseModelSupported),
      requiresUserConfirmation: true,
    };
  }

  // Non-plant / extremely low confidence check
  if (top.score < thresholds.nonPlantThreshold) {
    return {
      ok: true,
      status: 'NON_PLANT_IMAGE',
      selectedCrop,
      detectedCrop,
      bestMatchScientificName: top.scientificNameWithoutAuthor,
      bestMatchCommonName: top.commonNames[0] || top.scientificNameWithoutAuthor,
      plantFamily: top.family,
      confidenceScore: top.score,
      predictedOrgan: topOrgan,
      alternatives: mapped,
      apiVersion,
      remainingRequests,
      headline: 'Unclear or Non-Plant Photograph',
      message:
        'Plant confidence is too low to confirm a crop leaf. Please retake a clear, well-lit photograph of a single crop leaf.',
      proceedToDiseaseModel: false,
      diseaseModelSupported: Boolean(selectedEntry?.diseaseModelSupported),
      requiresUserConfirmation: true,
    };
  }

  // Selected crop match check (also check top-3 alternatives if top-1 is a closely related cultivar/species)
  const matchingSelectedInTop = mapped.find((p, idx) => {
    if (idx > 2) return false;
    const e = matchBotanicalResultToRegistry(p.scientificNameWithoutAuthor, p.genus, p.commonNames);
    return Boolean(e && selectedEntry && e.canonicalCrop === selectedEntry.canonicalCrop && p.score >= thresholds.confirmMatchMinScore);
  });

  if (matchingSelectedInTop && selectedEntry) {
    const isTopMatch = matchingSelectedInTop === top;
    const effectiveScore = matchingSelectedInTop.score;
    const diseaseSupported = selectedEntry.diseaseModelSupported;

    if (!diseaseSupported) {
      return {
        ok: true,
        status: 'UNSUPPORTED_CROP',
        selectedCrop,
        detectedCrop: selectedEntry.canonicalCrop,
        bestMatchScientificName: matchingSelectedInTop.scientificNameWithoutAuthor,
        bestMatchCommonName: matchingSelectedInTop.commonNames[0] || selectedEntry.displayName,
        plantFamily: matchingSelectedInTop.family,
        confidenceScore: effectiveScore,
        predictedOrgan: topOrgan,
        alternatives: mapped,
        apiVersion,
        remainingRequests,
        headline: `${selectedDisplay.toUpperCase()} PLANT RECOGNIZED`,
        message: 'Plant recognized. Detailed disease classification for this crop is not yet supported.',
        proceedToDiseaseModel: false,
        diseaseModelSupported: false,
        requiresUserConfirmation: false,
      };
    }

    return {
      ok: true,
      status: 'CONFIRMED_MATCH',
      selectedCrop,
      detectedCrop: selectedEntry.canonicalCrop,
      bestMatchScientificName: isTopMatch ? top.scientificNameWithoutAuthor : matchingSelectedInTop.scientificNameWithoutAuthor,
      bestMatchCommonName: (isTopMatch ? top.commonNames[0] : matchingSelectedInTop.commonNames[0]) || selectedEntry.displayName,
      plantFamily: matchingSelectedInTop.family,
      confidenceScore: effectiveScore,
      predictedOrgan: topOrgan,
      alternatives: mapped,
      apiVersion,
      remainingRequests,
      headline: `${selectedDisplay.toUpperCase()} PLANT RECOGNIZED`,
      message: `Your selected crop matches the detected plant. Proceeding with ${selectedDisplay} Crop Health Analysis.`,
      proceedToDiseaseModel: true,
      diseaseModelSupported: true,
      requiresUserConfirmation: false,
    };
  }

  // High-confidence mismatch check (must not trigger on low-confidence predictions!)
  if (
    detectedEntry &&
    selectedEntry &&
    detectedEntry.canonicalCrop !== selectedEntry.canonicalCrop &&
    top.score >= thresholds.highConfidenceMismatchMinScore
  ) {
    return {
      ok: true,
      status: 'HIGH_CONFIDENCE_MISMATCH',
      selectedCrop,
      detectedCrop: detectedEntry.canonicalCrop,
      bestMatchScientificName: top.scientificNameWithoutAuthor,
      bestMatchCommonName: top.commonNames[0] || detectedEntry.displayName,
      plantFamily: top.family,
      confidenceScore: top.score,
      predictedOrgan: topOrgan,
      alternatives: mapped,
      apiVersion,
      remainingRequests,
      headline: 'CROP MISMATCH DETECTED',
      message: `You selected ${selectedDisplay}, but this photograph appears to show a ${detectedEntry.displayName} plant. Please upload the correct ${selectedDisplay} photograph or change your selected crop.`,
      proceedToDiseaseModel: false,
      diseaseModelSupported: detectedEntry.diseaseModelSupported,
      requiresUserConfirmation: true,
    };
  }

  // Detected an identified plant outside our primary mismatch pair with high confidence
  if (!detectedEntry && top.score >= thresholds.highConfidenceMismatchMinScore && selectedEntry) {
    const label = top.commonNames[0] || top.scientificNameWithoutAuthor;
    return {
      ok: true,
      status: 'HIGH_CONFIDENCE_MISMATCH',
      selectedCrop,
      detectedCrop: label,
      bestMatchScientificName: top.scientificNameWithoutAuthor,
      bestMatchCommonName: label,
      plantFamily: top.family,
      confidenceScore: top.score,
      predictedOrgan: topOrgan,
      alternatives: mapped,
      apiVersion,
      remainingRequests,
      headline: 'CROP MISMATCH DETECTED',
      message: `You selected ${selectedDisplay}, but this photograph appears to show ${label} (${top.scientificNameWithoutAuthor}). Please upload the correct ${selectedDisplay} photograph or change your selected crop.`,
      proceedToDiseaseModel: false,
      diseaseModelSupported: false,
      requiresUserConfirmation: true,
    };
  }

  // Low confidence — never treat as confirmed crop mismatch!
  return {
    ok: true,
    status: 'LOW_CONFIDENCE',
    selectedCrop,
    detectedCrop,
    bestMatchScientificName: top.scientificNameWithoutAuthor,
    bestMatchCommonName: top.commonNames[0] || top.scientificNameWithoutAuthor,
    plantFamily: top.family,
    confidenceScore: top.score,
    predictedOrgan: topOrgan,
    alternatives: mapped,
    apiVersion,
    remainingRequests,
    headline: 'Low Plant Identification Confidence',
    message: `Could not confirm whether this leaf is ${selectedDisplay} (top candidate: ${top.commonNames[0] || top.scientificNameWithoutAuthor} at ${Math.round(top.score * 100)}%). Please capture a clearer leaf photo or confirm manually.`,
    proceedToDiseaseModel: false,
    diseaseModelSupported: Boolean(selectedEntry?.diseaseModelSupported),
    requiresUserConfirmation: true,
  };
}
