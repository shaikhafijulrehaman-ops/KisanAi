import {
  evaluateFertilizerSuggestion,
  VERIFIED_FERTILIZER_POP_DATABASE,
} from '../src/services/fertilizer/fertilizerService';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`PASS: ${msg}`);
}

function runFertilizerTests() {
  console.log('\n=== KISANAI CONTEXT-BASED FERTILIZER SUGGESTION TEST SUITE ===\n');

  // =========================================================================
  // TEST 1: REJECTION OF NON-NUTRIENT CONDITIONS (PESTS, FUNGAL, BACTERIAL)
  // =========================================================================
  console.log('--- 1. Testing Non-Nutrient Condition Rejection (Zero False Fertilizer Advice) ---');

  // 1a: Fungal Disease - Rice Blast
  const blastResult = evaluateFertilizerSuggestion({
    cropName: 'Rice/Paddy',
    stage: 'Tillering',
    condition: 'Rice Blast',
    symptoms: ['Spindle-shaped lesions with ash-grey centers on leaves'],
    farmAcreage: 2.0,
  });
  assert(blastResult.isRelevant === false, 'Test 1a: Fungal Rice Blast does NOT trigger fertilizer suggestion');
  assert(blastResult.message?.includes('pathogen') || blastResult.message?.includes('pest') || blastResult.message?.includes('evidence'), 'Test 1a: Clear message indicating pathogen infection takes priority');

  // 1b: Fungal Disease - Tomato Early Blight
  const earlyBlightResult = evaluateFertilizerSuggestion({
    cropName: 'Tomato',
    stage: 'Flowering',
    condition: 'Tomato Early Blight',
    symptoms: ['Dark concentric brown rings on lower leaves'],
    farmAcreage: 1.5,
  });
  assert(earlyBlightResult.isRelevant === false, 'Test 1b: Tomato Early Blight does NOT trigger fertilizer suggestion');

  // 1c: Bacterial Disease - Rice Bacterial Leaf Blight
  const blbResult = evaluateFertilizerSuggestion({
    cropName: 'Rice/Paddy',
    stage: 'Active Tillering',
    condition: 'Bacterial Leaf Blight',
    symptoms: ['Wavy longitudinal yellow lesions along leaf margins with bacterial ooze'],
    farmAcreage: 3.0,
  });
  assert(blbResult.isRelevant === false, 'Test 1c: Bacterial Leaf Blight does NOT trigger fertilizer suggestion');

  // 1d: Insect Pest - Rice Stem Borer / Dead Heart
  const stemBorerResult = evaluateFertilizerSuggestion({
    cropName: 'Rice/Paddy',
    stage: 'Tillering',
    condition: 'Stem Borer (Dead Heart)',
    symptoms: ['Central tiller dried and easily pulled out, bore holes at base'],
    farmAcreage: 2.5,
  });
  assert(stemBorerResult.isRelevant === false, 'Test 1d: Insect Pest (Stem Borer) does NOT trigger fertilizer suggestion');

  // 1e: Insect Pest - Rice Hispa
  const hispaResult = evaluateFertilizerSuggestion({
    cropName: 'Rice/Paddy',
    stage: 'Tillering',
    condition: 'Rice Hispa',
    symptoms: ['Parallel white epidermal feeding streaks on leaf blades'],
    farmAcreage: 2.0,
  });
  assert(hispaResult.isRelevant === false, 'Test 1e: Insect Pest (Hispa) does NOT trigger fertilizer suggestion');

  // =========================================================================
  // TEST 2: NUTRIENT DEFICIENCY MATCHING
  // =========================================================================
  console.log('\n--- 2. Testing Nutrient Deficiency Matching ---');

  // 2a: Nitrogen Deficiency in Rice
  const riceNResult = evaluateFertilizerSuggestion({
    cropName: 'Rice/Paddy',
    stage: 'Tillering',
    condition: 'Possible Nitrogen deficiency',
    symptoms: ['Uniform pale yellowing starting from tips of older lower leaves', 'stunted tillering'],
    farmAcreage: 2.0,
    soilMoisture: 'Adequate',
    weather: { isRaining: false, tomorrowRainProb: 10, rainSumMm: 0 },
    language: 'en',
  });
  assert(riceNResult.isRelevant === true, 'Test 2a: Nitrogen deficiency in Rice is relevant');
  assert(riceNResult.problem.includes('Nitrogen'), `Test 2a: Problem correctly identified as "${riceNResult.problem}"`);
  assert(riceNResult.suggestedFertilizer.includes('Urea'), `Test 2a: Suggested verified fertilizer is Urea (got "${riceNResult.suggestedFertilizer}")`);
  assert(riceNResult.dosagePerAcreKg === 35, `Test 2a: Verified PoP dosage is 35 kg/acre`);
  assert(riceNResult.totalFarmAmountKg === 70, `Test 2a: Deterministic dosage: 35 kg/acre * 2.0 acres = 70 kg (got ${riceNResult.totalFarmAmountKg} kg)`);

  // 2b: Zinc Deficiency in Rice (Khaira)
  const riceZnResult = evaluateFertilizerSuggestion({
    cropName: 'Rice/Paddy',
    stage: 'Vegetative',
    condition: 'Possible Zinc deficiency',
    symptoms: ['Rusty bronze discoloration on lower leaves', 'interveinal chlorosis'],
    farmAcreage: 1.5,
    soilMoisture: 'Adequate',
    weather: { isRaining: false, tomorrowRainProb: 5, rainSumMm: 0 },
    language: 'en',
  });
  assert(riceZnResult.isRelevant === true, 'Test 2b: Zinc deficiency in Rice is relevant');
  assert(riceZnResult.suggestedFertilizer.includes('Zinc Sulphate'), `Test 2b: Suggested fertilizer is Zinc Sulphate`);
  assert(riceZnResult.dosagePerAcreKg === 10, 'Test 2b: Verified PoP dosage is 10 kg/acre');
  assert(riceZnResult.totalFarmAmountKg === 15, `Test 2b: Deterministic dosage: 10 kg/acre * 1.5 acres = 15 kg (got ${riceZnResult.totalFarmAmountKg} kg)`);

  // 2c: Nitrogen Deficiency in Tomato
  const tomatoNResult = evaluateFertilizerSuggestion({
    cropName: 'Tomato',
    stage: 'Vegetative',
    condition: 'Possible Nitrogen deficiency',
    symptoms: ['Lower leaves turning pale yellow', 'slender stems'],
    farmAcreage: 3.0,
    soilMoisture: 'Adequate',
    weather: { isRaining: false, tomorrowRainProb: 15, rainSumMm: 0 },
    language: 'en',
  });
  assert(tomatoNResult.isRelevant === true, 'Test 2c: Nitrogen deficiency in Tomato is relevant');
  assert(tomatoNResult.dosagePerAcreKg === 25, 'Test 2c: Verified PoP dosage is 25 kg/acre');
  assert(tomatoNResult.totalFarmAmountKg === 75, `Test 2c: Deterministic dosage: 25 * 3.0 = 75 kg (got ${tomatoNResult.totalFarmAmountKg} kg)`);

  // =========================================================================
  // TEST 3: STAGE-BASED NUTRIENT REQUIREMENTS (GROUNDNUT POD DEVELOPMENT)
  // =========================================================================
  console.log('\n--- 3. Testing Verified Stage-Based Nutrient Requirements ---');

  // Groundnut in Pod Development stage requires Gypsum (Ca + S for pod shell filling)
  const gnStageResult = evaluateFertilizerSuggestion({
    cropName: 'Groundnut',
    stage: 'Pod Development',
    condition: 'Pegging & Pod Filling Calcium-Sulphur Need',
    symptoms: [],
    farmAcreage: 3.5,
    soilMoisture: 'Adequate',
    weather: { isRaining: false, tomorrowRainProb: 15, rainSumMm: 0 },
    language: 'te',
  });
  assert(gnStageResult.isRelevant === true, 'Test 3: Groundnut Pod Development stage requirement is relevant');
  assert(gnStageResult.suggestedFertilizer.includes('Gypsum'), `Test 3: Suggested verified fertilizer is Agricultural Gypsum (got "${gnStageResult.suggestedFertilizer}")`);
  assert(gnStageResult.dosagePerAcreKg === 200, 'Test 3: PoP dosage is 200 kg/acre');
  assert(gnStageResult.totalFarmAmountKg === 700, `Test 3: Deterministic dosage: 200 kg/acre * 3.5 acres = 700 kg (got ${gnStageResult.totalFarmAmountKg} kg)`);
  assert(gnStageResult.sourceAuthority.includes('ANGRAU') || gnStageResult.sourceAuthority.includes('DGR'), 'Test 3: Authoritative ICAR / ANGRAU PoP source cited');

  // =========================================================================
  // TEST 4: SAFETY GATES (APPLY NOW VS WAIT / DELAY)
  // =========================================================================
  console.log('\n--- 4. Testing Safety Gates (Soil Moisture & Weather) ---');

  // 4a: Dry soil condition -> WAIT / DELAY
  const drySoilResult = evaluateFertilizerSuggestion({
    cropName: 'Groundnut',
    stage: 'Pod Development',
    condition: 'Pegging & Pod Filling Calcium-Sulphur Need',
    symptoms: [],
    farmAcreage: 2.0,
    soilMoisture: 'Critically Dry',
    weather: { isRaining: false, tomorrowRainProb: 10, rainSumMm: 0 },
    language: 'en',
  });
  assert(drySoilResult.applicationStatus === 'WAIT', `Test 4a: Dry soil causes applicationStatus = WAIT (got ${drySoilResult.applicationStatus})`);
  assert(drySoilResult.reason.toLowerCase().includes('dry') || drySoilResult.reason.toLowerCase().includes('scorch') || drySoilResult.reason.toLowerCase().includes('burn'), 'Test 4a: Reason warns about applying fertilizer on dry topsoil');

  // 4b: Significant rain forecast tomorrow -> WAIT / DELAY
  const rainyResult = evaluateFertilizerSuggestion({
    cropName: 'Groundnut',
    stage: 'Pod Development',
    condition: 'Pegging & Pod Filling Calcium-Sulphur Need',
    symptoms: [],
    farmAcreage: 2.0,
    soilMoisture: 'Adequate',
    weather: { isRaining: false, tomorrowRainProb: 65, rainSumMm: 12 },
    language: 'en',
  });
  assert(rainyResult.applicationStatus === 'WAIT', `Test 4b: Rain forecast (65%) causes applicationStatus = WAIT (got ${rainyResult.applicationStatus})`);
  assert(rainyResult.reason.toLowerCase().includes('rain') && rainyResult.reason.toLowerCase().includes('leaching'), 'Test 4b: Reason warns about rain leaching and surface runoff');

  // 4c: Favorable conditions -> APPLY NOW
  const favorableResult = evaluateFertilizerSuggestion({
    cropName: 'Groundnut',
    stage: 'Pod Development',
    condition: 'Pegging & Pod Filling Calcium-Sulphur Need',
    symptoms: [],
    farmAcreage: 2.0,
    soilMoisture: 'Adequate',
    weather: { isRaining: false, tomorrowRainProb: 10, rainSumMm: 0 },
    language: 'en',
  });
  assert(favorableResult.applicationStatus === 'APPLY NOW', `Test 4c: Favorable weather & moisture -> APPLY NOW (got ${favorableResult.applicationStatus})`);

  // =========================================================================
  // TEST 5: VOICE EXPLANATION IS CONCISE & FERTILIZER-SPECIFIC
  // =========================================================================
  console.log('\n--- 5. Testing Localized Voice Explanation ---');

  const teluguResult = evaluateFertilizerSuggestion({
    cropName: 'Groundnut',
    stage: 'Pod Development',
    condition: 'Pegging & Pod Filling Calcium-Sulphur Need',
    symptoms: [],
    farmAcreage: 3.5,
    soilMoisture: 'Adequate',
    weather: { isRaining: false, tomorrowRainProb: 15, rainSumMm: 0 },
    language: 'te',
  });
  assert(teluguResult.voiceExplanation.includes('పోషక లోపం') || teluguResult.voiceExplanation.includes('ఎరువు'), 'Test 5a: Telugu voice explanation mentions nutrient requirement and fertilizer');
  assert(teluguResult.voiceExplanation.includes('భూమి విస్తీర్ణం'), 'Test 5a: Telugu voice explanation explains calculation based on acreage');
  assert(!teluguResult.voiceExplanation.includes('Buy') && !teluguResult.voiceExplanation.includes('కొనండి'), 'Test 5a: Zero selling / buy language in voice explanation');

  // =========================================================================
  // TEST 6: VERIFIED ICAR / KVK POP INTEGRITY (ZERO INVENTED SOURCES)
  // =========================================================================
  console.log('\n--- 6. Testing Verified ICAR / KVK Database Integrity ---');
  assert(VERIFIED_FERTILIZER_POP_DATABASE.length >= 8, `Test 6: Database contains ${VERIFIED_FERTILIZER_POP_DATABASE.length} verified PoP entries`);
  VERIFIED_FERTILIZER_POP_DATABASE.forEach((pop) => {
    assert(pop.dosagePerAcreKg > 0, `PoP ${pop.id}: Has positive verified dosage (${pop.dosagePerAcreKg} kg/acre)`);
    assert(Boolean(pop.sourceAuthority), `PoP ${pop.id}: Has verified authority source ("${pop.sourceAuthority}")`);
    assert(pop.sourceAuthority.includes('ICAR') || pop.sourceAuthority.includes('ANGRAU') || pop.sourceAuthority.includes('KVK'), `PoP ${pop.id}: Authority is legitimate Indian agriculture body`);
  });

  console.log('\n=============================================================');
  console.log('ALL FERTILIZER SUGGESTION TESTS PASSED SUCCESSFULLY! ✓');
  console.log('=============================================================\n');
}

runFertilizerTests();
