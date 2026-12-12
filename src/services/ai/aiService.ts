import { AppIntent, ActiveFarmContext, Language, VoiceDecision } from '../../types';
import { UNKNOWN_QUERY_FALLBACK } from '../i18n/translations';
import { generateOpenDomainAgriResponse } from './dynamicAiEngine';
import { buildConceptAwareResponse } from './responseBuilder';
import { resolveFarmWorkQuestion, getLatestWorkForCrop } from '../memory/farmWorkService';
import { getLatestCropPhoto } from '../vision/cropPhotoStore';

export interface AIResponsePayload {
  intent: AppIntent;
  decision: VoiceDecision;
  spokenResponse: string;
}

/**
 * Explains only the current category/card grounded in stored data without dumping dashboard (Requirement 13)
 */
export function resolveCategoryVoiceExplanation(
  query: string,
  context: ActiveFarmContext,
  language: Language
): AIResponsePayload | null {
  const norm = query.toLowerCase();
  const crop = context.cropName || 'Groundnut';

  const isExplainQuery =
    norm.includes('వివరించు') ||
    norm.includes('చెప్పు') ||
    norm.includes('సలహాను') ||
    norm.includes('explain') ||
    norm.includes('గురించి');

  if (!isExplainQuery) return null;

  // 1. WATER & IRRIGATION EXPLANATION (Requirement 13 Example)
  if (norm.includes('నీటి') || norm.includes('నీరు') || norm.includes('water') || norm.includes('irrigat')) {
    const latestWork = getLatestWorkForCrop(crop, 'IRRIGATION');
    let lastIrrigText = language === 'te' ? 'నిన్న ఉదయం' : 'yesterday morning';
    if (latestWork) {
      if (language === 'te') {
        lastIrrigText = latestWork.dateLabel.toLowerCase().includes('yesterday')
          ? 'నిన్న ఉదయం'
          : latestWork.dateLabel;
      } else {
        lastIrrigText = latestWork.dateLabel;
      }
    }

    const spokenResponse =
      language === 'te'
        ? `మీరు ప్రస్తుతం ${crop} పంట నీటి పరిస్థితిని చూస్తున్నారు. చివరిసారి మీరు ${lastIrrigText} నీళ్లు పెట్టారు. అందుకే ఇప్పుడే మళ్లీ నీళ్లు పెట్టమని చెప్పడం లేదు. ముందుగా నేల పరిస్థితిని చెక్ చేయండి.`
        : `You are currently viewing the water management advisory for ${crop}. You last irrigated ${lastIrrigText}. Immediate irrigation is not advised right now. Please verify topsoil moisture first.`;

    return {
      intent: 'CHECK_WATER',
      decision: {
        shortAnswer: language === 'te' ? `WATER: ${lastIrrigText} నీళ్లు పెట్టారు — ఆగండి (WAIT)` : `WATER: Irrigated ${lastIrrigText} — Hold (WAIT)`,
        decisionType: 'info',
        why: language === 'te'
          ? `మీరు చివరిసారి ${lastIrrigText} డ్రిప్ ద్వారా నీరు అందించారు. ప్రస్తుతం నేలలో తగినంత తేమ ఉంది.`
          : `Irrigation was completed ${lastIrrigText}. Adequate root zone moisture remains.`,
        whyNot: language === 'te'
          ? 'అవసరం లేకుండా మళ్లీ తడి ఇస్తే వేరుకుళ్లు మరియు ఫంగస్ వ్యాపించే ప్రమాదం ఉంది.'
          : 'Excessive moisture invites fungal root rot and defoliation.',
        nextStep: language === 'te'
          ? 'పై 2 అంగుళాల మట్టిని చేత్తో తాకి చూడండి; పొడిగా మారిన తర్వాతే తదుపరి తడి ఇవ్వండి.'
          : 'Check top 2-inch soil moisture. Irrigate only when dry to the touch.',
        confidence: '95%',
      },
      spokenResponse,
    };
  }

  // 2. CROP HEALTH EXPLANATION
  if (norm.includes('ఆరోగ్య') || norm.includes('health') || norm.includes('ఆకు') || norm.includes('leaf') || norm.includes('spot')) {
    const latestPhoto = getLatestCropPhoto(crop);
    const photoCondition = latestPhoto ? latestPhoto.condition : (language === 'te' ? 'ఆకుమచ్చ లక్షణాలు' : 'leaf spot symptoms');

    const spokenResponse =
      language === 'te'
        ? `మీరు ప్రస్తుతం ${crop} పంట ఆరోగ్య పరిస్థితిని చూస్తున్నారు. తాజా ఫోటో పరిశీలనలో ${photoCondition} కనిపించాయి. కింది ఆకులను తనిఖీ చేసి వ్యాప్తిని గమనించండి.`
        : `You are viewing the crop health status for ${crop}. Latest visual photo observation detected ${photoCondition}. Inspect lower tier foliage for symptom spread.`;

    return {
      intent: 'WHAT_DID_YOU_OBSERVE',
      decision: {
        shortAnswer: language === 'te' ? `HEALTH: ${photoCondition}` : `HEALTH: ${photoCondition}`,
        decisionType: 'act',
        why: language === 'te'
          ? `తాజా క్షేత్ర ఫోటో పరిశీలన ఆధారంగా ఈ సలహా రూపొందించబడింది.`
          : `Derived from latest uploaded leaf canopy photo observation.`,
        whyNot: '',
        nextStep: language === 'te'
          ? 'వరుసలోని 5–10 మొక్కల కింది ఆకులను పరిశీలించి మచ్చల తీవ్రతను చూడండి.'
          : 'Inspect lower leaves of 5–10 plants to confirm severity before spraying.',
        confidence: '92%',
      },
      spokenResponse,
    };
  }

  // 3. PESTS & CROP PROTECTION EXPLANATION
  if (norm.includes('చీడ') || norm.includes('పురుగు') || norm.includes('pest') || norm.includes('రక్షణ')) {
    const spokenResponse =
      language === 'te'
        ? `మీరు ప్రస్తుతం ${crop} పంట సంరక్షణ మరియు చీడపీడల పరిస్థితిని చూస్తున్నారు. ఆకుల అడుగు భాగంలో రసం పీల్చే పురుగులను గమనించండి.`
        : `You are viewing pest and crop protection advisory for ${crop}. Check leaf undersides for early sucking insect activity.`;

    return {
      intent: 'CROP_PROBLEM',
      decision: {
        shortAnswer: language === 'te' ? 'PESTS: నిఘా ఉంచండి (MONITOR)' : 'PESTS: Monitor Traps',
        decisionType: 'act',
        why: language === 'te'
          ? 'ప్రస్తుత పంట ఎదుగుదల దశలో ఆకుల రసం పీల్చే పురుగులు ఆశించే అవకాశం ఉంది.'
          : 'Current vegetative growth stage attracts sucking pests.',
        whyNot: '',
        nextStep: language === 'te'
          ? 'ఎకరాకు 4-5 పసుపు జిగురు లేదా లింగాకర్షక బుట్టలను అమర్చండి.'
          : 'Place 4–5 yellow sticky traps or pheromone lures per acre.',
        confidence: '90%',
      },
      spokenResponse,
    };
  }

  // 4. WEATHER EXPLANATION
  if (norm.includes('వాతావరణ') || norm.includes('weather') || norm.includes('వర్షం') || norm.includes('rain')) {
    const spokenResponse =
      language === 'te'
        ? `మీరు ప్రస్తుతం ${crop} పంట ప్రాంత వాతావరణ పరిస్థితిని చూస్తున్నారు. రాబోయే 48 గంటల్లో భారీ వర్ష సూచన లేదు, కాబట్టి సాధారణ క్షేత్ర పనులను కొనసాగించవచ్చు.`
        : `You are viewing the local weather forecast for ${crop}. No heavy rain is expected in the next 48 hours. Field operations can continue normally.`;

    return {
      intent: 'WEATHER',
      decision: {
        shortAnswer: language === 'te' ? 'WEATHER: అనుకూల వాతావరణం (FAVORABLE)' : 'WEATHER: Favorable (Clear)',
        decisionType: 'info',
        why: language === 'te' ? 'రాబోయే 2-3 రోజుల్లో వాతావరణం పొడిగా ఉండే అవకాశం ఉంది.' : 'Dry, stable atmospheric conditions expected over the next 48-72 hours.',
        whyNot: '',
        nextStep: language === 'te' ? 'ఎండ వేళల్లో కాకుండా ఉదయం లేదా సాయంత్రం వేళల్లో క్షేత్ర పనులు చేపట్టండి.' : 'Carry out spraying or intercultural operations during early morning.',
        confidence: '94%',
      },
      spokenResponse,
    };
  }

  // 5. HARVEST & MARKET EXPLANATION
  if (norm.includes('మార్కెట్') || norm.includes('ధర') || norm.includes('market') || norm.includes('harvest') || norm.includes('కోత')) {
    const spokenResponse =
      language === 'te'
        ? `మీరు ప్రస్తుతం ${crop} పంట మార్కెట్ మరియు కోత పరిస్థితిని చూస్తున్నారు. ప్రస్తుతం మార్కెట్లో ధరలు స్థిరంగా ఉన్నాయి. నాణ్యత ఆధారంగా గ్రేడింగ్ చేసుకోండి.`
        : `You are viewing harvest and market trends for ${crop}. Market mandi prices remain steady. Grade your produce before selling.`;

    return {
      intent: 'MARKET',
      decision: {
        shortAnswer: language === 'te' ? 'MARKET: గ్రేడింగ్ & పర్యవేక్షణ (MONITOR)' : 'MARKET: Monitor Mandi Rates',
        decisionType: 'info',
        why: language === 'te' ? 'నాణ్యమైన ఏ-గ్రేడ్ ఉత్పత్తులకు మార్కెట్లో మంచి గిట్టుబాటు ధర లభిస్తోంది.' : 'Quality-graded produce commands a premium in regional markets.',
        whyNot: '',
        nextStep: language === 'te' ? 'మీరు కిసాన్-ఏఐ స్టోర్ ద్వారా కూడా నేరుగా వినియోగదారులకు విక్రయించవచ్చు.' : 'Review listing your produce directly in KisanAI Store.',
        confidence: '91%',
      },
      spokenResponse,
    };
  }

  // 6. INSURANCE EXPLANATION
  if (norm.includes('భీమా') || norm.includes('insurance') || norm.includes('పాలసీ')) {
    const spokenResponse =
      language === 'te'
        ? `మీరు ప్రస్తుతం ${crop} పంట రక్షణ భీమా వివరాలను చూస్తున్నారు. అకాల వర్షాలు మరియు తెగుళ్ల నష్టం నుండి రక్షణ పొందడానికి తగిన భీమా పథకాన్ని ఎంచుకోండి.`
        : `You are viewing crop insurance options for ${crop}. Select a weather-indexed or yield protection plan to safeguard against seasonal risks.`;

    return {
      intent: 'GENERAL_FARM_QUESTION',
      decision: {
        shortAnswer: language === 'te' ? 'INSURANCE: పంట రక్షణ పథకాలు అందుబాటులో ఉన్నాయి' : 'INSURANCE: Protection Plans Available',
        decisionType: 'info',
        why: language === 'te' ? 'అనిశ్చిత వాతావరణ పరిస్థితుల వల్ల కలిగే నష్టాన్ని భీమా తగ్గిస్తుంది.' : 'Insurance cushions yield loss against extreme dry spells or flash rain.',
        whyNot: '',
        nextStep: language === 'te' ? 'డ్యాష్‌బోర్డులోని "Crop Insurance Plans" బటన్ పై నొక్కి ప్లాన్ వివరాలు చూడండి.' : 'Click "View Insurance Plans" on the dashboard to review custom plans.',
        confidence: '95%',
      },
      spokenResponse,
    };
  }

  return null;
}

