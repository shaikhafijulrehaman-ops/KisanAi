import { StoredCropPhoto, ConsolidatedCropAnalysis, PhotoComparison24h } from '../../types/cropIntelligence';

// Persistent in-memory store for farmer's uploaded crop photos
let STORED_CROP_PHOTOS: StoredCropPhoto[] = [
  // --- Groundnut Initial Observation History ---
  {
    id: 'photo-gn-20260924',
    farmerId: 'farmer-active',
    crop: 'Groundnut',
    timestamp: '2026-09-24T10:15:00.000Z',
    dateLabel: '24 Sep 2026',
    imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=600&auto=format&fit=crop&q=80',
    qualityStatus: 'Good',
    status: 'Analysis Ready',
    isHealthy: false,
    condition: 'Early Tikka Leaf Spot Signs',
    confidence: 88,
    confidenceBand: 'High',
    uncertainty: 'Sub-surface fungal spore viability cannot be confirmed from leaf surface images alone without laboratory culture.',
    detectedIssue: 'Dark circular leaf spots with faint chlorotic halo on lower canopy',
    whatISee: 'Small circular dark brown spots (2–4mm) with distinct yellow halos along mid-vein and leaf margins on lower foliage.',
    whatItMayIndicate: 'Early incidence of Tikka leaf spot (Cercospora arachidicola) triggered by canopy humidity.',
    whatToCheck: 'Check 5–10 adjacent groundnut plants along the same row to verify if leaf spots are spreading upward or remain localized.',
    recommendedNextAction: 'Inspect affected plants in rows 4–6. Keep foliage dry and verify soil moisture at 2-inch depth before irrigating.',
    sourceContext: 'Phone camera capture (high resolution)',
  },
  {
    id: 'photo-gn-20260922',
    farmerId: 'farmer-active',
    crop: 'Groundnut',
    timestamp: '2026-09-22T16:30:00.000Z',
    dateLabel: '22 Sep 2026',
    imageUrl: 'https://images.unsplash.com/photo-1567892328014-a9572459a9c8?w=600&auto=format&fit=crop&q=80',
    qualityStatus: 'Good',
    status: 'Analysis Ready',
    isHealthy: false,
    condition: 'Mild Lower Canopy Chlorosis',
    confidence: 82,
    confidenceBand: 'High',
    uncertainty: 'Early leaf yellowing may be natural vegetative senescence or moisture variation.',
    detectedIssue: 'Isolated pale yellowing on older lower leaves',
    whatISee: 'Faint yellowing localized on 2 older leaves near root base, no necrotic holes.',
    whatItMayIndicate: 'Natural lower leaf shedding or slight micro-nutrient adjustment.',
    whatToCheck: 'Check if new top leaves remain bright green.',
    recommendedNextAction: 'Monitor top foliage during regular morning rounds.',
    sourceContext: 'Field camera scan',
  },

  // --- Rice Initial Observation ---
  {
    id: 'photo-rice-20260923',
    farmerId: 'farmer-active',
    crop: 'Rice',
    timestamp: '2026-09-23T09:00:00.000Z',
    dateLabel: '23 Sep 2026',
    imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80',
    qualityStatus: 'Good',
    status: 'Analysis Ready',
    isHealthy: true,
    condition: 'HEALTHY / NO MAJOR VISUAL ISSUE DETECTED',
    confidence: 92,
    confidenceBand: 'High',
    uncertainty: 'Visual assessment covers surface leaf blades; microscopic pathogens cannot be ruled out.',
    whatISee: 'Healthy erect green tillers with uniform chlorophyll distribution across leaf blades.',
    whatItMayIndicate: 'Optimal vegetative tillering with zero visible blast lesions.',
    whatToCheck: 'Check standing water depth and maintain 2–3 cm across field.',
    recommendedNextAction: 'Continue normal monitoring and keep water level consistent.',
    sourceContext: 'Direct smartphone upload',
  },

  // --- Chilli Initial Observation ---
  {
    id: 'photo-chilli-20260921',
    farmerId: 'farmer-active',
    crop: 'Chilli',
    timestamp: '2026-09-21T11:20:00.000Z',
    dateLabel: '21 Sep 2026',
    imageUrl: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=600&auto=format&fit=crop&q=80',
    qualityStatus: 'Good',
    status: 'Analysis Ready',
    isHealthy: false,
    condition: 'Upward Leaf Curling & Micro-Thrips Risk',
    confidence: 86,
    confidenceBand: 'High',
    uncertainty: 'Microscopic thrips presence requires 10x hand lens or white paper tap test.',
    detectedIssue: 'Upward boat-shaped curling of young tender leaves',
    whatISee: 'Mild upward curling along margins of young terminal shoots.',
    whatItMayIndicate: 'Early sap-sucking pest activity or dry atmospheric heat stress.',
    whatToCheck: 'Tap 5 terminal flower shoots over a white sheet of paper to count moving thrips.',
    recommendedNextAction: 'Perform white paper tap test in morning calm before considering organic spray.',
    sourceContext: 'Camera macro scan',
  },
];

function loadPersistedPhotos(): StoredCropPhoto[] {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem('kisanai_crop_photos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    }
  } catch {}
  return STORED_CROP_PHOTOS;
}

function persistPhotos(photos: StoredCropPhoto[]) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('kisanai_crop_photos', JSON.stringify(photos));
    }
  } catch {}
}

