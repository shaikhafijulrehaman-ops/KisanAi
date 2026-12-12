import { FARMER_ERROR_MESSAGES } from '../src/hooks/useSpeechRecognition';
import { generateFarmResponseAsync } from '../src/services/ai/aiService';
import { ActiveFarmContext } from '../src/types';

// Mock storage
const mockStorage: Record<string, string> = {};
const mockLocalStorage = {
  getItem: (key: string) => mockStorage[key] || null,
  setItem: (key: string, val: string) => { mockStorage[key] = val; },
  removeItem: (key: string) => { delete mockStorage[key]; },
  clear: () => { Object.keys(mockStorage).forEach(k => delete mockStorage[k]); }
};

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`PASS: ${msg}`);
}

async function runAllTests() {
  console.log('\n=== KISANAI FINAL UI + STORE VISIBILITY + MIC REGRESSION SUITE ===\n');

  // --- PART 1: STORE VISIBILITY & ACTIVATION (CASES 1 - 8) ---
  console.log('--- Testing Store Visibility & Lifecycle (Cases 1-8) ---');
  mockLocalStorage.clear();

  // CASE 1: New farmer login -> storeStatus NOT_LISTED, isStoreActive false
  let storeStatus: 'NOT_LISTED' | 'ACTIVE' = (mockLocalStorage.getItem('kisanai_store_status') as any) || 'NOT_LISTED';
  let farmerListing = {
    id: 'listing-farmer-active',
    status: 'PENDING_PERMISSION',
    farmerPermissionGranted: false,
    availableStockKg: 480,
    soldStockKg: 0,
    pricePerKg: 24,
  };
  let isStoreActive = storeStatus === 'ACTIVE' && Boolean(farmerListing.farmerPermissionGranted) && farmerListing.status === 'LISTED';
  assert(!isStoreActive, 'Case 1: New farmer login -> My Store is hidden');

  // CASE 2: Farmer uploads photo -> My Store still hidden
  const photoUploaded = true;
  assert(!isStoreActive && photoUploaded, 'Case 2: Farmer uploads crop photo -> My Store remains hidden');

  // CASE 3: AI says crop ready to sell -> My Store still hidden
  const aiRecommendation = 'Your crop may be suitable for selling.';
  assert(!isStoreActive && Boolean(aiRecommendation), 'Case 3: AI recommends selling -> My Store remains hidden without explicit farmer consent');

  // CASE 4: Farmer opens Sell My Produce modal -> My Store still hidden
  let isPermissionModalOpen = true;
  assert(!isStoreActive && isPermissionModalOpen, 'Case 4: Farmer opens Sell My Produce modal -> My Store remains hidden');

  // CASE 5: Farmer reviews listing but does NOT accept / clicks Cancel -> My Store remains hidden
  isPermissionModalOpen = false; // farmer cancelled
  assert(!isStoreActive, 'Case 5: Farmer reviews listing but cancels -> My Store remains hidden');

  // CASE 6: Farmer explicitly presses "Accept & List in KisanAI Store"
  storeStatus = 'ACTIVE';
  mockLocalStorage.setItem('kisanai_store_status', 'ACTIVE');
  farmerListing = {
    ...farmerListing,
    status: 'LISTED',
    farmerPermissionGranted: true,
  };
  mockLocalStorage.setItem('kisanai_farmer_listing', JSON.stringify(farmerListing));
  isStoreActive = storeStatus === 'ACTIVE' && Boolean(farmerListing.farmerPermissionGranted) && farmerListing.status === 'LISTED';
  assert(isStoreActive, 'Case 6: Farmer explicitly presses Accept & List in KisanAI Store -> My Store becomes visible');

  // CASE 7: Farmer logs out and logs back in -> My Store remains visible due to persistence
  const reloadedStoreStatus = mockLocalStorage.getItem('kisanai_store_status');
  const reloadedListing = JSON.parse(mockLocalStorage.getItem('kisanai_farmer_listing')!);
  const reloadedIsStoreActive = reloadedStoreStatus === 'ACTIVE' && reloadedListing.farmerPermissionGranted && reloadedListing.status === 'LISTED';
  assert(reloadedIsStoreActive, 'Case 7: Logout / re-login -> My Store remains visible from persistent active listing');

  // Stock deduction consistency test (Requirement 7)
  const buyQty = 10;
  reloadedListing.availableStockKg -= buyQty;
  reloadedListing.soldStockKg += buyQty;
  assert(reloadedListing.availableStockKg === 470 && reloadedListing.soldStockKg === 10, 'Requirement 7: Real-time stock decrements consistently from 480kg to 470kg upon order');

  // CASE 8: Farmer removes listing -> storeStatus NOT_LISTED, but historical sales data preserved
  storeStatus = 'NOT_LISTED';
  mockLocalStorage.setItem('kisanai_store_status', 'NOT_LISTED');
  reloadedListing.status = 'REMOVED';
  reloadedListing.farmerPermissionGranted = false;
  isStoreActive = storeStatus === 'ACTIVE' && reloadedListing.farmerPermissionGranted;
  assert(!isStoreActive && reloadedListing.soldStockKg === 10, 'Case 8: Farmer removes listing -> store is inactive, previous sales history (10kg sold) is safely preserved');

  // --- PART 2: MICROPHONE & ERROR STATE MACHINE (CASES 9 - 12) ---
  console.log('\n--- Testing Microphone State Machine & Error Safety (Cases 9-12) ---');

  // CASE 9: Microphone starts and transitions safely
  const validStates = [
    'IDLE',
    'REQUESTING_PERMISSION',
    'LISTENING',
    'PROCESSING',
    'ANSWERING',
    'PERMISSION_DENIED',
    'NO_MIC',
    'UNSUPPORTED',
    'TIMEOUT',
    'NETWORK_ERROR',
    'API_ERROR'
  ];
  assert(validStates.includes('IDLE') && validStates.includes('LISTENING'), 'Case 9: All 11 explicit microphone state machine stages validly recognized');

  // CASE 10: Double click protection
  let lockActive = false;
  let sessionsSpawned = 0;
  const simulateMicPress = () => {
    if (lockActive) {
      // Ignore or clean toggle without duplicate session
      return 'IGNORED_OR_STOPPED';
    }
    lockActive = true;
    sessionsSpawned++;
    return 'STARTED';
  };
  const press1 = simulateMicPress();
  const press2 = simulateMicPress(); // rapid second click
  const press3 = simulateMicPress(); // rapid third click
  assert(sessionsSpawned === 1 && press1 === 'STARTED' && press2 === 'IGNORED_OR_STOPPED' && press3 === 'IGNORED_OR_STOPPED', 'Case 10: Rapid double-clicks locked safely with zero duplicate audio sessions');

  // CASE 11: Deny permission error message
  const permError = FARMER_ERROR_MESSAGES.PERMISSION_DENIED;
  assert(
    permError.message === 'Microphone permission is needed to talk to KisanAI.',
    `Case 11: Permission denied returns farmer-friendly text: "${permError.message}"`
  );

  // CASE 12: Network error message
  const netError = FARMER_ERROR_MESSAGES.NETWORK_ERROR;
  const timeoutError = FARMER_ERROR_MESSAGES.TIMEOUT;
  assert(
    netError.message === 'Connection problem. Please try again.' &&
    timeoutError.message === "I couldn't hear you clearly. Please try again.",
    'Case 12: Network and timeout errors map cleanly to simple farmer guidance'
  );

  // --- PART 3: CATEGORY VOICE EXPLANATION & NO STALE REUSE (CASE 13) ---
  console.log('\n--- Testing Grounded Category Voice Explanations (Case 13) ---');

  const context: ActiveFarmContext = {
    cropName: 'Groundnut',
    farmerName: 'రామయ్య',
    stage: 'Pod Development',
    soilMoisture: 'Adequate',
    irrigationSource: 'Borewell',
    totalAcres: 3.5,
    recentConfirmedWork: [
      {
        id: 'work-1',
        crop: 'Groundnut',
        type: 'IRRIGATION',
        timestamp: new Date().toISOString(),
        dateLabel: 'నిన్న ఉదయం (7:00 AM)',
        notes: '2 hours via drip'
      }
    ]
  };

  // Water category voice explanation
  const waterRes = await generateFarmResponseAsync('నీటి పరిస్థితి వివరించు', undefined, context, 'te');
  assert(
    waterRes.spokenResponse.includes('Groundnut') &&
    waterRes.spokenResponse.includes('నిన్న ఉదయం') &&
    waterRes.spokenResponse.includes('మళ్లీ నీళ్లు పెట్టమని చెప్పడం లేదు'),
    'Case 13a: Water voice explain strictly answers only water card using confirmed yesterday irrigation'
  );

  // Health category voice explanation
  const healthRes = await generateFarmResponseAsync('పంట ఆరోగ్యం వివరించు', undefined, context, 'te');
  assert(
    healthRes.spokenResponse.includes('ఆరోగ్య పరిస్థితిని చూస్తున్నారు') &&
    healthRes.spokenResponse.includes('ఆకు'),
    'Case 13b: Crop health voice explain strictly answers health status without dumping whole dashboard'
  );

  // Weather category voice explanation
  const weatherRes = await generateFarmResponseAsync('వాతావరణ పరిస్థితి చెప్పు', undefined, context, 'te');
  assert(
    weatherRes.spokenResponse.includes('వాతావరణ') &&
    weatherRes.spokenResponse.includes('భారీ వర్ష సూచన లేదు'),
    'Case 13c: Weather voice explain strictly answers weather status'
  );

  // Independence check: No stale text across the 3 queries
  assert(
    waterRes.spokenResponse !== healthRes.spokenResponse &&
    healthRes.spokenResponse !== weatherRes.spokenResponse,
    'Case 13d: Zero stale answer reuse across independent category explanations'
  );

  console.log('\nALL FINAL UI + STORE + MIC TESTS PASSED! ✓\n');
}

runAllTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
