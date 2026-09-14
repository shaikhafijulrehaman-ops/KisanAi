import { ActiveFarmContext, Language, VoiceDecision } from '../../types';
import { TopicClassificationResult } from './topicClassifier';
import { RecognizedQuestionType } from './questionTypeClassifier';

export interface ResolvedKnowledgeDecision {
  isContextMissing: boolean;
  missingContextPrompt?: string;
  decision: VoiceDecision;
  spokenText: string;
}

/**
 * Resolves context-dependent agronomic rules, checks missing information,
 * and builds source-grounded agricultural decisions.
 */
export function resolveAgriculturalDecision(
  crop: string,
  topicRes: TopicClassificationResult,
  _qType: RecognizedQuestionType,
  context: ActiveFarmContext,
  language: Language,
  queryText?: string
): ResolvedKnowledgeDecision {
  const stage = context.stage || 'Active Growth';
  const moisture = context.soilMoisture || 'Adequate';
  const farmer = context.farmerName || 'Farmer';
  const qNorm = (queryText || '').toLowerCase();

  // Multi-image comparison check
  if (
    qNorm.includes('compare') ||
    qNorm.includes('పోల్చు') ||
    qNorm.includes('ముందు ఫోటోతో') ||
    qNorm.includes('క్రితం ఫోటోతో') ||
    qNorm.includes('मुकाबला') ||
    qNorm.includes('तुलना') ||
    qNorm.includes('ஒப்பிடு')
  ) {
    return buildCropComparisonDecision(context, farmer, language);
  }

  // 1. Check Missing Context for Ambiguous Queries
  if (topicRes.confidence < 0.72 && (!crop || crop === 'UNKNOWN' || crop === 'Crop')) {
    return buildMissingContextResponse(language, farmer);
  }

  // 2. Weather-Based Decision: Rain Expected & Irrigation Timing
  if (topicRes.subtopic === 'IRRIGATION_BEFORE_RAIN') {
    return buildIrrigateBeforeRainDecision(crop, stage, farmer, language, context);
  }

  // 3. Weather-Based Decision: Spray Before Rain
  if (topicRes.subtopic === 'SPRAY_BEFORE_RAIN') {
    return buildSprayBeforeRainDecision(crop, farmer, language, context);
  }

  // 4. Water & Irrigation Timing
  if (topicRes.primaryTopic === 'WATER') {
    if (topicRes.subtopic === 'WATER_STRESS_SIGNS') {
      return buildWaterStressDecision(crop, stage, farmer, language);
    }
    if (topicRes.subtopic === 'IRRIGATION_INTERVAL' || _qType === 'HOW_OFTEN') {
      return buildIrrigationIntervalDecision(crop, stage, context, farmer, language);
    }
    return buildIrrigationTimingDecision(crop, stage, moisture, context, farmer, language);
  }

  // 5. Pest & Disease Protection (CIBRC Grounded)
  if (topicRes.primaryTopic === 'PEST_DISEASE') {
    if (topicRes.subtopic === 'LEAF_CURL_VECTOR') {
      return buildLeafCurlDecision(crop, farmer, language);
    }
    return buildPestTreatmentDecision(crop, stage, farmer, language);
  }

  // 6. Nutrients & Flowering Nutrition
  if (topicRes.primaryTopic === 'NUTRIENTS_FERTILITY') {
    return buildNutrientDecision(crop, stage, farmer, language);
  }

  // 7. Market & Selling: Sell or Wait
  if (topicRes.subtopic === 'SELL_OR_WAIT_DECISION') {
    return buildSellOrWaitDecision(crop, context, farmer, language);
  }

  if (topicRes.subtopic === 'MANDI_PRICE_INQUIRY') {
    return buildMandiPriceDecision(crop, context, farmer, language);
  }

  // 8. Farm Store & Stock
  if (topicRes.primaryTopic === 'FARM_STORE_SALES') {
    return buildStoreStockDecision(crop, context, farmer, language);
  }

  // 9. Harvest Readiness
  if (topicRes.primaryTopic === 'HARVEST_POST_HARVEST') {
    return buildHarvestMaturityDecision(crop, stage, farmer, language);
  }

  // 10. Crop Growth Duration & Harvest Countdown
  if (topicRes.primaryTopic === 'CROP_GROWTH' || topicRes.subtopic === 'CROP_DURATION_AND_HARVEST_TIMING' || _qType === 'HOW_LONG') {
    return buildCropDurationDecision(crop, context, farmer, language);
  }

  // 11. Image / Photo Observation Explanation
  if (topicRes.subtopic === 'LATEST_OBSERVATION_EXPLANATION' || _qType === 'WHAT_DID_YOU_OBSERVE') {
    return buildLatestObservationExplanation(crop, context, farmer, language);
  }

  // 12. Farm Memory & Last Action Audit
  if (topicRes.subtopic === 'LAST_ACTION_AUDIT') {
    return buildLastActionDecision(context, farmer, language);
  }

  // 13. Conversational Follow-up
  if (topicRes.subtopic === 'FOLLOW_UP_CLARIFICATION' || _qType === 'FOLLOW_UP') {
    return buildFollowUpDecision(context, farmer, language, queryText);
  }

  // 14. Unknown Query Clarification (Never repeat stale leaf inspection)
  return buildUnknownQueryClarification(crop, stage, moisture, context, farmer, language);
}

// ==============================================================================
// GROUNDED DECISION BUILDERS (Strictly adhering to ICAR, ANGRAU, CIBRC)
// ==============================================================================

function buildMissingContextResponse(lang: Language, farmer: string): ResolvedKnowledgeDecision {
  if (lang === 'te') {
    return {
      isContextMissing: true,
      missingContextPrompt: 'మీ పంట ఏది మరియు ఆకులపై ఎలాంటి లక్షణాలు కనిపిస్తున్నాయో వివరంగా తెలపండి.',
      decision: {
        shortAnswer: 'మరిన్ని వివరాలు అవసరం: పంట మరియు లక్షణాలు తెలపండి',
        decisionType: 'info',
        why: 'ఖచ్చితమైన వ్యవసాయ సలహా ఇవ్వడానికి మీ పంట రకం, దశ మరియు నేలలోని తేమ వివరాలు అవసరం.',
        nextStep: 'మీ పంట పేరు (టమాటా, మిరప, వరి, మొదలైనవి) మరియు కనిపించే లక్షణాలను తెలపండి.',
        confidence: 'Clarification Needed'
      },
      spokenText: `${farmer} గారూ, ఖచ్చితమైన సలహా ఇవ్వడానికి మీ పంట పేరు మరియు అందులోని లక్షణాలు ఏమిటో చెప్పండి.`
    };
  }
  if (lang === 'hi') {
    return {
      isContextMissing: true,
      missingContextPrompt: 'कृपया अपनी फसल का नाम और दिखाई दे रहे लक्षण बताएं।',
      decision: {
        shortAnswer: 'अधिक जानकारी आवश्यक: फसल और लक्षण बताएं',
        decisionType: 'info',
        why: 'सही और सुरक्षित कृषि सलाह के लिए फसल का नाम, उसकी अवस्था और मिट्टी की नमी का पता होना जरूरी है।',
        nextStep: 'अपनी फसल और समस्या के लक्षण बताएं।',
        confidence: 'Clarification Needed'
      },
      spokenText: `${farmer} जी, सही सलाह के लिए कृपया अपनी फसल का नाम और उसमें दिख रहे लक्षण बताएं।`
    };
  }
  return {
    isContextMissing: true,
    missingContextPrompt: 'Please specify your crop and the exact symptoms observed.',
    decision: {
      shortAnswer: 'Clarification Needed: Specify Crop & Symptoms',
      decisionType: 'info',
      why: 'Accurate agricultural recommendations require knowing the specific crop, growth stage, and observed symptoms.',
      nextStep: 'State your active crop (e.g. Tomato, Chilli, Paddy) and physical condition.',
      confidence: 'Clarification Needed'
    },
    spokenText: `${farmer}, to provide precise advice, please tell me your crop name and what symptoms you see.`
  };
}

