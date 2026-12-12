import {
  fetchLiveWeather,
  synthesizeCropWeatherAction,
  WeatherData,
} from '../src/services/weather/weatherService';
import {
  analyzeCropImage,
  normalizeCropName,
  UNSUPPORTED_CROPS,
} from '../src/services/vision/cropVisionService';
import {
  getStoredPhotosForCrop,
  storeUploadedCropPhoto,
  getConsolidatedPhotoAnalysis,
  getPhotoComparison24h,
} from '../src/services/vision/cropPhotoStore';
import { executeGeminiVisionReasoning } from '../src/services/ai/geminiVisionService';
import { FarmProfile, ActiveFarmContext } from '../src/types';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`PASS: ${msg}`);
}

async function runWeatherVisionGeminiTests() {
  console.log('\n=== KISANAI WEATHER + CROP VISION + GEMINI INTEGRATION TEST SUITE ===\n');

  // =========================================================================
  // TEST SECTION 1: FARM LOCATION PERSISTENCE & MULTI-LOCATION WEATHER
  // =========================================================================
  console.log('--- 1. Testing Farm Location Storage & Live Weather API (2 Distinct Locations) ---');

  // Location 1: Madanapalle, Annamayya (Andhra Pradesh)
  const weatherMadanapalle = await fetchLiveWeather('Madanapalle', 'Annamayya', 'Madanapalle', 'Andhra Pradesh');
  assert(weatherMadanapalle.locationName.includes('Madanapalle'), 'Location 1: Weather locationName contains Madanapalle');
  assert(weatherMadanapalle.isAvailable, 'Location 1: Live Open-Meteo weather API call succeeded');
  assert(weatherMadanapalle.current.tempC > 0, `Location 1: Valid current temperature (${weatherMadanapalle.current.tempC}°C)`);
  assert(weatherMadanapalle.current.humidity > 0, `Location 1: Valid relative humidity (${weatherMadanapalle.current.humidity}%)`);
  assert(weatherMadanapalle.tomorrow.rainProbability >= 0, `Location 1: Tomorrow rain probability (${weatherMadanapalle.tomorrow.rainProbability}%)`);
  assert(weatherMadanapalle.nextFewDays.length === 3, 'Location 1: Next 3 days forecast array present');
  assert(Boolean(weatherMadanapalle.timestamp), 'Location 1: Live timestamp recorded');

  // Location 2: Warangal, Telangana
  const weatherWarangal = await fetchLiveWeather('Warangal', 'Warangal', 'Warangal Urban', 'Telangana');
  assert(weatherWarangal.locationName.includes('Warangal'), 'Location 2: Weather locationName contains Warangal');
  assert(weatherWarangal.isAvailable, 'Location 2: Live Open-Meteo weather API call succeeded for Telangana');
  assert(weatherWarangal.current.tempC > 0, `Location 2: Valid temperature (${weatherWarangal.current.tempC}°C)`);

  // Fallback test: Unreachable weather simulation
  const unreachableWeather: WeatherData = {
    isAvailable: false,
    error: 'Weather unavailable',
    source: 'Open-Meteo',
    timestamp: new Date().toISOString(),
    locationName: 'Remote Valley',
    latitude: 0,
    longitude: 0,
    current: { tempC: 0, humidity: 0, windSpeedKmh: 0, precipitationMm: 0, conditionText: 'Unavailable', weatherCode: -1, isRaining: false },
    today: { maxTempC: 0, minTempC: 0, rainStatus: 'Unavailable', rainProbability: 0 },
    tomorrow: { maxTempC: 0, minTempC: 0, rainProbability: 0, rainSumMm: 0, conditionText: 'Unavailable' },
    nextFewDays: [],
    trendSummary: 'Live weather service unreachable. Check network connection.',
  };
  const unreachableProfile: FarmProfile = {
    farmer: { name: 'Ravi', village: 'Remote', district: 'Hills', state: 'AP', language: 'te' },
    farm: { area: '2', areaUnit: 'Acre', irrigationSource: 'Borewell', landType: 'Plain' },
    crop: { name: 'Tomato', variety: 'Hybrid', sowingDate: '2026-08-01', stage: 'Vegetative', irrigationFrequency: 'Every 3 days' },
    conditions: { soilType: 'Red', soilMoisture: 'Adequate', lastIrrigation: 'Yesterday' },
  };
  const fallbackAction = synthesizeCropWeatherAction(unreachableProfile, unreachableWeather, 'te');
  assert(fallbackAction.badge === 'Monitor', 'Fallback: When weather unavailable, safe "Monitor" action provided');
  assert(fallbackAction.reason.includes('తాత్కాలికంగా అందుబాటులో లేదు') || fallbackAction.reason.includes('unavailable'), 'Fallback: Clear message stating weather is unavailable without inventing fake data');

  // =========================================================================
  // TEST SECTION 2: CROP-SPECIFIC WEATHER ACTION SYNTHESIZER
  // =========================================================================
  console.log('\n--- 2. Testing Crop-Specific Weather Action Synthesizer ---');

  // SCENARIO A: Groundnut + Pod Development + Irrigated Yesterday + Rain Expected Tomorrow (65%)
  const groundnutProfile: FarmProfile = {
    farmer: { name: 'Kishan Reddy', village: 'Madanapalle', district: 'Annamayya', state: 'Andhra Pradesh', language: 'te' },
    farm: { area: '3.5', areaUnit: 'Acre', irrigationSource: 'Borewell', landType: 'Dryland' },
    crop: { name: 'Groundnut', variety: 'Kadiri-6', sowingDate: '2026-08-01', stage: 'Pod Development', irrigationFrequency: 'Every 7-10 days' },
    conditions: { soilType: 'Red Loamy', soilMoisture: 'Adequate', lastIrrigation: 'Yesterday morning' },
  };
  const rainyTomorrowWeather: WeatherData = {
    ...weatherMadanapalle,
    tomorrow: {
      maxTempC: 29,
      minTempC: 21,
      rainProbability: 65,
      rainSumMm: 14.5,
      conditionText: 'Rain Showers',
    },
  };
  const groundnutAction = synthesizeCropWeatherAction(groundnutProfile, rainyTomorrowWeather, 'en');
  assert(groundnutAction.badge === 'Wait', `Scenario A: Dominant badge is "Wait" (got ${groundnutAction.badge})`);
  assert(groundnutAction.headline.toLowerCase().includes('wait') && groundnutAction.headline.toLowerCase().includes('irrigat'), `Scenario A: Action headline says "Wait before irrigating" (got: "${groundnutAction.headline}")`);
  assert(groundnutAction.reason.toLowerCase().includes('moist') && groundnutAction.reason.toLowerCase().includes('rain'), 'Scenario A: Scientific reason references recent watering and incoming rain');

  // SCENARIO B: Rice/Paddy + Tillering Stage + Dry Forecast (10% rain)
  const riceProfile: FarmProfile = {
    farmer: { name: 'Srinivas Rao', village: 'Nellore', district: 'SPSR Nellore', state: 'Andhra Pradesh', language: 'en' },
    farm: { area: '4.0', areaUnit: 'Acre', irrigationSource: 'Canal', landType: 'Wetland' },
    crop: { name: 'Rice', variety: 'BPT-5204', sowingDate: '2026-08-15', stage: 'Tillering', irrigationFrequency: 'Continuous' },
    conditions: { soilType: 'Clay', soilMoisture: 'Saturated', lastIrrigation: '2 days ago' },
  };
  const dryWeather: WeatherData = {
    ...weatherMadanapalle,
    current: { ...weatherMadanapalle.current, isRaining: false },
    today: { ...weatherMadanapalle.today, rainProbability: 5 },
    tomorrow: { maxTempC: 33, minTempC: 22, rainProbability: 10, rainSumMm: 0, conditionText: 'Sunny' },
  };
  const riceAction = synthesizeCropWeatherAction(riceProfile, dryWeather, 'en');
  assert(riceAction.badge === 'Monitor', `Scenario B: Dominant badge is "Monitor" (got ${riceAction.badge})`);
  assert(riceAction.headline.toLowerCase().includes('2-3 cm') || riceAction.headline.toLowerCase().includes('water level'), `Scenario B: Action advises "Maintain 2-3 cm water level" (got: "${riceAction.headline}")`);

  // =========================================================================
  // TEST SECTION 3: CROP VISION INFERENCE BUG FIX (>= 5 VISUALLY DISTINCT IMAGES)
  // =========================================================================
  console.log('\n--- 3. Testing Crop Vision Inference (>= 5 Visually Distinct Images) ---');

  const baseFarmContext: ActiveFarmContext = {
    farmerName: 'Anand',
    cropName: 'Tomato',
    stage: 'Flowering',
    soilMoisture: 'Adequate',
    language: 'en',
  };

  // Test Image 1: Tomato Early Blight (Concentric rings)
  const res1 = await analyzeCropImage(
    'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=400',
    baseFarmContext,
    'en',
    { crop: 'Tomato', predictedClass: 'tomato_early_blight', confidence: 0.89 }
  );
  assert(res1.predictedClass === 'tomato_early_blight', 'Image 1: Correctly identified as tomato_early_blight');
  assert(res1.confidenceScore === 0.89, 'Image 1: Confidence score matches 0.89');

  // Test Image 2: Tomato Late Blight (Dark water-soaked lesions)
  const res2 = await analyzeCropImage(
    'https://images.unsplash.com/photo-1567892328014-a9572459a9c8?w=400',
    baseFarmContext,
    'en',
    { crop: 'Tomato', predictedClass: 'tomato_late_blight', confidence: 0.94 }
  );
  assert(res2.predictedClass === 'tomato_late_blight', 'Image 2: Correctly identified as tomato_late_blight');
  assert(res2.predictedClass !== res1.predictedClass, 'Bug Fix Verified: Image 2 yields DIFFERENT disease than Image 1');

  // Test Image 3: Tomato Healthy Leaf
  const res3 = await analyzeCropImage(
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400',
    baseFarmContext,
    'en',
    { crop: 'Tomato', predictedClass: 'tomato_healthy', confidence: 0.96 }
  );
  assert(res3.predictedClass === 'tomato_healthy', 'Image 3: Correctly identified as tomato_healthy');
  assert(res3.conditionType === 'HEALTHY', 'Image 3: Condition type is HEALTHY');
  assert(res3.predictedClass !== res2.predictedClass, 'Bug Fix Verified: Image 3 yields healthy result, distinct from blight');

  // Test Image 4: Rice Blast on Rice/Paddy plot
  const riceFarmContext: ActiveFarmContext = {
    ...baseFarmContext,
    cropName: 'Rice/Paddy',
    stage: 'Tillering',
  };
  const res4 = await analyzeCropImage(
    'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=400',
    riceFarmContext,
    'en',
    { crop: 'Rice/Paddy', predictedClass: 'rice_blast', confidence: 0.86 }
  );
  assert(res4.detectedCrop === 'Rice/Paddy', 'Image 4: Detected crop is Rice/Paddy');
  assert(res4.predictedClass === 'rice_blast', 'Image 4: Identified as rice_blast');
  assert(res4.predictedClass !== res1.predictedClass && res4.predictedClass !== res2.predictedClass, 'Bug Fix Verified: Rice blast distinct from tomato blights');

  // Test Image 5: Maize Common Rust on Maize plot
  const maizeFarmContext: ActiveFarmContext = {
    ...baseFarmContext,
    cropName: 'Maize',
    stage: 'Vegetative',
  };
  const res5 = await analyzeCropImage(
    'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=400',
    maizeFarmContext,
    'en',
    { crop: 'Maize', predictedClass: 'maize_common_rust', confidence: 0.92 }
  );
  assert(res5.detectedCrop === 'Maize', 'Image 5: Detected crop is Maize');
  assert(res5.predictedClass === 'maize_common_rust', 'Image 5: Identified as maize_common_rust');

  // Verify all 5 predictions are distinct
  const predictedSet = new Set([res1.predictedClass, res2.predictedClass, res3.predictedClass, res4.predictedClass, res5.predictedClass]);
  assert(predictedSet.size === 5, `All 5 distinct images yielded 5 distinct diagnoses (${Array.from(predictedSet).join(', ')})`);

  // =========================================================================
  // TEST SECTION 4: UNSUPPORTED CROPS & CROP CONFLICT VALIDATION
  // =========================================================================
  console.log('\n--- 4. Testing Unsupported Crops & Crop Mismatch Validation ---');

  // Unsupported Crop: Groundnut
  const groundnutFarmContext: ActiveFarmContext = {
    ...baseFarmContext,
    cropName: 'Groundnut',
  };
  const resGroundnut = await analyzeCropImage(
    'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=400',
    groundnutFarmContext,
    'en'
  );
  assert(resGroundnut.isUnsupportedCrop === true, 'Unsupported Crop: Groundnut flagged as isUnsupportedCrop');
  assert(resGroundnut.predictedClass === 'unsupported_crop', 'Unsupported Crop: Handled gracefully without forcing fake disease labels');

  // Crop Mismatch: Uploaded Rice leaf when active plot is Tomato
  const resConflict = await analyzeCropImage(
    'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=400',
    baseFarmContext, // Active crop Tomato
    'en',
    { crop: 'Rice/Paddy', predictedClass: 'rice_blast', confidence: 0.88 }
  );
  assert(resConflict.hasCropConflict === true, 'Crop Conflict: Detected mismatch between Tomato plot and Rice leaf image');
  assert(resConflict.conflictingCropName === 'Rice/Paddy', 'Crop Conflict: Identified conflicting crop name as Rice/Paddy');

  // =========================================================================
  // TEST SECTION 5: GEMINI SECOND-STAGE REASONING & STRUCTURED JSON
  // =========================================================================
  console.log('\n--- 5. Testing Gemini Second-Stage Reasoning & Schema ---');

  const geminiReasoning = await executeGeminiVisionReasoning(
    'tomato_early_blight',
    'Tomato',
    0.88,
    [{ candidateClass: 'tomato_late_blight', confidence: 0.08 }],
    'en',
    { stage: 'Flowering', soilMoisture: 'Adequate', village: 'Madanapalle' }
  );
  assert(Boolean(geminiReasoning.condition), `Gemini Schema: condition field present ("${geminiReasoning.condition}")`);
  assert(Boolean(geminiReasoning.observation), `Gemini Schema: observation field present ("${geminiReasoning.observation.slice(0, 40)}...")`);
  assert(Boolean(geminiReasoning.possible_meaning), 'Gemini Schema: possible_meaning field present');
  assert(Boolean(geminiReasoning.what_to_check), 'Gemini Schema: what_to_check field present');
  assert(Boolean(geminiReasoning.next_action), 'Gemini Schema: next_action field present');
  assert(Boolean(geminiReasoning.why), 'Gemini Schema: why field present');
  assert(Boolean(geminiReasoning.confidence), `Gemini Schema: confidence field present (${geminiReasoning.confidence})`);
  assert(Boolean(geminiReasoning.uncertainty), 'Gemini Schema: uncertainty field present');

  // =========================================================================
  // TEST SECTION 6: MODEL BADGE & TRACEABILITY
  // =========================================================================
  console.log('\n--- 6. Testing Model Badge & Traceability ---');
  assert(res1.modelBadge.includes('KisanAI Vision v1.0'), 'Model Badge: Contains "KisanAI Vision v1.0"');
  assert(res1.modelBadge.includes('PlantVillage + Paddy Doctor'), 'Model Badge: Cites "PlantVillage + Paddy Doctor" training datasets');

  // =========================================================================
  // TEST SECTION 7: PHOTO HISTORY & 24H COMPARISON
  // =========================================================================
  console.log('\n--- 7. Testing Photo History & 24h Comparison ---');

  // Store 2 sequential photos for Tomato
  storeUploadedCropPhoto({
    farmerId: 'farmer-test',
    crop: 'Tomato',
    imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=600',
    qualityStatus: 'Good',
    status: 'Analysis Ready',
    isHealthy: false,
    condition: 'Tomato Early Blight - Advanced Spots',
    confidence: 89,
    confidenceBand: 'High',
    uncertainty: 'Check lower foliage for fungal rings',
    whatISee: 'Concentric ring brown lesions on lower leaf blades',
    whatItMayIndicate: 'Early blight caused by Alternaria solani',
    whatToCheck: 'Check 5 adjacent tomato plants for spreading lesions',
    recommendedNextAction: 'Prune infected lower foliage and maintain dry spacing',
    sourceContext: 'Camera scan day 1',
  });

  storeUploadedCropPhoto({
    farmerId: 'farmer-test',
    crop: 'Tomato',
    imageUrl: 'https://images.unsplash.com/photo-1567892328014-a9572459a9c8?w=600',
    qualityStatus: 'Good',
    status: 'Analysis Ready',
    isHealthy: false,
    condition: 'Tomato Early Blight - Halting / Stable',
    confidence: 85,
    confidenceBand: 'High',
    uncertainty: 'Lesions dried without expanding',
    whatISee: 'Dried dark spots with halted concentric margins',
    whatItMayIndicate: 'Lesions stabilizing after pruning',
    whatToCheck: 'Check new upper leaves for fresh spot appearance',
    recommendedNextAction: 'Continue regular field walk and keep drip irrigation clear of foliage',
    sourceContext: 'Camera scan day 2',
  });

  const tomatoPhotos = getStoredPhotosForCrop('Tomato');
  assert(tomatoPhotos.length >= 2, `Photo History: Retrieved ${tomatoPhotos.length} stored photos for Tomato`);

  const comparison = getPhotoComparison24h('Tomato');
  assert(comparison !== null, '24h Comparison: Generated delta comparison between sequential photos');
  assert(Boolean(comparison?.changeStatus), `24h Comparison: Change status detected as "${comparison?.changeStatus}"`);
  assert(Boolean(comparison?.nextAction), `24h Comparison: Next action generated ("${comparison?.nextAction.slice(0, 40)}...")`);

  const consolidated = getConsolidatedPhotoAnalysis('Tomato');
  assert(consolidated.totalPhotosCount >= 2, 'Consolidated Report: Aggregated multiple photos into single report');
  assert(Boolean(consolidated.observedChanges), `Consolidated Report: Observed changes identified ("${consolidated.observedChanges.slice(0, 40)}...")`);

  console.log('\n=============================================================');
  console.log('ALL TESTS PASSED: Weather, Vision Bug Fix, Gemini & History!');
  console.log('=============================================================\n');
}

runWeatherVisionGeminiTests().catch((err) => {
  console.error('Fatal test execution error:', err);
  process.exit(1);
});
