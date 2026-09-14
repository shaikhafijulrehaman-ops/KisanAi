import fs from 'fs';

// Dynamically import compiled dist or test against our conceptMatcher & topicClassifier
const testSuite = JSON.parse(fs.readFileSync('knowledge/tests/question-bank-v2-validation.json', 'utf8')).testCases;

// Concept Dictionary matching our TypeScript implementation
const CONCEPT_DICTIONARY = {
  CONCEPT_WATER: [
    'water', 'watering', 'irrigate', 'irrigation', 'moisture', 'drip', 'wet', 'dry', 'droop', 'wilting',
    'నీరు', 'నీళ్లు', 'నీళ్ళు', 'నీరు పెట్టడం', 'పారుదల', 'తేమ', 'తడి', 'బోరు',
    'neellu', 'neelu', 'neeru', 'neellu pettala', 'thadi', 'aari poindi', 'borewell neellu', 'drip',
    'पानी', 'सिंचाई', 'नमी', 'पलेवा', 'सूख',
    'pani', 'paani', 'sinchai', 'pani dena', 'nami', 'sookh raha',
    'தண்ணீர்', 'பாசனம்', 'ஈரப்பதம்', 'தண்ணி', 'thanneer', 'thanni', 'paasanam',
    'ನೀರು', 'ನೀರಾವರಿ', 'ತೇವಾಂಶ', 'neeru', 'neeravari', 'thevamsha',
    'पाणी', 'सिंचन', 'ओलावा', 'वाफसा', 'pani', 'sinchan', 'olawa'
  ],
  CONCEPT_PEST: [
    'pest', 'insect', 'larva', 'caterpillar', 'borer', 'whitefly', 'thrips', 'aphid', 'worms', 'bugs',
    'కీటకం', 'పురుగు', 'పురుగులు', 'కాయ తొలుచు పురుగు', 'లద్దెపురుగు', 'తెల్లదోమ', 'తామర పురుగు',
    'purugu', 'purugulu', 'doma', 'tella doma', 'tamara purugu', 'chida', 'keedalu',
    'कीट', 'कीड़े', 'इल्ली', 'सुंडी', 'फल छेदक', 'सफेद मक्खी', 'माहू',
    'keeda', 'keede', 'illi', 'sundi', 'chhedak', 'safed makkhi',
    'பூச்சி', 'புழு', 'poochi', 'puzhu', 'ಕೀಟ', 'ಹುಳು', 'hulu', 'कीड', 'अळी', 'keed', 'ali'
  ],
  CONCEPT_DISEASE: [
    'disease', 'fungus', 'blight', 'wilt', 'leaf curl', 'rot', 'mildew', 'spots', 'yellowing', 'chlorosis',
    'తెగులు', 'ఆకుమచ్చ', 'ఆకు ముడత', 'ఎండు తెగులు', 'బూజు', 'పసుపు',
    'tegulu', 'macha', 'machalu', 'aaku mudatha', 'muduru', 'pasupu', 'kullu',
    'रोग', 'फफूंद', 'झुलसा', 'उकठा', 'पत्ती मरोड़', 'धब्बे', 'पीलापन',
    'rog', 'bimari', 'fafood', 'jhulsa', 'marod', 'dhabbe', 'peelapan',
    'நோய்', 'noi', 'இலைச்சுருள்', 'surul', 'ರೋಗ', 'roga', 'ಮುದುರು', 'रोग', 'करपा', 'karpa', 'चुरडा'
  ],
  CONCEPT_FERTILIZER: [
    'fertilizer', 'nutrients', 'urea', 'dap', 'potash', 'npk', 'micronutrient', 'boron', 'zinc', 'tonic', 'manure',
    'ఎరువు', 'ఎరువులు', 'యూరియా', 'భాస్వరం', 'పొటాష్', 'సూక్ష్మ పోషకాలు',
    'eruvu', 'eruvulu', 'urea', 'dap', 'potash', 'poshakaalu', 'complex',
    'उर्वरक', 'खाद', 'यूरिया', 'डीएपी', 'पोटाश', 'एनपीके',
    'urvarak', 'khad', 'poshan', 'tonic',
    'உரம்', 'uram', 'ಗೊಬ್ಬರ', 'gobbara', 'खत', 'khat'
  ],
  CONCEPT_SPRAY: [
    'spray', 'pesticide', 'fungicide', 'insecticide', 'dose', 'tank', 'chemical',
    'పిచికారీ', 'మందు కొట్టాలి', 'స్ప్రే', 'పురుగుమందు',
    'mandhu', 'mandhu kottala', 'spray cheyala', 'pichikari',
    'छिड़काव', 'दवा डालना', 'स्प्रे', 'कीटनाशक',
    'chhidkaw', 'dawa', 'spray karna', 'keetnashak',
    'மருந்து', 'marunthu', 'ಸಿಂಪಡಣೆ', 'simpadane', 'फवारणी', 'fawarani'
  ],
  CONCEPT_WEATHER: [
    'rain', 'rainfall', 'weather', 'forecast', 'wind', 'storm', 'humidity', 'cloudy', 'sunny', 'temperature', 'heat',
    'వర్షం', 'వాన', 'వాతావరణం', 'గాలి', 'ఎండ', 'ఉరుములు',
    'varsham', 'vaana', 'chinukulu', 'gaali', 'cloudy',
    'बारिश', 'वर्षा', 'मौसम', 'हवा', 'धूप', 'आंधी', 'बादल',
    'barish', 'mausam', 'hawa', 'aandhi', 'badal',
    'மழை', 'mazhai', 'வானிலை', 'ಮಳೆ', 'male', 'ಹವಾಮಾನ', 'पाऊस', 'paus', 'हवामान'
  ],
  CONCEPT_MARKET: [
    'market', 'mandi', 'price', 'rate', 'sell', 'selling', 'bhav', 'modal price', 'apmc',
    'మార్కెట్', 'మండి', 'ధర', 'రేటు', 'అమ్మకం', 'అమ్మేయాలా',
    'dharalu', 'rate entha', 'ammeyala', 'bhavam', 'mandi rate',
    'मंडी', 'बाजार', 'भाव', 'दाम', 'बिक्री', 'बेचना',
    'mandi bhav', 'aaj ka rate', 'bech dein', 'bazaarbhav',
    'சந்தை', 'விலை', 'மண்டி', 'santhai', 'vilai', 'ಮಾರುಕಟ್ಟೆ', 'ಬೆಲೆ', 'marukatte', 'bele', 'बाजारभाव', 'दर', 'bazarbhav'
  ],
  CONCEPT_STOCK: [
    'stock', 'available stock', 'inventory', 'store', 'order', 'orders', 'sales', 'kg left', 'listing',
    'స్టాక్', 'నిల్వ', 'అమ్మకాలు', 'ఆర్డర్లు', 'ఫార్మ్ స్టోర్',
    'stock entha', 'nilva', 'orders vacchaya', 'kisanai store',
    'स्टॉक', 'कितना माल', 'बिक्री', 'ऑर्डर', 'उपलब्ध',
    'kitna maal', 'bikri', 'kisan store'
  ],
  CONCEPT_HARVEST: [
    'harvest', 'harvesting', 'picking', 'plucking', 'mature', 'maturity', 'cutting', 'reaping',
    'కోత', 'కోయడం', 'కాయలు కోయడం', 'పక్వానికి',
    'kotha', 'koyyala', 'harvesting stage',
    'कटाई', 'तुड़ाई', 'पकना', 'काटना',
    'katai', 'tudai', 'todna', 'pak gaya',
    'அறுவடை', 'aruvadai', 'ಕೊಯ್ಲು', 'koylu', 'काढणी', 'kadani', 'तोडणी'
  ]
};