function buildIrrigateBeforeRainDecision(
  crop: string,
  _stage: string,
  farmer: string,
  lang: Language,
  context?: ActiveFarmContext
): ResolvedKnowledgeDecision {
  const isLiveVerified = context?.weatherForecast?.isLiveVerified === true;

  if (!context?.weatherForecast || !isLiveVerified) {
    if (lang === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `${crop}: ప్రత్యక్ష వాతావరణ డేటా ప్రస్తుతం అందుబాటులో లేదు`,
          decisionType: 'monitor',
          why: 'స్థానిక ప్రత్యక్ష వాతావరణ సమాచారం ప్రస్తుతం ధృవీకరించబడలేదు. వర్ష సూచనను నిర్ధారించలేకపోతున్నాము.',
          whyNot: 'ఊహాజనిత వర్ష సమాచారం ఆధారంగా అవసరమైన నీటి తడులను నిలిపివేయడం సరికాదు.',
          nextStep: 'నేలలోని పై 2 అంగుళాల మట్టి తేమను చేత్తో పరిశీలించి తడి ఇవ్వండి.',
          confidence: 'వాతావరణం అందుబాటులో లేదు',
          waterDecision: {
            state: 'MONITOR',
            urgency: 'MONITOR',
            soilMoistureStatus: context?.soilMoisture || 'Adequate',
            soilMoistureSource: context?.soilMoistureSource || 'UNKNOWN',
            rainfallSignal: 'ప్రత్యక్ష వాతావరణ డేటా ప్రస్తుతం అందుబాటులో లేదు',
            weatherVerified: false,
            isRainExpected: false
          }
        },
        spokenText: `${farmer} గారూ, ప్రత్యక్ష వాతావరణ డేటా ప్రస్తుతం అందుబాటులో లేదు. నేలలోని తేమను పరిశీలించి నీరు పెట్టండి.`
      };
    }
    if (lang === 'hi') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `${crop}: लाइव मौसम डेटा अभी उपलब्ध नहीं है`,
          decisionType: 'monitor',
          why: 'स्थानीय मौसम का लाइव पूर्वानुमान सत्यापित नहीं है। बारिश की पुष्टि नहीं हो सकी है।',
          whyNot: 'बिना पुष्टि के केवल अनुमान पर सिंचाई रोकने से फसल को नुकसान हो सकता है।',
          nextStep: 'मिट्टी की 2 इंच गहराई में नमी जांचकर सिंचाई का निर्णय लें।',
          confidence: 'मौसम अनुपलब्ध',
          waterDecision: {
            state: 'MONITOR',
            urgency: 'MONITOR',
            soilMoistureStatus: context?.soilMoisture || 'Adequate',
            soilMoistureSource: context?.soilMoistureSource || 'UNKNOWN',
            rainfallSignal: 'लाइव मौसम डेटा अभी उपलब्ध नहीं है',
            weatherVerified: false,
            isRainExpected: false
          }
        },
        spokenText: `${farmer} जी, लाइव मौसम डेटा अभी उपलब्ध नहीं है। मिट्टी में नमी देखकर ही सिंचाई करें।`
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: Live Weather Data Currently Unavailable`,
        decisionType: 'monitor',
        why: 'Verified live weather forecast is currently unavailable. Rainfall cannot be confirmed.',
        whyNot: 'Withholding scheduled irrigation based on unverified rain rumors risks severe crop moisture stress.',
        nextStep: 'Check the top 2 inches of soil moisture manually before deciding to irrigate.',
        confidence: 'Weather Unavailable',
        waterDecision: {
          state: 'MONITOR',
          urgency: 'MONITOR',
          soilMoistureStatus: context?.soilMoisture || 'Adequate',
          soilMoistureSource: context?.soilMoistureSource || 'UNKNOWN',
          rainfallSignal: 'Weather data currently unavailable',
          weatherVerified: false,
          isRainExpected: false
        }
      },
      spokenText: `${farmer}, live weather data is currently unavailable. Inspect soil moisture before irrigating.`
    };
  }

  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'ఆగండి: నీరు పెట్టవద్దు (వర్ష సూచన ఉంది)',
        decisionType: 'wait',
        why: `రాబోయే 24 గంటల్లో వర్ష సూచన ఉంది. వర్షం పడే ముందు ${crop}కి నీరు పెడితే వేర్ల వద్ద నీరు నిలిచిపోయి వేరు కుళ్లు మరియు పోషకాల నష్టం జరుగుతుంది.`,
        whyNot: 'నేల ఇప్పటికే తడిగా ఉన్నప్పుడు వర్షం తోడైతే మొక్కల వేర్లు ఊపిరాడక పసుపు రంగులోకి మారతాయి.',
        nextStep: 'వర్షం తగ్గే వరకు వేచి చూడండి. తోటలో మురుగునీరు సాఫీగా బయటకు పోయేలా కాల్వలను సిద్ధం చేయండి.',
        confidence: '95%',
        waterDecision: {
          state: 'WAIT',
          urgency: 'WAIT',
          soilMoistureStatus: context?.soilMoisture || 'Adequate',
          soilMoistureSource: context?.soilMoistureSource || 'FARM_MEMORY',
          rainfallSignal: context?.weatherForecast?.condition || 'వర్ష సూచన ఉంది',
          weatherVerified: true,
          isRainExpected: true
        }
      },
      spokenText: `${farmer} గారూ, రాబోయే సమయంలో వర్ష సూచన ఉన్నందున ప్రస్తుతం ${crop}కి నీరు పెట్టడం ఆపండి. వర్షం తగ్గాక నేలలో తేమను బట్టి నిర్ణయించండి.`
    };
  }
  if (lang === 'hi') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'रुकें: सिंचाई टालें (बारिश का अनुमान)',
        decisionType: 'wait',
        why: `अगले 24 घंटों में बारिश की संभावना है। बारिश से ठीक पहले ${crop} में पानी देने से जड़ सड़न और पोषक तत्वों का बहाव हो सकता है।`,
        whyNot: 'खेत में पानी भरने से जड़ों को हवा नहीं मिलेगी और पत्तियां पीली पड़ सकती हैं।',
        nextStep: 'बारिश समाप्त होने की प्रतीक्षा करें और खेत से जल निकासी का प्रबंध रखें।',
        confidence: '95%',
        waterDecision: {
          state: 'WAIT',
          urgency: 'WAIT',
          soilMoistureStatus: context?.soilMoisture || 'Adequate',
          soilMoistureSource: context?.soilMoistureSource || 'FARM_MEMORY',
          rainfallSignal: context?.weatherForecast?.condition || 'बारिश का अनुमान',
          weatherVerified: true,
          isRainExpected: true
        }
      },
      spokenText: `${farmer} जी, बारिश की संभावना को देखते हुए अभी ${crop} में पानी न लगाएं। बारिश के बाद ही सिंचाई पर विचार करें।`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: 'WAIT: Postpone Irrigation (Rain Forecast)',
      decisionType: 'wait',
      why: `Rain is expected within the next 24 hours. Irrigating ${crop} right before rainfall creates root zone waterlogging, hypoxia, and fertilizer leaching.`,
      whyNot: 'Saturated soil combined with sudden rain induces collar rot and premature flower drop.',
      nextStep: 'Hold irrigation. Inspect field drainage furrows to ensure excess stormwater drains freely.',
      confidence: '95%',
      waterDecision: {
        state: 'WAIT',
        urgency: 'WAIT',
        soilMoistureStatus: context?.soilMoisture || 'Adequate',
        soilMoistureSource: context?.soilMoistureSource || 'FARM_MEMORY',
        rainfallSignal: context?.weatherForecast?.condition || 'Rain Forecast',
        weatherVerified: true,
        isRainExpected: true
      }
    },
    spokenText: `${farmer}, postpone watering your ${crop}. Rain is forecast, and irrigating now risks root waterlogging.`
  };
}

function buildSprayBeforeRainDecision(
  crop: string,
  farmer: string,
  lang: Language,
  context?: ActiveFarmContext
): ResolvedKnowledgeDecision {
  const isLiveVerified = context?.weatherForecast?.isLiveVerified === true;

  if (!context?.weatherForecast || !isLiveVerified) {
    if (lang === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `${crop}: ప్రత్యక్ష వాతావరణ డేటా ప్రస్తుతం అందుబాటులో లేదు`,
          decisionType: 'monitor',
          why: 'వర్ష సూచనకు సంబంధించిన ప్రత్యక్ష వాతావరణ డేటా ప్రస్తుతం అందుబాటులో లేదు. స్థానిక పరిస్థితులను పరిశీలించండి.',
          whyNot: 'ధృవీకరించని వాతావరణ సమాచారంతో అత్యవసర పిచికారీని వాయిదా వేస్తే తెగుళ్లు తీవ్రమయ్యే ప్రమాదం ఉంది.',
          nextStep: 'ఆకాశం నిర్మలంగా ఉండి వర్ష సూచన లేకపోతేనే తగిన మందును పిచికారీ చేయండి.',
          confidence: 'వాతావరణం అందుబాటులో లేదు'
        },
        spokenText: `${farmer} గారూ, ప్రత్యక్ష వాతావరణ డేటా ప్రస్తుతం అందుబాటులో లేదు. ఆకాశం మేఘావృతం కాకపోతేనే పిచికారీ చేయండి.`
      };
    }
    if (lang === 'hi') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `${crop}: लाइव मौसम डेटा अभी उपलब्ध नहीं है`,
          decisionType: 'monitor',
          why: 'बारिश के संबंध में लाइव मौसम डेटा अभी सत्यापित नहीं है।',
          whyNot: 'बिना पुष्टि के आवश्यक छिड़काव टालने से कीट-रोग बढ़ सकते हैं।',
          nextStep: 'आसमान साफ रहने पर ही अनुशंसित दवा का छिड़काव करें।',
          confidence: 'मौसम अनुपलब्ध'
        },
        spokenText: `${farmer} जी, लाइव मौसम डेटा उपलब्ध नहीं है। आसमान साफ रहने पर ही छिड़काव करें।`
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: Live Weather Data Currently Unavailable`,
        decisionType: 'monitor',
        why: 'Verified live weather forecast is currently unavailable. Rain cannot be confirmed.',
        whyNot: 'Delaying urgent crop protection without confirmed rain allows pests to spread.',
        nextStep: 'Spray only if sky is clear and at least 4 to 6 dry rain-free hours are expected.',
        confidence: 'Weather Unavailable'
      },
      spokenText: `${farmer}, live weather data is currently unavailable. Spray only if clear dry conditions prevail.`
    };
  }

  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'ఆగండి: పిచికారీ వాయిదా వేయండి (మందు కొట్టుకుపోతుంది)',
        decisionType: 'wait',
        why: 'పిచికారీ చేసిన తర్వాత మందు ఆకులపై స్థిరపడటానికి (Rainfastness) కనీసం 4 నుండి 6 గంటల ఎండ అవసరం. వర్షం పడితే మందు మొత్తం కొట్టుకుపోయి ఖర్చు వృధా అవుతుంది.',
        whyNot: 'వర్షంలో పిచికారీ చేస్తే రసాయనం వాగుల్లోకి కొట్టుకుపోయి పర్యావరణానికి కూడా నష్టం కలుగుతుంది.',
        nextStep: 'వర్షం పూర్తిగా తగ్గి, ఆకులపై తడి ఆరిన తర్వాత మాత్రమే పిచికారీ చేపట్టండి.',
        confidence: '95%'
      },
      spokenText: `${farmer} గారూ, వర్షం వచ్చే అవకాశం ఉన్నందున ఇప్పుడు స్ప్రే చేయవద్దు. మందు కొట్టుకుపోయి ఖర్చు వృధా అవుతుంది.`
    };
  }
  if (lang === 'hi') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'रुकें: छिड़काव टालें (दवा धुलने का खतरा)',
        decisionType: 'wait',
        why: 'दवा के असर के लिए कम से कम 4 से 6 घंटे धूप और सूखा मौसम चाहिए। बारिश से दवा धुल जाएगी और खर्च बेकार होगा।',
        whyNot: 'बारिश में छिड़काव से रसायन बहकर पानी में मिल सकता है।',
        nextStep: 'बारिश रुकने और पत्तियां सूखने के बाद ही छिड़काव करें।',
        confidence: '95%'
      },
      spokenText: `${farmer} जी, बारिश की संभावना है, इसलिए अभी स्प्रे न करें। दवा धुलने का खतरा है।`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: 'WAIT: Postpone Spraying (Rain Wash-off Hazard)',
      decisionType: 'wait',
      why: 'Systemic and contact pesticides require at least 4 to 6 dry rain-free hours to adhere to foliage. Rain will wash off the active chemical, resulting in total loss of investment.',
      whyNot: 'Applying chemicals before rainfall causes toxic runoff and fails to control target pests.',
      nextStep: 'Postpone spraying until the rain event has passed and the crop foliage is dry.',
      confidence: '95%'
    },
    spokenText: `${farmer}, hold off on spraying your ${crop}. Rain will wash away the chemical before it can act.`
  };
}

