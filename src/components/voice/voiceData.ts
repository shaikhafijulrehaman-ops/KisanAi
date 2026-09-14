import { FarmProfile, Language, VoiceDecision, VoiceIntent } from '../../types';

export const LANGUAGE_LOCALE_MAP: Record<Language, string> = {
  te: 'te-IN',
  hi: 'hi-IN',
  en: 'en-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  mr: 'mr-IN',
};

export const LANGUAGE_NATIVE_NAMES: Record<Language, string> = {
  te: 'తెలుగు',
  hi: 'हिन्दी',
  en: 'English',
  ta: 'தமிழ்',
  kn: 'ಕನ್ನಡ',
  mr: 'मराठी',
};

export const QUICK_PROMPTS: Record<Language, string[]> = {
  te: [
    'ఈరోజు నీళ్లు పెట్టాలా?',
    'నా టమాటా ఆకులు పసుపుగా మారుతున్నాయి. ఏం చేయాలి?',
    'నా పంట ఎలా ఉంది?',
    'ఇప్పుడు పంట అమ్మాలా?',
    'కిసాన్AI స్టోర్ ద్వారా నేరుగా అమ్మవచ్చా?',
    'వర్షం పడే అవకాశం ఉందా?',
  ],
  hi: [
    'क्या आज पानी देना चाहिए?',
    'टमाटर के पत्ते पीले पड़ रहे हैं, क्या करें?',
    'मेरी फसल की स्थिति कैसी है?',
    'क्या अभी फसल बेचनी चाहिए?',
    'क्या मैं सीधे किसानAI स्टोर पर बेच सकता हूँ?',
    'क्या आज बारिश की संभावना है?',
  ],
  en: [
    'Should I irrigate today?',
    'Tomato leaves turning yellow, what should I do?',
    'Should I sell today or wait 3 days?',
    'Can I sell directly through KisanAI store?',
    'What happens if I sell today?',
    'Which selling option has lower risk?',
  ],
  ta: [
    'இன்று நீர் பாய்ச்சலாமா?',
    'தக்காளி இலைகள் மஞ்சள் நிறமாகின்றன, என்ன செய்ய வேண்டும்?',
    'பயிர் நிலைமை எப்படி உள்ளது?',
    'இப்போது சந்தையில் விற்கலாமா?',
    'இன்று மழை வருமா?',
  ],
  kn: [
    'ಇಂದು ನೀರು ಹಾಯಿಸಬೇಕೇ?',
    'ಟೊಮ್ಯಾಟೊ ಎಲೆಗಳು ಹಳದಿಯಾಗುತ್ತಿವೆ, ಏನು ಮಾಡಬೇಕು?',
    'ನನ್ನ ಬೆಳೆ ಹೇಗಿದೆ?',
    'ಈಗ ಬೆಳೆ ಮಾರಾಟ ಮಾಡಬೇಕೇ?',
    'ಮಳೆ ಬರುವ ಸಂಭವವಿದೆಯೇ?',
  ],
  mr: [
    'आज पाणी द्यावे का?',
    'टोमॅटोची पाने पिवळी पडत आहेत, काय करावे?',
    'माझे पीक कसे आहे?',
    'आता पीक विकावे का?',
    'पावसाची शक्यता आहे का?',
  ],
};

export const INTENT_LABELS: Record<string, { label: string; icon: string }> = {
  watering: { label: 'Irrigation & Watering', icon: '' },
  crop_health: { label: 'Crop Health & Leaf Symptoms', icon: '' },
  market: { label: 'Mandi Price & Selling', icon: '' },
  weather: { label: 'Micro-Weather Outlook', icon: '' },
  general: { label: 'General Crop Overview', icon: '' },
  unknown: { label: 'Farm Advisory', icon: '' },
};

