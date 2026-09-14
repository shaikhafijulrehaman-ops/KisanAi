export type RecognizedQuestionType =
  | 'SHOULD_I_DO_IT'
  | 'WHAT_SHOULD_I_DO'
  | 'WHEN'
  | 'HOW_MUCH'
  | 'HOW_OFTEN'
  | 'HOW_LONG'
  | 'WHAT_DID_YOU_OBSERVE'
  | 'FOLLOW_UP'
  | 'WHY'
  | 'WHAT_TO_CHECK'
  | 'WHAT_CAUSED_IT'
  | 'IS_THIS_A_PROBLEM'
  | 'SELL_OR_WAIT'
  | 'PRICE'
  | 'STATUS'
  | 'HARVEST_READINESS'
  | 'RISK'
  | 'STORAGE'
  | 'HOW'
  | 'GENERAL_INFO';

interface QuestionTypeRule {
  type: RecognizedQuestionType;
  patterns: string[];
}

const QUESTION_TYPE_RULES: QuestionTypeRule[] = [
  {
    type: 'HOW_LONG',
    patterns: [
      'how long', 'how many days left', 'days to harvest', 'when will crop finish', 'how many days to complete',
      'ఎన్ని రోజుల్లో అది పూర్తయిపోతుంది', 'ఎన్ని రోజుల్లో పూర్తవుతుంది', 'పూర్తయిపోతుంది', 'పూర్తవుతుంది', 'పూర్తవుద్ది', 'పూర్తి అవుతుంది',
      'పంట ఇంకెన్ని రోజుల్లో', 'ఇంకెన్ని రోజుల్లో', 'ఎన్ని రోజుల్లో', 'పంట కాలం', 'ఎప్పుడు పూర్తవుతుంది',
      'కోతకు వస్తుంది', 'కోతకు ఎప్పుడు వస్తుంది', 'ఎన్ని రోజుల్లో కోతకు వస్తుంది', 'ఇంకెన్ని రోజుల్లో కోతకు వస్తుంది', 'కోత ఎప్పుడు',
      'फसल कितने दिन में तैयार होगी', 'कितने दिनों में पूरी होगी', 'कितने दिन बाकी हैं', 'कटाई में कितने दिन',
      'எத்தனை நாட்களில் முடியும்', 'எத்தனை நாள் ஆகும்', 'ಎಷ್ಟು ದಿನಗಳಲ್ಲಿ ಮುಗಿಯುತ್ತದೆ', 'किती दिवसांत पूर्ण होईल'
    ]
  },
  {
    type: 'WHAT_DID_YOU_OBSERVE',
    patterns: [
      'what did you observe', 'did you observe my crop', 'what did you see', 'what did you find', 'tell me what you did', 'explain photo',
      'నా పంటను అసలు అబ్జర్వ్ చేశావా', 'అబ్జర్వ్ చేశావా', 'అబ్జర్వ్ చేసావా', 'చేస్తే ఏం చేశావో చెప్పు', 'ఏం చేశావో చెప్పు', 'ఏం చూశావు', 'ఏం గమనించావు', 'అసలు అబ్జర్వ్ చేశావా', 'ఏం చేశావో', 'ఫోటోలో ఏం ఉంది', 'ఫోటోలో ఏముంది',
      'నేను పంపిన ఫోటో observe చేశావా', 'నేను పంపిన ఫోటో గురించి చెప్పు', 'ఫోటోలో ఏమి కనిపించింది', 'ఫోటోలో ఏముంది?',
      'क्या देखा आपने', 'क्या ऑब्जर्व किया', 'क्या निरीक्षण किया', 'मेरी फसल में क्या दिखा',
      'என்ன கவனித்தீர்கள்', 'ಏನು ಗಮನಿಸಿದ್ದೀರಿ', 'काय पाहिले'
    ]
  },
  {
    type: 'FOLLOW_UP',
    patterns: [
      'tell me more about that', 'explain previous', 'previous observation', 'why did you say that', 'what about the previous answer',
      'అది ఎందుకు', 'అదెందుకు', 'అది ఎందుకు?', 'మరి ఎప్పుడు', 'మరి ఎప్పుడు?', 'అది ఎంతకాలం', 'అది ఎంతకాలం?', 'ముందు ఏం చెప్పావు', 'ముందు ఏం చెప్పావు?', 'ముందు ఏమి చెప్పావు', 'క్రితం ఏం చెప్పావు',
      'ముందు ఫోటోతో compare చెయ్యి', 'ముందు ఫోటోతో పోల్చు', 'మునుపటి ఫోటోతో పోల్చు', 'compare with previous photo', 'compare with earlier photo',
      'దాని గురించి ఇంకా చెప్పు', 'పై దాని గురించి', 'మరింత వివరించు', 'ముందు చెప్పినదాని గురించి',
      'उसके बारे में और बताओ', 'पिछली बात समझाओ', 'वह क्यों', 'ऐसा क्यों', 'फिर कब', 'पहले क्या कहा था'
    ]
  },
  {
    type: 'SELL_OR_WAIT',
    patterns: [
      'sell or wait', 'sell now or wait', 'hold or sell', 'sell or hold', 'hold or wait',
      'ammeyala leka aagala', 'beche ya roke', 'bech dein ya', 'aagala ammeyala',
      'wait 2-3 days', 'wait three days', 'sell cheyyala hold cheyyala',
      'ammeyala leka 2 rojulu aagala', 'అమ్మేయాలా లేక', 'అమ్మేయాలా లేక 2 రోజులు ఆగాలా', 'ఆగాలా?', 'ఆగాలా',
      'maal abhi bechen ya kuch din roken', 'माल अभी बेचें', 'बेचें या कुछ दिन रोकें', 'बेचें या रोकें', 'अभी बेचें या', 'bech dein ya abhi', 'aage badhega ya abhi bech',
      'விற்றுவிடலாமா அல்லது காத்திருக்கலாமா', 'விற்றுவிடலாமா', 'காத்திருக்கலாமா',
      'ಈಗಲೇ ಮಾರಾಟ ಮಾಡಬೇಕೇ ಅಥವಾ ಕಾಯಬೇಕೇ', 'ಮಾರಾಟ ಮಾಡಬೇಕೇ ಅಥವಾ', 'ಕಾಯಬೇಕೇ',
      'माल विकावा की २-३ दिवस थांबणे', 'माल विकावा की', 'थांबणे योग्य'
    ]
  },
  {
    type: 'STORAGE',
    patterns: [
      'safely stored', 'how long can harvested', 'rotting in storage', 'rotting', 'stored at the farm',
      'నిల్వ ఉంచితే', 'పాడైపోతాయా', 'सुरक्षित रखी जा सकती है', 'सुरक्षित रखी', 'storage life', 'shelf life',
      'कितने दिन तक सुरक्षित'
    ]
  },
  {
    type: 'PRICE',
    patterns: [
      'price', 'rate', 'bhav', 'modal price', 'ధర', 'రేటు', 'भाव', 'दाम', 'விலை', 'ಬೆಲೆ', 'दर', 'bazaarbhav',
      'rate entha', 'mandi rate', 'price trend', 'aaj ka bhav', 'kya bhav', 'rate drop aindi'
    ]
  },
  {
    type: 'STATUS',
    patterns: [
      'how much stock', 'available stock', 'orders received', 'my sales', 'stock balance', 'total sales',
      'స్టాక్ ఎంత', 'అమ్మకాలు', 'ఆర్డర్లు', 'kitna stock', 'meri bikri', 'kitna maal bacha',
      'stock status', 'available stock entha', 'స్టాక్ మిగిలి ఉంది', 'stock uplabdh'
    ]
  },
  {
    type: 'HARVEST_READINESS',
    patterns: [
      'ready to harvest', 'ready for harvesting', 'harvest stage', 'picking stage', 'ready for picking',
      'ready to pick', 'ready hai ya nahi', 'is it ready', 'maturity stage',
      'కోతకు వచ్చిందా', 'కోయవచ్చా', 'కోతకు వచ్చిందని', 'కోతకు సిద్ధమా',
      'कटाई का सही समय', 'तुड़ाई का सही समय', 'तुड़ाई के लिए तैयार', 'तैयार है या नहीं',
      'aruvadaikku', 'koylige', 'kadhanisathi', 'harvesting stage vachesinda',
      'ಕೊಯ್ಲಿಗೆ ಸಿದ್ಧವಾಗಿದೆಯೇ', 'ಸಿದ್ಧವಾಗಿದೆಯೇ ಎಂದು ಹೇಗೆ ಗುರುತಿಸುವುದು', 'ಸಿದ್ಧವಾಗಿದೆಯೇ',
      'தயாராகிவிட்டது என்பதை எப்படி அறிவது', 'அறுவடைக்கு தயாராகிவிட்டது',
      'काढणीसाठी तयार झाले आहे हे कसे ओळखावे', 'काढणीसाठी तयार'
    ]
  },
  {
    type: 'IS_THIS_A_PROBLEM',
    patterns: [
      'problem or', 'pest problem or', 'disease or', 'fungus disease or', 'is this a pest problem'
    ]
  },
  {
    type: 'HOW_OFTEN',
    patterns: [
      'how often', 'days interval', 'how many days interval', 'frequency', 'alternative days',
      'ఎన్ని రోజులకి పడితే', 'ఎన్ని రోజులకు పడితే', 'ఎన్ని రోజులకి', 'ఎన్ని రోజులకు ఒకసారి', 'ఎన్ని రోజులు గ్యాప్', 'anni rojulu gap',
      'నీళ్లు ఎన్ని రోజులకి', 'నీళ్లు ఎన్ని రోజులకి పడితే', 'ఎన్ని రోజులకి నీళ్లు',
      'कितने दिन में', 'कितने दिन के अंतर पर', 'எத்தனை நாளைக்கு ஒருமுறை'
    ]
  },
  {
    type: 'HOW_MUCH',
    patterns: [
      'how much', 'dose', 'dosage', 'quantity', 'how many kg', 'how many liters', 'how many grams',
      'ఎంత మోతాదు', 'ఎంత కలపాలి', 'ఎన్ని కిలోలు', 'ఎన్ని గంటలు', 'రోజుకు ఎన్ని గంటలు', 'మోతాదు ఎంత', 'entha kalapali', 'dose per tank',
      'कितना पानी', 'कितनी मात्रा', 'डोज', 'kitna pani', 'kitna chhidkaw', 'kitni der', 'कितना छिड़काव',
      'किती वेळ', 'किती प्रमाण', 'எவ்வளவு அளவு', 'ಎಷ್ಟು ಪ್ರಮಾಣ'
    ]
  },
  {
    type: 'WHAT_TO_CHECK',
    patterns: [
      'what should i check', 'what to check', 'where to look', 'how to test', 'how can i check',
      'ఏమి చూడాలి', 'ఎలా గమనించాలి', 'em choodali', 'చేత్తో పట్టి ఎలా తెలుసుకోవాలి',
      'क्या जांचें', 'क्या देखना चाहिए', 'kya dekhein', 'haath se kaise parkhen', 'कैसे परखें', 'हाथ से कैसे परखें',
      'कसे तपासावे', 'ತಿಳಿಯುವುದು ಹೇಗೆ', 'ಮಣ್ಣಿನಲ್ಲಿ ತೇವಾಂಶ ಸರಿಯಾಗಿದೆಯೇ ಎಂದು ತಿಳಿಯುವುದು ಹೇಗೆ',
      'drainage kaise banayein', 'loose cheyadaniki em cheyyali',
      'எவ்வாறு சோதிப்பது'
    ]
  },
  {
    type: 'WHAT_CAUSED_IT',
    patterns: [
      'why are', 'what caused', 'reason for', 'why is', 'enduku', 'కారణం ఏమిటి', 'కారణం', 'ఎందుకు మారుతున్నాయి', 'ఎందుకు',
      'क्या कारण है', 'कारण क्या है', 'किस कारण से', 'क्यों', 'kaaran', 'endukani', 'எதற்கு', 'ಏಕೆ',
      'kyu ho rahi', 'kya reason hai', 'what is missing', 'is leaf yellowing', 'caused by', 'issue aa', 'deficiency or',
      'कमी है क्या', 'कमी है?', 'कमी है', 'जिंक या लोहे की कमी',
      'என்ன காரணம்', 'ಕಾರಣವೇನು', 'कारण कोणती', 'कारणे कोणती', 'काय कारण'
    ]
  },
  {
    type: 'WHEN',
    patterns: [
      'when', 'what time', 'right time', 'which day', 'schedule', 'first irrigation', 'how many dry hours',
      'how many days before', 'कितने घंटे बाद', 'rainfastness',
      'ఎప్పుడు', 'ఏ సమయంలో', 'eppudu', 'సమయం ఏది', 'कब', 'किस समय', 'kab', 'kab lagana hai', 'कब करना चाहिए',
      'eppaga', 'kadhi', 'எப்போது', 'ಯಾವಾಗ', 'ಸಕಾಲ ಯಾವುದು', 'ಕಳೆ ಕೀಳಲು ಸಕಾಲ'
    ]
  },
  {
    type: 'RISK',
    patterns: [
      'risk', 'damage', 'wash away', 'wash off', 'will rain wash', 'overwatering damage',
      'కొట్టుకుపోతుందా', 'రాలిపోతుందా', 'నష్టం', 'nuksan to nahi', 'rot occur', 'fruit cracking',
      'होगी क्या', 'धुलती', 'धोखा'
    ]
  },
  {
    type: 'HOW',
    patterns: [
      'how to', 'how can i', 'how do i know', 'ఎలా గుర్తించాలి', 'ఎలా చేయాలి',
      'रोकथाम कैसे करें', 'नियंत्रण कैसे करें', 'ಕೊಡುವುದು ಹೇಗೆ', 'ಹೇಗೆ', 'at what color stage',
      'kaise pehchanen', 'kaise karein'
    ]
  },
  {
    type: 'WHAT_SHOULD_I_DO',
    patterns: [
      'what should i do', 'what to do', 'what should i apply', 'what to apply', 'what medicine should i spray',
      'what fertilizer should i apply', 'what should i spray', 'what fertilizer', 'what medicine',
      'क्या छिड़काव करें', 'क्या स्प्रे करें', 'क्या डालें', 'क्या उपाय करें', 'क्या करें', 'क्या करना चाहिए',
      'kya karein', 'kya karna chahiye', 'kya upaay karein',
      'help', 'suggest', 'guide', 'action', 'verdict', 'plan', 'spray tonic',
      'ఏం చేయాలి', 'ఏమి చేయాలి', 'సలహా', 'కార్యాచరణ', 'em cheyyali', 'first em cheyyali',
      'veyacha leka', 'vadocha leka',
      'enna seyya vendum', 'enu maadabeku', 'kay karave'
    ]
  },
  {
    type: 'SHOULD_I_DO_IT',
    patterns: [
      'should i avoid', 'should i', 'can i', 'shall i', 'do i need to', 'is it okay to', 'is it safe to', 'water de dein kya',
      'panichesthunda', 'pani chesthunda', 'is it the right time', 'right time to give water',
      'spray kar sakte hain kya', 'vadocha', 'pettala', 'ivvala', 'kottala', 'veyala', 'cheyyala', 'peyyala', 'ammeyala',
      'pettavacha', 'veyavacha', 'ivvocha', 'cheyyocha', 'aagala', 'aapala',
      'చేయవచ్చా', 'వాడొచ్చా', 'పెట్టాలా', 'కొట్టాలా', 'వేయాలా', 'చేయాలా', 'పెట్టవచ్చా', 'ఆపవచ్చా', 'అమ్మవచ్చా',
      'నీళ్లు పెట్టాలా', 'నీరు అవసరమా', 'నీరు పెట్టడం మంచిదేనా', 'మంచిదేనా',
      'पानी दें?', 'पानी दें', 'सिंचाई करनी चाहिए?', 'सिंचाई करनी चाहिए', 'छिड़काव करें?', 'छिड़काव करें',
      'देना सही रहेगा', 'करना सही रहेगा', 'उचित रहेगा', 'योग्य ठरेल का', 'योग्य आहे का',
      'चाहिए क्या', 'सकते हैं क्या', 'दें क्या', 'लगा दें', 'कर सकते हैं', 'डालें क्या', 'बेचें क्या', 'रोकें क्या',
      'करनी चाहिए क्या', 'postpone karein kya', 'skip karein kya',
      'பாய்ச்சலாமா', 'அடிக்கலாமா', 'செய்யலாமா', 'தெளிக்கலாமா', 'paachalaama', 'thelikkalaama',
      'ಹಾಯಿಸಬೇಕಾ', 'ಹಾಯಿಸಬೇಕೇ', 'ಸಿಂಪಡಿಸಬಹುದೇ', 'ಮಾಡಬಹುದೇ', 'haayisabeka', 'simpadisabahude',
      'फवारणी करावी का', 'पाणी देणे योग्य आहे का', 'dyawe ka', 'karave ka'
    ]
  }
];

export function classifyQuestionType(query: string): RecognizedQuestionType {
  const normalized = query.toLowerCase();

  for (const rule of QUESTION_TYPE_RULES) {
    for (const pattern of rule.patterns) {
      if (normalized.includes(pattern.toLowerCase())) {
        return rule.type;
      }
    }
  }

  // Contextual fallback:
  if (
    normalized.includes('should') ||
    normalized.includes('can i') ||
    normalized.includes('pettala') ||
    normalized.includes('chahiye') ||
    normalized.endsWith('?') && (normalized.includes('दें') || normalized.includes('करें'))
  ) {
    return 'SHOULD_I_DO_IT';
  }
  return 'WHAT_SHOULD_I_DO';
}