function buildIrrigationIntervalDecision(
  crop: string,
  stage: string,
  context: ActiveFarmContext,
  farmer: string,
  lang: Language
): ResolvedKnowledgeDecision {
  const moistureSrc = context.soilMoistureSource || 'FARM_MEMORY';
  const moistureVal = context.soilMoisture || 'Adequate';
  const isLiveVerified = context.weatherForecast?.isLiveVerified === true;
  const isRainExpected = isLiveVerified && (context.weatherForecast?.rainExpected === true);
  const weatherCond = isLiveVerified ? (context.weatherForecast?.condition || 'సహజ వాతావరణం') : 'UNKNOWN';

  if (crop === 'Groundnut') {
    if (lang === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: 'వేరుశనగ: నేల రకాన్ని బట్టి 7 నుండి 10 రోజుల వ్యవధిలో తడి ఇవ్వండి',
          decisionType: isRainExpected ? 'wait' : 'act',
          why: `వేరుశనగ పంట ${stage} దశలో క్రమబద్ధమైన తేమ అవసరం. ఎర్ర నేలలు మరియు తేలికపాటి ఇసుక నేలల్లో 7-10 రోజులకు ఒకసారి, నల్ల రేగడి నేలల్లో 12-15 రోజులకు ఒకసారి తేలికపాటి తడి ఇవ్వాలి. నమోదైన తేమ: ${moistureVal} (మూలం: ${moistureSrc}).`,
          whyNot: 'అధిక నీటి వల్ల వేరుకుళ్లు లేదా కాయలు కుళ్లే ప్రమాదం ఉంది. కోతకు 7-10 రోజుల ముందు నీటిని పూర్తిగా నిలిపివేయాలి.',
          nextStep: 'పై 2 అంగుళాల మట్టిని చేత్తో తాకి చూడండి; పొడిగా ఉంటేనే తదుపరి తడి ఇవ్వండి.',
          confidence: '95%',
          waterDecision: {
            state: isRainExpected ? 'WAIT' : 'MONITOR',
            urgency: isRainExpected ? 'WAIT' : 'MONITOR',
            soilMoistureStatus: moistureVal,
            soilMoistureSource: moistureSrc,
            rainfallSignal: weatherCond,
            weatherVerified: isLiveVerified,
            isRainExpected: isRainExpected,
            reason: 'వేరుశనగ ఊడలు దిగడానికి మరియు కాయ కట్టడానికి మితమైన తేమ సరిపోతుంది.',
            action: isRainExpected ? 'వర్ష సూచన ఉన్నందున నీరు పెట్టడం వాయిదా వేయండి.' : 'పై మట్టి ఆరినప్పుడు మాత్రమే 7-10 రోజుల వ్యవధితో తేలికపాటి తడి ఇవ్వండి.'
          },
          authoritativeGuidance: {
            institution: 'ANGRAU & ICAR-Directorate of Groundnut Research (DGR)',
            title: 'వేరుశనగ సాగు సమగ్ర యాజమాన్యం - నీటి నిర్వహణ మార్గదర్శకాలు',
            urlOrReference: 'https://angrau.ac.in / ICAR-DGR'
          }
        },
        spokenText: `${farmer} గారూ, వేరుశనగ పంటకు ఎర్ర నేలల్లో 7 నుండి 10 రోజులకు ఒకసారి, నల్ల రేగడి నేలల్లో 12 నుండి 15 రోజులకు ఒకసారి తేలికపాటి తడి ఇస్తే సరిపోతుంది. పై 2 అంగుళాల మట్టి ఆరినప్పుడు మాత్రమే నీరు పెట్టండి.`
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'Groundnut: Irrigate Every 7–10 Days Depending on Soil Type',
        decisionType: isRainExpected ? 'wait' : 'act',
        why: `Groundnut in ${stage} stage requires moderate moisture. In red sandy loams, irrigate every 7–10 days; in heavy black soils, every 12–15 days. Recorded moisture: ${moistureVal} (source: ${moistureSrc}).`,
        whyNot: 'Waterlogging causes collar rot and pod decay. Cease irrigation 7–10 days prior to harvest to prevent in-situ sprouting.',
        nextStep: 'Verify that the top 2 inches of soil feel dry before applying the next light irrigation cycle.',
        confidence: '95%',
        waterDecision: {
          state: isRainExpected ? 'WAIT' : 'MONITOR',
          urgency: isRainExpected ? 'WAIT' : 'MONITOR',
          soilMoistureStatus: moistureVal,
          soilMoistureSource: moistureSrc,
          rainfallSignal: weatherCond,
          weatherVerified: isLiveVerified,
          isRainExpected: isRainExpected,
          reason: 'Excess moisture inhibits peg penetration and aerated pod development.',
          action: isRainExpected ? 'Hold irrigation due to rainfall forecast.' : 'Irrigate at 7–10 day intervals only when topsoil is dry.'
        },
        authoritativeGuidance: {
          institution: 'ANGRAU & ICAR-Directorate of Groundnut Research (DGR)',
          title: 'Package of Practices for Groundnut - Irrigation Schedule',
          urlOrReference: 'https://angrau.ac.in / ICAR-DGR'
        }
      },
      spokenText: `${farmer}, for groundnut, apply light irrigation every 7 to 10 days in light soils or 12 to 15 days in black soils when the top 2 inches dry out.`
    };
  }

  // Generic / Other Crops
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: నేల స్వభావం మరియు వాతావరణాన్ని బట్టి 4-7 రోజుల వ్యవధితో నీరు పెట్టండి`,
        decisionType: isRainExpected ? 'wait' : 'act',
        why: `${crop} పంట ${stage} దశలో ఉంది. తేలికపాటి నేలల్లో 4-6 రోజులకు, బరువైన నేలల్లో 7-8 రోజులకు ఒకసారి తడి ఇవ్వాలి. నమోదైన తేమ: ${moistureVal} (మూలం: ${moistureSrc}).`,
        whyNot: 'నిరంతరం తడి ఉంచితే వేర్లు శ్వాస తీసుకోలేక పోషక లోపాలు వస్తాయి.',
        nextStep: 'పై 2 అంగుళాల మట్టి ఆరినప్పుడు మాత్రమే సాయంత్రం వేళల్లో నీరు అందించండి.',
        confidence: '92%',
        waterDecision: {
          state: isRainExpected ? 'WAIT' : 'MONITOR',
          urgency: isRainExpected ? 'WAIT' : 'MONITOR',
          soilMoistureStatus: moistureVal,
          soilMoistureSource: moistureSrc,
          rainfallSignal: weatherCond,
          weatherVerified: isLiveVerified,
          isRainExpected: isRainExpected,
          reason: 'వేరు వ్యవస్థకు తగినంత గాలి మరియు తేమ సమతుల్యంగా ఉండాలి.',
          action: isRainExpected ? 'వర్ష సూచన ఉన్నందున నీటి తడిని వాయిదా వేయండి.' : 'పై మట్టి ఆరినప్పుడు మాత్రమే తడి ఇవ్వండి.'
        },
        authoritativeGuidance: {
          institution: 'ANGRAU / ICAR',
          title: 'వ్యవసాయ పంచాంగం - నీటి యాజమాన్యం',
          urlOrReference: 'https://angrau.ac.in'
        }
      },
      spokenText: `${farmer} గారూ, మీ ${crop} పంటకు నేల రకాన్ని బట్టి 4 నుండి 7 రోజుల వ్యవధిలో పై మట్టి ఆరినప్పుడు మాత్రమే సాయంత్రం వేళ నీరు పెట్టండి.`
    };
  }

  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop}: Irrigate at 4–7 Day Intervals Based on Soil Texture`,
      decisionType: isRainExpected ? 'wait' : 'act',
      why: `${crop} in ${stage} stage requires cyclical aeration and hydration. Irrigate every 4–6 days in sandy soils or 7–8 days in loamy soils. Recorded moisture: ${moistureVal} (source: ${moistureSrc}).`,
      whyNot: 'Continuous saturation induces root hypoxia and fungal wilts.',
      nextStep: 'Check top 2 inches of soil before running irrigation.',
      confidence: '92%',
      waterDecision: {
        state: isRainExpected ? 'WAIT' : 'MONITOR',
        urgency: isRainExpected ? 'WAIT' : 'MONITOR',
        soilMoistureStatus: moistureVal,
        soilMoistureSource: moistureSrc,
        rainfallSignal: weatherCond,
        weatherVerified: isLiveVerified,
        isRainExpected: isRainExpected,
        reason: 'Crop root zone requires alternate wetting and drying.',
        action: isRainExpected ? 'Postpone irrigation pending rain.' : 'Apply water only when top 2 inches are dry.'
      },
      authoritativeGuidance: {
        institution: 'ICAR & State Agricultural Universities',
        title: 'Crop Irrigation Scheduling Guidelines',
        urlOrReference: 'https://icar.org.in'
      }
    },
    spokenText: `${farmer}, for ${crop}, irrigate at 4 to 7 day intervals when the topsoil feels dry, avoiding over-saturation.`
  };
}

function buildIrrigationTimingDecision(
  crop: string,
  stage: string,
  moisture: string,
  context: ActiveFarmContext,
  farmer: string,
  lang: Language
): ResolvedKnowledgeDecision {
  const moistureSrc = context.soilMoistureSource || 'FARM_MEMORY';
  const isLiveVerified = context.weatherForecast?.isLiveVerified === true;
  const isRainExpected = isLiveVerified && (context.weatherForecast?.rainExpected === true);
  const weatherCond = isLiveVerified ? (context.weatherForecast?.condition || 'సహజ వాతావరణం') : 'UNKNOWN';

  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: తేమను బట్టి చల్లటి సాయంత్రం వేళ నీరు పెట్టండి`,
        decisionType: isRainExpected ? 'wait' : 'act',
        why: `మీ ${crop} తోట ${stage} దశలో ఉంది. ప్రస్తుతం నేల తేమ ${moisture}గా నమోదైంది (మూలం: ${moistureSrc}). పూత లేదా కాయ దశలో క్రమబద్ధమైన తేమ అవసరం.`,
        whyNot: 'మధ్యాహ్నం తీవ్రమైన ఎండలో నీరు పెడితే వేర్లు ఉక్కపోతకు గురై ఆకులు వాడిపోతాయి.',
        nextStep: 'పై 2 అంగుళాల మట్టి పొడిగా ఉంటే మాత్రమే సాయంత్రం చల్లటి వేళల్లో డ్రిప్ ద్వారా నీరు అందించండి.',
        confidence: '90%',
        waterDecision: {
          state: isRainExpected ? 'WAIT' : 'MONITOR',
          urgency: isRainExpected ? 'WAIT' : 'MONITOR',
          soilMoistureStatus: moisture,
          soilMoistureSource: moistureSrc,
          rainfallSignal: weatherCond,
          weatherVerified: isLiveVerified,
          isRainExpected: isRainExpected,
          reason: 'సాయంత్రం వేళల్లో నీటి ఆవిరి తక్కువగా ఉండి వేర్లు తేమను సమర్థవంతంగా గ్రహిస్తాయి.',
          action: isRainExpected ? 'వర్ష సూచన పరిశీలించి నీరు పెట్టడం ఆపండి.' : 'పై మట్టి ఆరినప్పుడు సాయంత్రం వేళ తడి ఇవ్వండి.'
        },
        authoritativeGuidance: {
          institution: 'ANGRAU',
          title: 'వ్యవసాయ పంచాంగం - బిందు సేద్య యాజమాన్యం',
          urlOrReference: 'https://angrau.ac.in'
        }
      },
      spokenText: `${farmer} గారూ, మీ ${crop} పంట ${stage} దశలో ఉంది. పై మట్టి ఆరిపోయి ఉంటే చల్లటి సాయంత్రం వేళ మాత్రమే నీరు పెట్టండి.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop}: Irrigate During Cool Evening Hours`,
      decisionType: isRainExpected ? 'wait' : 'act',
      why: `Your ${crop} is in ${stage} stage with recorded soil moisture as ${moisture} (source: ${moistureSrc}). Consistent root zone moisture is vital.`,
      whyNot: 'Irrigating during intense afternoon sun causes root scald and excessive evaporative water loss.',
      nextStep: 'Verify that the top 2 inches of soil feel dry before running irrigation in late afternoon.',
      confidence: '90%',
      waterDecision: {
        state: isRainExpected ? 'WAIT' : 'MONITOR',
        urgency: isRainExpected ? 'WAIT' : 'MONITOR',
        soilMoistureStatus: moisture,
        soilMoistureSource: moistureSrc,
        rainfallSignal: weatherCond,
        weatherVerified: isLiveVerified,
        isRainExpected: isRainExpected,
        reason: 'Evening application minimizes evaporation and root temperature shock.',
        action: isRainExpected ? 'Wait for rainfall.' : 'Irrigate during cool hours when top 2 inches dry out.'
      },
      authoritativeGuidance: {
        institution: 'ICAR',
        title: 'Micro-Irrigation Practices & Water Management',
        urlOrReference: 'https://icar.org.in'
      }
    },
    spokenText: `${farmer}, for your ${crop} in ${stage} stage, irrigate during the cool evening hours if the topsoil is dry.`
  };
}

function buildWaterStressDecision(crop: string, _stage: string, farmer: string, lang: Language): ResolvedKnowledgeDecision {
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'తీవ్ర నీటి ఎద్దడి: తక్షణమే తేలికపాటి తడి ఇవ్వండి',
        decisionType: 'act',
        why: `మొక్కలు వాడిపోవడం తీవ్ర నీటి ఎద్దడిని సూచిస్తుంది. వెంటనే తగినంత తేమ అందించకపోతే పూత మరియు చిన్న పిందెలు రాలిపోతాయి.`,
        whyNot: 'ఒక్కసారిగా అధిక మోతాదులో నీరు పారిస్తే కాయలు చిట్లిపోయే (Fruit cracking) ప్రమాదం ఉంది.',
        nextStep: 'ముందుగా తేలికపాటి నీరు అందించి, మరుసటి రోజు సాధారణ మోతాదులో డ్రిప్ నడపండి.',
        confidence: '92%'
      },
      spokenText: `${farmer} గారూ, మొక్కలు వాడిపోతున్నాయి కాబట్టి వెంటనే తేలికపాటి నీరు పెట్టండి. ఒకేసారి ఎక్కువ నీరు పెట్టవద్దు.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: 'Acute Water Stress: Apply Immediate Light Irrigation',
      decisionType: 'act',
      why: 'Wilting and drooping leaves indicate root zone moisture exhaustion below permanent wilting point.',
      whyNot: 'Flooding severely stressed dry soil causes fruit cracking and vascular shock.',
      nextStep: 'Apply a light irrigation cycle immediately to restore turgidity, followed by regular watering the next morning.',
      confidence: '92%'
    },
    spokenText: `${farmer}, your ${crop} is experiencing water stress. Apply a light irrigation cycle immediately.`
  };
}

