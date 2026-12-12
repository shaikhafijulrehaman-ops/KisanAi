import { getCropSpecificDecisions } from '../src/services/ai/cropSpecificDecisions';
import { resolveFarmWorkQuestion, getFarmWorkForCrop } from '../src/services/memory/farmWorkService';
import { getStoredPhotosForCrop, getConsolidatedPhotoAnalysis, getPhotoComparison24h } from '../src/services/vision/cropPhotoStore';
import { FarmProfile } from '../src/types';

const mockProfileGroundnut: FarmProfile = {
  farmer: {
    name: 'వెంకటేశ్వర్లు',
    village: 'మదనపల్లె',
    district: 'అన్నమయ్య',
    state: 'ఆంధ్రప్రదేశ్',
    language: 'te',
  },
  farm: {
    area: '3.5',
    areaUnit: 'Acre',
    irrigationSource: 'Borewell',
    landType: 'Dryland/Open',
  },
  crop: {
    name: 'Groundnut',
    variety: 'Kadiri-6',
    sowingDate: '2026-08-01',
    stage: 'Pod Development',
    irrigationFrequency: 'Every 7-10 days',
  },
  conditions: {
    soilType: 'Red Loamy',
    soilMoisture: 'Adequate',
    lastIrrigation: 'Yesterday morning',
  },
};

const mockProfileRice: FarmProfile = {
  ...mockProfileGroundnut,
  crop: {
    name: 'Rice',
    variety: 'BPT-5204',
    sowingDate: '2026-08-10',
    stage: 'Active Tillering',
    irrigationFrequency: 'Continuous shallow ponding',
  },
};

console.log('=== TEST 1: CROP-SPECIFIC ACTIONS (GROUNDNUT VS RICE) ===');
const gnDecisions = getCropSpecificDecisions(mockProfileGroundnut, 'te');
console.log('Groundnut DO NOW:', gnDecisions.doNowAction.what);
console.log('Groundnut DO NOW WHY:', gnDecisions.doNowAction.why);
console.log('Groundnut DO NOW NEXT:', gnDecisions.doNowAction.next);

if (!gnDecisions.doNowAction.what.includes('వేరుశనగ') && !gnDecisions.doNowAction.what.toLowerCase().includes('groundnut')) {
  console.error('FAIL: Groundnut DO NOW is not crop-specific!');
  process.exit(1);
}

const riceDecisions = getCropSpecificDecisions(mockProfileRice, 'te');
console.log('Rice DO NOW:', riceDecisions.doNowAction.what);
if (!riceDecisions.doNowAction.what.includes('వరి') && !riceDecisions.doNowAction.what.toLowerCase().includes('rice') && !riceDecisions.doNowAction.what.toLowerCase().includes('paddy')) {
  console.error('FAIL: Rice DO NOW is not crop-specific!');
  process.exit(1);
}
console.log('PASS: Groundnut and Rice have strictly distinct, crop-specific decisions!');

console.log('\n=== TEST 2: WHAT / WHY / NEXT FORMAT ===');
const categories = Object.values(gnDecisions.categories);
for (const cat of categories) {
  if (!cat.what || !cat.why || !cat.next) {
    console.error(`FAIL: Category ${cat.category} missing what/why/next!`);
    process.exit(1);
  }
}
console.log(`PASS: All ${categories.length} categories have concise WHAT, WHY, and NEXT fields!`);

console.log('\n=== TEST 3: FARM WORK MEMORY QUESTIONS ===');
const qIrrigation = resolveFarmWorkQuestion('నేను చివరిసారి ఎప్పుడు నీళ్లు పెట్టాను?', 'Groundnut', 'te');
console.log('Q: చివరిసారి నీళ్లు ఎప్పుడు? ->', qIrrigation.answerText);
if (!qIrrigation.isFarmWorkQuery || !qIrrigation.answerText.includes('నిన్న ఉదయం')) {
  console.error('FAIL: Irrigation query failed!');
  process.exit(1);
}

const qPlough = resolveFarmWorkQuestion('ఈ పొలాన్ని ఎప్పుడు దున్నాను?', 'Groundnut', 'te');
console.log('Q: పొలం ఎప్పుడు దున్నాను? ->', qPlough.answerText);
if (!qPlough.isFarmWorkQuery || !qPlough.answerText.includes('20 జూలై')) {
  console.error('FAIL: Ploughing query failed!');
  process.exit(1);
}

const qSow = resolveFarmWorkQuestion('విత్తనాలు ఎప్పుడు వేశాను?', 'Groundnut', 'te');
console.log('Q: విత్తనాలు ఎప్పుడు వేశాను? ->', qSow.answerText);
if (!qSow.isFarmWorkQuery || !qSow.answerText.includes('01 ఆగస్టు')) {
  console.error('FAIL: Sowing query failed!');
  process.exit(1);
}

const qCount = resolveFarmWorkQuestion('నేను ఇప్పటివరకు ఎన్ని సార్లు నీళ్లు పెట్టాను?', 'Groundnut', 'te');
console.log('Q: ఎన్ని సార్లు నీళ్లు పెట్టాను? ->', qCount.answerText);
if (!qCount.isFarmWorkQuery || !qCount.answerText.includes('సార్లు')) {
  console.error('FAIL: Count query failed!');
  process.exit(1);
}
console.log('PASS: All farm work questions resolved accurately without guessing!');

console.log('\n=== TEST 4: CROP PHOTO MEMORY & 24H COMPARISON ===');
const gnPhotos = getStoredPhotosForCrop('Groundnut');
console.log(`Stored Groundnut photos: ${gnPhotos.length}`);
if (gnPhotos.length < 2) {
  console.error('FAIL: Need at least 2 photos for Groundnut history!');
  process.exit(1);
}

const consolidated = getConsolidatedPhotoAnalysis('Groundnut');
console.log('Consolidated condition:', consolidated.currentCondition);
console.log('Consolidated next action:', consolidated.whatToDoNext);

const comparison = getPhotoComparison24h('Groundnut');
console.log('Comparison change status:', comparison?.changeStatus);
console.log('Comparison details:', comparison?.changeDetails);
if (!comparison) {
  console.error('FAIL: 24h photo comparison returned null!');
  process.exit(1);
}
console.log('PASS: Multi-photo consolidated analysis and 24h comparison working perfectly!');

console.log('\nALL REFINEMENT TESTS PASSED! ✓');
