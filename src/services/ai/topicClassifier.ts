import { ConceptExtractionResult } from './conceptMatcher';
import { AppIntent } from '../../types';

export interface TopicClassificationResult {
  primaryTopic: string;
  secondaryTopics: string[];
  subtopic: string;
  mappedAppIntent: AppIntent;
  confidence: number;
}

/**
 * Resolves Primary and Secondary Topics and Subtopics using multi-concept evidence
 */
export function classifyAgriculturalTopic(
  extraction: ConceptExtractionResult,
  query: string
): TopicClassificationResult {
  const norm = query.toLowerCase();
  const cIds = extraction.concepts.map(c => c.conceptId);

  // 0. Chlorosis / Yellowing Diagnostic Priority (leaf yellowing from nitrogen vs water)
  if (
    norm.includes('yellow') || norm.includes('chlorosis') ||
    norm.includes('పసుపు') || norm.includes('पीले') || norm.includes('पीली') || norm.includes('पीला') || norm.includes('மஞ்சள்') ||
    norm.includes('ಹಳದಿ') || norm.includes('पिवळी')
  ) {
    return {
      primaryTopic: 'CROP_HEALTH',
      secondaryTopics: ['NUTRIENTS_FERTILITY', 'FERTILIZER'],
      subtopic: 'YELLOWING_CHLOROSIS',
      mappedAppIntent: 'CROP_HEALTH',
      confidence: 0.95
    };
  }

  // 1. Pre-Harvest Interval (PHI) / Stop spraying pesticide before picking
  if (
    (cIds.includes('CONCEPT_SPRAY') || norm.includes('spray') || norm.includes('pesticide')) &&
    (cIds.includes('CONCEPT_HARVEST') || norm.includes('picking') || norm.includes('harvest') || norm.includes('కోత') || norm.includes('तुड़ाई'))
  ) {
    return {
      primaryTopic: 'PEST_DISEASE',
      secondaryTopics: ['SPRAY_APPLICATION', 'HARVEST_POST_HARVEST'],
      subtopic: 'CHEMICAL_TREATMENT_GUIDANCE',
      mappedAppIntent: 'CROP_PROBLEM',
      confidence: 0.95
    };
  }

  // 2. Post-Harvest Farm Storage / Holding Produce Safely
  if (
    norm.includes('safely stored') || norm.includes('सुरक्षित रखी') || norm.includes('నిల్వ ఉంచితే') ||
    norm.includes('storage life') || norm.includes('shelf life') || norm.includes('rotting') ||
    (norm.includes('stored') && norm.includes('harvest')) || norm.includes('పాడైపోతాయా')
  ) {
    return {
      primaryTopic: 'MARKET_SELLING',
      secondaryTopics: ['STORAGE', 'HARVEST_POST_HARVEST'],
      subtopic: 'SELL_OR_WAIT_DECISION',
      mappedAppIntent: 'SELL_PRODUCE',
      confidence: 0.95
    };
  }

  // 3. Flower/Fruit Drop & Micronutrient Foliar Spray (Boron / Zinc)
  if (
    norm.includes('फूल झड़ने') || norm.includes('flower drop') || norm.includes('fruit drop') ||
    norm.includes('పూత రాలడం') || norm.includes('boron') || norm.includes('बोरॉन') || norm.includes('బోరాన్')
  ) {
    return {
      primaryTopic: 'NUTRIENTS_FERTILITY',
      secondaryTopics: ['CROP_HEALTH'],
      subtopic: 'FLOWERING_NUTRITION',
      mappedAppIntent: 'WHAT_TO_DO_NOW',
      confidence: 0.95
    };
  }

  // 4. Multi-Topic Interaction: Weather + Water (Rain + Irrigation)
  const isUpcomingRain =
    norm.includes('warning') || norm.includes('forecast') || norm.includes('heavy rain') ||
    norm.includes('bhari barish') || norm.includes('భారీ వర్షం') || norm.includes('भारी बारिश') ||
    norm.includes('వర్షం వస్తుంది') || norm.includes('వర్షం వచ్చే') || norm.includes('వర్షం పడే') ||
    norm.includes('వర్షం పడితే') || norm.includes('వర్షం వస్తే') || norm.includes('వర్షం ఉంటే') ||
    norm.includes('వాన వస్తే') || norm.includes('వాన పడితే') || norm.includes('వర్ష సూచన') ||
    norm.includes('बारिश आने') || norm.includes('बारिश होगी') || norm.includes('बारिश होने') || norm.includes('बारिश पड़ने') ||
    norm.includes('before rain') || norm.includes('rain coming') || norm.includes('if it rains') || norm.includes('rain forecast') ||
    norm.includes('பரிந்தூரை') || norm.includes('ಭಾರಿ ಮಳೆ') || norm.includes('ಭಾರಿ') ||
    norm.includes('जोरदार पाऊस') || norm.includes('पावसाचा अंदाज') ||
    (norm.includes('repu') && (norm.includes('rain') || norm.includes('varsham'))) ||
    (norm.includes('कल') && norm.includes('बारिश') && (norm.includes('चेतावनी') || norm.includes('आने'))) ||
    (norm.includes('நாளை') && norm.includes('மழை')) ||
    (norm.includes('ನಾಳೆ') && norm.includes('ಮಳೆ')) ||
    (norm.includes('उद्या') && norm.includes('पाऊस'));

  if ((cIds.includes('CONCEPT_WEATHER') && cIds.includes('CONCEPT_WATER')) || (isUpcomingRain && (cIds.includes('CONCEPT_WATER') || norm.includes('నీళ్లు') || norm.includes('నీరు') || norm.includes('pani')))) {
    // If it was past drizzle or heat/wilting, it's WATER_STRESS_SIGNS
    if (norm.includes('dry') || norm.includes('droop') || norm.includes('ఆరిపోయింది') || norm.includes('వాడిపో') || norm.includes('stress')) {
      return {
        primaryTopic: 'WATER',
        secondaryTopics: ['CROP_HEALTH'],
        subtopic: 'WATER_STRESS_SIGNS',
        mappedAppIntent: 'CHECK_WATER',
        confidence: 0.95
      };
    }
    return {
      primaryTopic: 'WEATHER_BASED_DECISIONS',
      secondaryTopics: ['WATER', 'WEATHER'],
      subtopic: 'IRRIGATION_BEFORE_RAIN',
      mappedAppIntent: 'CHECK_WATER',
      confidence: isUpcomingRain ? 0.96 : 0.94
    };
  }

  // 5. Multi-Topic Interaction: Weather + Chemical Spray (Rain + Pesticide/Fungicide/Pest)
  if (
    cIds.includes('CONCEPT_WEATHER') &&
    (cIds.includes('CONCEPT_SPRAY') || cIds.includes('CONCEPT_PEST') || cIds.includes('CONCEPT_DISEASE') || norm.includes('spray') || norm.includes('మందు') || norm.includes('दवा'))
  ) {
    if (norm.includes('wind') || norm.includes('గాలి') || norm.includes('हवा')) {
      return {
        primaryTopic: 'WEATHER_BASED_DECISIONS',
        secondaryTopics: ['WEATHER'],
        subtopic: 'WIND_SPRAY_HAZARD',
        mappedAppIntent: 'CROP_PROBLEM',
        confidence: 0.95
      };
    }
    return {
      primaryTopic: 'WEATHER_BASED_DECISIONS',
      secondaryTopics: ['PEST_DISEASE', 'WEATHER'],
      subtopic: 'SPRAY_BEFORE_RAIN',
      mappedAppIntent: 'CROP_PROBLEM',
      confidence: 0.95
    };
  }

  // 6. Weeds & Herbicide Management
  if (cIds.includes('CONCEPT_WEED') || norm.includes('weed') || norm.includes('కలుపు') || norm.includes('खरपतवार') || norm.includes('களை') || norm.includes('ಕಳೆ') || norm.includes('तण')) {
    return {
      primaryTopic: 'WEED_MANAGEMENT',
      secondaryTopics: ['FARMING_PRACTICES'],
      subtopic: 'CRITICAL_WEED_PERIOD',
      mappedAppIntent: 'WHAT_TO_DO_NOW',
      confidence: 0.95
    };
  }

  // 7. Market & Selling
  if (cIds.includes('CONCEPT_MARKET')) {
    if (
      norm.includes('wait') || norm.includes('hold') || norm.includes('ఆగాలా') || norm.includes('रोके') ||
      norm.includes('or wait') || norm.includes('or sell') || norm.includes('wait 2-3 days') || norm.includes('wait three days')
    ) {
      return {
        primaryTopic: 'MARKET_SELLING',
        secondaryTopics: ['STORAGE'],
        subtopic: 'SELL_OR_WAIT_DECISION',
        mappedAppIntent: 'SELL_PRODUCE',
        confidence: 0.94
      };
    }
    return {
      primaryTopic: 'MARKET_SELLING',
      secondaryTopics: [],
      subtopic: 'MANDI_PRICE_INQUIRY',
      mappedAppIntent: 'MARKET',
      confidence: 0.95
    };
  }

  // 8. Farm Store & Stock
  if (cIds.includes('CONCEPT_STOCK')) {
    if (norm.includes('list') || norm.includes('add') || norm.includes('store lo list')) {
      return {
        primaryTopic: 'FARM_STORE_SALES',
        secondaryTopics: ['MARKET_SELLING'],
        subtopic: 'LIST_PRODUCE_ACTION',
        mappedAppIntent: 'SELL_PRODUCE',
        confidence: 0.94
      };
    }
    if (norm.includes('order') || norm.includes('sales') || norm.includes('అమ్మకాలు') || norm.includes('बिक्री')) {
      return {
        primaryTopic: 'FARM_STORE_SALES',
        secondaryTopics: [],
        subtopic: 'SALES_SUMMARY_QUERY',
        mappedAppIntent: 'MY_SALES',
        confidence: 0.95
      };
    }
    return {
      primaryTopic: 'FARM_STORE_SALES',
      secondaryTopics: [],
      subtopic: 'STOCK_AVAILABILITY_QUERY',
      mappedAppIntent: 'MY_STOCK',
      confidence: 0.95
    };
  }

  // 9. Harvest & Maturity
  if (
    cIds.includes('CONCEPT_HARVEST') || norm.includes('harvest') || norm.includes('picking') ||
    norm.includes('కోత') || norm.includes('కోయ') || norm.includes('कटाई') || norm.includes('तुड़ाई') ||
    norm.includes('அறுவடை') || norm.includes('ಕೊಯ್ಲು') || norm.includes('ಕೊಯ್ಲಿಗೆ') || norm.includes('ಸಿದ್ಧವಾಗಿದೆಯೇ') || norm.includes('काढणी')
  ) {
    return {
      primaryTopic: 'HARVEST_POST_HARVEST',
      secondaryTopics: ['CROP_GROWTH'],
      subtopic: 'HARVEST_MATURITY_STAGE',
      mappedAppIntent: 'WHAT_TO_DO_NOW',
      confidence: 0.95
    };
  }

  // 10. Soil Health & Compaction (prioritize soil if not predominantly water timing)
  if (
    cIds.includes('CONCEPT_SOIL') ||
    (norm.includes('aeration') || norm.includes('compacted') || norm.includes('drainage') || norm.includes('soil moisture without sensors'))
  ) {
    // If asking about water timing specifically, map to WATER with SOIL secondary
    if (
      cIds.includes('CONCEPT_WATER') ||
      norm.includes('pettala') || norm.includes('పెట్టాలా') ||
      norm.includes('ivvala') || norm.includes('ఇవ్వాలా') ||
      norm.includes('dena') || norm.includes('दें') || norm.includes('देना') ||
      norm.includes('neellu') || norm.includes('నీళ్లు') || norm.includes('నీరు') ||
      norm.includes('pani') || norm.includes('पानी') || norm.includes('water')
    ) {
      return {
        primaryTopic: 'WATER',
        secondaryTopics: ['SOIL'],
        subtopic: 'IRRIGATION_TIMING',
        mappedAppIntent: 'CHECK_WATER',
        confidence: 0.94
      };
    }
    return {
      primaryTopic: 'SOIL',
      secondaryTopics: ['WATER'],
      subtopic: 'MOISTURE_ASSESSMENT',
      mappedAppIntent: 'WHAT_TO_DO_NOW',
      confidence: 0.94
    };
  }

  // 8. Water & Irrigation
  if (cIds.includes('CONCEPT_WATER')) {
    if (norm.includes('dry') || norm.includes('droop') || norm.includes('వాడిపో') || norm.includes('సూఖ') || norm.includes('stress')) {
      return {
        primaryTopic: 'WATER',
        secondaryTopics: ['CROP_HEALTH'],
        subtopic: 'WATER_STRESS_SIGNS',
        mappedAppIntent: 'CHECK_WATER',
        confidence: 0.94
      };
    }
    if (norm.includes('ఎన్ని రోజులకి') || norm.includes('ఎన్ని రోజులకు') || norm.includes('gap') || norm.includes('frequency') || norm.includes('how often') || norm.includes('interval') || norm.includes('ఎన్ని రోజులు')) {
      return {
        primaryTopic: 'WATER',
        secondaryTopics: [],
        subtopic: 'IRRIGATION_INTERVAL',
        mappedAppIntent: 'CHECK_WATER',
        confidence: 0.96
      };
    }
    return {
      primaryTopic: 'WATER',
      secondaryTopics: [],
      subtopic: 'IRRIGATION_TIMING',
      mappedAppIntent: 'CHECK_WATER',
      confidence: 0.95
    };
  }

  // 9. Nutrients & Fertilizers
  if (cIds.includes('CONCEPT_FERTILIZER')) {
    return {
      primaryTopic: 'NUTRIENTS_FERTILITY',
      secondaryTopics: [],
      subtopic: 'FLOWERING_NUTRITION',
      mappedAppIntent: 'WHAT_TO_DO_NOW',
      confidence: 0.94
    };
  }

  // 10. Pests & Diseases
  if (cIds.includes('CONCEPT_PEST') || cIds.includes('CONCEPT_SPRAY')) {
    return {
      primaryTopic: 'PEST_DISEASE',
      secondaryTopics: [],
      subtopic: 'CHEMICAL_TREATMENT_GUIDANCE',
      mappedAppIntent: 'CROP_PROBLEM',
      confidence: 0.94
    };
  }

  if (cIds.includes('CONCEPT_DISEASE')) {
    if (norm.includes('curl') || norm.includes('ముడత') || norm.includes('मरोड़') || norm.includes('surul')) {
      return {
        primaryTopic: 'PEST_DISEASE',
        secondaryTopics: ['CROP_HEALTH'],
        subtopic: 'LEAF_CURL_VECTOR',
        mappedAppIntent: 'CROP_PROBLEM',
        confidence: 0.94
      };
    }
    if (norm.includes('yellow') || norm.includes('chlorosis') || norm.includes('పసుపు') || norm.includes('पीले') || norm.includes('मஞ்சள்') || norm.includes('ಹಳದಿ') || norm.includes('पिवळी')) {
      return {
        primaryTopic: 'CROP_HEALTH',
        secondaryTopics: ['NUTRIENTS_FERTILITY'],
        subtopic: 'YELLOWING_CHLOROSIS',
        mappedAppIntent: 'CROP_HEALTH',
        confidence: 0.92
      };
    }
    return {
      primaryTopic: 'PEST_DISEASE',
      secondaryTopics: ['CROP_HEALTH'],
      subtopic: 'PEST_IDENTIFICATION',
      mappedAppIntent: 'CROP_PROBLEM',
      confidence: 0.92
    };
  }

  // 11. Farm Decision / Verdict Query
  if (
    norm.includes('verdict') || norm.includes('today') || norm.includes('farm plan') || norm.includes('do now') ||
    norm.includes('ముఖ్యమైన పని') || norm.includes('जरूरी काम') || norm.includes('first em cheyyali') ||
    norm.includes('செய்ய வேண்டிய முக்கியமான வேலை') || norm.includes('செய்ய வேண்டிய வேலை') ||
    norm.includes('ಕೆಲಸ ಮಾಡಬೇಕು') || norm.includes('काम करावे') || norm.includes('काम करना है')
  ) {
    return {
      primaryTopic: 'FARM_DECISION_MAKING',
      secondaryTopics: [],
      subtopic: 'WHAT_TO_DO_NOW',
      mappedAppIntent: 'WHAT_TO_DO_NOW',
      confidence: 0.95
    };
  }

  // 12. Crop Growth Duration & Harvest Countdown
  if (
    cIds.includes('CONCEPT_GROWTH_DURATION') ||
    norm.includes('పూర్తయిపోతుంది') || norm.includes('పూర్తవుతుంది') || norm.includes('పూర్తవుద్ది') || norm.includes('పూర్తి అవుతుంది') ||
    norm.includes('ఇంకెన్ని రోజుల్లో') || norm.includes('ఎన్ని రోజుల్లో') || norm.includes('పంట కాలం') || norm.includes('కోతకు వస్తుంది') ||
    norm.includes('how many days left') || norm.includes('days to harvest') || norm.includes('when will crop finish') ||
    norm.includes('फसल कितने दिन') || norm.includes('कितने दिनों में') || norm.includes('काढणी कधी') || norm.includes('ಕೊಯ್ಲಿಗೆ ಎಷ್ಟು ದಿನ')
  ) {
    return {
      primaryTopic: 'CROP_GROWTH',
      secondaryTopics: ['HARVEST_POST_HARVEST'],
      subtopic: 'CROP_DURATION_AND_HARVEST_TIMING',
      mappedAppIntent: 'CROP_DURATION',
      confidence: 0.95
    };
  }

  // 13. Image / Photo Observation Audit
  if (
    cIds.includes('CONCEPT_IMAGE_OBSERVATION') ||
    norm.includes('అబ్జర్వ్ చేశావా') || norm.includes('అబ్జర్వ్ చేసావా') || norm.includes('పరిశీలించావా') ||
    norm.includes('ఏం చేశావో చెప్పు') || norm.includes('ఏం చూశావు') || norm.includes('ఏం చూసావు') || norm.includes('ఫోటోలో ఏం') ||
    norm.includes('what did you observe') || norm.includes('what did you see') || norm.includes('did you observe') ||
    norm.includes('क्या देखा') || norm.includes('क्या ऑब्जर्व किया')
  ) {
    return {
      primaryTopic: 'CROP_HEALTH',
      secondaryTopics: ['CROP_IMAGE_OBSERVATION'],
      subtopic: 'LATEST_OBSERVATION_EXPLANATION',
      mappedAppIntent: 'WHAT_DID_YOU_OBSERVE',
      confidence: 0.95
    };
  }

  // 14. Farm Memory & Last Action Audit
  if (
    cIds.includes('CONCEPT_ACTION_MEMORY') ||
    norm.includes('నేను చివరిసారిగా ఏం చేశాను') || norm.includes('చివరిసారిగా ఏం చేశాను') ||
    norm.includes('చివరిసారిగా నేను ఏం చేశాను') || norm.includes('చివరిసారి ఏం చేశాం') ||
    norm.includes('what did i do') || norm.includes('last action') || norm.includes('what did i water') ||
    norm.includes('मैंने क्या किया') || norm.includes('पिछली बार क्या किया')
  ) {
    return {
      primaryTopic: 'FARM_MEMORY',
      secondaryTopics: ['FARM_DECISION_MAKING'],
      subtopic: 'LAST_ACTION_AUDIT',
      mappedAppIntent: 'LAST_ACTION',
      confidence: 0.95
    };
  }

  // 15. Conversational Follow-up
  if (
    cIds.includes('CONCEPT_FOLLOW_UP') ||
    norm.includes('అది ఎందుకు') || norm.includes('అదెందుకు') ||
    norm.includes('మరి ఎప్పుడు') || norm.includes('అది ఎంతకాలం') ||
    norm.includes('ముందు ఏం చెప్పావు') || norm.includes('ముందు ఏమి చెప్పావు') ||
    norm.includes('ముందు ఫోటోతో compare చెయ్యి') || norm.includes('ముందు ఫోటోతో పోల్చు') || norm.includes('మునుపటి ఫోటోతో పోల్చు') ||
    norm.includes('compare with previous photo') || norm.includes('compare with earlier photo') ||
    norm.includes('దాని గురించి ఇంకా చెప్పు') || norm.includes('మరింత వివరించు') ||
    norm.includes('tell me more about that') || norm.includes('explain previous') ||
    norm.includes('why is that') || norm.includes('why so') || norm.includes('and when') ||
    norm.includes('और बताओ') || norm.includes('वह क्यों') || norm.includes('फिर कब')
  ) {
    return {
      primaryTopic: 'FARM_DECISION_MAKING',
      secondaryTopics: ['CROP_HEALTH'],
      subtopic: 'FOLLOW_UP_CLARIFICATION',
      mappedAppIntent: 'FOLLOW_UP_ON_PREVIOUS_ANSWER',
      confidence: 0.95
    };
  }

  // 16. Crop Vigor & General Farm Advisory
  return {
    primaryTopic: 'CROP_HEALTH',
    secondaryTopics: [],
    subtopic: 'VIGOR_ASSESSMENT',
    mappedAppIntent: 'GENERAL_FARM_QUESTION',
    confidence: 0.75
  };
}