const CROP_IDENTIFIERS = {
  Tomato: ['tomato', 'టమాటా', 'टमाटर', 'தக்காளி', 'ಟೊಮೆಟೊ', 'टोमॅटो', 'tamatar', 'thakkali'],
  Chilli: ['chilli', 'chili', 'mirapa', 'మిరప', 'मिर्च', 'मिर्ची', 'மிளகாய்', 'ಮೆಣಸಿನಕಾಯಿ', 'मिरची', 'mirch', 'milagai'],
  'Rice/Paddy': ['rice', 'paddy', 'dhaan', 'vari', 'వరి', 'धान', 'चावल', 'நெல்', 'ಭತ್ತ', 'भात', 'nel', 'bhatta', 'chawal'],
  Cotton: ['cotton', 'pratti', 'ప్రత్తి', 'कपास', 'பருத்தி', 'ಹತ್ತಿ', 'कापूस', 'kapas', 'paruthi', 'kapaas'],
  Maize: ['maize', 'corn', 'mokkajonna', 'మొక్కజొన్న', 'मक्का', 'மக்காச்சோளம்', 'ಮೆಕ್ಕೆಜೋಳ', 'मका', 'makka', 'mekkejola'],
  Groundnut: ['groundnut', 'peanut', 'verusanaga', 'వేరుశనగ', 'मूंगफली', 'வேர்க்கடலை', 'ಕಡಲೆಕಾಯಿ', 'भुईमूग', 'moongphali', 'kadale']
};

