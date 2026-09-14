import { Language } from '../../types';

export interface ConceptEvidence {
  conceptId: string;
  weight: number;
  matchedTokens: string[];
}

export interface ConceptExtractionResult {
  detectedLanguage: Language;
  normalizedQuery: string;
  detectedCrop: string;
  cropSource: 'explicit_in_query' | 'active_farm_context';
  concepts: ConceptEvidence[];
  primaryConcept: string | null;
  secondaryConcepts: string[];
  isMultiTopic: boolean;
  confidence: number;
}

// Concept dictionaries with exact phonetic and morphological anchors
const CONCEPT_DICTIONARY: Record<string, { weight: number; keywords: string[] }> = {
  CONCEPT_WATER: {
    weight: 1.0,
    keywords: [
      'water', 'watering', 'irrigate', 'irrigation', 'moisture', 'drip', 'wet', 'dry', 'droop', 'wilting', 'waterlogging', 'standing water', 'drainage',
      // Telugu & Tenglish
      'నీరు', 'నీళ్లు', 'నీళ్ళు', 'నీరు పెట్టడం', 'పారుదల', 'తేమ', 'తడి', 'బోరు', 'వాడిపో', 'ఆరిపోయి', 'డ్రిప్', 'డ్రిప్ లో', 'నడపాలి',
      'neellu', 'neelu', 'neeru', 'neellu pettala', 'water pettala', 'water ivvala', 'thadi', 'aari poindi', 'borewell neellu', 'drip on', 'drip lo', 'water gap',
      // Hindi & Hinglish
      'पानी', 'सिंचाई', 'नमी', 'पलेवा', 'सूख', 'मुरझा', 'जलभराव', 'बूंदाबांदी',
      'pani', 'paani', 'sinchai', 'pani dena', 'pani lagana', 'nami', 'sookh raha', 'water de dein', 'overwatering',
      // Tamil & Tanglish
      'தண்ணீர்', 'பாசனம்', 'ஈரப்பதம்', 'தண்ணி', 'thanneer', 'thanni', 'paasanam', 'eerappatham', 'thanni paachalaama',
      // Kannada & Kanglish
      'ನೀರು', 'ನೀರಾವರಿ', 'ತೇವಾಂಶ', 'neeru', 'neeravari', 'thevamsha', 'neeru haayisabeku', 'water kodabeku', 'haayisabeka',
      // Marathi
      'पाणी', 'सिंचन', 'ओलावा', 'वाफसा', 'pani', 'sinchan', 'olawa', 'pani dene', 'pani dyawe'
    ]
  },
  CONCEPT_PEST: {
    weight: 1.0,
    keywords: [
      'pest', 'pests', 'insect', 'insects', 'larva', 'caterpillar', 'caterpillars', 'eating leaves', 'borer', 'borers', 'whitefly', 'thrips', 'aphid', 'worms', 'bugs', 'mites', 'bollworm', 'bollworms', 'armyworm',
      // Telugu
      'కీటకం', 'పురుగు', 'పురుగులు', 'కాయ తొలుచు పురుగు', 'లద్దెపురుగు', 'తెల్లదోమ', 'తామర పురుగు', 'పచ్చదోమ', 'తామర',
      'purugu', 'purugulu', 'doma', 'tella doma', 'tamara purugu', 'chida', 'keedalu', 'borer', 'kodi pilla',
      // Hindi
      'कीट', 'कीड़े', 'इल्ली', 'सुंडी', 'फल छेदक', 'सफेद मक्खी', 'माहू', 'गुलाबी सुंडी', 'सैनिक कीट',
      'keeda', 'keede', 'illi', 'sundi', 'chhedak', 'safed makkhi', 'gulaabi sundi',
      // Tamil, Kannada, Marathi
      'பூச்சி', 'புழு', 'poochi', 'puzhu', 'காய்ப்புழு', 'ಕೀಟ', 'ಹುಳು', 'hulu', 'कीड', 'अळी', 'keed', 'ali'
    ]
  },
  CONCEPT_DISEASE: {
    weight: 1.0,
    keywords: [
      'disease', 'fungus', 'fungal', 'blight', 'wilt', 'leaf curl', 'rot', 'mildew', 'spots', 'yellowing', 'chlorosis', 'dieback', 'anthracnose', 'canker',
      // Telugu
      'తెగులు', 'ఆకుమచ్చ', 'ఆకు ముడత', 'ఎండు తెగులు', 'బూజు', 'పసుపు', 'కుళ్లు',
      'tegulu', 'macha', 'machalu', 'aaku mudatha', 'mudatha', 'muduru', 'pasupu', 'kullu', 'chlorosis',
      // Hindi
      'रोग', 'फफूंद', 'झुलसा', 'उकठा', 'पत्ती मरोड़', 'धब्बे', 'पीलापन', 'गलन', 'काले धब्बे',
      'rog', 'bimari', 'fafood', 'jhulsa', 'marod', 'dhabbe', 'peelapan', 'leaf curl',
      // Tamil, Kannada, Marathi
      'நோய்', 'noi', 'இலைச்சுருள்', 'surul', 'ரೋಗ', 'roga', 'ಮುದುರು', 'रोग', 'करपा', 'karpa', 'चुरडा'
    ]
  },
  CONCEPT_FERTILIZER: {
    weight: 1.0,
    keywords: [
      'fertilizer', 'nutrients', 'urea', 'dap', 'potash', 'npk', 'micronutrient', 'boron', 'zinc', 'tonic', 'manure', 'compost', 'gypsum', 'foliar spray',
      // Telugu
      'ఎరువు', 'ఎరువులు', 'యూరియా', 'భాస్వరం', 'పొటాష్', 'సూక్ష్మ పోషకాలు', 'బోరాన్',
      'eruvu', 'eruvulu', 'urea', 'dap', 'potash', 'poshakaalu', 'complex eruvu', 'tonic', 'boron',
      // Hindi
      'उर्वरक', 'खाद', 'यूरिया', 'डीएपी', 'पोटाश', 'एनपीके', 'पोषक', 'बोरॉन', 'जिंक',
      'urvarak', 'khad', 'poshan', 'tonic', 'boron',
      // Tamil, Kannada, Marathi
      'உரம்', 'uram', 'போரான்', 'ಗೊಬ್ಬರ', 'gobbara', 'ಬೋರಾನ್', 'ಖಾತ್', 'खत', 'khat'
    ]
  },
  CONCEPT_SPRAY: {
    weight: 0.9,
    keywords: [
      'spray', 'spraying', 'apply', 'pesticide', 'fungicide', 'insecticide', 'dose', 'dosage', 'tank', 'chemical', 'neem oil',
      // Telugu
      'పిచికారీ', 'మందు కొట్టాలి', 'స్ప్రే', 'పురుగుమందు', 'మందు',
      'mandhu', 'mandhu kottala', 'spray cheyala', 'pichikari', 'purugumandhu',
      // Hindi
      'छिड़काव', 'दवा डालना', 'स्प्रे', 'कीटनाशक', 'दवा',
      'chhidkaw', 'dawa', 'spray karna', 'keetnashak',
      // Tamil, Kannada, Marathi
      'மருந்து', 'marunthu', 'தெளித்தல்', 'thelikka', 'சிಂಪಡಣೆ', 'simpadane', 'ಔಷಧಿ', 'फवारणी', 'fawarani'
    ]
  },
  CONCEPT_WEATHER: {
    weight: 1.0,
    keywords: [
      'rain', 'rainfall', 'weather', 'forecast', 'wind', 'storm', 'humidity', 'cloudy', 'sunny', 'temperature', 'heat', 'fog', 'thunderstorm',
      // Telugu
      'వర్షం', 'వాన', 'వాతావరణం', 'గాలి', 'ఉరుములు', 'పొగమంచు', 'చినుకులు',
      'varsham', 'vaana', 'chinukulu', 'gaali', 'cloudy', 'rain forecast',
      // Hindi
      'बारिश', 'वर्षा', 'मौसम', 'हवा', 'धूप', 'आंधी', 'बादल', 'कोहरा', 'बूंदाबांदी',
      'barish', 'mausam', 'hawa', 'aandhi', 'badal',
      // Tamil, Kannada, Marathi
      'மழை', 'mazhai', 'வானிலை', 'மಳೆಯಾಗುವ', 'ಮಳೆ', 'male', 'ಹವಾಮಾನ', 'पाऊस', 'paus', 'हवामान'
    ]
  },
  CONCEPT_MARKET: {
    weight: 1.0,
    keywords: [
      'market', 'mandi', 'price', 'modal price', 'apmc', 'auction', 'trader',
      // Telugu
      'మార్కెట్', 'మండి', 'ధర', 'రేటు', 'అమ్మకం', 'అమ్మేయాలా', 'అమ్మకానికి',
      'dharalu', 'rate entha', 'ammeyala', 'bhavam', 'mandi rate', 'price trend',
      // Hindi
      'मंडी', 'बाजार', 'भाव', 'दाम', 'बिक्री', 'बेचना', 'बेचें', 'मंदा',
      'mandi bhav', 'aaj ka rate', 'bech dein', 'bazaarbhav',
      // Tamil, Kannada, Marathi
      'சந்தை', 'விலை', 'மண்டி', 'santhai', 'vilai', 'விற்கலாமா', 'ಮಾರುಕಟ್ಟೆ', 'ಬೆಲೆ', 'marukatte', 'ಮಾರಾಟ', 'बाजारभाव', 'दर', 'bazarbhav', 'विकावे'
    ]
  },
  CONCEPT_STOCK: {
    weight: 1.0,
    keywords: [
      'stock', 'available stock', 'inventory', 'store', 'order', 'orders', 'sales', 'kg left', 'listing', 'kisanai store',
      // Telugu
      'స్టాక్', 'నిల్వ', 'అమ్మకాలు', 'ఆర్డర్లు', 'ఫార్మ్ స్టోర్',
      'stock entha', 'nilva', 'orders vacchaya', 'kisanai store',
      // Hindi
      'स्टॉक', 'कितना माल', 'बिक्री', 'ऑर्डर', 'उपलब्ध', 'किसान स्टोर',
      'kitna maal', 'bikri', 'kisan store'
    ]
  },
  CONCEPT_HARVEST: {
    weight: 0.9,
    keywords: [
      'harvest', 'harvesting', 'picking', 'plucking', 'mature', 'maturity', 'cutting', 'reaping', 'breaker stage',
      // Telugu
      'కోత', 'కోయడం', 'కాయలు కోయడం', 'పక్వానికి',
      'kotha', 'koyyala', 'harvesting stage',
      // Hindi
      'कटाई', 'तुड़ाई', 'पकना', 'काटना',
      'katai', 'tudai', 'todna', 'pak gaya',
      // Tamil, Kannada, Marathi
      'அறுவடை', 'aruvadai', 'aruvadaikku', 'கொಯ್ಲು', 'ಕೊಯ್ಲು', 'ಕೊಯ್ಲಿಗೆ', 'ಸಿದ್ಧವಾಗಿದೆಯೇ', 'koylu', 'koylige', 'काढणी', 'काढणीसाठी', 'kadani', 'तोडणी'
    ]
  },
  CONCEPT_WEED: {
    weight: 1.0,
    keywords: [
      'weed', 'weeds', 'weeding', 'herbicide', 'weedicide',
      // Telugu
      'కలుపు', 'కలుపు మొక్కలు', 'కలుపు తీయడం', 'kalupu',
      // Hindi
      'खरपतवार', 'निराई', 'गुड़ाई', 'खरपतवारनाशक', 'kharpatwar', 'nirai',
      // Tamil, Kannada, Marathi
      'களை', 'kalai', 'ಕಳೆ', 'kale', 'तण', 'tan'
    ]
  },
  CONCEPT_SOIL: {
    weight: 0.9,
    keywords: [
      'soil', 'earth', 'clay', 'sand', 'loam', 'compaction', 'aeration', 'soil health',
      // Telugu
      'మట్టి', 'నేల', 'ఎర్ర నేల', 'నల్ల రేగడి', 'matti', 'nela',
      // Hindi
      'मिट्टी', 'दोमट', 'काली मिट्टी', 'लाल मिट्टी', 'mitti',
      // Tamil, Kannada, Marathi
      'மண்', 'mannil', 'ಮಣ್ಣು', 'mannu', 'जमीन', 'jaminit'
    ]
  },
  CONCEPT_GROWTH_DURATION: {
    weight: 1.0,
    keywords: [
      'duration', 'days to harvest', 'harvest days', 'maturity period', 'how many days left', 'crop complete', 'finish', 'when will it complete', 'growing days', 'lifecycle',
      // Telugu
      'ఎన్ని రోజులు', 'ఎన్ని రోజుల్లో', 'పూర్తవుతుంది', 'పూర్తయిపోతుంది', 'పూర్తవుద్ది', 'పూర్తి అవుతుంది', 'పంట కాలం', 'కోతకు వస్తుంది', 'కోత ఎప్పుడు', 'రోజులకి అయిపోతుంది', 'ఎప్పుడు వస్తుంది', 'ఇంకెన్ని రోజుల్లో',
      'enni rojullo', 'poorthi avuthundi', 'poorthaipothundi', 'panta kalam', 'kothaku vasthundi', 'eppudu vasthundi',
      // Hindi
      'कितने दिन', 'कितने दिनों में', 'फसल कब पकेगी', 'कटाई कब', 'अवधि', 'कितने दिन बाकी', 'kitne din', 'kitne dinon mein', 'fasal kab taiyar',
      // Tamil, Kannada, Marathi
      'எத்தனை நாள்', 'எத்தனை நாட்கள்', 'அறுவடை எப்போது', 'ethanai naatkal', 'ಎಷ್ಟು ದಿನ', 'ಎಷ್ಟು ದಿನಗಳಲ್ಲಿ', 'ಕೊಯ್ಲು ಯಾವಾಗ', 'eshtu dina', 'किती दिवस', 'किती दिवसांत', 'काढणी कधी', 'kiti diwas'
    ]
  },
  CONCEPT_IMAGE_OBSERVATION: {
    weight: 1.0,
    keywords: [
      'observe', 'observed', 'observation', 'what did you see', 'did you observe', 'my crop photo', 'leaf photo', 'analyze photo', 'what did you analyze', 'tell me what you saw', 'explain photo',
      // Telugu
      'అబ్జర్వ్ చేశావా', 'అబ్జర్వ్ చేసావా', 'పరిశీలించావా', 'ఏం చేశావో చెప్పు', 'ఏం చూసావు', 'ఏం చూశావు', 'ఫోటో చూశావా', 'ఫోటోలో ఏం ఉంది', 'ఫోటోలో ఏముంది', 'నా పంటను చూశావా', 'ఏం అబ్జర్వ్ చేశావు', 'అసలు అబ్జర్వ్ చేశావా', 'ఏం చేశావో', 'నేను పంపిన ఫోటో', 'ఫోటో గురించి చెప్పు', 'ఏమి కనిపించింది', 'ఫోటోలో ఏమి కనిపించింది',
      'observe chesava', 'em chusavu', 'em chesavo cheppu', 'photo chusava', 'em kanipinchindi', 'photo lo emundi',
      // Hindi
      'क्या देखा', 'क्या निरीक्षण किया', 'ऑब्जर्व किया', 'फोटो में क्या है', 'मेरी फसल देखी', 'kya dekha', 'kya observe kiya', 'photo dekhi',
      // Tamil, Kannada, Marathi
      'கவனித்தீர்களா', 'பார்த்தீர்களா', 'புகைப்படத்தில் என்ன', 'enna paartheergal', 'ಏನು ನೋಡಿದ್ದೀರಿ', 'ಗಮನಿಸಿದ್ದೀರಾ', 'ಫೋಟೋದಲ್ಲಿ ಏನು', 'enu nodidiri', 'काय पाहिले', 'निरीक्षण केले का', 'फोटोमध्ये काय', 'kay pahile'
    ]
  },
  CONCEPT_ACTION_MEMORY: {
    weight: 1.0,
    keywords: [
      'what did i do', 'last action', 'what did i water', 'my last task', 'what did i apply', 'what did i spray', 'what did we do',
      // Telugu
      'నేను చివరిసారిగా ఏం చేశాను', 'చివరిసారిగా ఏం చేశాను', 'చివరిసారి ఏం చేశాం', 'లాస్ట్ టైమ్ ఏం చేశాం', 'నేను ఏం వేశాను', 'నేను ఏమి చేశాను', 'చివరిగా ఏం చేశాను', 'చివరిసారిగా నేను ఏం చేశాను చెప్పు',
      'chivarisariga em chesam', 'nenu em chesanu', 'last time em chesam', 'chivarisariga em chesamu',
      // Hindi
      'मैंने पिछली बार क्या किया', 'आखिरी बार क्या किया', 'maine kya kiya', 'pichhli baar kya kiya',
      // Tamil, Kannada, Marathi
      'நான் கடைசியாக என்ன செய்தேன்', 'kadaisiyaaga enna seithen', 'ನಾನು ಕೊನೆಯದಾಗಿ ಏನು ಮಾಡಿದೆ', 'koneyadagi enu madide', 'मी शेवटी काय केले', 'me shewati kay kele'
    ]
  },
  CONCEPT_FOLLOW_UP: {
    weight: 1.0,
    keywords: [
      'why is that', 'why so', 'why that', 'and when', 'how long is that', 'what did you say earlier', 'what did you say before', 'compare with previous', 'compare with previous photo', 'compare with earlier photo',
      // Telugu
      'అది ఎందుకు', 'అదెందుకు', 'ఎందుకు అలా', 'ఎందుకని', 'మరి ఎప్పుడు', 'అది ఎంతకాలం', 'ముందు ఏం చెప్పావు', 'ముందు ఏమి చెప్పావు', 'క్రితం ఏం చెప్పావు', 'ముందు ఫోటోతో compare చెయ్యి', 'ముందు ఫోటోతో పోల్చు', 'మునుపటి ఫోటోతో పోల్చు', 'దాని గురించి ఇంకా చెప్పు', 'పై దాని గురించి',
      'adi enduku', 'mari eppudu', 'adi enthakalam', 'mundu em cheppavu', 'photo compare cheyyi',
      // Hindi
      'वह क्यों', 'ऐसा क्यों', 'फिर कब', 'वह कितने समय तक', 'पहले क्या कहा था', 'पिछली फोटो से तुलना करो', 'पिछली बात बताओ',
      // Tamil, Kannada, Marathi
      'அது ஏன்', 'அப்புறம் எப்போது', 'முந்தைய புகைப்படத்துடன் ஒப்பிடு', 'ಅದು ಏಕೆ', 'ಮತ್ತೆ ಯಾವಾಗ', 'ಹಿಂದಿನ ಫೋಟೋದೊಂದಿಗೆ ಹೋಲಿಕೆ ಮಾಡಿ', 'ते का', 'मग कधी', 'मागील फोटोशी तुलना करा'
    ]
  }
};