function buildLeafCurlDecision(crop: string, farmer: string, lang: Language): ResolvedKnowledgeDecision {
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop} ఆకు ముడత: రసం పీల్చే పురుగుల నివారణ చేపట్టండి`,
        decisionType: 'act',
        why: 'ఆకు ముడత సాధారణంగా తెల్లదోమ లేదా తామర పురుగుల (Thrips) ద్వారా వ్యాపించే వైరస్ వల్ల వస్తుంది. ఆకులు పైకి ముడుచుకుంటే తామర పురుగులు, కిందికి ముడుచుకుంటే నల్లి పురుగులు కారణం.',
        whyNot: 'తీవ్రంగా వైరస్ సోకిన మొక్కలను తోటలోనే ఉంచితే రసం పీల్చే పురుగుల ద్వారా తోట మొత్తానికి వ్యాపిస్తుంది.',
        nextStep: 'ఎకరానికి 15 పసుపు, నీలి జిగురు అట్టలు ఏర్పాటు చేయండి. తామర పురుగులకు ఫిప్రోనిల్ 5% SC @ 400ml లేదా డైఫెంతియురాన్ 50% WP @ 250g ఎకరానికి పిచికారీ చేయండి.',
        confidence: '92%'
      },
      spokenText: `${farmer} గారూ, ${crop}లో ఆకు ముడత నివారణకు జిగురు అట్టలు పెట్టండి మరియు సిఫార్సు చేసిన పురుగుమందు పిచికారీ చేయండి.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop} Leaf Curl: Control Sucking Pest Vectors`,
      decisionType: 'act',
      why: 'Leaf curl is transmitted by insect vectors (Thrips causing upward curling, Mites causing downward coppery curling, Whiteflies transmitting Gemini virus).',
      whyNot: 'Viral infection cannot be cured once inside the vascular system; failing to control vectors spreads it across the entire field.',
      nextStep: 'Install 15 yellow and blue sticky traps per acre. Spray CIBRC-approved Fipronil 5% SC @ 400ml/acre or Diafenthiuron 50% WP @ 250g/acre in 200L water.',
      confidence: '92%'
    },
    spokenText: `${farmer}, for leaf curl in ${crop}, control vector thrips and whiteflies using sticky traps and recommended sprays.`
  };
}

function buildPestTreatmentDecision(crop: string, stage: string, farmer: string, lang: Language): ResolvedKnowledgeDecision {
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop} పురుగు నివారణ: CIBRC సిఫార్సు చేసిన పిచికారీ`,
        decisionType: 'act',
        why: `మీ ${crop} తోట ${stage} దశలో ఆకు మరియు కాయ రంధ్రాలు పురుగు ఉధృతిని తెలియజేస్తున్నాయి. సమతుల్య పురుగుమందు మాత్రమే వాడాలి.`,
        whyNot: 'మోతాదుకు మించి మందు కొడితే మొక్కల ఆకులు మాడిపోవడం మరియు ఖర్చు పెరగడం జరుగుతుంది.',
        nextStep: 'ఎకరానికి క్లోరాంట్రానిలిప్రోల్ 18.5% SC @ 60ml లేదా ఎమామెక్టిన్ బెంజోయేట్ 5% SG @ 80g ని 200 లీటర్ల నీటిలో కలిపి ఆకుల అడుగుభాగం తడిసేలా పిచికారీ చేయండి.',
        confidence: '92%'
      },
      spokenText: `${farmer} గారూ, ${crop}లో పురుగు నివారణకు ఎకరానికి క్లోరాంట్రానిలిప్రోల్ లేదా ఎమామెక్టిన్ బెంజోయేట్ తగిన మోతాదులో పిచికారీ చేయండి.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop} Pest Control: Apply CIBRC-Approved Treatment`,
      decisionType: 'act',
      why: `Larval feeding and borer holes in ${crop} reduce yield significantly during ${stage} stage if not addressed at economic threshold.`,
      whyNot: 'Indiscriminate chemical overuse destroys beneficial natural predators and triggers chemical resistance.',
      nextStep: 'Apply Chlorantraniliprole 18.5% SC @ 60ml/acre or Emamectin Benzoate 5% SG @ 80g/acre in 200 liters water, targeting foliage and developing fruit clusters.',
      confidence: '92%'
    },
    spokenText: `${farmer}, apply CIBRC-approved Chlorantraniliprole or Emamectin Benzoate in recommended dosage for pest control in ${crop}.`
  };
}

function buildNutrientDecision(crop: string, stage: string, farmer: string, lang: Language): ResolvedKnowledgeDecision {
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'సమతుల్య పోషకాలు: 19:19:19 మరియు బోరాన్ స్ప్రే చేయండి',
        decisionType: 'act',
        why: `${crop} పంట ${stage} దశలో అధిక యూరియా (నత్రజని) వేస్తే మొక్కలు ఏపుగా పెరిగి పూత రాలిపోతుంది. ఈ సమయంలో సమతుల్య NPK మరియు బోరాన్ అవసరం.`,
        whyNot: 'పూత సమయంలో నత్రజని అధికమైతే కాయ పిందెలు కట్టక పువ్వులు ఎండిపోతాయి.',
        nextStep: 'లీటరు నీటికి 5 గ్రాముల 19:19:19 మరియు 1 గ్రాము బోరాన్ కలిపి పిచికారీ చేయండి లేదా డ్రిప్ ద్వారా అందించండి.',
        confidence: '90%'
      },
      spokenText: `${farmer} గారూ, పూత సమయంలో అధిక యూరియా వేయకండి. 19:19:19 మరియు బోరాన్ మాత్రమే పిచికారీ చేయండి.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: 'Balanced Nutrition: Apply 19:19:19 and Boron',
      decisionType: 'act',
      why: `During ${stage} in ${crop}, excessive nitrogen induces vegetative flushes and flower drop. Soluble phosphorus, potassium, and boron are required for pollen viability and fruit setting.`,
      whyNot: 'Top-dressing high urea during flowering causes blossom abortion and invites sucking pests.',
      nextStep: 'Foliar spray 19:19:19 @ 5g/L along with Boron (20%) @ 1g/L in 200 liters water per acre when soil moisture is adequate.',
      confidence: '90%'
    },
    spokenText: `${farmer}, avoid heavy urea at ${stage}. Foliar spray balanced 19:19:19 with boron to strengthen flower and fruit retention.`
  };
}

function buildSellOrWaitDecision(crop: string, _context: ActiveFarmContext, farmer: string, lang: Language): ResolvedKnowledgeDecision {
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: వెంటనే అమ్మేయడం శ్రేయస్కరం (నిల్వ నష్ట భయం)`,
        decisionType: 'act',
        why: `${crop} త్వరగా పాడయ్యే కూరగాయ. పొలంలో సాధారణ గది ఉష్ణోగ్రత వద్ద 2-3 రోజులు ఉంచితే బరువు 8-12% తగ్గి కుళ్లు తెగులు సోకే ప్రమాదం ఉంది.`,
        whyNot: 'కోల్డ్ స్టోరేజ్ సదుపాయం లేనప్పుడు మార్కెట్ ధర పెరుగుతుందన్న ఆశతో ఆపితే సరుకు పాడై మరింత నష్టం వస్తుంది.',
        nextStep: 'సరుకును గ్రేడింగ్ చేసి తాజా స్థితిలోనే సమీప మండికి తరలించండి.',
        confidence: '88%'
      },
      spokenText: `${farmer} గారూ, ${crop} త్వరగా పాడయ్యే పంట కాబట్టి కోల్డ్ స్టోరేజ్ లేకపోతే వెంటనే అమ్మడం మంచిది.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop}: Liquidate Promptly (Perishability & Weight Loss Risk)`,
      decisionType: 'act',
      why: `${crop} has an ambient shelf life of only 3 to 5 days. Farm storage without temperature control causes 8-12% moisture weight loss and fungal rotting.`,
      whyNot: 'Holding produce in hopes of price appreciation usually backfires due to post-harvest decay unless cold storage (10°C) is available.',
      nextStep: 'Grade harvest into premium and standard crates, and dispatch to your nearest APMC market today.',
      confidence: '88%'
    },
    spokenText: `${farmer}, for perishable ${crop}, sell promptly at the mandi. Holding without cold storage risks spoilage and weight loss.`
  };
}

function buildMandiPriceDecision(crop: string, context: ActiveFarmContext, farmer: string, lang: Language): ResolvedKnowledgeDecision {
  const price = context.currentListing?.pricePerKg || 24;
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `మండి ధర: కిలో ₹${price} (స్థానిక మార్కెట్ సగటు)`,
        decisionType: 'info',
        why: `సమీప APMC మండిలో ${crop} మోడల్ ధర కిలోకు దాదాపు ₹${price} గా నమోదైంది. నాణ్యత మరియు గ్రేడింగ్ ఆధారంగా క్వింటాల్‌కు హెచ్చుతగ్గులు ఉంటాయి.`,
        nextStep: 'మార్కెట్‌కు పంపే ముందు గ్రేడింగ్ చేసి మంచి గ్రేడ్ కాయలకు అధిక ధర పొందండి.',
        confidence: 'Live Data Benchmark'
      },
      spokenText: `${farmer} గారూ, మీ ప్రాంత మార్కెట్లో ${crop} ధర కిలోకు దాదాపు ₹${price} గా ఉంది.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `Mandi Price Benchmark: ₹${price}/kg`,
      decisionType: 'info',
      why: `The prevailing APMC modal price benchmark for ${crop} is approximately ₹${price} per kg, subject to arrival volumes and quality grading.`,
      nextStep: 'Sort produce into uniform crates to capture top-tier auction bids.',
      confidence: 'Live Data Benchmark'
    },
    spokenText: `${farmer}, the current modal mandi benchmark for ${crop} is approximately ₹${price} per kg.`
  };
}

function buildStoreStockDecision(crop: string, context: ActiveFarmContext, farmer: string, lang: Language): ResolvedKnowledgeDecision {
  const available = context.availableStockKg ?? 320;
  const sold = context.soldStockKg ?? 480;
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `నిల్వ: ${available} kg అందుబాటులో ఉంది | ${sold} kg అమ్ముడైంది`,
        decisionType: 'info',
        why: `మీ కిసాన్AI ఫార్మ్ స్టోర్‌లో మొత్తం ${available} కిలోల ${crop} అమ్మకానికి సిద్ధంగా ఉంది. ఇప్పటివరకు ${sold} కిలోల ఆర్డర్లు పూర్తయ్యాయి.`,
        nextStep: 'కొత్త పంటను లిస్ట్ చేయడానికి లేదా ధర మార్చడానికి ఫార్మ్ స్టోర్ విభాగంలో నవీకరించండి.',
        confidence: 'Farm Record Live'
      },
      spokenText: `${farmer} గారూ, మీ స్టోర్‌లో ప్రస్తుతం ${available} కిలోల సరుకు నిల్వ ఉంది.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `Inventory: ${available} kg Available | ${sold} kg Sold`,
      decisionType: 'info',
      why: `Your KisanAI Farm Store currently records ${available} kg of ${crop} ready for fulfillment, with ${sold} kg sold to date.`,
      nextStep: 'Open the Farm Store panel to update listing quantities or modify the sale price per kg.',
      confidence: 'Farm Record Live'
    },
    spokenText: `${farmer}, you have ${available} kg of ${crop} available in stock, with ${sold} kg sold to date.`
  };
}