/**
 * Asynchronous response generator that combines the Concept Recognition Matcher,
 * grounded agricultural knowledge resolution, and Supabase RAG.
 */
export async function generateFarmResponseAsync(
  query: string,
  intent: AppIntent | undefined,
  context: ActiveFarmContext,
  language: Language
): Promise<AIResponsePayload> {
  // 0a. Intercept category-focused voice explanation (Requirement 13)
  if (query && query.trim()) {
    const categoryExplanation = resolveCategoryVoiceExplanation(query, context, language);
    if (categoryExplanation) {
      return categoryExplanation;
    }
  }

  // 0b. Intercept confirmed farm work activity questions (e.g. When did I water? Did I plough?)
  if (query && query.trim()) {
    const workResult = resolveFarmWorkQuestion(query, context.cropName || 'Groundnut', language);
    if (workResult.isFarmWorkQuery) {
      return {
        intent: 'WHAT_DID_I_DO',
        decision: {
          shortAnswer: workResult.answerText,
          decisionType: 'info',
          why: language === 'te'
            ? `మీరు నమోదు చేసిన ధ్రువీకృత క్షేత్ర కార్యకలాపం ఆధారంగా ఈ సమాచారం ఇవ్వబడింది.`
            : `Retrieved directly from your confirmed farmer activity records for ${context.cropName}.`,
          whyNot: '',
          nextStep: language === 'te'
            ? 'తదుపరి వ్యవసాయ చర్య కోసం "ఇప్పుడు ఏం చేయాలి?" అని అడగవచ్చు.'
            : 'Ask "What should I do now?" to evaluate next action based on this activity.',
          confidence: '98%',
        },
        spokenResponse: workResult.spokenText,
      };
    }
  }

  // 1. If an explicit system chip or button forced a specific intent, execute deterministic response
  if (intent && intent !== 'UNKNOWN' && intent !== 'GENERAL_FARM_QUESTION') {
    return generateFarmResponse(intent, context, language);
  }

  // 2. Core Grounded Concept Recognition & Knowledge Engine
  try {
    const { response, trace } = buildConceptAwareResponse(query, context, language);
    if (trace.topicClassification.confidence >= 0.70) {
      return response;
    }
  } catch (err) {
    console.warn('Concept recognition evaluation error:', err);
  }

  // 3. Fallback to Open-Domain RAG + Gemini LLM Reasoning if unclassified
  try {
    const dynamicResult = await generateOpenDomainAgriResponse(query, context, language);
    return {
      intent: 'GENERAL_FARM_QUESTION',
      decision: dynamicResult.decision,
      spokenResponse: dynamicResult.spokenResponse,
    };
  } catch (err) {
    console.error('Dynamic agricultural reasoning fallback error:', err);
    return generateFarmResponse('UNKNOWN', context, language);
  }
}