const CROP_IDENTIFIERS: Record<string, string[]> = {
  Tomato: [
    'tomato', 'tamata', 'tamatar', 'టమాటా', 'టమాట', 'టొమాటో', 'టమోటా', 'టమాటా తోట', 'టమాటాకి',
    'टमाटर', 'तमातर', 'தக்காளி', 'thakkali', 'ಟೊಮೆಟೊ', 'टोमॅटो'
  ],
  Chilli: [
    'chilli', 'chili', 'mirapa', 'మిరప', 'మిర్చి', 'పచ్చిమిర్చి', 'ఎండుమిర్చి', 'మిరప తోట', 'మిరపకి',
    'मिर्च', 'मिर्ची', 'हरी मिर्च', 'लाल मिर्च', 'மிளகாய்', 'milagai', 'ಮೆಣಸಿನಕಾಯಿ', 'menasinakayi', 'मिरची', 'mirchi'
  ],
  'Rice/Paddy': [
    'rice', 'paddy', 'dhaan', 'dhan', 'vari', 'వరి', 'వరి పంట', 'వరి మడి', 'వరిచేను', 'వరికి',
    'धान', 'चावल', 'நெல்', 'nel', 'ಭತ್ತ', 'bhatta', 'भात', 'bhat'
  ],
  Cotton: [
    'cotton', 'pratti', 'patti', 'ప్రత్తి', 'పత్తి', 'ప్రత్తి పంట', 'పత్తికి', 'పత్తి చేను',
    'कपास', 'नरमा', 'कपास की फसल', 'பருத்தி', 'paruthi', 'ಹತ್ತಿ', 'hatti', 'कापूस', 'kapus', 'kapas'
  ],
  Maize: [
    'maize', 'corn', 'mokkajonna', 'jonna', 'మొక్కజొన్న', 'జొన్న', 'మొక్కజొన్న తోట', 'మొక్కజొన్నకి',
    'मक्का', 'भुट्टा', 'कॉर्न', 'மக்காச்சோளம்', 'makkacholam', 'ಮೆಕ್ಕೆಜೋಳ', 'mekkejola', 'मका', 'maka', 'makka'
  ],
  Groundnut: [
    'groundnut', 'peanut', 'verusanaga', 'వేరుశనగ', 'పల్లీ', 'పల్లీలు', 'వేరుశనగ తోట', 'వేరుశనగకి', 'వేరుశనగకు',
    'గ్రౌండ్ నట్', 'గ్రౌండ్‌నట్', 'గ్రౌండ్నట్', 'గ్రౌండ్ నటికి', 'గ్రౌండ్నట్కి', 'గ్రౌండ్నట్ తోట', 'గ్రౌండ్ నట్ తోట', 'పల్లీ తోట',
    'ground nut', 'groundnutki', 'groundnutku',
    'मूंगफली', 'मूंगफली की फसल', 'सिंगदाना', 'वेरशनेगा', 'வேர்க்கடலை', 'verkadalai', 'ಕಡಲೆಕಾಯಿ', 'kadale', 'kadalekaayi', 'भुईमूग', 'bhuimug', 'shengdana'
  ]
};