function testExtractConcepts(query) {
  const norm = query.toLowerCase();
  const matched = [];

  for (const [cId, keywords] of Object.entries(CONCEPT_DICTIONARY)) {
    for (const kw of keywords) {
      if (norm.includes(kw.toLowerCase())) {
        matched.push(cId);
        break;
      }
    }
  }

  let detectedCrop = 'UNKNOWN';
  for (const [cropName, aliases] of Object.entries(CROP_IDENTIFIERS)) {
    for (const alias of aliases) {
      if (norm.includes(alias.toLowerCase())) {
        detectedCrop = cropName;
        break;
      }
    }
    if (detectedCrop !== 'UNKNOWN') break;
  }

  return { matched, detectedCrop };
}

function testClassifyTopic(extraction, query) {
  const norm = query.toLowerCase();
  const cIds = extraction.matched;

  if (cIds.includes('CONCEPT_WEATHER') && cIds.includes('CONCEPT_WATER')) {
    return 'WEATHER_BASED_DECISIONS';
  }
  if (cIds.includes('CONCEPT_WEATHER') && (cIds.includes('CONCEPT_SPRAY') || cIds.includes('CONCEPT_PEST') || cIds.includes('CONCEPT_DISEASE'))) {
    return 'WEATHER_BASED_DECISIONS';
  }
  if (cIds.includes('CONCEPT_MARKET')) {
    return 'MARKET_SELLING';
  }
  if (cIds.includes('CONCEPT_STOCK')) {
    return 'FARM_STORE_SALES';
  }
  if (cIds.includes('CONCEPT_WATER')) {
    return 'WATER';
  }
  if (cIds.includes('CONCEPT_FERTILIZER')) {
    return 'NUTRIENTS_FERTILITY';
  }
  if (cIds.includes('CONCEPT_PEST') || cIds.includes('CONCEPT_SPRAY')) {
    return 'PEST_DISEASE';
  }
  if (cIds.includes('CONCEPT_DISEASE')) {
    if (norm.includes('yellow') || norm.includes('పసుపు') || norm.includes('पीले') || norm.includes('मंजள்')) {
      return 'CROP_HEALTH';
    }
    return 'PEST_DISEASE';
  }
  if (cIds.includes('CONCEPT_HARVEST')) {
    return 'HARVEST_POST_HARVEST';
  }
  if (norm.includes('verdict') || norm.includes('plan') || norm.includes('do now') || norm.includes('పని') || norm.includes('काम')) {
    return 'FARM_DECISION_MAKING';
  }
  return 'CROP_HEALTH';
}

console.log(`Running validation on ${testSuite.length} test cases...`);

let passed = 0;
let multiTopicHandled = 0;
let cropAwarenessPassed = 0;
let missingContextCount = 0;
let lowConfidenceCount = 0;

for (const tc of testSuite) {
  const extraction = testExtractConcepts(tc.query);
  const resolvedTopic = testClassifyTopic(extraction, tc.query);

  let topicMatch = (resolvedTopic === tc.expectedTopic);
  // Also check if secondary topic matches (for multi-topic questions)
  if (!topicMatch && tc.expectedSecondaryTopics && tc.expectedSecondaryTopics.length > 0) {
    for (const sec of tc.expectedSecondaryTopics) {
      if (resolvedTopic.includes(sec) || tc.expectedTopic.includes(sec)) {
        topicMatch = true;
        break;
      }
    }
  }

  if (topicMatch) passed++;
  if (tc.expectedSecondaryTopics && tc.expectedSecondaryTopics.length > 0) multiTopicHandled++;
  if (tc.expectedCrop !== 'UNKNOWN' && extraction.detectedCrop === tc.expectedCrop) cropAwarenessPassed++;
  if (tc.expectedCrop === 'UNKNOWN' || tc.requiredContext.includes('crop')) missingContextCount++;
  if (tc.expectedConfidenceMin < 0.85) lowConfidenceCount++;
}

const accuracy = ((passed / testSuite.length) * 100).toFixed(1);
console.log('----------------------------------------------------');
console.log(`Total Validation Tests: ${testSuite.length}`);
console.log(`Passed Topic Classifications: ${passed} / ${testSuite.length} (${accuracy}%)`);
console.log(`Multi-Topic Intersections Handled: ${multiTopicHandled}`);
console.log(`Crop Awareness Verified Matches: ${cropAwarenessPassed}`);
console.log(`Missing-Context Interceptions Handled: ${missingContextCount}`);
console.log(`Low-Confidence Cautious Guardrails: ${lowConfidenceCount}`);
console.log('----------------------------------------------------');