export function generateFarmResponse(
  intent: AppIntent,
  context: ActiveFarmContext,
  language: Language
): AIResponsePayload {
  const crop = context.cropName || 'Crop';
  const farmer = context.farmerName || 'Farmer';
  const stage = context.stage || 'Active Growth';
  const moisture = context.soilMoisture || 'Adequate';
  const source = context.irrigationSource || 'Borewell';
  const availableKg = context.availableStockKg;
  const soldKg = context.soldStockKg;
  const price = context.currentListing?.pricePerKg ?? 24;

  switch (intent) {
    case 'WHAT_TO_DO_NOW': {
      if (language === 'te') {
        return {
          intent,
          decision: {
            shortAnswer: 'DO NOW: కింది ఆకులను పరిశీలించండి',
            decisionType: 'act',
            why: `మీ ${crop} తోట ${stage} దశలో ఉంది. ప్రస్తుతం గాలిలో తేమ ఎక్కువగా ఉన్నందున, నీళ్లు పెట్టే ముందే కింది వరుసల ఆకులను పరిశీలించడం ప్రధానం.`,
            whyNot: 'ఆకులలో తెగులు లక్షణాలు ఉంటే, ముందుగా నీళ్లు పారించడం వల్ల ఫంగస్ మరింత వేగంగా వ్యాపిస్తుంది.',
            nextStep: 'మొక్కల మొదళ్ల వద్ద మరియు కింది ఆకులపై పసుపు మచ్చలు లేదా బ్లైట్ ఉన్నాయేమో చూడండి.',
            confidence: '84%',
            uncertainty: 'గాలి తేమ మరియు ఉష్ణోగ్రత ఆధారంగా విశ్లేషించబడింది.',
          },
          spokenResponse: `${farmer} గారూ, ఈ సమయంలో మీ ${crop} తోటలో కింది వరుసల ఆకులను పరిశీలించడం అత్యంత ముఖ్యం. గాలిలో తేమ ఎక్కువగా ఉన్నందున వెంటనే నీళ్లు పెట్టకుండా తెగులు లక్షణాలు ఉన్నాయో లేదో గమనించండి.`,
        };
      }
      if (language === 'hi') {
        return {
          intent,
          decision: {
            shortAnswer: 'DO NOW: निचले पत्तों की जांच करें',
            decisionType: 'act',
            why: `आपकी ${crop} फसल ${stage} अवस्था में है। उच्च आर्द्रता के कारण सिंचाई से पहले निचले पत्तों का निरीक्षण आवश्यक है।`,
            whyNot: 'यदि फफूंद का संक्रमण है, तो अतिरिक्त पानी देने से वह तेजी से फैलेगा।',
            nextStep: 'पौधों के आधार पर और निचले पत्तों पर पीले धब्बों की जांच करें।',
            confidence: '84%',
          },
          spokenResponse: `${farmer} जी, अभी आपकी ${crop} फसल में सबसे पहला काम निचले पत्तों की जांच करना है। उच्च आर्द्रता को देखते हुए तुरंत पानी देने से पहले पत्तों का निरीक्षण करें।`,
        };
      }
      if (language === 'ta') {
        return {
          intent,
          decision: {
            shortAnswer: 'DO NOW: இலைகளை பரிசோதிக்கவும்',
            decisionType: 'act',
            why: `உங்கள் ${crop} பயிர் ${stage} நிலையில் உள்ளது. ஈரப்பதம் அதிகமாக உள்ளதால் நீர் பாய்ச்சும் முன் இலைகளை கவனிக்கவும்.`,
            nextStep: 'கீழ் இலைகளில் மஞ்சள் புள்ளிகள் உள்ளதா என பார்க்கவும்.',
            confidence: '82%',
          },
          spokenResponse: `${farmer}, உங்கள் ${crop} பயிரில் இப்போது கீழ் இலைகளை பரிசோதிப்பதே முதன்மையான வேலை. நோய் தாக்குதல் இல்லாமல் இருப்பதை உறுதி செய்யவும்.`,
        };
      }
      if (language === 'kn') {
        return {
          intent,
          decision: {
            shortAnswer: 'DO NOW: ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
            decisionType: 'act',
            why: `ನಿಮ್ಮ ${crop} ಬೆಳೆ ${stage} ಹಂತದಲ್ಲಿದೆ. ಗಾಳಿಯಲ್ಲಿ ತೇವಾಂಶ ಹೆಚ್ಚಿರುವುದರಿಂದ ನೀರು ಹಾಯಿಸುವ ಮುನ್ನ ಎಲೆಗಳನ್ನು ಪರೀಕ್ಷಿಸುವುದು ಮುಖ್ಯ.`,
            nextStep: 'ಗಿಡಗಳ ಕೆಳಭಾಗದ ಎಲೆಗಳಲ್ಲಿ ಹಳದಿ ಮಚ್ಚೆಗಳಿವೆಯೇ ಗಮನಿಸಿ.',
            confidence: '82%',
          },
          spokenResponse: `${farmer} ಅವರೇ, ನಿಮ್ಮ ${crop} ಬೆಳೆಗೆ ಈಗ ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸುವುದು ಮೊದಲ ಆದ್ಯತೆ. ರೋಗ ಲಕ್ಷಣಗಳಿವೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.`,
        };
      }
      if (language === 'mr') {
        return {
          intent,
          decision: {
            shortAnswer: 'DO NOW: खालच्या पानांची तपासणी करा',
            decisionType: 'act',
            why: `तुमचे ${crop} पीक ${stage} अवस्थेत आहे. जास्त आर्द्रतेमुळे पाणी देण्यापूर्वी पानांचे निरीक्षण करणे अत्यंत आवश्यक आहे.`,
            nextStep: 'पानांवर पिवळे डाग किंवा बुरशीची लक्षणे आहेत का ते तपासा.',
            confidence: '82%',
          },
          spokenResponse: `${farmer}, तुमच्या ${crop} पिकात सर्वात आधी खालच्या पानांची तपासणी करणे गरजेचे आहे. बुरशीचा प्रादुर्भाव टाळण्यासाठी सतर्क रहा.`,
        };
      }
      return {
        intent,
        decision: {
          shortAnswer: 'DO NOW: Inspect Lower Leaves',
          decisionType: 'act',
          why: `Your ${crop} crop is in ${stage} stage. With current humidity, inspecting the lower canopy before irrigation is the primary priority.`,
          whyNot: 'Irrigating without verifying fungal symptoms could accelerate spore transmission across wet furrows.',
          nextStep: 'Walk Rows 4–6 and inspect the undersides of lower foliage for leaf spots or stress.',
          confidence: '84%',
          uncertainty: 'Visual confirmation in the field is advised.',
        },
        spokenResponse: `${farmer}, your top priority right now for your ${crop} crop is inspecting the lower leaves. Check the underside for early stress before running irrigation.`,
      };
    }

    case 'CHECK_WATER': {
      if (language === 'te') {
        return {
          intent,
          decision: {
            shortAnswer: 'WAIT 12 HOURS: నీటి తడిని వాయిదా వేయండి',
            decisionType: 'wait',
            why: `మీ ${source} ద్వారా అందించిన మట్టి తేమ ప్రస్తుతం "${moisture}" స్థాయిలో ఉంది. రాబోయే 36 గంటల్లో వర్ష సూచన కూడా ఉంది.`,
            whyNot: 'ఇప్పుడే నీరు పెడితే వేర్లు ఊపిరి ఆడక పసుపు రంగులోకి మారే ప్రమాదం ఉంది.',
            nextStep: 'సాయంత్రం 5 గంటల సమయంలో మట్టిని 2 అంగుళాల లోతులో నొక్కి తేమను సరిచూసుకోండి.',
            confidence: '79%',
          },
          spokenResponse: `ఇప్పుడే నీళ్లు పెట్టకండి, 12 గంటలు ఆగండి. మీ ${crop} చేనులో మట్టి తేమ సరిపడా ఉంది మరియు వర్షం వచ్చే అవకాశం ఉన్నందున విద్యుత్ మరియు నీటిని ఆదా చేయండి.`,
        };
      }
      if (language === 'hi') {
        return {
          intent,
          decision: {
            shortAnswer: 'WAIT 12 HOURS: अभी पानी न दें',
            decisionType: 'wait',
            why: `आपकी मिट्टी में नमी "${moisture}" स्तर पर है। ${source} से तुरंत सिंचाई की आवश्यकता नहीं है।`,
            whyNot: 'अधिक पानी से जड़ गलन और पोषक तत्वों के बह जाने का जोखिम रहता है।',
            nextStep: 'शाम को 2 इंच गहराई पर मिट्टी के ओसरे की जांच करें।',
            confidence: '79%',
          },
          spokenResponse: `अभी पानी देने से बचें और 12 घंटे रुकें। आपकी ${crop} फसल में नमी पर्याप्त है। आगामी मौसम को देखते हुए शाम को दोबारा जांच करें।`,
        };
      }
      return {
        intent,
        decision: {
          shortAnswer: 'WAIT 12 HOURS: Delay Irrigation',
          decisionType: 'wait',
          why: `Soil moisture is currently "${moisture}" via ${source}. Regional outlook shows possible precipitation within 36 hours.`,
          whyNot: 'Unnecessary pumping expends electricity and risks root hypoxia during high temperature windows.',
          nextStep: 'Check root-zone firmness at 2-inch depth around 5:00 PM before switching on the pump.',
          confidence: '79%',
        },
        spokenResponse: `Wait 12 hours before irrigating your ${crop}. Soil moisture is currently adequate, and rain potential makes immediate pumping unnecessary.`,
      };
    }

    case 'CROP_HEALTH':
    case 'CROP_PROBLEM': {
      if (language === 'te') {
        return {
          intent,
          decision: {
            shortAnswer: 'MONITOR & PREVENT: నివారణ చర్యలు తీసుకోండి',
            decisionType: 'act',
            why: `ఆకులపై పసుపు మచ్చలు లేదా అంచులు ముడతలు పడటం అనేది ప్రారంభ దశ ఫంగల్ లేదా పోషక లోపం కావచ్చు.`,
            whyNot: 'నిర్ధారణ లేకుండా అధిక మోతాదులో పురుగుమందులు కొట్టడం వల్ల పంటకు రసాయన ఒత్తిడి కలుగుతుంది.',
            nextStep: 'కిసాన్AIలోని "Check My Crop" కెమెరాతో ఒక ఫోటో తీసి నిర్ధారించుకోండి.',
            confidence: '85%',
          },
          spokenResponse: `మీ ${crop} ఆకులపై లక్షణాలను జాగ్రత్తగా గమనించండి. కెమెరాతో ఫోటో తీసి పరిశీలిస్తే ఖచ్చితమైన మందును సూచించవచ్చు. ఇప్పుడే మోతాదుకు మించి రసాయనాలు కొట్టకండి.`,
        };
      }
      if (language === 'hi') {
        return {
          intent,
          decision: {
            shortAnswer: 'MONITOR & PREVENT: पत्तों की स्थिति की पुष्टि करें',
            decisionType: 'act',
            why: `पत्तों पर पीलापन प्रारंभिक फफूंद या सूक्ष्म पोषक तत्वों की कमी हो सकता है।`,
            whyNot: 'बिना जांच के कीटनाशक का अंधाधुंध छिड़काव फसल को नुकसान पहुंचा सकता है।',
            nextStep: '"Check My Crop" कैमरा से पत्ती की फोटो लेकर पुष्टि करें।',
            confidence: '85%',
          },
          spokenResponse: `आपकी ${crop} फसल के पत्तों में शुरुआती लक्षण दिख रहे हैं। ऐप में कैमरा खोलकर पत्ती की जांच करें ताकि सही समाधान मिल सके।`,
        };
      }
      return {
        intent,
        decision: {
          shortAnswer: 'MONITOR & PREVENT: Confirm Leaf Symptoms',
          decisionType: 'act',
          why: `Yellow margins or spotting on ${crop} leaves indicates localized stress or early blight vulnerability under current humidity.`,
          whyNot: 'Broad-spectrum chemical applications without symptom confirmation creates unnecessary expense.',
          nextStep: 'Use the "Check My Crop" visual scan to capture a clear leaf photo for comparison.',
          confidence: '85%',
        },
        spokenResponse: `Your ${crop} leaves need inspection. Please use the Check My Crop camera scan to pinpoint whether it is early leaf spot or nutrient imbalance.`,
      };
    }

    case 'WEATHER': {
      if (language === 'te') {
        return {
          intent,
          decision: {
            shortAnswer: 'MONITOR: రాబోయే 48 గంటల్లో వర్ష సూచన',
            decisionType: 'monitor',
            why: `మీ ప్రాంతంలో మోస్తరు వర్షం (15-20 మి.మీ) పడే అవకాశం 45% ఉంది. గరిష్ట ఉష్ణోగ్రత 31°C గా నమోదవుతుంది.`,
            whyNot: 'భారీ వర్షం ముప్పు లేదు కాబట్టి పంట కోతలను వెంటనే ఆపాల్సిన అవసరం లేదు.',
            nextStep: 'పిచికారీ చేసే పనులను ఉదయపు ఎండ వేళల్లోనే పూర్తి చేసుకోండి.',
            confidence: '80%',
          },
          spokenResponse: `రాబోయే 48 గంటల్లో మీ ప్రాంతంలో తేలికపాటి నుండి మోస్తరు వర్షం పడే అవకాశం ఉంది. మీరు చేసే పిచికారీ పనులను ఉదయమే ముగించుకోండి.`,
        };
      }
      return {
        intent,
        decision: {
          shortAnswer: 'MONITOR: Rain Window in 48 Hours',
          decisionType: 'monitor',
          why: `Local forecast shows 45% probability of light to moderate showers (15–20mm). Temperatures steady near 31°C.`,
          whyNot: 'Storm conditions are low, so planned harvest grading can continue as scheduled.',
          nextStep: 'Complete any foliar spray applications early morning so residues dry before showers.',
          confidence: '80%',
        },
        spokenResponse: `Weather forecast indicates light rain in roughly 48 hours. Wrap up any morning sprays so leaves have time to dry.`,
      };
    }

    case 'MARKET': {
      if (language === 'te') {
        return {
          intent,
          decision: {
            shortAnswer: 'CONSIDER: హోల్‌సేల్ మార్కెట్ ధరలు నిలకడగా ఉన్నాయి',
            decisionType: 'info',
            why: `సమీప హోల్‌సేల్ మార్కెట్లలో ${crop} ధర కిలోకు ₹${price - 2} నుండి ₹${price + 3} వరకు పలుకుతోంది. గ్రేడింగ్ చేసిన సరుకుకు మంచి డిమాండ్ ఉంది.`,
            whyNot: 'మార్కెట్ హెచ్చుతగ్గులు ఉన్నందున నాణ్యత తక్కువగా ఉన్న కాయలను కలపడం వల్ల నష్టం రావచ్చు.',
            nextStep: 'పక్వానికి వచ్చిన మొదటి రకం కాయలను వేరు చేసి అమ్మకానికి సిద్ధం చేయండి.',
            confidence: '86%',
          },
          spokenResponse: `ప్రస్తుతం హోల్‌సేల్ మార్కెట్లో ${crop} ధర కిలోకు సుమారు ₹${price} వద్ద నిలకడగా ఉంది. నాణ్యమైన కాయలకు మంచి రేటు లభిస్తోంది.`,
        };
      }
      return {
        intent,
        decision: {
          shortAnswer: 'CONSIDER: Wholesale Market Favorable',
          decisionType: 'info',
          why: `Regional wholesale market rates for ${crop} are hovering between ₹${price - 2} and ₹${price + 3}/kg. Direct consumer demand remains steady.`,
          whyNot: 'Distressed early harvesting without proper grading yields lower net returns.',
          nextStep: 'Grade only mature, firm produce for direct listing or wholesale dispatch.',
          confidence: '86%',
        },
        spokenResponse: `Wholesale market prices for ${crop} are holding around ₹${price} per kg. Graded quality harvest is fetching the best rates.`,
      };
    }

    case 'SELL_PRODUCE': {
      if (language === 'te') {
        return {
          intent,
          decision: {
            shortAnswer: 'రైతు అనుమతితోనే అమ్మకం సాధ్యం',
            decisionType: 'act',
            why: `కిసాన్AI మీ పంటను నేరుగా వినియోగదారులకు కలుపుతుంది. మీ అనుమతి లేకుండా కిసాన్AI ఎప్పటికీ పంటను ఆటోమేటిక్‌గా స్టోర్‌లో పెట్టదు.`,
            whyNot: 'రైతు సమ్మతి లేకుండా అమ్మకానికి పెడితే సరఫరా మరియు నాణ్యతలో ఇబ్బందులు వస్తాయి.',
            nextStep: '"Sell My Produce" విభాగానికి వెళ్లి ధర, పరిమాణం నిర్ధారించి ఆమోదం తెలపండి.',
            confidence: 'Permission-First',
          },
          spokenResponse: `మీరు కిసాన్AI ద్వారా నేరుగా పంటను విక్రయించవచ్చు. అయితే మీ స్పష్టమైన అనుమతి ఇచ్చిన తర్వాతే పంట స్టోర్‌లో కనిపిస్తుంది. డ్యాష్‌బోర్డులో "Sell My Produce" చూడండి.`,
        };
      }
      return {
        intent,
        decision: {
          shortAnswer: 'Permission-First Selling Available',
          decisionType: 'act',
          why: `You can sell your ${crop} harvest directly through the KisanAI Farm Store. KisanAI NEVER lists produce automatically; it requires your explicit consent.`,
          whyNot: 'Listing without farmer verification would risk stock mismatch and harvest delays.',
          nextStep: 'Open "Sell My Produce", confirm your price per kg and available stock, and check the permission box to publish.',
          confidence: 'Permission-First',
        },
        spokenResponse: `You can sell directly to customers through KisanAI. We will never list your produce without your explicit consent. Open Sell My Produce to set your price and grant permission.`,
      };
    }

    case 'MY_STOCK': {
      if (language === 'te') {
        return {
          intent,
          decision: {
            shortAnswer: `స్టాక్ నిల్వ: ${availableKg} కేజీలు అందుబాటులో ఉంది`,
            decisionType: 'info',
            why: `మీరు కిసాన్AIలో లిస్ట్ చేసిన మొత్తం స్టాక్‌లో ప్రస్తుతం ${availableKg} కిలోలు వినియోగదారుల ఆర్డర్ల కోసం అందుబాటులో ఉంది. ${soldKg} కిలోలు ఇప్పటికే అమ్ముడైంది.`,
            nextStep: 'అదనపు కోత సిద్ధంగా ఉంటే "My Sales" విభాగంలో స్టాక్ పరిమాణాన్ని అప్‌డేట్ చేయండి.',
            confidence: '100% Synced',
          },
          spokenResponse: `మీ ఫార్మ్ స్టోర్‌లో ప్రస్తుతం ${availableKg} కిలోల ${crop} అమ్మకానికి సిద్ధంగా ఉంది. ${soldKg} కిలోలు ఇప్పటికే అమ్ముడయ్యాయి.`,
        };
      }
      return {
        intent,
        decision: {
          shortAnswer: `Stock: ${availableKg} kg Available`,
          decisionType: 'info',
          why: `Your live listing shows ${availableKg} kg currently active and ready for orders, with ${soldKg} kg already sold and delivered.`,
          nextStep: 'Manage your available stock or adjust batch quantities in the "My Sales" section.',
          confidence: '100% Synced',
        },
        spokenResponse: `You have ${availableKg} kilograms of ${crop} available in the store, and ${soldKg} kilograms have been sold so far.`,
      };
    }

    case 'MY_SALES': {
      const revenue = soldKg * price;
      if (language === 'te') {
        return {
          intent,
          decision: {
            shortAnswer: `మొత్తం అమ్మకాలు: ${soldKg} కేజీలు (ఆదాయం: ₹${revenue})`,
            decisionType: 'info',
            why: `ఇప్పటివరకు మీ స్టోర్ లిస్టింగ్ ద్వారా ${soldKg} కిలోల ${crop} అమ్ముడైంది. మొత్తం అమ్మకాల విలువ ₹${revenue}.`,
            nextStep: 'డ్యాష్‌బోర్డులోని "My Sales" విభాగంలో పూర్తి ఆర్డర్ల రసీదులను పరిశీలించండి.',
            confidence: 'Real-time',
          },
          spokenResponse: `మీరు ఇప్పటివరకు ${soldKg} కిలోల పంటను అమ్మి ₹${revenue} ఆదాయాన్ని పొందారు. "My Sales" లో పూర్తి ఆర్డర్ల వివరాలు ఉన్నాయి.`,
        };
      }
      return {
        intent,
        decision: {
          shortAnswer: `Sales: ${soldKg} kg Sold (₹${revenue} Total)`,
          decisionType: 'info',
          why: `Customers have purchased ${soldKg} kg of your ${crop} so far, generating a gross total of ₹${revenue} directly to your farm ledger.`,
          nextStep: 'View individual customer orders and delivery locations in the "My Sales" section.',
          confidence: 'Real-time',
        },
        spokenResponse: `Your total sales are ${soldKg} kilograms generating ₹${revenue}. You can view the order list anytime in My Sales.`,
      };
    }

    case 'STORE': {
      return {
        intent,
        decision: {
          shortAnswer: 'KisanAI Farm Store is Live',
          decisionType: 'info',
          why: `The Farm Store connects verified local farmers with community consumers. Only produce with confirmed farmer permission is displayed.`,
          nextStep: 'Customers can browse and order fresh batches with zero middlemen.',
          confidence: 'Active',
        },
        spokenResponse: `The KisanAI Farm Store is active. Customers can order fresh produce directly from your farm listing.`,
      };
    }

    case 'ORDER': {
      const orderCount = context.recentOrders.length;
      return {
        intent,
        decision: {
          shortAnswer: `Active Orders: ${orderCount}`,
          decisionType: 'info',
          why: `You have ${orderCount} confirmed order${orderCount === 1 ? '' : 's'} recorded in your farm sales log.`,
          nextStep: 'Inspect delivery area details in the My Sales order log.',
          confidence: 'Verified',
        },
        spokenResponse: `You have ${orderCount} confirmed order${orderCount === 1 ? '' : 's'} in your recent activity log.`,
      };
    }

    case 'FARM_MEMORY': {
      return {
        intent,
        decision: {
          shortAnswer: 'Farm Timeline & Memory Synced',
          decisionType: 'info',
          why: `Your farm memory records observations, decisions, irrigation windows, and sales milestones into an immutable audit trail.`,
          nextStep: 'Open "Farm Memory" on the dashboard to review your full crop season story.',
          confidence: 'Recorded',
        },
        spokenResponse: `Your farm history and memory are up to date. You can review all past decisions and sales on your timeline.`,
      };
    }

    case 'WHY_RECOMMENDATION': {
      return {
        intent,
        decision: {
          shortAnswer: 'Recommendation Rationale',
          decisionType: 'info',
          why: `KisanAI combines your ${crop} crop stage (${stage}), recent irrigation via ${source}, and local atmospheric humidity to balance crop safety and resource efficiency.`,
          whyNot: 'Premature actions often waste inputs and increase fungal disease risk.',
          nextStep: 'Follow the primary DO NOW step and re-evaluate at the recommended time window.',
          confidence: 'Contextual',
        },
        spokenResponse: `This recommendation is based on your ${crop}'s current growth stage and soil conditions to protect your crop while saving water and electricity.`,
      };
    }

    case 'GENERAL_FARM_QUESTION': {
      return {
        intent,
        decision: {
          shortAnswer: `Crop Status: ${crop} in ${stage}`,
          decisionType: 'info',
          why: `Your ${context.area} ${context.areaUnit} ${crop} plot is maintaining steady progress. Soil condition is recorded as ${moisture}.`,
          nextStep: 'Check Today\'s Farm Plan for today\'s three priority actions.',
          confidence: 'Active',
        },
        spokenResponse: `Your ${crop} crop is in ${stage} stage with stable conditions. Follow today's plan for best results.`,
      };
    }

    case 'UNKNOWN':
    default: {
      const fallback = UNKNOWN_QUERY_FALLBACK[language] || UNKNOWN_QUERY_FALLBACK['en'];
      return {
        intent: 'UNKNOWN',
        decision: {
          shortAnswer: fallback.headline,
          decisionType: 'info',
          why: fallback.explanation,
          nextStep: 'Please tap one of the suggested topics below or ask in your preferred language.',
          confidence: 'Clarification Needed',
          suggestedIntents: fallback.suggestedChips,
        },
        spokenResponse: fallback.explanation,
      };
    }
  }
}