export function classifyIntent(query: string): VoiceIntent {
  const q = query.toLowerCase();

  // Watering keywords
  if (
    q.includes('నీళ్లు') ||
    q.includes('నీరు') ||
    q.includes('తడి') ||
    q.includes('ఇరిగేషన్') ||
    q.includes('पानी') ||
    q.includes('सिंचाई') ||
    q.includes('water') ||
    q.includes('irrigate') ||
    q.includes('irrigation') ||
    q.includes('moisture') ||
    q.includes('தண்ணீர்') ||
    q.includes('பாசனம்') ||
    q.includes('ನೀರು') ||
    q.includes('नೀರಾವರಿ') ||
    q.includes('पाणी') ||
    q.includes('सिंचन')
  ) {
    return 'watering';
  }

  // Crop health & leaf disease keywords
  if (
    q.includes('పసుపు') ||
    q.includes('ఆకులు') ||
    q.includes('మచ్చలు') ||
    q.includes('తెగులు') ||
    q.includes('పురుగు') ||
    q.includes('పిచికారీ') ||
    q.includes('మందు') ||
    q.includes('पीले') ||
    q.includes('पत्ते') ||
    q.includes('कीड़ा') ||
    q.includes('रोग') ||
    q.includes('धब्बे') ||
    q.includes('छिड़काव') ||
    q.includes('yellow') ||
    q.includes('leaf') ||
    q.includes('leaves') ||
    q.includes('disease') ||
    q.includes('pest') ||
    q.includes('spray') ||
    q.includes('blight') ||
    q.includes('fungus') ||
    q.includes('மஞ்சள்') ||
    q.includes('இலை') ||
    q.includes('நோய்') ||
    q.includes('हಳದಿ') ||
    q.includes('ಎಲೆ') ||
    q.includes('पिवळी') ||
    q.includes('पाने')
  ) {
    return 'crop_health';
  }

  // Market & Selling keywords
  if (
    q.includes('అమ్మాలా') ||
    q.includes('మార్కెట్') ||
    q.includes('రేటు') ||
    q.includes('ధర') ||
    q.includes('మండి') ||
    q.includes('बेचना') ||
    q.includes('मंडी') ||
    q.includes('भाव') ||
    q.includes('दाम') ||
    q.includes('sell') ||
    q.includes('market') ||
    q.includes('price') ||
    q.includes('mandi') ||
    q.includes('rate') ||
    q.includes('விற்க') ||
    q.includes('சந்தை') ||
    q.includes('ಬೆಲೆ') ||
    q.includes('ಮಾರುಕಟ್ಟೆ') ||
    q.includes('विकू') ||
    q.includes('बाजार')
  ) {
    return 'market';
  }

  // Weather keywords
  if (
    q.includes('వర్షం') ||
    q.includes('ఎండ') ||
    q.includes('వాతావరణం') ||
    q.includes('बारिश') ||
    q.includes('मौसम') ||
    q.includes('rain') ||
    q.includes('weather') ||
    q.includes('humidity') ||
    q.includes('forecast') ||
    q.includes('மழை') ||
    q.includes('வானிலை') ||
    q.includes('ಮಳೆ') ||
    q.includes('हವಾಮಾನ') ||
    q.includes('पाऊस')
  ) {
    return 'weather';
  }

  // General crop status
  if (
    q.includes('ఎలా ఉంది') ||
    q.includes('పరిస్థితి') ||
    q.includes('పంట') ||
    q.includes('कैसी है') ||
    q.includes('स्थिति') ||
    q.includes('how is') ||
    q.includes('condition') ||
    q.includes('status') ||
    q.includes('ఎలా') ||
    q.includes('எப்படி') ||
    q.includes('ಹೇಗಿದೆ') ||
    q.includes('कसे आहे')
  ) {
    return 'general';
  }

  return 'unknown';
}

