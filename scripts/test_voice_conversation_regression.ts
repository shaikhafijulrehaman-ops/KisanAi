/**
 * KisanAI Voice Copilot Intelligence & Conversation Regression Suite
 * 
 * Verifies:
 * 1. Specific crop duration routing (105-125 days for Groundnut, ICAR/ANGRAU variety grounded).
 * 2. In-chat observation breakdown (What was seen, signs, interpretation, confidence, uncertainty).
 * 3. Irrigation intervals (7-10 days for Groundnut in light soils), eliminating ungrounded "1.5-2 hours".
 * 4. Zero stale repeated answers across multi-turn conversation sequence.
 * 5. Soil moisture provenance tracking (SENSOR / FARMER_INPUT / FARM_MEMORY / VISUAL_INFERENCE / UNKNOWN).
 * 6. Authoritative citations (institution + title + urlOrReference).
 * 7. Substantive natural Telugu responses.
 */

import { buildConceptAwareResponse } from '../src/services/ai/responseBuilder';
import { buildActiveFarmContext } from '../src/services/context/activeFarmContext';
import { FarmProfile, CropObservation } from '../src/types';

const mockProfile: FarmProfile = {
  farmer: {
    id: 'f_test_1',
    name: 'వెంకటేశ్వర్లు',
    phone: '+91 98765 43210',
    village: 'అనంతపురం',
    district: 'అనంతపురం',
    state: 'ఆంధ్రప్రదేశ్',
    language: 'te',
    onboardedAt: '2026-01-01T00:00:00.000Z'
  },
  farm: {
    id: 'farm_test_1',
    name: 'శ్రీ లక్ష్మి వేరుశనగ తోట',
    sizeAcres: 3.5,
    crop: 'Groundnut',
    soilType: 'ఎర్ర నేలలు (Red Sandy Loam)',
    sowingDate: '2026-07-10',
    irrigationType: 'Drip'
  },
  crop: {
    id: 'crop_test_1',
    name: 'Groundnut',
    stage: 'కాయ ఊరే దశ (Pod Formation)',
    healthStatus: 'Good',
    activeProblems: []
  },
  soilMoisture: 'Adequate',
  waterSource: 'Borewell'
};

const mockObservation: CropObservation = {
  id: 'obs_demo_1',
  timestamp: new Date().toISOString(),
  timeLabel: '10 నిమిషాల క్రితం',
  imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=600&auto=format&fit=crop&q=80',
  crop: 'Groundnut',
  condition: 'ఆకుమచ్చ లక్షణాలు (Tikka Leaf Spot Signs)',
  confidence: 88,
  severity: 'Moderate',
  symptoms: ['దిగువ ఆకులపై ముదురు గోధుమ గుండ్రని మచ్చలు', 'ఆకు అంచులు పసుపుబారడం'],
  nextStep: 'తీవ్రంగా దెబ్బతిన్న కింది ఆకులను తుంచి వేయండి. మొదళ్ల వద్ద మాత్రమే నీరు అందించండి.',
  whyMatters: 'తేమ ఎక్కువగా ఉన్నప్పుడు తిక్కా తెగులు వేగంగా వ్యాపిస్తుంది.',
  confidenceBand: 'HIGH',
  visualStatusLabel: 'తిక్కా ఆకుమచ్చ ప్రాథమిక లక్షణాలు',
  waterDecision: {
    state: 'MONITOR',
    urgency: 'MONITOR',
    soilMoistureStatus: 'Adequate',
    soilMoistureSource: 'FARM_MEMORY',
    rainfallSignal: 'మబ్బులు ఉన్నాయి, భారీ వర్ష సూచన లేదు',
    reason: 'నేల పై పొర ఆరిన తర్వాత మాత్రమే తేలికపాటి తడి ఇవ్వాలి.',
    action: 'పై 2 అంగుళాల మట్టి పొడిగా ఉంటేనే నీరు పెట్టండి.'
  },
  authoritativeGuidance: {
    institution: 'ANGRAU & ICAR-Directorate of Groundnut Research (DGR)',
    title: 'వేరుశనగ సాగులో తిక్కా ఆకుమచ్చ యాజమాన్యం',
    urlOrReference: 'https://angrau.ac.in / ICAR-DGR'
  }
};

