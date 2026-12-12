import { getPlansForCrop } from '../src/services/insurance/insuranceService';
import { FarmProfile } from '../src/types';

const mockProfile: FarmProfile = {
  farmer: {
    name: 'Ravi',
    village: 'Madanapalle',
    district: 'Annamayya',
    state: 'Andhra Pradesh',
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

console.log('--- TEST 1: GROUNDNUT ACTIVE CROP ---');
const groundnutResult = getPlansForCrop('Groundnut', mockProfile);
console.log('Detected Crop:', groundnutResult.detectedCrop);
console.log('Recommended Plan:', groundnutResult.recommendedPlan.name);
console.log('Recommended Monthly:', groundnutResult.recommendedPlan.formattedMonthly);
console.log('Recommended Total:', groundnutResult.recommendedPlan.formattedTotal);
console.log('Recommended Coverage:', groundnutResult.recommendedPlan.formattedCoverage);
console.log('Other Plans Count:', groundnutResult.otherPlans.length);
groundnutResult.otherPlans.forEach(p => console.log(' - Other Plan:', p.name, '| Crops:', p.suitableCrops.join(', ')));

// Verification checks for Groundnut
const hasRiceInGroundnut = [groundnutResult.recommendedPlan, ...groundnutResult.otherPlans].some(p =>
  p.name.toLowerCase().includes('rice') || p.name.toLowerCase().includes('paddy')
);
if (hasRiceInGroundnut) {
  console.error('FAIL: Found Rice plan in Groundnut results!');
  process.exit(1);
} else {
  console.log('PASS: No Rice plans in Groundnut results.');
}

console.log('\n--- TEST 2: SWITCH TO RICE ---');
const riceResult = getPlansForCrop('Rice', mockProfile);
console.log('Detected Crop:', riceResult.detectedCrop);
console.log('Recommended Plan:', riceResult.recommendedPlan.name);
console.log('Recommended Monthly:', riceResult.recommendedPlan.formattedMonthly);
console.log('Recommended Total:', riceResult.recommendedPlan.formattedTotal);
console.log('Recommended Coverage:', riceResult.recommendedPlan.formattedCoverage);
console.log('Other Plans Count:', riceResult.otherPlans.length);
riceResult.otherPlans.forEach(p => console.log(' - Other Plan:', p.name, '| Crops:', p.suitableCrops.join(', ')));

// Verification checks for Rice
const hasGroundnutInRice = [riceResult.recommendedPlan, ...riceResult.otherPlans].some(p =>
  p.name.toLowerCase().includes('groundnut')
);
if (hasGroundnutInRice) {
  console.error('FAIL: Found Groundnut plan in Rice results!');
  process.exit(1);
} else {
  console.log('PASS: No Groundnut plans in Rice results.');
}

console.log('\n--- TEST 3: DYNAMIC CONFIGURABLE VALUES ---');
const profile1Acre = { ...mockProfile, farm: { ...mockProfile.farm, area: '1.0' } };
const res1 = getPlansForCrop('Groundnut', profile1Acre);
const profile5Acre = { ...mockProfile, farm: { ...mockProfile.farm, area: '5.0' } };
const res5 = getPlansForCrop('Groundnut', profile5Acre);

console.log('1 Acre Coverage:', res1.recommendedPlan.formattedCoverage, '| Monthly:', res1.recommendedPlan.formattedMonthly);
console.log('5 Acre Coverage:', res5.recommendedPlan.formattedCoverage, '| Monthly:', res5.recommendedPlan.formattedMonthly);

if (res1.recommendedPlan.coverageAmount !== res5.recommendedPlan.coverageAmount && res1.recommendedPlan.monthlyPremium !== 2500) {
  console.log('PASS: Values are dynamically calculated and not hardcoded to ₹2,500!');
} else {
  console.error('FAIL: Dynamic calculation failed!');
  process.exit(1);
}

console.log('\nALL INSURANCE TESTS PASSED SUCCESSFULLY! ✓');