export function generateVoiceResponse(
  query: string,
  profile: FarmProfile
): {
  intent: VoiceIntent;
  decision: VoiceDecision;
  spokenResponse: string;
} {
  const intent = classifyIntent(query);
  const lang = profile.farmer.language || 'te';
  const crop = profile.crop.name || 'Tomato';
  const stage = profile.crop.stage || 'Flowering';
  const lastIrrigated = profile.conditions.lastIrrigation || 'recently';
  const area = `${profile.farm.area} ${profile.farm.areaUnit}`;

  // Deterministic localized answers for each intent
  if (intent === 'watering') {
    switch (lang) {
      case 'te':
        return {
          intent,
          decision: {
            shortAnswer: 'WAIT 12 HOURS (ఆగండి)',
            decisionType: 'wait',
            why: `మీ ${crop} పంట ప్రస్తుతం ${stage} దశలో ఉంది. ప్రొఫైల్ ప్రకారం మీరు ${lastIrrigated} నీరు పెట్టారు. మట్టి తేమ ఇంకా సరిపడా ఉంది.`,
            whyNot: 'ఇప్పుడే మళ్లీ నీరు పెడితే పంప్ విద్యుత్ వృథా కావడమే కాకుండా, రాబోయే వర్షం వల్ల అధిక తేమ ఏర్పడి పూత రాలే ప్రమాదం ఉంది.',
            uncertainty: 'మట్టి తేమ శాతం క్షేత్రస్థాయి సెన్సార్లతో నేరుగా కొలవబడలేదు.',
            whatWouldChange: [
              'మట్టి ఉపరితలం 2 అంగుళాల లోతులో పూర్తిగా ఎండిపోయినట్లయితే',
              'ఉష్ణోగ్రత 36°C దాటి పొడి గాలులు వీస్తే',
              'వర్షం పడే అవకాశం 10% కంటే తక్కువకు పడిపోతే',
            ],
            nextStep: 'ముందుగా చెట్ల మొదళ్ల వద్ద 2 అంగుళాల లోతులో మట్టి తేమను పరిశీలించండి.',
            confidence: '78%',
          },
          spokenResponse: `12 గంటలు ఆగండి. మీ ${crop} పంట ప్రస్తుతం ${stage} దశలో ఉంది. మీరు ${lastIrrigated} నీరు పెట్టినట్లు సమాచారం ఉంది కాబట్టి, ఇప్పుడే మళ్లీ నీరు పెట్టకుండా ముందుగా మట్టి తేమను పరిశీలించండి.`,
        };
      case 'hi':
        return {
          intent,
          decision: {
            shortAnswer: 'WAIT 12 HOURS (रुकें)',
            decisionType: 'wait',
            why: `आपकी ${crop} फसल अभी ${stage} अवस्था में है। प्रोफाइल के अनुसार आपने ${lastIrrigated} सिंचाई की थी।`,
            whyNot: 'अभी तुरंत पानी देने से बिजली और पानी का अनावश्यक खर्च होगा और आने वाली बारिश से जड़ों में अधिक नमी का जोखिम बढ़ेगा।',
            uncertainty: 'मिट्टी की नमी का स्तर सीधे सेंसर से नहीं मापा गया है।',
            whatWouldChange: [
              'ऊपरी 2 इंच मिट्टी पूरी तरह सूख जाए',
              'तापमान 36°C से अधिक हो और शुष्क हवा चले',
              'बारिश की संभावना 10% से कम हो जाए',
            ],
            nextStep: 'दोबारा पानी देने से पहले जड़ों के पास 2 इंच मिट्टी में नमी की जांच करें।',
            confidence: '78%',
          },
          spokenResponse: `12 घंटे रुकें। आपकी ${crop} फसल अभी ${stage} अवस्था में है। प्रोफाइल के अनुसार आपने ${lastIrrigated} सिंचाई की थी, इसलिए अभी तुरंत पानी देने के बजाय पहले मिट्टी में नमी की जांच करें।`,
        };
      case 'ta':
        return {
          intent,
          decision: {
            shortAnswer: 'WAIT (காத்திருங்கள்)',
            decisionType: 'wait',
            why: `உங்கள் ${crop} பயிர் தற்போது ${stage} நிலையில் உள்ளது. சமீபத்தில் நீர் பாய்ச்சப்பட்டுள்ளது.`,
            nextStep: 'மண்ணின் ஈரப்பதத்தை சரிபார்த்த பின்னரே மீண்டும் நீர் பாய்ச்சவும்.',
            confidence: 'Preview (டெமோ)',
          },
          spokenResponse: `உங்கள் ${crop} பயிர் ${stage} நிலையில் உள்ளது. சமீபத்தில் நீர் பாய்ச்சப்பட்டதால், உடனடியாக நீர் பாய்ச்சாமல் முதலில் மண்ணின் ஈரப்பதத்தை சோதிக்கவும்.`,
        };
      case 'kn':
        return {
          intent,
          decision: {
            shortAnswer: 'WAIT (ಕಾಯಿರಿ)',
            decisionType: 'wait',
            why: `ನಿಮ್ಮ ${crop} ಬೆಳೆ ಈಗ ${stage} ಹಂತದಲ್ಲಿದೆ. ಇತ್ತೀಚೆಗೆ ನೀರು ಹಾಯಿಸಲಾಗಿದೆ.`,
            nextStep: 'ಮತ್ತೆ ನೀರು ಹಾಯಿಸುವ ಮುನ್ನ ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಪರೀಕ್ಷಿಸಿ.',
            confidence: 'Preview (ಡೆಮೊ)',
          },
          spokenResponse: `ನಿಮ್ಮ ${crop} ಬೆಳೆ ಈಗ ${stage} ಹಂತದಲ್ಲಿದೆ. ಇತ್ತೀచೆಗೆ ನೀರು ಹಾಯಿಸಿರುವುದರಿಂದ, ಈಗಲೇ ನೀರು ಹಾಯಿಸದೆ ಮೊದಲು ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಪರೀಕ್ಷಿಸಿ.`,
        };
      case 'mr':
        return {
          intent,
          decision: {
            shortAnswer: 'WAIT (थांबा)',
            decisionType: 'wait',
            why: `तुमचे ${crop} पीक सध्या ${stage} अवस्थेत आहे. अलीकडेच पाणी दिलेले आहे.`,
            nextStep: 'पुन्हा पाणी देण्यापूर्वी मातीतील ओलावा तपासा.',
            confidence: 'Preview (डेमो)',
          },
          spokenResponse: `तुमचे ${crop} पीक सध्या ${stage} अवस्थेत आहे. प्रोफाइलनुसार तुम्ही अलीकडेच पाणी दिले आहे, त्यामुळे आधी मातीतील ओलावा तपासा.`,
        };
      default:
        return {
          intent,
          decision: {
            shortAnswer: 'WAIT 12 HOURS',
            decisionType: 'wait',
            why: `Your ${crop} crop is currently in ${stage} stage. Profile indicates field was irrigated ${lastIrrigated}. Current soil moisture appears adequate.`,
            whyNot:
              'Immediate irrigation could expend pump electricity and water without adding measurable benefit, while elevating humidity around lower foliage before upcoming showers.',
            nextStep: 'Check root-zone soil moisture at 2-inch depth before starting the pump.',
            confidence: '78%',
            uncertainty: 'Direct root-zone soil moisture has not been measured with physical in-ground telemetry.',
            whatWouldChange: [
              'Top 2 inches of soil become completely dry and powdery',
              'Daytime temperature exceeds 36°C with dry winds',
              'Rainfall probability in 48h forecast drops below 10%',
            ],
          },
          spokenResponse: `Wait 12 hours before irrigation. Your ${crop} crop is in ${stage} stage and was irrigated ${lastIrrigated}. Check root-zone soil moisture before turning on water.`,
        };
    }
  }

  if (intent === 'crop_health') {
    switch (lang) {
      case 'te':
        return {
          intent,
          decision: {
            shortAnswer: 'DO NOW (ఇప్పుడే చేయండి)',
            decisionType: 'act',
            why: `కింది ఆకులపై పసుపు మచ్చలు లేదా ఎర్లీ బ్లైట్ లక్షణాలు ఉండవచ్చు. వర్షం పడకముందే మందు పిచికారీ చేయడం ముఖ్యం.`,
            nextStep: 'కాపర్ ఆక్సీక్లోరైడ్ 50% WP (లీటరు నీటికి 3గ్రా) చొప్పున పిచికారీ చేయడానికి పరిశీలించండి.',
            confidence: 'Preview (డెమో)',
          },
          spokenResponse: `మీ ${crop} ఆకులపై పసుపు మచ్చలు ఎర్లీ బ్లైట్ లక్షణాలై ఉండవచ్చు. వర్షం వచ్చే అవకాశం ఉన్నందున, ఉదయమే సిఫార్సు చేసిన ఫంగిసైడ్ పిచికారీని పరిశీలించండి. తీవ్రంగా ఉంటే స్థానిక వ్యవసాయ అధికారిని సంప్రదించండి.`,
        };
      case 'hi':
        return {
          intent,
          decision: {
            shortAnswer: 'DO NOW (अभी ध्यान दें)',
            decisionType: 'act',
            why: `निचले पत्तों पर पीले धब्बे अर्ली ब्लाइट का संकेत हो सकते हैं। बारिश से पहले फफूंदनाशी छिड़काव सहायक हो सकता है।`,
            nextStep: 'कॉपर ऑक्सीक्लोराइड 50% WP (3 ग्राम प्रति लीटर) के छिड़काव पर विचार करें।',
            confidence: 'Preview (डेमो)',
          },
          spokenResponse: `निचले पत्तों पर पीले धब्बे अर्ली ब्लाइट हो सकते हैं। बारिश से पहले सुबह के समय अनुशंसित फफूंदनाशी का छिड़काव करें। गंभीर समस्या में कृषि अधिकारी से सलाह लें।`,
        };
      default:
        return {
          intent,
          decision: {
            shortAnswer: 'DO NOW',
            decisionType: 'act',
            why: `Yellow spots on lower ${crop} foliage indicate potential Early Leaf Blight. Treating before the 48-hour rain window prevents cluster loss.`,
            nextStep: 'Consider Copper Oxychloride 50% WP (3g/L). Snap a photo via "Check Crop" for visual confirmation.',
            confidence: 'Preview 82%',
          },
          spokenResponse: `Yellow spots on lower ${crop} leaves may indicate early blight. With rain expected in 48 hours, applying a preventive protective spray early today is advised. Consult an agricultural officer for severe cases.`,
        };
    }
  }

  if (intent === 'market') {
    const q = query.toLowerCase();
    const isStoreQuery =
      q.includes('store') ||
      q.includes('direct') ||
      q.includes('permission') ||
      q.includes('స్టోర్') ||
      q.includes('విక్రయ') ||
      q.includes('दुकान') ||
      q.includes('सीधे');

    if (isStoreQuery) {
      switch (lang) {
        case 'te':
          return {
            intent,
            decision: {
              shortAnswer: 'రైతు అనుమతి తప్పనిసరి (EXPLICIT CONSENT)',
              decisionType: 'act',
              why: `కిసాన్AI ద్వారా మీ ${crop} పంటను నేరుగా వినియోగదారులకు విక్రయించవచ్చు. కానీ మీ అనుమతి లేకుండా పంటను అమ్మకానికి పెట్టము.`,
              whyNot: 'రైతు నిర్ణయం మరియు నాణ్యత పరిశీలన లేకుండా ఆటోమేటిక్ లిస్టింగ్ అనుమతించబడదు.',
              nextStep: 'డ్యాష్‌బోర్డులోని "Sell Produce via KisanAI" ద్వారా ధర మరియు పరిమాణాన్ని సమీక్షించి ఆమోదించండి.',
              confidence: 'Permission-First',
            },
            spokenResponse: `మీరు కిసాన్AI స్టోర్ ద్వారా నేరుగా పంటను విక్రయించవచ్చు. కానీ కిసాన్AI ఎప్పుడూ ఆటోమేటిక్‌గా లిస్ట్ చేయదు. మీరు డ్యాష్‌బోర్డులో సమీక్షించి స్పష్టమైన అనుమతి ఇవ్వాల్సి ఉంటుంది.`,
          };
        case 'hi':
          return {
            intent,
            decision: {
              shortAnswer: 'स्पष्ट सहमति आवश्यक (EXPLICIT CONSENT)',
              decisionType: 'act',
              why: `किसानAI आपके ${crop} को सीधे ग्राहकों तक बिना बिचौलिए के पहुंचाता है। लेकिन फसल कभी भी अपने आप लिस्ट नहीं होती।`,
              whyNot: 'बिना किसान की समीक्षा और मंजूरी के कोई भी उत्पाद स्टोर में प्रदर्शित नहीं किया जाता।',
              nextStep: 'फार्म डैशबोर्ड पर "Sell Produce via KisanAI" कार्ड खोलें और कीमत व मात्रा देखकर सहमति दें।',
              confidence: 'Permission-First',
            },
            spokenResponse: `आप किसानAI स्टोर के माध्यम से सीधे ग्राहकों को अपनी फसल बेच सकते हैं। लेकिन किसानAI कभी भी बिना आपकी अनुमति के लिस्टिंग नहीं करेगा। आपको पहले अपने डैशबोर्ड पर सहमति देनी होगी।`,
          };
        default:
          return {
            intent,
            decision: {
              shortAnswer: 'EXPLICIT PERMISSION REQUIRED',
              decisionType: 'act',
              why: `KisanAI connects your ${crop} harvest directly to consumers without middleman commissions. However, produce is NEVER listed automatically. You maintain full control.`,
              whyNot: 'Unverified produce should not be listed without confirmed quality inspection and explicit farmer sign-off.',
              uncertainty: 'Listing requires confirmed harvest readiness and accurate batch quantity.',
              whatWouldChange: [
                'If harvest readiness score is below 75%',
                'If you wish to retain produce for local mandi instead',
              ],
              nextStep: 'Open the "Sell Produce via KisanAI" card on your farm dashboard, review price and quantity, and check the explicit permission box.',
              confidence: 'Permission-First',
            },
            spokenResponse: `You can sell directly through the KisanAI Farm Store. KisanAI will never automatically list your produce. You must review your harvest details and give explicit permission on your dashboard first.`,
          };
      }
    }

    switch (lang) {
      case 'te':
        return {
          intent,
          decision: {
            shortAnswer: 'CONSIDER (ఆలోచించండి)',
            decisionType: 'monitor',
            why: `సమీప మండిలో ${crop} ధర క్వింటాలుకు దాదాపు ₹140 పెరిగింది. అయితే మీ పంట ఇంకా ${stage} దశలోనే ఉంది.`,
            nextStep: 'పూర్తిగా పక్వానికి వచ్చిన కాయలను మాత్రమే గ్రేడింగ్ చేసి మార్కెట్‌కు సిద్ధం చేయండి.',
            confidence: 'Preview (డెమో)',
          },
          spokenResponse: `సమీప మండిలో ధరలు పెరుగుతున్నాయి. అయితే మీ పంట ఇంకా ${stage} దశలోనే ఉన్నందున, పక్వానికి వచ్చిన పండ్లను మాత్రమే కోసి మార్కెట్‌కు తీసుకెళ్లడం మంచిది.`,
        };
      default:
        return {
          intent,
          decision: {
            shortAnswer: 'WAIT 3 DAYS (SCENARIO ESTIMATE)',
            decisionType: 'wait',
            why: `In our demo scenario, waiting 3 days yields an estimated ₹12,270 net return compared to ₹11,270 today—a potential upside of +₹1,000 offsetting storage expense.`,
            whyNot: 'Price may not increase as assumed, quality soft-rot risk rises with warm daytime temperatures, and selling today guarantees immediate cash.',
            uncertainty: 'Price movement and quality loss are uncertain. This is an illustrative scenario comparison, not a guaranteed market prediction.',
            whatWouldChange: [
              'If expected future price drops below ₹26/kg',
              'If storage soft-rot risk accelerates under high heat',
              'If you need immediate cash liquidity today',
            ],
            nextStep: 'Check today’s local commission agent rate and inspect crate firmness before finalizing.',
            confidence: 'Scenario 72%',
          },
          spokenResponse: `You could potentially receive a higher estimated net value of twelve thousand two hundred seventy rupees by waiting three days, but that comes with more uncertainty and possible quality loss. Selling today locks in eleven thousand two hundred seventy rupees with zero storage risk. This is an illustrative scenario comparison, not a price prediction.`,
        };
    }
  }

  if (intent === 'weather') {
    switch (lang) {
      case 'te':
        return {
          intent,
          decision: {
            shortAnswer: 'MONITOR (పరిశీలించండి)',
            decisionType: 'monitor',
            why: 'రాబోయే 48 గంటల్లో తేలికపాటి నుండి మోస్తరు వర్షం (15-20 మి.మీ) పడే అవకాశం ఉంది.',
            nextStep: 'రసాయన పిచికారీలను ఇవాళ ఉదయమే ముగించండి, వర్షంలో కొట్టుకుపోకుండా ఉంటుంది.',
            confidence: 'Preview (డెమో)',
          },
          spokenResponse: `రాబోయే 48 గంటల్లో మీ ప్రాంతంలో వర్షం పడే అవకాశం ఉంది. పిచికారీ పనులను ఈరోజే పూర్తి చేయండి.`,
        };
      default:
        return {
          intent,
          decision: {
            shortAnswer: 'MONITOR',
            decisionType: 'monitor',
            why: 'Forecast indicates light to moderate rain (15–20mm) in approximately 48 hours.',
            nextStep: 'Complete protective sprays early today to allow adequate curing time.',
            confidence: 'Preview Only',
          },
          spokenResponse: `Light to moderate rain is expected in approximately 48 hours. Please complete any planned sprays early today.`,
        };
    }
  }

  // General or Unknown Intent
  switch (lang) {
    case 'te':
      return {
        intent: 'general',
        decision: {
          shortAnswer: 'HEALTHY (స్థిరంగా ఉంది)',
          decisionType: 'info',
          why: `మీ ${area} ${crop} తోట ${stage} దశలో స్థిరంగా సాగుతోంది. ఈ దశలో తగినంత నీరు మరియు తెగుళ్ల నివారణ కీలకం.`,
          nextStep: 'రోజువారీ ఫార్మ్ ప్లాన్‌లోని DO NOW మరియు MONITOR అంశాలను గమనించండి.',
          confidence: 'Preview (డెమో)',
        },
        spokenResponse: `మీ ${crop} తోట ప్రస్తుతం ${stage} దశలో స్థిరంగా ఉంది. ప్రధానంగా ఆకులపై మచ్చలు రాకుండా చూసుకోవడం మరియు నీటిని సమతుల్యంగా ఉంచడం ముఖ్యం.`,
      };
    case 'hi':
      return {
        intent: 'general',
        decision: {
          shortAnswer: 'HEALTHY (सामान्य)',
          decisionType: 'info',
          why: `आपकी ${area} की ${crop} फसल ${stage} अवस्था में संतोषजनक चल रही है।`,
          nextStep: 'दैनिक फार्म योजना में DO NOW कार्य को प्राथमिकता दें।',
          confidence: 'Preview (डेमो)',
        },
        spokenResponse: `आपकी ${crop} फसल ${stage} अवस्था में अच्छी स्थिति में है। समय पर सिंचाई और कीट नियंत्रण पर नजर रखें।`,
      };
    default:
      return {
        intent: 'general',
        decision: {
          shortAnswer: 'HEALTHY',
          decisionType: 'info',
          why: `Your ${area} ${crop} plot is progressing normally through ${stage} stage.`,
          nextStep: 'Follow Today\'s Farm Plan recommendations for timely preventive care.',
          confidence: 'Preview',
        },
        spokenResponse: `Your ${crop} crop is currently in ${stage} stage with stable conditions. Focus on today's prioritized spray and moisture monitoring.`,
      };
  }
}