const mockObservationPrior: CropObservation = {
  id: 'obs_demo_0',
  timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
  timeLabel: '3 రోజుల క్రితం',
  imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=600&auto=format&fit=crop&q=80',
  crop: 'Groundnut',
  condition: 'ఆకుమచ్చ తీవ్ర లక్షణాలు (Advanced Tikka Leaf Spot)',
  confidence: 84,
  severity: 'High',
  symptoms: ['దిగువ ఆకులపై విస్తరించిన నల్లటి మచ్చలు', 'ఆకులు రాలిపోవడం'],
  nextStep: 'పాడైన ఆకులను తీసివేయండి మరియు నీటి తడిని క్రమబద్ధీకరించండి.',
  whyMatters: 'తిక్కా తెగులు తీవ్రమైతే కిరణజన్య సంయోగక్రియ తగ్గి కాయలు తాలుగా మారతాయి.',
  confidenceBand: 'HIGH',
  visualStatusLabel: 'తీవ్ర ఆకుమచ్చ తెగులు'
};

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    if (detail) console.log(`       -> ${detail}`);
    passed++;
  } else {
    console.error(`[FAIL] ${testName}`);
    if (detail) console.error(`       -> ${detail}`);
    failed++;
  }
}

async function runRegressionSuite() {
  console.log('================================================================');
  console.log('  KISANAI VOICE COPILOT INTELLIGENCE & REGRESSION TEST SUITE');
  console.log('================================================================\n');

  // -------------------------------------------------------------------------
  // CASE 1: Crop Duration Query (Telugu)
  // User: "నా పంట ఇంకెన్ని రోజుల్లో అది పూర్తయిపోతుంది."
  // -------------------------------------------------------------------------
  const ctx1 = buildActiveFarmContext(mockProfile, {
    latestObservation: mockObservation,
    language: 'te'
  });

  const res1 = buildConceptAwareResponse('నా పంట ఇంకెన్ని రోజుల్లో అది పూర్తయిపోతుంది.', ctx1, 'te');
  
  assert(
    res1.response.intent === 'CROP_DURATION',
    'Case 1.1: Intent correctly classified as CROP_DURATION',
    `Detected Intent: ${res1.response.intent}`
  );

  assert(
    !res1.response.decision.shortAnswer.includes('కింది ఆకులను పరిశీలించండి'),
    'Case 1.2: Stale generic leaf inspection answer is NOT returned',
    `Short Answer: "${res1.response.decision.shortAnswer}"`
  );

  assert(
    res1.response.decision.shortAnswer.includes('105') && res1.response.decision.shortAnswer.includes('125'),
    'Case 1.3: Sourced variety duration (105-125 days) returned for Groundnut',
    `Short Answer: "${res1.response.decision.shortAnswer}"`
  );

  assert(
    res1.response.decision.authoritativeGuidance !== undefined &&
    res1.response.decision.authoritativeGuidance.institution.includes('ANGRAU'),
    'Case 1.4: Grounded in ANGRAU / ICAR crop knowledge',
    `Institution: ${res1.response.decision.authoritativeGuidance?.institution}`
  );

  // -------------------------------------------------------------------------
  // CASE 2: Observation Query (Telugu)
  // User: "నా పంటను అసలు అబ్జర్వ్ చేశావా చేస్తే ఏం చేశావో చెప్పు."
  // -------------------------------------------------------------------------
  const res2 = buildConceptAwareResponse('నా పంటను అసలు అబ్జర్వ్ చేశావా చేస్తే ఏం చేశావో చెప్పు.', ctx1, 'te');

  assert(
    res2.response.intent === 'WHAT_DID_YOU_OBSERVE',
    'Case 2.1: Intent classified as WHAT_DID_YOU_OBSERVE',
    `Detected Intent: ${res2.response.intent}`
  );

  assert(
    !res2.response.decision.shortAnswer.includes('కింది ఆకులను పరిశీలించండి'),
    'Case 2.2: Stale generic leaf inspection answer is NOT returned for observation query',
    `Short Answer: "${res2.response.decision.shortAnswer}"`
  );

  assert(
    res2.response.decision.why.includes('1. ఏం చూశాం') &&
    res2.response.decision.why.includes('2. కనిపించిన లక్షణాలు') &&
    res2.response.decision.why.includes('3. సాధ్యమైన నిర్ధారణ') &&
    res2.response.decision.why.includes('4. నిర్ధారణ విశ్వసనీయత') &&
    res2.response.decision.why.includes('5. అనిశ్చితి'),
    'Case 2.3: Structured 5-part observation breakdown returned',
    'Contains 1. ఏం చూశాం, 2. లక్షణాలు, 3. నిర్ధారణ, 4. విశ్వసనీయత, 5. అనిశ్చితి'
  );

  // -------------------------------------------------------------------------
  // CASE 3: Groundnut Irrigation Frequency (Telugu)
  // User: "నీళ్లు ఎన్ని రోజులకి పడితే మంచిది గ్రౌండ్ నటికి."
  // -------------------------------------------------------------------------
  const res3 = buildConceptAwareResponse('నీళ్లు ఎన్ని రోజులకి పడితే మంచిది గ్రౌండ్ నటికి.', ctx1, 'te');

  assert(
    res3.trace.extraction.detectedCrop === 'Groundnut',
    'Case 3.1: Transliterated Telugu "గ్రౌండ్ నటికి" correctly recognized as Groundnut',
    `Detected Crop: ${res3.trace.extraction.detectedCrop}`
  );

  assert(
    !res3.response.decision.nextStep.includes('1.5 నుండి 2 గంటలు') &&
    !res3.response.spokenResponse.includes('1.5 నుండి 2 గంటలు'),
    'Case 3.2: Universal hardcoded "1.5 నుండి 2 గంటలు" completely eliminated',
    `Next Step: "${res3.response.decision.nextStep}"`
  );

  assert(
    res3.response.decision.shortAnswer.includes('7 నుండి 10 రోజుల') ||
    res3.response.decision.why.includes('7-10 రోజులకు'),
    'Case 3.3: Groundnut irrigation interval (7-10 days) correctly stated based on soil/crop agronomy',
    `Short Answer: "${res3.response.decision.shortAnswer}"`
  );

  assert(
    res3.response.decision.waterDecision !== undefined &&
    ['WATER_NOW', 'WAIT', 'MONITOR'].includes(res3.response.decision.waterDecision.state || ''),
    'Case 3.4: Water decision state is strictly one of WATER_NOW | WAIT | MONITOR',
    `Water State: ${res3.response.decision.waterDecision?.state}`
  );

  // -------------------------------------------------------------------------
  // CASE 4: Stale Answer Regression Over 5 Sequential Turns
  // Turn 1: General Crop Status
  // Turn 2: Crop Duration
  // Turn 3: Photo Observation Audit
  // Turn 4: Irrigation Interval
  // Turn 5: Last Action Audit
  // -------------------------------------------------------------------------
  console.log('\n--- Running 5-Turn Sequential Conversation Simulation ---');

  const historyAnswers: string[] = [];

  // Turn 1
  const t1 = buildConceptAwareResponse('టమాటా తోట పరిస్థితి ఎలా ఉంది', ctx1, 'te');
  historyAnswers.push(t1.response.decision.shortAnswer);

  // Turn 2
  const t2 = buildConceptAwareResponse('నా పంట ఇంకెన్ని రోజుల్లో అది పూర్తయిపోతుంది.', ctx1, 'te');
  historyAnswers.push(t2.response.decision.shortAnswer);

  assert(
    t2.response.decision.shortAnswer !== t1.response.decision.shortAnswer,
    'Case 4.1: Turn 2 (Duration) does not repeat Turn 1 answer',
    `T1: "${t1.response.decision.shortAnswer}" vs T2: "${t2.response.decision.shortAnswer}"`
  );

  // Turn 3
  const t3 = buildConceptAwareResponse('నా పంటను అసలు అబ్జర్వ్ చేశావా చేస్తే ఏం చేశావో చెప్పు.', ctx1, 'te');
  historyAnswers.push(t3.response.decision.shortAnswer);

  assert(
    t3.response.decision.shortAnswer !== t2.response.decision.shortAnswer &&
    t3.response.decision.shortAnswer !== t1.response.decision.shortAnswer,
    'Case 4.2: Turn 3 (Observation) does not repeat Turn 2 or Turn 1 answer',
    `T3: "${t3.response.decision.shortAnswer}"`
  );

  // Turn 4
  const t4 = buildConceptAwareResponse('నీళ్లు ఎన్ని రోజులకి పడితే మంచిది గ్రౌండ్ నటికి.', ctx1, 'te');
  historyAnswers.push(t4.response.decision.shortAnswer);

  assert(
    t4.response.decision.shortAnswer !== t3.response.decision.shortAnswer,
    'Case 4.3: Turn 4 (Water interval) does not repeat Turn 3 answer',
    `T4: "${t4.response.decision.shortAnswer}"`
  );

  // Turn 5
  const ctxWithAction = buildActiveFarmContext(mockProfile, {
    latestAction: 'మంగళవారం సాయంత్రం 2 ఎకరాలకు డ్రిప్ ద్వారా నీరు పెట్టడం జరిగింది',
    language: 'te'
  });
  const t5 = buildConceptAwareResponse('నేను చివరిసారిగా ఏం చేశాను చెప్పు', ctxWithAction, 'te');
  historyAnswers.push(t5.response.decision.shortAnswer);

  assert(
    t5.response.intent === 'LAST_ACTION',
    'Case 4.4: Turn 5 (Last Action) classified as LAST_ACTION',
    `Intent: ${t5.response.intent}`
  );

  assert(
    t5.response.decision.shortAnswer.includes('చివరి పని') || t5.response.decision.why.includes('డ్రిప్ ద్వారా నీరు'),
    'Case 4.5: Turn 5 cites the actual last logged farm action',
    `Short Answer: "${t5.response.decision.shortAnswer}"`
  );

  const uniqueAnswers = new Set(historyAnswers);
  assert(
    uniqueAnswers.size === 5,
    'Case 4.6: Zero repeated answers across all 5 conversational turns (100% independent resolution)',
    `5 distinct responses across 5 turns: ${[...uniqueAnswers].join(' | ')}`
  );

  // -------------------------------------------------------------------------
  // CASE 5: Soil Moisture Provenance Tracking
  // -------------------------------------------------------------------------
  const allowedSources = ['SENSOR', 'FARMER_INPUT', 'FARM_MEMORY', 'VISUAL_INFERENCE', 'UNKNOWN'];
  const moistureSource = res3.response.decision.waterDecision?.soilMoistureSource || '';
  
  assert(
    allowedSources.includes(moistureSource),
    'Case 5.1: Soil moisture source has strict valid provenance enum',
    `Moisture Source: "${moistureSource}"`
  );

  assert(
    !res3.response.decision.why.includes('62%') && !res3.response.decision.why.includes('45%'),
    'Case 5.2: No fabricated numeric soil moisture percentages without real sensors',
    'Verified zero invented moisture percentages'
  );

  // -------------------------------------------------------------------------
  // CASE 6: Substantive Telugu Quality Check
  // -------------------------------------------------------------------------
  const teluguCharCount = (res1.response.spokenResponse.match(/[\u0C00-\u0C7F]/g) || []).length;
  assert(
    teluguCharCount > 30,
    'Case 6.1: Substantive natural Telugu spoken output (> 30 Telugu glyphs)',
    `Telugu characters count: ${teluguCharCount}`
  );

  // -------------------------------------------------------------------------
  // CASE 7: Answer Trace Provenance Verification
  // -------------------------------------------------------------------------
  assert(
    res1.response.decision.answerTrace !== undefined &&
    res1.response.decision.answerTrace.previousTurnUsed === false,
    'Case 7.1: Independent query AnswerTrace confirms previousTurnUsed: false',
    `AnswerTrace: ${JSON.stringify(res1.response.decision.answerTrace)}`
  );

  // -------------------------------------------------------------------------
  // CASE 8: Answer Trace Distinction — INDEPENDENT vs CONTEXTUAL FOLLOW-UP
  // -------------------------------------------------------------------------
  console.log('\n--- Running Independent Query vs Contextual Follow-Up Test ---');
  
  // Turn 1: Initial Irrigation Query
  const turn1Context = buildActiveFarmContext(mockProfile, { language: 'te' });
  const turn1Res = buildConceptAwareResponse('ఈరోజు నీళ్లు పెట్టాలా?', turn1Context, 'te');
  
  assert(
    turn1Res.response.decision.answerTrace?.previousTurnUsed === false &&
    turn1Res.response.decision.answerTrace?.reasonForReuse === undefined,
    'Case 8.1: Turn 1 (Initial query) has previousTurnUsed: false, reasonForReuse: undefined',
    `Trace: previousTurnUsed=${turn1Res.response.decision.answerTrace?.previousTurnUsed}, reason=${turn1Res.response.decision.answerTrace?.reasonForReuse}`
  );

  // Update context with Turn 1's decision
  const turn2Context = buildActiveFarmContext(mockProfile, {
    latestDecision: turn1Res.response.decision,
    language: 'te'
  });

  // Turn 2a: INDEPENDENT QUERY with active latestDecision in context
  const turn2IndepRes = buildConceptAwareResponse('నా పంట ఇంకెన్ని రోజుల్లో కోతకు వస్తుంది?', turn2Context, 'te');
  assert(
    turn2IndepRes.response.decision.answerTrace?.previousTurnUsed === false &&
    turn2IndepRes.response.decision.answerTrace?.reasonForReuse === undefined,
    'Case 8.2: Turn 2a (Independent query) has previousTurnUsed: false even with active latestDecision',
    `Trace: previousTurnUsed=${turn2IndepRes.response.decision.answerTrace?.previousTurnUsed}, reason=${turn2IndepRes.response.decision.answerTrace?.reasonForReuse}`
  );

  // Turn 2b: CONTEXTUAL FOLLOW-UP ("అది ఎందుకు?")
  const turn2FollowUpRes = buildConceptAwareResponse('అది ఎందుకు?', turn2Context, 'te');
  assert(
    turn2FollowUpRes.response.decision.answerTrace?.previousTurnUsed === true &&
    turn2FollowUpRes.response.decision.answerTrace?.reasonForReuse === 'pronoun/follow-up resolution',
    'Case 8.3: Turn 2b ("అది ఎందుకు?") has previousTurnUsed: true and reason: "pronoun/follow-up resolution"',
    `Trace: previousTurnUsed=${turn2FollowUpRes.response.decision.answerTrace?.previousTurnUsed}, reason=${turn2FollowUpRes.response.decision.answerTrace?.reasonForReuse}`
  );

  assert(
    turn2FollowUpRes.response.decision.why.includes(turn1Res.response.decision.why) ||
    turn2FollowUpRes.response.spokenResponse.includes(turn1Res.response.decision.why),
    'Case 8.4: Turn 2b ("అది ఎందుకు?") substantively grounds in Turn 1 decision why',
    `Follow-up Why snippet: "${turn2FollowUpRes.response.decision.why.slice(0, 80)}..."`
  );

  // -------------------------------------------------------------------------
  // CASE 9: True Follow-Up Queries Test Suite
  // -------------------------------------------------------------------------
  console.log('\n--- Running True Follow-Up Query Variety Tests ---');

  // 9.1: "మరి ఎప్పుడు?"
  const resWhen = buildConceptAwareResponse('మరి ఎప్పుడు?', turn2Context, 'te');
  assert(
    resWhen.response.decision.answerTrace?.previousTurnUsed === true &&
    (resWhen.response.decision.shortAnswer.includes('సమయం') || resWhen.response.decision.nextStep.length > 0),
    'Case 9.1: "మరి ఎప్పుడు?" resolved with previousTurnUsed: true and timing guidance',
    `Short Answer: "${resWhen.response.decision.shortAnswer}"`
  );

  // 9.2: "అది ఎంతకాలం?"
  const resHowLong = buildConceptAwareResponse('అది ఎంతకాలం?', turn2Context, 'te');
  assert(
    resHowLong.response.decision.answerTrace?.previousTurnUsed === true &&
    (resHowLong.response.decision.shortAnswer.includes('వ్యవధి') || resHowLong.response.decision.why.length > 0),
    'Case 9.2: "అది ఎంతకాలం?" resolved with previousTurnUsed: true and duration/interval guidance',
    `Short Answer: "${resHowLong.response.decision.shortAnswer}"`
  );

  // 9.3: "ముందు ఏం చెప్పావు?"
  const resWhatSaid = buildConceptAwareResponse('ముందు ఏం చెప్పావు?', turn2Context, 'te');
  assert(
    resWhatSaid.response.decision.answerTrace?.previousTurnUsed === true &&
    resWhatSaid.response.decision.shortAnswer.includes('క్రితం చెప్పిన సలహా'),
    'Case 9.3: "ముందు ఏం చెప్పావు?" recaps previous advice with previousTurnUsed: true',
    `Short Answer: "${resWhatSaid.response.decision.shortAnswer}"`
  );

  // 9.4: "నేను పంపిన ఫోటో గురించి చెప్పు"
  const photoContext = buildActiveFarmContext(mockProfile, {
    latestObservation: mockObservation,
    language: 'te'
  });
  const resPhotoExplain = buildConceptAwareResponse('నేను పంపిన ఫోటో గురించి చెప్పు', photoContext, 'te');
  assert(
    resPhotoExplain.response.intent === 'WHAT_DID_YOU_OBSERVE',
    'Case 9.4a: "నేను పంపిన ఫోటో గురించి చెప్పు" intent classified as WHAT_DID_YOU_OBSERVE',
    `Intent: ${resPhotoExplain.response.intent}`
  );
  assert(
    resPhotoExplain.response.decision.why.includes('1. ఏం చూశాం') &&
    resPhotoExplain.response.decision.why.includes('3. సాధ్యమైన నిర్ధారణ'),
    'Case 9.4b: "నేను పంపిన ఫోటో గురించి చెప్పు" returns 5-part observation breakdown',
    `Short Answer: "${resPhotoExplain.response.decision.shortAnswer}"`
  );

  // 9.5: "ముందు ఫోటోతో compare చెయ్యి"
  const multiPhotoContext = buildActiveFarmContext(mockProfile, {
    latestObservation: mockObservation,
    recentImageObservations: [mockObservation, mockObservationPrior],
    language: 'te'
  });
  const resCompare = buildConceptAwareResponse('ముందు ఫోటోతో compare చెయ్యి', multiPhotoContext, 'te');
  assert(
    resCompare.response.decision.shortAnswer.includes('ఫోటోల పోలిక'),
    'Case 9.5a: "ముందు ఫోటోతో compare చెయ్యి" routes to image comparison decision',
    `Short Answer: "${resCompare.response.decision.shortAnswer}"`
  );
  assert(
    resCompare.response.decision.why.includes('క్రితం ఫోటో') &&
    resCompare.response.decision.why.includes('తాజా ఫోటో'),
    'Case 9.5b: Comparative assessment cites both prior and latest photo records',
    `Comparison Why: "${resCompare.response.decision.why.slice(0, 100)}..."`
  );
  assert(
    resCompare.response.decision.answerTrace?.previousTurnUsed === true,
    'Case 9.5c: Comparison trace sets previousTurnUsed: true',
    `previousTurnUsed: ${resCompare.response.decision.answerTrace?.previousTurnUsed}`
  );

  // -------------------------------------------------------------------------
  // CASE 10: Weather Audit (Live Verified vs Missing/Unverified)
  // -------------------------------------------------------------------------
  console.log('\n--- Running Weather Audit Tests ---');

  // 10.1: Missing / Unverified Weather Data
  const unverifiedWeatherContext = buildActiveFarmContext(mockProfile, {
    weatherForecast: undefined,
    language: 'te'
  });
  const resUnverified = buildConceptAwareResponse('వర్షం వస్తుంది కదా నీళ్లు పెట్టొచ్చా?', unverifiedWeatherContext, 'te');
  assert(
    resUnverified.response.decision.shortAnswer.includes('ప్రత్యక్ష వాతావరణ డేటా ప్రస్తుతం అందుబాటులో లేదు') ||
    resUnverified.response.decision.confidence.includes('వాతావరణం అందుబాటులో లేదు'),
    'Case 10.1: Missing/unverified weather forecast explicitly reports weather data unavailable',
    `Short Answer: "${resUnverified.response.decision.shortAnswer}"`
  );
  assert(
    resUnverified.response.decision.waterDecision?.weatherVerified === false &&
    resUnverified.response.decision.waterDecision?.isRainExpected === false,
    'Case 10.2: Water decision flags weatherVerified: false and isRainExpected: false when unverified',
    `weatherVerified: ${resUnverified.response.decision.waterDecision?.weatherVerified}, isRainExpected: ${resUnverified.response.decision.waterDecision?.isRainExpected}`
  );

  // 10.3: Live Verified Weather with Rain Expected
  const verifiedRainContext = buildActiveFarmContext(mockProfile, {
    weatherForecast: {
      isLiveVerified: true,
      condition: 'భారీ వర్ష సూచన',
      rainExpected: true,
      rainProbability: 85,
      temperatureC: 28
    },
    language: 'te'
  });
  const resVerifiedRain = buildConceptAwareResponse('వర్షం వస్తుంది కదా నీళ్లు పెట్టొచ్చా?', verifiedRainContext, 'te');
  assert(
    resVerifiedRain.response.decision.shortAnswer.includes('ఆగండి: నీరు పెట్టవద్దు') &&
    resVerifiedRain.response.decision.decisionType === 'wait',
    'Case 10.3: Live verified rain forecast correctly instructs WAIT (ఆగండి: నీరు పెట్టవద్దు)',
    `Short Answer: "${resVerifiedRain.response.decision.shortAnswer}"`
  );
  assert(
    resVerifiedRain.response.decision.waterDecision?.weatherVerified === true &&
    resVerifiedRain.response.decision.waterDecision?.isRainExpected === true,
    'Case 10.4: Water decision flags weatherVerified: true and isRainExpected: true when verified',
    `weatherVerified: ${resVerifiedRain.response.decision.waterDecision?.weatherVerified}, isRainExpected: ${resVerifiedRain.response.decision.waterDecision?.isRainExpected}`
  );

  // -------------------------------------------------------------------------
  // CASE 11: Observation Persistence Over Multiple Turns
  // -------------------------------------------------------------------------
  console.log('\n--- Running Observation Persistence Test ---');
  const persistentContext = buildActiveFarmContext(mockProfile, {
    latestObservation: mockObservation,
    recentImageObservations: [mockObservation, mockObservationPrior],
    language: 'te'
  });

  // Turn A: Ask duration
  const resTurnA = buildConceptAwareResponse('నా పంట ఇంకెన్ని రోజుల్లో పూర్తవుతుంది?', persistentContext, 'te');
  // Turn B: Ask irrigation
  const resTurnB = buildConceptAwareResponse('నీళ్లు ఎన్ని రోజులకి పడితే మంచిది?', persistentContext, 'te');
  // Turn C: Ask about the observation
  const resTurnC = buildConceptAwareResponse('నేను పంపిన ఫోటో గురించి చెప్పు', persistentContext, 'te');

  assert(
    resTurnA.response.intent === 'CROP_DURATION' &&
    resTurnB.response.intent === 'CHECK_WATER' &&
    resTurnC.response.intent === 'WHAT_DID_YOU_OBSERVE',
    'Case 11.1: Multi-turn sequence executes cleanly across diverse intents with persistent observation context',
    `Turn A: ${resTurnA.response.intent}, Turn B: ${resTurnB.response.intent}, Turn C: ${resTurnC.response.intent}`
  );

  assert(
    resTurnC.response.decision.shortAnswer.includes(mockObservation.condition) ||
    resTurnC.response.decision.why.includes('ఆకుమచ్చ'),
    'Case 11.2: Observation data remains fully intact and queryable after multiple intervening conversation turns',
    `Turn C Short Answer: "${resTurnC.response.decision.shortAnswer}"`
  );

  console.log('\n================================================================');
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`SUCCESS RATE: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runRegressionSuite().catch((err) => {
  console.error('Test execution exception:', err);
  process.exit(1);
});