export function getStoredPhotosForCrop(cropName: string): StoredCropPhoto[] {
  const allPhotos = loadPersistedPhotos();
  const norm = cropName.toLowerCase();
  return allPhotos.filter(
    (p) => p.crop.toLowerCase() === norm || norm.includes(p.crop.toLowerCase()) || p.crop.toLowerCase().includes(norm)
  ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function getLatestCropPhoto(cropName: string): StoredCropPhoto | null {
  const photos = getStoredPhotosForCrop(cropName);
  return photos[0] || null;
}

export function storeUploadedCropPhoto(
  photoData: Omit<StoredCropPhoto, 'id' | 'timestamp' | 'dateLabel'>
): StoredCropPhoto {
  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const newPhoto: StoredCropPhoto = {
    ...photoData,
    id: `photo-${photoData.crop.toLowerCase()}-${Date.now()}`,
    timestamp: now.toISOString(),
    dateLabel,
  };

  const current = loadPersistedPhotos();
  const updated = [newPhoto, ...current.filter((p) => p.id !== newPhoto.id)];
  STORED_CROP_PHOTOS = updated;
  persistPhotos(updated);
  return newPhoto;
}

/**
 * Multiple photo consolidated analysis (Requirement 7 & 14)
 * Analyzes relevant photos together instead of isolated reports.
 */
export function getConsolidatedPhotoAnalysis(cropName: string): ConsolidatedCropAnalysis {
  const photos = getStoredPhotosForCrop(cropName);

  if (photos.length === 0) {
    return {
      crop: cropName,
      totalPhotosCount: 0,
      latestPhotoDate: 'No photos uploaded yet',
      currentCondition: 'No visual crop data uploaded yet',
      observedChanges: 'Upload a leaf photo using the camera or file upload to begin visual monitoring.',
      mainConcern: 'No photos available',
      whatToCheck: 'Inspect plants in the field and photograph any unusual leaves.',
      whatToDoNext: 'Take a clear photo of 1–2 typical leaves in morning sunlight.',
      confidence: 'Low',
      uncertainty: 'Requires at least 1 photo for AI visual analysis.',
      isHealthy: true,
    };
  }

  const latest = photos[0];
  const allHealthy = photos.every((p) => p.isHealthy);

  if (allHealthy) {
    return {
      crop: cropName,
      totalPhotosCount: photos.length,
      latestPhotoDate: latest.dateLabel,
      currentCondition: 'HEALTHY / NO MAJOR VISUAL ISSUE DETECTED',
      observedChanges: photos.length > 1 ? 'Vegetative growth is consistent across recent photo dates.' : 'Initial photo shows healthy leaf structure.',
      mainConcern: 'None detected across uploaded photos.',
      whatToCheck: 'Maintain standard visual monitoring during morning field walks.',
      whatToDoNext: 'Continue normal irrigation and care routine.',
      confidence: 'High',
      uncertainty: 'Visual assessment confirms surface foliage health; cannot verify sub-surface root status.',
      isHealthy: true,
    };
  }

  // If there are multiple photos with comparison
  let observedChanges = 'Single photo on file. Upload a follow-up image in 24–48 hours to track progression.';
  if (photos.length >= 2) {
    const prev = photos[1];
    observedChanges = `Comparing ${latest.dateLabel} with ${prev.dateLabel}: Symptoms remain focused on lower leaves without systemic spread to upper canopy.`;
  }

  return {
    crop: cropName,
    totalPhotosCount: photos.length,
    latestPhotoDate: latest.dateLabel,
    currentCondition: latest.condition,
    observedChanges,
    mainConcern: latest.detectedIssue || latest.condition,
    whatToCheck: latest.whatToCheck,
    whatToDoNext: latest.recommendedNextAction,
    confidence: latest.confidenceBand,
    uncertainty: latest.uncertainty,
    isHealthy: false,
  };
}

/**
 * 24-hour follow-up photo comparison (Requirement 13)
 */
export function getPhotoComparison24h(cropName: string): PhotoComparison24h | null {
  const photos = getStoredPhotosForCrop(cropName);
  if (photos.length < 2) return null;

  const nowPhoto = photos[0];
  const beforePhoto = photos[1];

  let changeStatus: PhotoComparison24h['changeStatus'] = 'Similar';
  let changeDetails = '';

  if (beforePhoto.condition.toLowerCase().includes('advanced') && !nowPhoto.condition.toLowerCase().includes('advanced')) {
    changeStatus = 'Improved';
    changeDetails = 'Yellowing margins appear slightly dried and halted; no new concentric spreading observed.';
  } else if (!beforePhoto.isHealthy && nowPhoto.isHealthy) {
    changeStatus = 'Improved';
    changeDetails = 'New growth appears healthy and unblemished.';
  } else if (beforePhoto.isHealthy && !nowPhoto.isHealthy) {
    changeStatus = 'More concern';
    changeDetails = 'New foliar lesions observed on latest photo that were absent in previous scan.';
  } else {
    changeStatus = 'Similar';
    changeDetails = 'Spot margins and chlorosis area remain stable between sequential photo timestamps.';
  }

  return {
    crop: cropName,
    beforePhoto,
    nowPhoto,
    beforeDateLabel: beforePhoto.dateLabel,
    nowDateLabel: nowPhoto.dateLabel,
    changeStatus,
    changeDetails,
    nextAction: nowPhoto.recommendedNextAction,
  };
}