export function extractAgriculturalConcepts(
  query: string,
  activeFarmCrop = 'Tomato'
): ConceptExtractionResult {
  const normalized = query.toLowerCase().trim();

  // 1. Precise Multilingual Language Detection
  let detectedLang: Language = 'en';

  if (/[\u0C00-\u0C7F]/.test(query)) {
    detectedLang = 'te';
  } else if (/[\u0B80-\u0BFF]/.test(query)) {
    detectedLang = 'ta';
  } else if (/[\u0C80-\u0CFF]/.test(query)) {
    detectedLang = 'kn';
  } else if (/[\u0900-\u097F]/.test(query)) {
    if (
      normalized.includes('आहे') ||
      normalized.includes('करावे') ||
      normalized.includes('द्यावे') ||
      normalized.includes('पिकाला') ||
      normalized.includes('पिकाची') ||
      normalized.includes('कोणते') ||
      normalized.includes('पिवळी') ||
      normalized.includes('ठिबक') ||
      normalized.includes('फुलोऱ्यात') ||
      normalized.includes('तोडणी')
    ) {
      detectedLang = 'mr';
    } else {
      detectedLang = 'hi';
    }
  } else {
    // Transliterated patterns
    if (
      normalized.includes('neellu') ||
      normalized.includes('pettala') ||
      normalized.includes('ivvala') ||
      normalized.includes('cheyyali') ||
      normalized.includes('ivala') ||
      normalized.includes('eppudu') ||
      normalized.includes('aakulu') ||
      normalized.includes('aari poindi') ||
      normalized.includes('enduku') ||
      normalized.includes('vachindi') ||
      normalized.includes('undhi') ||
      normalized.includes('ammeyala') ||
      normalized.includes('ga undi') ||
      normalized.includes('ki ') ||
      normalized.includes('lo ')
    ) {
      detectedLang = 'te';
    } else if (
      normalized.includes('kya') ||
      normalized.includes('karein') ||
      normalized.includes('hai') ||
      normalized.includes('lagana') ||
      normalized.includes('paani') ||
      normalized.includes('batao') ||
      normalized.includes('daalen') ||
      normalized.includes('chahiye') ||
      normalized.includes('hoga') ||
      normalized.includes('barish') ||
      normalized.includes('me ')
    ) {
      detectedLang = 'hi';
    } else if (
      normalized.includes('irukku') ||
      normalized.includes('pannanum') ||
      normalized.includes('thanni') ||
      normalized.includes('paachalaama') ||
      normalized.includes('payirukku')
    ) {
      detectedLang = 'ta';
    } else if (
      normalized.includes('beku') ||
      normalized.includes('maadabeku') ||
      normalized.includes('belege') ||
      normalized.includes('haayisabeka') ||
      normalized.includes('eshtu')
    ) {
      detectedLang = 'kn';
    } else if (
      normalized.includes('ahe') ||
      normalized.includes('karave') ||
      normalized.includes('dyaycha') ||
      normalized.includes('pikala') ||
      normalized.includes('dyawe')
    ) {
      detectedLang = 'mr';
    }
  }

  // 2. Explicit Crop Detection
  let detectedCrop = activeFarmCrop;
  let cropSource: 'explicit_in_query' | 'active_farm_context' = 'active_farm_context';

  for (const [cropName, aliases] of Object.entries(CROP_IDENTIFIERS)) {
    for (const alias of aliases) {
      const isLatin = /^[a-zA-Z0-9\s]+$/.test(alias);
      if (isLatin) {
        const reg = new RegExp(`\\b${alias}\\b`, 'i');
        if (reg.test(normalized)) {
          detectedCrop = cropName;
          cropSource = 'explicit_in_query';
          break;
        }
      } else {
        if (normalized.includes(alias.toLowerCase())) {
          detectedCrop = cropName;
          cropSource = 'explicit_in_query';
          break;
        }
      }
    }
    if (cropSource === 'explicit_in_query') break;
  }

  // 3. Concept Evidence Accumulation (with word boundaries for latin tokens)
  const matchedConcepts: ConceptEvidence[] = [];

  for (const [cId, data] of Object.entries(CONCEPT_DICTIONARY)) {
    const matchedTokens: string[] = [];
    for (const kw of data.keywords) {
      const isLatin = /^[a-zA-Z0-9\s]+$/.test(kw);
      if (isLatin) {
        const reg = new RegExp(`\\b${kw}\\b`, 'i');
        if (reg.test(normalized)) {
          matchedTokens.push(kw);
        }
      } else {
        if (normalized.includes(kw.toLowerCase())) {
          matchedTokens.push(kw);
        }
      }
    }

    if (matchedTokens.length > 0) {
      const weight = Math.min(1.0, data.weight * (0.7 + 0.15 * matchedTokens.length));
      matchedConcepts.push({
        conceptId: cId,
        weight,
        matchedTokens
      });
    }
  }

  matchedConcepts.sort((a, b) => b.weight - a.weight);

  const primaryConcept = matchedConcepts.length > 0 ? matchedConcepts[0].conceptId : null;
  const secondaryConcepts = matchedConcepts.slice(1).map(c => c.conceptId);
  const isMultiTopic = matchedConcepts.length > 1;

  let confidence = 0.70;
  if (matchedConcepts.length > 0) {
    confidence = Math.min(0.98, 0.82 + matchedConcepts[0].weight * 0.16);
  }

  return {
    detectedLanguage: detectedLang,
    normalizedQuery: normalized,
    detectedCrop,
    cropSource,
    concepts: matchedConcepts,
    primaryConcept,
    secondaryConcepts,
    isMultiTopic,
    confidence
  };
}