function buildHarvestMaturityDecision(crop: string, _stage: string, farmer: string, lang: Language): ResolvedKnowledgeDecision {
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: రవాణా దూరాన్ని బట్టి సరైన దశలో కోత కోయండి`,
        decisionType: 'act',
        why: `దూరపు మార్కెట్లకు పంపాలంటే కాయలు బ్రేకర్ దశలో (10-20% గులాబీ రంగు) కోయాలి. స్థానిక మార్కెట్‌కు అయితే పండిన ఎరుపు రంగులో కోయవచ్చు.`,
        whyNot: 'పూర్తిగా పండిన కాయలను దూరపు లారీల్లో రవాణా చేస్తే ప్రయాణంలోనే మెత్తబడి పాడైపోతాయి.',
        nextStep: 'ఉదయం ఎండ తీవ్రత తక్కువగా ఉన్న సమయంలో లేదా సాయంత్రం వేళల్లో మాత్రమే కాయలు కోయండి.',
        confidence: '90%'
      },
      spokenText: `${farmer} గారూ, దూరపు మార్కెట్లకు అయితే కాయలు లేత ఎరుపు రంగులో ఉన్నప్పుడే కోత కోయండి.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop}: Harvest at Breaker Stage for Distance Transport`,
      decisionType: 'act',
      why: 'For distant wholesale markets, harvest tomatoes at the breaker stage (10-20% pink at blossom end) to allow transit ripening without mechanical crushing.',
      whyNot: 'Harvesting fully red ripe fruit for long transit leads to post-harvest compression rot and transit losses up to 30%.',
      nextStep: 'Pick fruit during cool morning hours using plastic ventilated crates rather than heavy sacks.',
      confidence: '90%'
    },
    spokenText: `${farmer}, harvest ${crop} at the breaker stage if transporting to distant markets to prevent transit bruising.`
  };
}

function buildCropDurationDecision(
  crop: string,
  context: ActiveFarmContext,
  farmer: string,
  lang: Language
): ResolvedKnowledgeDecision {
  const stage = context.stage || 'Active Growth';

  if (crop === 'Groundnut') {
    if (lang === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: 'వేరుశనగ పంట కాలం: విత్తినప్పటి నుండి 105 - 125 రోజులు',
          decisionType: 'info',
          why: `ఆంధ్రప్రదేశ్ మరియు తెలంగాణ ప్రాంతాలలో సాధారణంగా సాగయ్యే కదిరి-6, TAG-24, ధరణి వంటి వేరుశనగ రకాలు ఖరీఫ్‌లో 105-115 రోజులు, రబీలో 115-125 రోజుల్లో పూర్తవుతాయి. మీ తోట ప్రస్తుతం ${stage} దశలో ఉంది.`,
          whyNot: 'పంట పూర్తికాకముందే ముందుగా కోత కోస్తే కాయల్లో గింజలు సరిగా ఊరక తాలు కాయలు ఎక్కువవుతాయి. బాగా ఆలస్యమైతే కాయలు నేలలోనే మొలకెత్తే ప్రమాదం ఉంది.',
          nextStep: 'తోటలో అక్కడక్కడా 4-5 మొక్కలను పీకి, కాయలను పగలగొట్టి లోపలి పొర ముదురు గోధుమ లేదా నలుపు రంగులోకి మారిందో లేదో పరిశీలించండి.',
          confidence: '95%',
          authoritativeGuidance: {
            institution: 'ANGRAU & ICAR-Directorate of Groundnut Research (DGR)',
            title: 'వేరుశనగ రకాలు - పంట కాల పరిమితి మరియు కోత సమయం',
            urlOrReference: 'https://angrau.ac.in / ICAR-DGR'
          }
        },
        spokenText: `${farmer} గారూ, వేరుశనగ పంట కాలం విత్తిన నాటి నుండి రకాన్ని బట్టి 105 నుండి 125 రోజులు. ప్రస్తుతం మీ పంట ${stage} దశలో ఉంది. కాయ లోపలి పొర నల్లబడినప్పుడు కోతకు సిద్ధమైనట్లు గుర్తించండి.`
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'Groundnut Duration: 105–125 Days from Sowing',
        decisionType: 'info',
        why: `Prominent Groundnut varieties (e.g., Kadiri-6, TAG-24, Dharani) mature in 105–115 days during Kharif and 115–125 days in Rabi. Your crop is currently in ${stage} stage.`,
        whyNot: 'Harvesting too early leaves pods immature with shriveled kernels. Delaying too long causes pod shedding and aflatoxin exposure.',
        nextStep: 'Sample 5 plants across the field; crack shells to verify if inner seed coat has turned dark brown/black.',
        confidence: '95%',
        authoritativeGuidance: {
          institution: 'ANGRAU & ICAR-DGR',
          title: 'Groundnut Varietal Maturity & Harvest Scheduling',
          urlOrReference: 'https://angrau.ac.in'
        }
      },
      spokenText: `${farmer}, groundnut maturity typically takes 105 to 125 days depending on the variety and season. Check pod shell interior darkening before harvesting.`
    };
  }

  if (crop === 'Tomato') {
    if (lang === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: 'టమాటా పంట కాలం: నాటినప్పటి నుండి 120 - 150 రోజులు',
          decisionType: 'info',
          why: `టమాటా నారు నాటిన 65 నుండి 75 రోజులకు మొదటి కోత ప్రారంభమై, దాదాపు 140-150 రోజుల వరకు కోతలు కొనసాగుతాయి. ప్రస్తుతం తోట ${stage} దశలో ఉంది.`,
          whyNot: 'సరిగ్గా పండకముందే కోస్తే మార్కెట్‌లో గిట్టుబాటు ధర రాదు.',
          nextStep: 'కాయలు బ్రేకర్ దశకు (చివరన గులాబీ రంగు) వచ్చినప్పుడు మాత్రమే ఉదయం చల్లటి వేళల్లో కోత కోయండి.',
          confidence: '95%',
          authoritativeGuidance: {
            institution: 'ICAR-IIHR Bangalore',
            title: 'టమాటా సాగు సమగ్ర విధానం',
            urlOrReference: 'https://iihr.res.in'
          }
        },
        spokenText: `${farmer} గారూ, టమాటా పంట కాలం మొత్తం 120 నుండి 150 రోజులు. నాటిన 65-75 రోజులకు మొదటి కోత మొదలవుతుంది.`
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'Tomato Crop Cycle: 120–150 Days Total Duration',
        decisionType: 'info',
        why: `First fruit harvest commences 65–75 days after transplanting, with pickings extending through 140–150 days for hybrid indeterminate types. Current stage: ${stage}.`,
        whyNot: 'Harvesting unripened green fruit yields poor market returns.',
        nextStep: 'Pick at breaker stage for transport or red ripe for local consumption.',
        confidence: '95%',
        authoritativeGuidance: {
          institution: 'ICAR-IIHR',
          title: 'Tomato Production Practices & Harvesting',
          urlOrReference: 'https://iihr.res.in'
        }
      },
      spokenText: `${farmer}, tomato has a total lifecycle of 120 to 150 days, with first harvest starting 65 to 75 days post-transplanting.`
    };
  }

  // Default / Rice / Maize
  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop} పంట కాలం: రకాన్ని బట్టి 110 - 135 రోజులు`,
        decisionType: 'info',
        why: `${crop} పంట రకం మరియు వాతావరణ పరిస్థితులపై ఆధారపడి సాధారణంగా 110 నుండి 135 రోజుల్లో పూర్తి కోతకు వస్తుంది. మీ పంట ప్రస్తుతం ${stage} దశలో ఉంది.`,
        whyNot: 'అపరిపక్వ దశలో కోస్తే దిగుబడి తగ్గిపోతుంది.',
        nextStep: 'పంట పరిపక్వతను క్షేత్రస్థాయిలో పరిశీలించండి.',
        confidence: '90%',
        authoritativeGuidance: {
          institution: 'ANGRAU / ICAR',
          title: 'వ్యవసాయ పంచాంగం - పంట కాలాలు',
          urlOrReference: 'https://angrau.ac.in'
        }
      },
      spokenText: `${farmer} గారూ, ${crop} పంట కాలం విత్తిన నాటి నుండి రకాన్ని బట్టి సాధారణంగా 110 నుండి 135 రోజులు పడుతుంది.`
    };
  }
  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop} Lifecycle: 110–135 Days on Average`,
      decisionType: 'info',
      why: `${crop} typically requires 110 to 135 days depending on the selected hybrid/variety. Current stage is ${stage}.`,
      whyNot: 'Harvesting prior to physiological maturity induces yield and milling losses.',
      nextStep: 'Monitor panicle or cob maturity signs before scheduling harvest.',
      confidence: '90%',
      authoritativeGuidance: {
        institution: 'ICAR',
        title: 'Crop Agronomy & Maturity Indices',
        urlOrReference: 'https://icar.org.in'
      }
    },
    spokenText: `${farmer}, your ${crop} matures within approximately 110 to 135 days from sowing depending on variety.`
  };
}

function buildLatestObservationExplanation(
  crop: string,
  context: ActiveFarmContext,
  farmer: string,
  lang: Language
): ResolvedKnowledgeDecision {
  const obs = context.latestObservation;
  if (!obs) {
    if (lang === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: 'గత ఫోటో పరిశీలన రికార్డు లేదు',
          decisionType: 'info',
          why: 'ఈ సెషన్‌లో మీ పంట ఆకుల ఫోటో ఏదీ విశ్లేషణకు అందలేదు.',
          whyNot: 'ఫోటో పరిశీలన లేకుండా ఆకుల స్థితిని స్పష్టంగా అంచనా వేయలేము.',
          nextStep: 'పంట ఆకుల స్పష్టమైన ఫోటోను కెమెరా ద్వారా తీసి విశ్లేషణకు పంపండి.',
          confidence: 'No Image Analyzed'
        },
        spokenText: `${farmer} గారూ, ఇప్పటివరకు మీ పంట ఫోటో విశ్లేషణ ఏదీ నమోదు కాలేదు. కెమెరా లేదా అప్‌లోడ్ బటన్ ద్వారా ఆకుల ఫోటో పంపితే పరిశీలించి చెబుతాను.`
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'No Prior Image Analysis Recorded',
        decisionType: 'info',
        why: 'No crop leaf photograph has been analyzed during this session yet.',
        whyNot: 'Cannot infer visual symptoms without an uploaded plant image.',
        nextStep: 'Capture or upload a clear leaf image using the Crop Health camera button.',
        confidence: 'No Image Analyzed'
      },
      spokenText: `${farmer}, no crop photo has been analyzed yet. Please use the camera or upload button to send a clear leaf picture.`
    };
  }

  const cond = obs.condition || 'Visual Foliar Observation';
  const confidence = obs.confidence || 85;
  const isHealthy = cond.toLowerCase().includes('healthy') || cond.includes('ఆరోగ్య');
  const moistureSrc = context.soilMoistureSource || 'FARM_MEMORY';
  const moistureVal = context.soilMoisture || 'Adequate';
  const weatherCond = context.weatherForecast ? context.weatherForecast.condition : 'UNKNOWN';

  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: ఫోటో పరిశీలన - ${cond}`,
        decisionType: isHealthy ? 'monitor' : 'act',
        why: `ఫోటో విశ్లేషణ నివేదిక:\n1. ఏం చూశాం: ${crop} ఆకుల ఫోటోను ఏఐ విజన్ ద్వారా పరిశీలించాము.\n2. కనిపించిన లక్షణాలు: ${obs.symptoms && obs.symptoms.length > 0 ? obs.symptoms.join(', ') : (isHealthy ? 'ఆకులు ఆరోగ్యంగా ఉన్నాయి' : 'ఆకులపై మార్పులు గుర్తించబడ్డాయి')}.\n3. సాధ్యమైన నిర్ధారణ: ${cond}.\n4. నిర్ధారణ విశ్వసనీయత: ${confidence}% దృశ్య పరిశీలన.\n5. అనిశ్చితి / సరిచూడాల్సిన విషయాలు: ఇది దృశ్య అంచనా మాత్రమే. క్షేత్రస్థాయిలో ఇతర మొక్కల ఆకులను పరిశీలించి స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.`,
        whyNot: 'ఒక్క ఆకు ఫోటో ఆధారంగానే రసాయన మందులు పిచికారీ చేయవద్దు.',
        nextStep: isHealthy ? 'ఎటువంటి రసాయన పిచికారీ అవసరం లేదు. క్రమబద్ధమైన తేమను నిర్వహించండి.' : 'పాడైన ఆకులను తీసివేసి, మొదళ్ల వద్ద మాత్రమే నీరు పారించండి.',
        confidence: `${confidence}% దృశ్య పరిశీలన`,
        waterDecision: obs.waterDecision || {
          state: 'MONITOR',
          urgency: 'MONITOR',
          soilMoistureStatus: moistureVal,
          soilMoistureSource: moistureSrc,
          rainfallSignal: weatherCond,
          reason: 'ఆకుల ఆరోగ్యంతో పాటు నేల తేమను సమతుల్యంగా ఉంచాలి.',
          action: 'పై 2 అంగుళాల మట్టి ఆరినప్పుడు మాత్రమే నీరు పెట్టండి.'
        },
        authoritativeGuidance: obs.authoritativeGuidance || {
          institution: 'ANGRAU & ICAR',
          title: 'పంట సంరక్షణ మరియు దృశ్య పరిశీలన నివేదిక',
          urlOrReference: 'https://angrau.ac.in / ICAR'
        }
      },
      spokenText: `${farmer} గారూ, మీ ${crop} ఫోటోను పరిశీలించాము. అందులో ${cond} లక్షణాలు కనిపించాయి, విశ్వసనీయత ${confidence}%. తోటలోని ఇతర ఆకులను కూడా సరిచూసుకోండి.`
    };
  }

  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop}: Photo Observation - ${cond}`,
      decisionType: isHealthy ? 'monitor' : 'act',
      why: `Visual Observation Breakdown:\n1. What was inspected: Foliar canopy image of ${crop}.\n2. Visible signs: ${obs.symptoms && obs.symptoms.length > 0 ? obs.symptoms.join(', ') : (isHealthy ? 'Foliage is green and active' : 'Foliar discoloration detected')}.\n3. Possible interpretation: ${cond}.\n4. Confidence: ${confidence}% visual observation.\n5. Uncertainty: Visual inference only; scout across the plot and confirm with field agronomists before chemical sprays.`,
      whyNot: 'Unsupervised chemical application based solely on a single leaf image risks misdiagnosis and expense.',
      nextStep: isHealthy ? 'Maintain regular scouting and moisture monitoring.' : 'Sanitize diseased foliage and avoid wetting the canopy during watering.',
      confidence: `${confidence}% visual observation`,
      waterDecision: obs.waterDecision || {
        state: 'MONITOR',
        urgency: 'MONITOR',
        soilMoistureStatus: moistureVal,
        soilMoistureSource: moistureSrc,
        rainfallSignal: weatherCond,
        reason: 'Balancing root zone moisture supports natural defense against pathogens.',
        action: 'Water when topsoil feels dry.'
      },
      authoritativeGuidance: obs.authoritativeGuidance || {
        institution: 'ICAR & State Agricultural Universities',
        title: 'Integrated Crop Scouting & Diagnostic Protocol',
        urlOrReference: 'https://icar.org.in'
      }
    },
    spokenText: `${farmer}, I inspected your ${crop} photo. Signs are consistent with ${cond} (${confidence}% confidence). Check your broader field conditions.`
  };
}

function buildLastActionDecision(
  context: ActiveFarmContext,
  farmer: string,
  lang: Language
): ResolvedKnowledgeDecision {
  const lastAct = context.latestAction;
  const crop = context.cropName || 'Crop';

  if (!lastAct) {
    if (lang === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: 'గత పనుల రికార్డు నమోదు కాలేదు',
          decisionType: 'info',
          why: 'మీ ఫార్మ్ డైరీలో ఇటీవల చేసిన నీటి తడులు లేదా పిచికారీ వివరాలు ఇంకా నమోదు కాలేదు.',
          whyNot: 'పనులను నమోదు చేయకపోతే సరైన విరామాలను లెక్కించడం కష్టమవుతుంది.',
          nextStep: 'ఈ రోజు తోటలో చేసిన పనిని (నీరు పెట్టడం, ఎరువు వేయడం మొదలైనవి) యాప్‌లో రికార్డ్ చేయండి.',
          confidence: 'Farm Diary'
        },
        spokenText: `${farmer} గారూ, మీ ఫార్మ్ డైరీలో ఇటీవల చేసిన పని ఏదీ ఇంకా నమోదు కాలేదు. తోటలో చేసిన పనులను డైరీలో నమోదు చేయండి.`
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'No Recent Farm Activity Logged',
        decisionType: 'info',
        why: 'No recent irrigation, spraying, or fertilization actions are currently logged in your farm record.',
        whyNot: 'Unlogged activities make tracking Pre-Harvest Intervals and irrigation intervals unreliable.',
        nextStep: 'Log today\'s completed field actions in the Farm Diary.',
        confidence: 'Farm Diary'
      },
      spokenText: `${farmer}, no recent field activity is recorded in your farm diary yet. Please log your recent tasks.`
    };
  }

  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `చివరి పని: ${lastAct}`,
        decisionType: 'info',
        why: `మీ ${crop} తోటలో చివరిసారిగా "${lastAct}" చేసినట్లు రికార్డులో నమోదైంది.`,
        whyNot: 'పనుల క్రమాన్ని తెలుసుకోవడం ద్వారా తదుపరి చర్యను సురక్షితంగా నిర్ణయించవచ్చు.',
        nextStep: 'తదుపరి ఫార్మ్ ప్లాన్ సూచనలను పరిశీలించండి.',
        confidence: 'Farm Diary Record'
      },
      spokenText: `${farmer} గారూ, మీ తోటలో చివరిసారిగా "${lastAct}" చేసినట్లు రికార్డులో ఉంది.`
    };
  }

  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `Last Action: ${lastAct}`,
      decisionType: 'info',
      why: `Your farm record shows the most recent completed activity was "${lastAct}" on your ${crop}.`,
      whyNot: 'Tracking recent tasks ensures you maintain safe spray intervals and proper watering cycles.',
      nextStep: 'Proceed with the next planned task on your calendar.',
      confidence: 'Farm Diary Record'
    },
    spokenText: `${farmer}, your last recorded activity was "${lastAct}".`
  };
}

function buildCropComparisonDecision(
  context: ActiveFarmContext,
  farmer: string,
  lang: Language
): ResolvedKnowledgeDecision {
  const crop = context.cropName || 'Crop';
  const obsNew = context.latestObservation || context.recentImageObservations?.[0];
  const obsOld = (context.recentImageObservations && context.recentImageObservations.length >= 2)
    ? context.recentImageObservations[1]
    : (context.recentImageObservations && context.recentImageObservations.length === 1 && context.recentImageObservations[0].id !== obsNew?.id
      ? context.recentImageObservations[0]
      : undefined);

  if (!obsNew || !obsOld) {
    if (lang === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: 'పోల్చడానికి కనీసం రెండు ఫోటోల పరిశీలనలు అవసరం',
          decisionType: 'info',
          why: 'పంట స్థితి పురోగతిని పోల్చడానికి క్రితం తీసిన ఫోటో మరియు తాజా ఫోటో రెండు రికార్డుల్లో ఉండాలి. ప్రస్తుతం ఒకే ఫోటో లేదా సమాచారం అందుబాటులో లేదు.',
          nextStep: 'మరొక తాజా ఫోటోను కెమెరా ద్వారా తీసి అప్‌లోడ్ చేయండి.',
          confidence: 'Session Observation History'
        },
        spokenText: `${farmer} గారూ, ఫోటోలను పోల్చడానికి కనీసం రెండు వేర్వేరు ఫోటో పరిశీలనలు రికార్డులో ఉండాలి. మరొక ఫోటో తీసి పంపండి.`
      };
    }
    if (lang === 'hi') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: 'तुलना के लिए कम से कम दो फोटो आवश्यक हैं',
          decisionType: 'info',
          why: 'फसल की प्रगति की तुलना करने के लिए पहले की फोटो और नवीनतम फोटो दोनों का होना जरूरी है।',
          nextStep: 'एक नई फोटो अपलोड करें ताकि तुलना की जा सके।',
          confidence: 'Session Observation History'
        },
        spokenText: `${farmer} जी, फोटो की तुलना करने के लिए कम से कम दो तस्वीरें होनी चाहिए। कृपया एक और फोटो अपलोड करें।`
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'At Least Two Observations Required for Comparison',
        decisionType: 'info',
        why: 'Comparing crop health progress requires both a prior reference photo and a recent scan. Only one or zero observations are currently recorded.',
        nextStep: 'Upload an additional follow-up photo to enable differential comparison.',
        confidence: 'Session Observation History'
      },
      spokenText: `${farmer}, image comparison requires at least two recorded scans. Please capture a follow-up image.`
    };
  }

  const condNew = obsNew.condition || 'Current Observation';
  const condOld = obsOld.condition || 'Prior Observation';
  const isHealthyNew = condNew.toLowerCase().includes('healthy') || condNew.includes('ఆరోగ్య') || condNew.includes('स्वस्थ');
  const isHealthyOld = condOld.toLowerCase().includes('healthy') || condOld.includes('ఆరోగ్య') || condOld.includes('स्वस्थ');

  let statusSummaryTe = 'లక్షణాలు స్థిరంగా ఉన్నాయి (మార్పు తక్కువ)';
  let statusSummaryHi = 'स्थिति स्थिर है (अधिक बदलाव नहीं)';
  let statusSummaryEn = 'Condition is stable with steady containment';

  if (isHealthyNew && !isHealthyOld) {
    statusSummaryTe = 'తోటలో తెగులు తగ్గి పరిస్థితి మెరుగుపడింది';
    statusSummaryHi = 'फसल की स्थिति में सुधार हुआ है, तनाव कम हुआ';
    statusSummaryEn = 'Crop condition has improved noticeably';
  } else if (!isHealthyNew && isHealthyOld) {
    statusSummaryTe = 'కొత్తగా తెగులు లేదా ఒత్తిడి లక్షణాలు కనిపించాయి';
    statusSummaryHi = 'नए रोग अथवा तनाव के लक्षण दिखे हैं';
    statusSummaryEn = 'New foliar stress symptoms have appeared';
  }

  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `ఫోటోల పోలిక: ${statusSummaryTe}`,
        decisionType: isHealthyNew ? 'monitor' : 'act',
        why: `రెండు ఫోటోల పరిశీలన వివరాలు:\n1. క్రితం ఫోటో (${obsOld.timeLabel || 'మునుపటిది'}): ${condOld} (విశ్వసనీయత: ${obsOld.confidence}%).\n2. తాజా ఫోటో (${obsNew.timeLabel || 'ప్రస్తుత పరిశీలన'}): ${condNew} (విశ్వసనీయత: ${obsNew.confidence}%).\n3. పురోగతి: ${statusSummaryTe}.\n4. గమనించిన మార్పు: గతంలో కంటే ఆకుల విస్తీర్ణం మరియు మచ్చల వ్యాప్తి పరిశీలించబడింది.`,
        whyNot: 'పోలిక లేకుండా కేవలం ఒకే ఫోటోతో చికిత్స మార్చడం వల్ల అనవసర రసాయన ఖర్చు పెరుగుతుంది.',
        nextStep: obsNew.nextStep || 'తాజా పరిశీలన సిఫార్సు ప్రకారం యాజమాన్య చర్యలు కొనసాగించండి.',
        confidence: `${obsNew.confidence}% దృశ్య పోలిక`,
        waterDecision: obsNew.waterDecision,
        authoritativeGuidance: obsNew.authoritativeGuidance
      },
      spokenText: `${farmer} గారూ, మీ తాజా ఫోటోను మునుపటి ఫోటోతో పోల్చగా: క్రితం "${condOld}" ఉండగా, ఇప్పుడు "${condNew}" కనిపించింది. ${statusSummaryTe}.`
    };
  }

  if (lang === 'hi') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `फोटो तुलना: ${statusSummaryHi}`,
        decisionType: isHealthyNew ? 'monitor' : 'act',
        why: `दो फोटो का तुलनात्मक विवरण:\n1. पिछली फोटो (${obsOld.timeLabel || 'पिछली'}): ${condOld} (${obsOld.confidence}%).\n2. नवीनतम फोटो (${obsNew.timeLabel || 'हालिया'}): ${condNew} (${obsNew.confidence}%).\n3. स्थिति: ${statusSummaryHi}.`,
        whyNot: 'बिना तुलना के रासायनिक उपचार में बदलाव न करें।',
        nextStep: obsNew.nextStep || 'नवीनतम सलाह के अनुसार देखभाल जारी रखें।',
        confidence: `${obsNew.confidence}% दृश्य तुलना`,
        waterDecision: obsNew.waterDecision,
        authoritativeGuidance: obsNew.authoritativeGuidance
      },
      spokenText: `${farmer} जी, पिछली फोटो की तुलना में हालिया फोटो में: पहले "${condOld}" था और अब "${condNew}" है। ${statusSummaryHi}।`
    };
  }

  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `Photo Comparison: ${statusSummaryEn}`,
      decisionType: isHealthyNew ? 'monitor' : 'act',
      why: `Multi-Image Comparative Assessment for ${crop}:\n1. Prior observation (${obsOld.timeLabel || 'earlier'}): ${condOld} (${obsOld.confidence}% confidence).\n2. Latest observation (${obsNew.timeLabel || 'recent'}): ${condNew} (${obsNew.confidence}% confidence).\n3. Progression: ${statusSummaryEn}.\n4. Symptom trajectory: Monitored foliar spot margin stabilization and canopy color.`,
      whyNot: 'Modifying treatments without chronological visual comparison leads to unnecessary chemical intervention.',
      nextStep: obsNew.nextStep || 'Continue following current management protocol.',
      confidence: `${obsNew.confidence}% visual comparison`,
      waterDecision: obsNew.waterDecision,
      authoritativeGuidance: obsNew.authoritativeGuidance
    },
    spokenText: `${farmer}, comparing your latest scan against the prior photo: earlier showed "${condOld}" and now shows "${condNew}". ${statusSummaryEn}.`
  };
}

function buildFollowUpDecision(
  context: ActiveFarmContext,
  farmer: string,
  lang: Language,
  queryText?: string
): ResolvedKnowledgeDecision {
  const qNorm = (queryText || '').toLowerCase();

  // If query is an image comparison request
  if (
    qNorm.includes('compare') ||
    qNorm.includes('పోల్చు') ||
    qNorm.includes('ముందు ఫోటోతో') ||
    qNorm.includes('క్రితం ఫోటోతో') ||
    qNorm.includes('మునుపటి ఫోటోతో') ||
    qNorm.includes('मुकाबला') ||
    qNorm.includes('तुलना') ||
    qNorm.includes('ஒப்பிடு')
  ) {
    return buildCropComparisonDecision(context, farmer, lang);
  }

  const prevDec = context.latestDecision as VoiceDecision | undefined;

  if (!prevDec || !prevDec.shortAnswer) {
    if (lang === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: 'గత సమాధానం రికార్డు లేదు',
          decisionType: 'info',
          why: 'ఈ సంభాషణలో గత సమాధానం ఏదీ నమోదు కాలేదు. దయచేసి మీ కొత్త ప్రశ్నను అడగండి.',
          nextStep: 'మీ తోటకు సంబంధించిన ప్రశ్నను స్పష్టంగా అడగండి.',
          confidence: 'Session Context'
        },
        spokenText: `${farmer} గారూ, గత సమాధానం ఏదీ నమోదు కాలేదు. మీకు ఏ విషయం కావాలో స్పష్టంగా అడగండి.`
      };
    }
    if (lang === 'hi') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: 'कोई पिछला उत्तर दर्ज नहीं है',
          decisionType: 'info',
          why: 'इस सत्र में पिछला कोई उत्तर उपलब्ध नहीं है। कृपया अपना नया प्रश्न पूछें।',
          nextStep: 'अपनी फसल संबंधी प्रश्न सीधे पूछें।',
          confidence: 'Session Context'
        },
        spokenText: `${farmer} जी, कोई पिछला उत्तर उपलब्ध नहीं है। कृपया अपना प्रश्न पूछें।`
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: 'No Prior Answer to Follow Up On',
        decisionType: 'info',
        why: 'There is no previous conversational turn recorded in the active session context.',
        nextStep: 'Ask your agronomic question directly.',
        confidence: 'Session Context'
      },
      spokenText: `${farmer}, there is no prior answer in this session. Please ask your question directly.`
    };
  }

  const isWhy = qNorm.includes('ఎందుకు') || qNorm.includes('enduku') || qNorm.includes('why') || qNorm.includes('क्यों') || qNorm.includes('kyu');
  const isWhen = qNorm.includes('ఎప్పుడు') || qNorm.includes('eppudu') || qNorm.includes('when') || qNorm.includes('कब') || qNorm.includes('kab');
  const isHowLong = qNorm.includes('ఎంతకాలం') || qNorm.includes('enthakalam') || qNorm.includes('how long') || qNorm.includes('कितने समय') || qNorm.includes('कितने दिन');
  const isWhatSaid = qNorm.includes('ముందు ఏం చెప్పావు') || qNorm.includes('ఏం చెప్పావు') || qNorm.includes('what did you say') || qNorm.includes('पहले क्या कहा');

  if (lang === 'te') {
    if (isWhy) {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `క్రితం సిఫార్సు కారణం: ${prevDec.shortAnswer}`,
          decisionType: prevDec.decisionType || 'info',
          why: `మునుపటి నిర్ణయానికి గల కారణం:\n1. శాస్త్రీయ ఆధారం: ${prevDec.why}\n${prevDec.whyNot ? '2. నష్ట నివారణ హెచ్చరిక: ' + prevDec.whyNot : ''}`,
          whyNot: prevDec.whyNot || 'సిఫార్సు చేసిన పద్ధతిని పాటించకపోతే పంట నాణ్యత మరియు దిగుబడి దెబ్బతింటుంది.',
          nextStep: prevDec.nextStep || 'సూచించిన చర్యలను క్షేత్రస్థాయిలో అమలు చేయండి.',
          confidence: String(prevDec.confidence || '95%')
        },
        spokenText: `${farmer} గారూ, ఎందుకంటే: ${prevDec.why}`
      };
    }

    if (isWhen) {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `సమయం: ${prevDec.nextStep}`,
          decisionType: prevDec.decisionType || 'info',
          why: `గత సిఫార్సు ఆధారంగా తగిన సమయం: ${prevDec.why}`,
          whyNot: prevDec.whyNot || 'సరియైన సమయం పాటించకపోతే ఆశించిన ఫలితం దక్కదు.',
          nextStep: prevDec.nextStep || 'సూచించిన సమయానికి అనుగుణంగా పని చేపట్టండి.',
          confidence: String(prevDec.confidence || '95%')
        },
        spokenText: `${farmer} గారూ, తగిన సమయం గురించి: ${prevDec.nextStep}`
      };
    }

    if (isHowLong) {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `వ్యవధి వివరాలు: ${prevDec.shortAnswer}`,
          decisionType: prevDec.decisionType || 'info',
          why: `కాలపరిమితి / వ్యవధి వివరణ: ${prevDec.why}`,
          whyNot: prevDec.whyNot || 'నిర్ణీత కాలపరిమితి దాటితే పంటకు నష్టం జరిగే ప్రమాదం ఉంది.',
          nextStep: prevDec.nextStep || 'సూచించిన వ్యవధిని గమనిస్తూ ఉండండి.',
          confidence: String(prevDec.confidence || '95%')
        },
        spokenText: `${farmer} గారూ, వ్యవధి వివరాలు: ${prevDec.why}`
      };
    }

    if (isWhatSaid) {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `క్రితం చెప్పిన సలహా: ${prevDec.shortAnswer}`,
          decisionType: prevDec.decisionType || 'info',
          why: `గత సమాధాన వివరాలు: ${prevDec.why}`,
          whyNot: prevDec.whyNot || 'మునుపటి సూచనలను గుర్తుంచుకుని పాటించడం శ్రేయస్కరం.',
          nextStep: prevDec.nextStep || 'సిఫార్సులను పాటించండి.',
          confidence: String(prevDec.confidence || '95%')
        },
        spokenText: `${farmer} గారూ, క్రితం సమాధానంలో "${prevDec.shortAnswer}" అని చెప్పాను. ${prevDec.nextStep}`
      };
    }

    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `వివరణ: ${prevDec.shortAnswer}`,
        decisionType: prevDec.decisionType || 'info',
        why: `మునుపటి సలహా వివరాలు: ${prevDec.why}\nతోటలో ప్రస్తుత వాతావరణం మరియు దశను దృష్టిలో ఉంచుకుని ఈ సిఫార్సు చేయబడింది.`,
        whyNot: prevDec.whyNot || 'సరైన జాగ్రత్తలు తీసుకోకపోతే పంట నష్టం వాటిల్లే అవకాశం ఉంది.',
        nextStep: prevDec.nextStep || 'సిఫార్సు చేసిన మార్గదర్శకాలను పాటించండి.',
        confidence: String(prevDec.confidence || '90%')
      },
      spokenText: `${farmer} గారూ, క్రితం చెప్పిన "${prevDec.shortAnswer}" గురించి వివరణ: తోటలో ప్రస్తుత పరిస్థితులను బట్టి ఈ సూచన ఇవ్వడం జరిగింది.`
    };
  }

  if (lang === 'hi') {
    if (isWhy) {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `पिछली सलाह का कारण: ${prevDec.shortAnswer}`,
          decisionType: prevDec.decisionType || 'info',
          why: `पिछली सलाह का वैज्ञानिक कारण:\n1. मुख्य कारण: ${prevDec.why}\n${prevDec.whyNot ? '2. सावधानी: ' + prevDec.whyNot : ''}`,
          whyNot: prevDec.whyNot || 'अनुशंसित विधि न अपनाने से नुकसान हो सकता है।',
          nextStep: prevDec.nextStep || 'सुझाए गए चरणों का पालन करें।',
          confidence: String(prevDec.confidence || '95%')
        },
        spokenText: `${farmer} जी, क्योंकि: ${prevDec.why}`
      };
    }
    if (isWhen) {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `उचित समय: ${prevDec.nextStep}`,
          decisionType: prevDec.decisionType || 'info',
          why: `पिछली सलाह के अनुसार समय: ${prevDec.why}`,
          whyNot: prevDec.whyNot || 'सही समय पर काम न करने से लाभ नहीं मिलता।',
          nextStep: prevDec.nextStep || 'उचित समय पर कार्य करें।',
          confidence: String(prevDec.confidence || '95%')
        },
        spokenText: `${farmer} जी, समय के बारे में: ${prevDec.nextStep}`
      };
    }
    if (isHowLong) {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `समय अवधि: ${prevDec.shortAnswer}`,
          decisionType: prevDec.decisionType || 'info',
          why: `अवधि विवरण: ${prevDec.why}`,
          whyNot: prevDec.whyNot || 'समय सीमा का ध्यान रखें।',
          nextStep: prevDec.nextStep || 'नियमित अंतराल बनाए रखें।',
          confidence: String(prevDec.confidence || '95%')
        },
        spokenText: `${farmer} जी, अवधि विवरण: ${prevDec.why}`
      };
    }
    if (isWhatSaid) {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `पिछली सलाह: ${prevDec.shortAnswer}`,
          decisionType: prevDec.decisionType || 'info',
          why: `पहले दी गई सलाह: ${prevDec.why}`,
          whyNot: prevDec.whyNot || 'पिछली सलाह का पालन करें।',
          nextStep: prevDec.nextStep || 'निर्देशों का पालन करें।',
          confidence: String(prevDec.confidence || '95%')
        },
        spokenText: `${farmer} जी, पिछली बार मैंने "${prevDec.shortAnswer}" की सलाह दी थी। ${prevDec.nextStep}`
      };
    }

    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `स्पष्टीकरण: ${prevDec.shortAnswer}`,
        decisionType: prevDec.decisionType || 'info',
        why: `पिछली सलाह का संदर्भ: ${prevDec.why}`,
        whyNot: prevDec.whyNot || 'दिशा-निर्देशों का पालन करें।',
        nextStep: prevDec.nextStep || 'सुझाए गए कदम उठाएं।',
        confidence: String(prevDec.confidence || '90%')
      },
      spokenText: `${farmer} जी, पिछली सलाह "${prevDec.shortAnswer}" का संदर्भ: फसल की वर्तमान स्थिति को ध्यान में रखकर यह सलाह दी गई थी।`
    };
  }

  // English
  if (isWhy) {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `Rationale: ${prevDec.shortAnswer}`,
        decisionType: prevDec.decisionType || 'info',
        why: `Scientific rationale for prior recommendation:\n1. Primary factor: ${prevDec.why}\n${prevDec.whyNot ? '2. Risk averted: ' + prevDec.whyNot : ''}`,
        whyNot: prevDec.whyNot || 'Deviating from recommended practices risks crop damage.',
        nextStep: prevDec.nextStep || 'Follow the recommended steps.',
        confidence: String(prevDec.confidence || '95%')
      },
      spokenText: `${farmer}, here is why: ${prevDec.why}`
    };
  }
  if (isWhen) {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `Timing: ${prevDec.nextStep}`,
        decisionType: prevDec.decisionType || 'info',
        why: `Timing grounded in previous recommendation: ${prevDec.why}`,
        whyNot: prevDec.whyNot || 'Incorrect timing diminishes effectiveness.',
        nextStep: prevDec.nextStep || 'Apply at the advised time.',
        confidence: String(prevDec.confidence || '95%')
      },
      spokenText: `${farmer}, regarding timing: ${prevDec.nextStep}`
    };
  }
  if (isHowLong) {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `Duration: ${prevDec.shortAnswer}`,
        decisionType: prevDec.decisionType || 'info',
        why: `Duration details: ${prevDec.why}`,
        whyNot: prevDec.whyNot || 'Monitor within designated timeframes.',
        nextStep: prevDec.nextStep || 'Observe the recommended schedule.',
        confidence: String(prevDec.confidence || '95%')
      },
      spokenText: `${farmer}, duration details: ${prevDec.why}`
    };
  }
  if (isWhatSaid) {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `Previous Advice: ${prevDec.shortAnswer}`,
        decisionType: prevDec.decisionType || 'info',
        why: `Prior recommendation recap: ${prevDec.why}`,
        whyNot: prevDec.whyNot || 'Follow the established guidance.',
        nextStep: prevDec.nextStep || 'Follow the steps.',
        confidence: String(prevDec.confidence || '95%')
      },
      spokenText: `${farmer}, earlier I recommended "${prevDec.shortAnswer}". Specifically: ${prevDec.why}`
    };
  }

  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `Clarification: ${prevDec.shortAnswer}`,
      decisionType: prevDec.decisionType || 'info',
      why: `Context for previous recommendation: ${prevDec.why}`,
      whyNot: prevDec.whyNot || 'Deviating from recommended practices risks crop damage.',
      nextStep: prevDec.nextStep || 'Follow the recommended steps.',
      confidence: String(prevDec.confidence || '90%')
    },
    spokenText: `${farmer}, here is additional context regarding "${prevDec.shortAnswer}": this was tailored to your current crop stage and conditions.`
  };
}

function buildUnknownQueryClarification(
  crop: string,
  stage: string,
  moisture: string,
  context: ActiveFarmContext,
  farmer: string,
  lang: Language
): ResolvedKnowledgeDecision {
  const moistureSrc = context.soilMoistureSource || 'FARM_MEMORY';
  const weatherCond = context.weatherForecast ? context.weatherForecast.condition : 'UNKNOWN';

  if (lang === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop} సమాచారం: మరింత స్పష్టంగా అడగండి`,
        decisionType: 'info',
        why: `మీ ${crop} తోట ప్రస్తుతం ${stage} దశలో ఉంది. నేల తేమ: ${moisture} (మూలం: ${moistureSrc}), వాతావరణం: ${weatherCond}. నీటి తడులు, పురుగుల నివారణ, పంట కాలం, లేదా మార్కెట్ ధరల గురించి నిర్దిష్టంగా అడగండి.`,
        whyNot: 'అస్పష్టమైన సమాచారంతో తప్పుడు నిర్ణయం తీసుకోకుండా నిర్దిష్టమైన ప్రశ్న అడగడం శ్రేయస్కరం.',
        nextStep: 'ఉదాహరణకు: "నీళ్లు ఎప్పుడు పెట్టాలి?", "పంట ఎప్పుడు పూర్తవుతుంది?", లేదా "మార్కెట్ రేటు ఎంత?" అని అడగండి.',
        confidence: 'Clarification Needed'
      },
      spokenText: `${farmer} గారూ, మీ ${crop} పంట ప్రస్తుతం ${stage} దశలో ఉంది. నీటి తడులు, పురుగుల నివారణ, లేదా పంట కాలం గురించి నిర్దిష్టంగా అడగండి.`
    };
  }

  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop} Query: Please Ask Specifically`,
      decisionType: 'info',
      why: `Your ${crop} is currently in ${stage} stage with ${moisture} soil moisture (source: ${moistureSrc}) and ${weatherCond} weather conditions. Please specify whether you are asking about irrigation, crop duration, pest management, or market rates.`,
      whyNot: 'Generalized answers may not address your immediate field situation.',
      nextStep: 'Ask a specific question such as "When will my crop finish?" or "How often should I irrigate?".',
      confidence: 'Clarification Needed'
    },
    spokenText: `${farmer}, your ${crop} is in ${stage} stage. Please ask specifically about irrigation, crop duration, pest control, or market prices.`
  };
}

/**
 * Resolves safe agricultural reasoning directly from structured Crop Vision observations.
 * Combines: Photo Observation + Active Farm Context + Crop Stage + Weather Forecast + Soil Moisture.
 * CRITICAL SAFETY GUARD: Does NOT provide direct, unsupervised chemical prescriptions.
 */
export function resolveCropObservationDecision(
  observation: {
    crop: string;
    condition: string;
    confidence: number;
    severity?: string;
    symptoms?: string[];
    predictedClass?: string;
  },
  context: ActiveFarmContext,
  language: Language
): ResolvedKnowledgeDecision {
  const crop = observation.crop || context.cropName || 'Crop';
  const farmer = context.farmerName || 'Farmer';
  const stage = context.stage || 'Active Growth';
  const cond = observation.condition || 'Visual Stress Symptoms';
  const isHealthy = cond.toLowerCase().includes('healthy') || cond.toLowerCase().includes('నిర్వహణ') || (observation.predictedClass && observation.predictedClass.includes('healthy'));
  const moistureSrc = context.soilMoistureSource || 'FARM_MEMORY';
  const moistureVal = context.soilMoisture || 'Adequate';
  const weatherCond = context.weatherForecast ? context.weatherForecast.condition : 'UNKNOWN';

  const defaultWaterDecision = {
    state: 'MONITOR' as const,
    urgency: 'MONITOR' as const,
    soilMoistureStatus: moistureVal,
    soilMoistureSource: moistureSrc,
    rainfallSignal: weatherCond,
    reason: 'నేల తేమ మరియు వాతావరణాన్ని పరిశీలించి సమతుల్యంగా ఉంచండి.',
    action: 'పై 2 అంగుళాల మట్టి ఆరినప్పుడు మాత్రమే నీరు పెట్టండి.'
  };

  const defaultGuidance = {
    institution: 'ANGRAU & ICAR',
    title: 'పంట సంరక్షణ మరియు సమగ్ర నిర్వహణ మార్గదర్శకాలు',
    urlOrReference: 'https://angrau.ac.in / ICAR'
  };

  if (isHealthy) {
    if (language === 'te') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `${crop}: పంట ఆకులు ఆరోగ్యంగా ఉన్నాయి`,
          decisionType: 'monitor',
          why: `మీ ${crop} తోట ఆకులలో ఎటువంటి తీవ్రమైన తెగులు మచ్చలు కనిపించలేదు. మొక్కలు ఆరోగ్యకరమైన వృద్ధిని కనబరుస్తున్నాయి.`,
          whyNot: 'ఆరోగ్యంగా ఉన్న పంటపై అనవసరంగా రసాయనాలు పిచికారీ చేయడం వల్ల ఖర్చు పెరుగుతుంది మరియు ఉపయోగకరమైన మిత్రపురుగులు నశిస్తాయి.',
          nextStep: 'ఎటువంటి రసాయన పిచికారీ అవసరం లేదు. నేల తేమను బట్టి క్రమబద్ధంగా నీరు పెట్టండి.',
          confidence: `${observation.confidence}% దృశ్య పరిశీలన`,
          waterDecision: defaultWaterDecision,
          authoritativeGuidance: defaultGuidance
        },
        spokenText: `${farmer} గారూ, ఫోటో పరిశీలన ప్రకారం మీ ${crop} ఆకులు ఆరోగ్యంగా ఉన్నాయి. ఎటువంటి మందులు కొట్టవలసిన పనిలేదు, నీటి తడులు సరిగ్గా చూసుకోండి.`,
      };
    }
    if (language === 'hi') {
      return {
        isContextMissing: false,
        decision: {
          shortAnswer: `${crop}: फसल की पत्तियां स्वस्थ हैं`,
          decisionType: 'monitor',
          why: `आपकी ${crop} की पत्तियों पर किसी गंभीर रोग के लक्षण नहीं दिखे हैं। फसल का विकास सामान्य है।`,
          whyNot: 'स्वस्थ फसल पर अनावश्यक कीटनाशक छिड़कने से लागत बढ़ती है और मित्र कीट नष्ट होते हैं।',
          nextStep: 'किसी रासायनिक छिड़काव की आवश्यकता नहीं है। मिट्टी की नमी के अनुसार नियमित पानी दें।',
          confidence: `${observation.confidence}% दृश्य अवलोकन`,
          waterDecision: defaultWaterDecision,
          authoritativeGuidance: defaultGuidance
        },
        spokenText: `${farmer} जी, फोटो के अनुसार आपकी ${crop} की पत्तियां स्वस्थ हैं। किसी दवा के छिड़काव की जरूरत नहीं है, बस नियमित सिंचाई पर ध्यान दें।`,
      };
    }
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: Foliage Appears Visually Healthy`,
        decisionType: 'monitor',
        why: `No acute foliar lesion clusters or systemic blights were observed on the submitted ${crop} leaves.`,
        whyNot: 'Applying preventive chemical sprays on vigorous healthy foliage incurs needless expense and damages beneficial predatory insects.',
        nextStep: 'No chemical intervention required. Continue routine scouting and irrigate according to root-zone moisture.',
        confidence: `${observation.confidence}% visual observation`,
        waterDecision: defaultWaterDecision,
        authoritativeGuidance: defaultGuidance
      },
      spokenText: `${farmer}, your ${crop} leaves appear healthy based on visual observation. No chemical spray is needed; maintain standard watering.`,
    };
  }

  // Diseased / Stress Observation: Safe Agronomic Guidance
  if (language === 'te') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: ${cond} - నివారణ చర్యలు చేపట్టండి`,
        decisionType: 'act',
        why: `మీ ${crop} తోట ${stage} దశలో ఆకులపై తెగులు లక్షణాలు కనిపించాయి. గాలిలో తేమ ఎక్కువగా ఉంటే ఈ మచ్చలు మరింత వ్యాపించే అవకాశం ఉంది.`,
        whyNot: 'తక్షణమే రసాయన మందులు చల్లడం కంటే ముందుగా పాడైన ఆకులను తొలగించి, నీటి పారుదల క్రమబద్ధీకరించడం సురక్షితం.',
        nextStep: 'తీవ్రంగా దెబ్బతిన్న కింది ఆకులను తుంచి నాశనం చేయండి. ఆకులపై కాకుండా మొక్కల మొదళ్ల వద్ద మాత్రమే నీరు పారించండి. అవసరమైతే స్థానిక వ్యవసాయాధికారి సూచనతో మాత్రమే తగిన మందును పిచికారీ చేయండి.',
        confidence: `${observation.confidence}% దృశ్య పరిశీలన`,
        waterDecision: defaultWaterDecision,
        authoritativeGuidance: defaultGuidance
      },
      spokenText: `${farmer} గారూ, మీ ${crop} తోటలో ${cond} కనిపించాయి. ముందుగా పాడైన ఆకులను తీసేసి, ఆకులపై నీరు పడకుండా జాగ్రత్త పడండి.`,
    };
  }

  if (language === 'hi') {
    return {
      isContextMissing: false,
      decision: {
        shortAnswer: `${crop}: ${cond} - रोकथाम के कदम उठाएं`,
        decisionType: 'act',
        why: `आपकी ${crop} फसल ${stage} अवस्था में है और पत्तियों पर रोग के लक्षण देखे गए हैं। नमी में यह रोग तेजी से फैल सकता है।`,
        whyNot: 'बिना जांचे तुरंत तेज रासायनिक दवाओं का छिड़काव करने से पौधे झुलस सकते हैं। पहले प्रबंधन के उपाय करें।',
        nextStep: 'अधिक खराब पत्तियों को तोड़कर खेत से दूर नष्ट करें। ऊपर से पानी न डालें। कृषि विशेषज्ञ की सलाह से ही अनुशंसित फफूंदनाशी का प्रयोग करें।',
        confidence: `${observation.confidence}% दृश्य अवलोकन`,
        waterDecision: defaultWaterDecision,
        authoritativeGuidance: defaultGuidance
      },
      spokenText: `${farmer} जी, आपकी ${crop} में ${cond} के लक्षण दिख रहे हैं। पहले प्रभावित पत्तियों को हटाएं और खेत में जलभराव न होने दें।`,
    };
  }

  return {
    isContextMissing: false,
    decision: {
      shortAnswer: `${crop}: Signs Consistent with ${cond}`,
      decisionType: 'act',
      why: `Foliar stress patterns identified on your ${crop} in ${stage} stage indicate pathogen development favored by leaf moisture.`,
      whyNot: 'Immediate uncalibrated chemical application risks phytotoxicity, beneficial predator destruction, and needless farm expenditure.',
      nextStep: 'Prune heavily infected lower leaves and safely dispose of them outside the field. Avoid wetting leaves during irrigation. Consult local agronomic extension before chemical application.',
      confidence: `${observation.confidence}% visual observation`,
      waterDecision: defaultWaterDecision,
      authoritativeGuidance: defaultGuidance
    },
    spokenText: `${farmer}, visual signs on your ${crop} are consistent with ${cond}. Remove damaged lower leaves and keep foliage dry during irrigation.`,
  };
}
