import { CropObservation, CropComparisonResult, ComparisonStatus } from '../../types';

// High-quality agricultural leaf photos for reliable offline/demo testing
export const SAMPLE_CROP_IMAGES = {
  // Tomato leaf with visible chlorosis / early blight spots
  leafInitial:
    'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a4a?auto=format&fit=crop&w=800&q=80',
  // Follow-up leaf with dried lesion margins, healthier green canopy
  leafImproving:
    'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=800&q=80',
  // Follow-up leaf with stable containment
  leafStable:
    'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a4a?auto=format&fit=crop&w=800&q=80',
  // Follow-up leaf with expanded yellowing
  leafWorsening:
    'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=800&q=80',
};

// Initial default observation (e.g. captured 2 days ago)
export const createInitialDemoObservation = (cropName = 'Tomato'): CropObservation => ({
  id: 'obs-prev-001',
  timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
  timeLabel: '2 days ago',
  imageUrl: SAMPLE_CROP_IMAGES.leafInitial,
  crop: cropName,
  condition: 'Possible early-stage fungal stress',
  confidence: 81,
  severity: 'Moderate',
  symptoms: [
    'Yellowing on lower leaves',
    'Small irregular spots with dark halos',
    'Localized discoloration along vein margins',
  ],
  nextStep: 'Inspect nearby plants and monitor leaf moisture. Upload follow-up image in 48 hours.',
  whyMatters:
    'Lower-leaf stress during flowering can reduce photosynthesis and trigger flower drops if fungal spores spread under morning humidity.',
  annotationBox: {
    x: 28,
    y: 35,
    width: 44,
    height: 38,
    label: 'Visible Stress (81%)',
  },
});

export interface DemoScenario {
  id: 'improving' | 'stable' | 'worsening';
  title: string;
  badge: string;
  status: ComparisonStatus;
  imageUrl: string;
  confidence: number;
  severity: 'Low' | 'Moderate' | 'High';
  condition: string;
  symptoms: string[];
  nextStep: string;
  whyMatters: string;
  comparison: CropComparisonResult;
}

export const DEMO_SCENARIOS: Record<'improving' | 'stable' | 'worsening', DemoScenario> = {
  improving: {
    id: 'improving',
    title: 'Demo A: Improving (Treatment Working)',
    badge: 'Condition Improving',
    status: 'improving',
    imageUrl: SAMPLE_CROP_IMAGES.leafImproving,
    confidence: 86,
    severity: 'Low',
    condition: 'Visible stress receding · Healthy new growth',
    symptoms: [
      'Leaf yellowing noticeably reduced',
      'Spot margins dried and localized',
      'No new lesions observed on upper canopy',
    ],
    nextStep: 'Maintain regular watering schedule. No additional spray required today.',
    whyMatters:
      'Lesion borders have dried out and healthy green leaf area has stabilized. Flower clusters remain protected.',
    comparison: {
      status: 'improving',
      headline: 'CONDITION IMPROVING',
      summary:
        'Your latest observation appears visibly healthier than the previous one. Yellowing area decreased from High to Low, and spot expansion has halted.',
      metrics: [
        { name: 'Lower-Leaf Yellowing', previousLevel: 'High', todayLevel: 'Low' },
        { name: 'Spot Perimeter Spread', previousLevel: 'Moderate', todayLevel: 'Low' },
        { name: 'Canopy Vitality', previousLevel: 'Moderate', todayLevel: 'High' },
      ],
      nextStep: 'Continue monitoring without chemical intervention. Re-check in 3 days.',
    },
  },

  stable: {
    id: 'stable',
    title: 'Demo B: Stable (Contained)',
    badge: 'Condition Stable',
    status: 'stable',
    imageUrl: SAMPLE_CROP_IMAGES.leafStable,
    confidence: 79,
    severity: 'Moderate',
    condition: 'Leaf symptoms contained · Constant footprint',
    symptoms: [
      'Yellowing pattern unchanged',
      'Spot count stationary',
      'Upper leaves remain clear',
    ],
    nextStep: 'Continue morning inspection. Ensure furrow irrigation does not splash lower foliage.',
    whyMatters:
      'The stress has not spread, but humidity remains a risk factor. Monitoring ensures rapid response if rain accelerates fungal growth.',
    comparison: {
      status: 'stable',
      headline: 'CONDITION STABLE',
      summary:
        'Symptoms remain contained within the previous boundary. No significant improvement or worsening detected over the last 48 hours.',
      metrics: [
        { name: 'Lower-Leaf Yellowing', previousLevel: 'Moderate', todayLevel: 'Moderate' },
        { name: 'Spot Perimeter Spread', previousLevel: 'Moderate', todayLevel: 'Moderate' },
        { name: 'Canopy Vitality', previousLevel: 'Moderate', todayLevel: 'Moderate' },
      ],
      nextStep: 'Avoid over-irrigation. Re-evaluate if moisture spikes after rain.',
    },
  },

  worsening: {
    id: 'worsening',
    title: 'Demo C: Worsening (Spreading)',
    badge: 'Condition Worsening',
    status: 'worsening',
    imageUrl: SAMPLE_CROP_IMAGES.leafWorsening,
    confidence: 84,
    severity: 'High',
    condition: 'Expanding yellowing · Upward spread detected',
    symptoms: [
      'Yellowing expanded to mid-tier leaves',
      'Target-ring concentric spots coalescing',
      'Edge browning visible on leaf tips',
    ],
    nextStep:
      'Immediate action recommended. Apply protective spray and inspect drainage immediately.',
    whyMatters:
      'Leaf spot stress is migrating from base leaves toward flowering stems. Without intervention, harvest yield loss can occur.',
    comparison: {
      status: 'worsening',
      headline: 'CONDITION WORSENING',
      summary:
        'Visible signs have intensified since your previous observation. Yellowing and spot count have both increased.',
      metrics: [
        { name: 'Lower-Leaf Yellowing', previousLevel: 'Moderate', todayLevel: 'High' },
        { name: 'Spot Perimeter Spread', previousLevel: 'Low', todayLevel: 'High' },
        { name: 'Canopy Vitality', previousLevel: 'Moderate', todayLevel: 'Low' },
      ],
      nextStep:
        'Prioritize today\'s "DO NOW" spray plan before humidity increases. Consult your local agriculture extension officer if spread continues.',
    },
  },
};

export const CROP_PHOTO_TIPS = [
  'Natural daylight: Best early morning or late afternoon to avoid harsh shadows.',
  'Sharp focus: Tap on the affected spot or leaf edge before taking the photo.',
  'Clear background: Place your hand or clean paper behind the leaf for contrast.',
  'Close up: Frame 1–2 leaves rather than the entire distant tree.',
];
