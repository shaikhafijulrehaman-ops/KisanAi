import { Language } from '../../types';

export interface LocalizedVisionEntry {
  displayName: string;
  visibleSigns: string[];
  whatItMayIndicate: string;
  whatToCheck: string;
  safeNextStep: string;
  whyMatters: string;
}

export const CROP_DISPLAY_NAMES: Record<Language, Record<string, string>> = {
  en: {
    Tomato: 'Tomato',
    'Rice/Paddy': 'Rice (Paddy)',
    Rice: 'Rice (Paddy)',
    Paddy: 'Rice (Paddy)',
    Maize: 'Maize (Corn)',
    Corn: 'Maize (Corn)',
    Cotton: 'Cotton',
    Groundnut: 'Groundnut',
    Chilli: 'Chilli',
  },
  te: {
    Tomato: 'టమాటా',
    'Rice/Paddy': 'వరి (వరి చేను)',
    Rice: 'వరి',
    Paddy: 'వరి',
    Maize: 'మొక్కజొన్న',
    Corn: 'మొక్కజొన్న',
    Cotton: 'ప్రత్తి',
    Groundnut: 'వేరుశనగ',
    Chilli: 'మిర్చి',
  },
  hi: {
    Tomato: 'टमाटर',
    'Rice/Paddy': 'धान (चावल)',
    Rice: 'धान',
    Paddy: 'धान',
    Maize: 'मक्का',
    Corn: 'मक्का',
    Cotton: 'कपास',
    Groundnut: 'मूंगफली',
    Chilli: 'मिर्च',
  },
  ta: {
    Tomato: 'தக்காளி',
    'Rice/Paddy': 'நெல் (பயிர்)',
    Rice: 'நெல்',
    Paddy: 'நெல்',
    Maize: 'மக்காச்சோளம்',
    Corn: 'மக்காச்சோளம்',
    Cotton: 'பருத்தி',
    Groundnut: 'நிலக்கடலை',
    Chilli: 'மிளகாய்',
  },
  kn: {
    Tomato: 'ಟೊಮೆಟೊ',
    'Rice/Paddy': 'ಭತ್ತ',
    Rice: 'ಭತ್ತ',
    Paddy: 'ಭತ್ತ',
    Maize: 'ಮೆಕ್ಕೆಜೋಳ',
    Corn: 'ಮೆಕ್ಕೆಜೋಳ',
    Cotton: 'ಹತ್ತಿ',
    Groundnut: 'ಕಡಲೆಕಾಯಿ',
    Chilli: 'ಮೆಣಸಿನಕಾಯಿ',
  },
  mr: {
    Tomato: 'टोमॅटो',
    'Rice/Paddy': 'भात (धान)',
    Rice: 'भात',
    Paddy: 'भात',
    Maize: 'मका',
    Corn: 'मका',
    Cotton: 'कापूस',
    Groundnut: 'भुईमूग',
    Chilli: 'मिरची',
  },
};

export const CONFIDENCE_BAND_LABELS: Record<Language, { high: string; medium: string; low: string; disclaimer: string }> = {
  en: {
    high: 'Visual confidence: High',
    medium: 'Visual confidence: Medium',
    low: 'Visual confidence: Low',
    disclaimer: 'Visual observation only. Does not replace lab or field diagnosis.',
  },
  te: {
    high: 'దృశ్య నిర్ధారణ: అధికం (High)',
    medium: 'దృశ్య నిర్ధారణ: మధ్యస్థం (Medium)',
    low: 'దృశ్య నిర్ధారణ: స్వల్పం (Low)',
    disclaimer: 'ఇది కేవలం ఫోటో ఆధారిత ప్రాథమిక పరిశీలన మాత్రమే.',
  },
  hi: {
    high: 'दृश्य विश्वास: उच्च (High)',
    medium: 'दृश्य विश्वास: मध्यम (Medium)',
    low: 'दृश्य विश्वास: कम (Low)',
    disclaimer: 'केवल दृश्य अवलोकन। यह अंतिम प्रयोगशाला निदान नहीं है।',
  },
  ta: {
    high: 'பார்வை நம்பிக்கை: அதிகம் (High)',
    medium: 'பார்வை நம்பிக்கை: நடுத்தரம் (Medium)',
    low: 'பார்வை நம்பிக்கை: குறைவு (Low)',
    disclaimer: 'புகைப்பட காட்சி அடிப்படையிலான முதற்கட்ட அவதானிப்பு மட்டுமே.',
  },
  kn: {
    high: 'ದೃಶ್ಯ ವಿಶ್ವಾಸಾರ್ಹತೆ: ಗರಿಷ್ಠ (High)',
    medium: 'ದೃಶ್ಯ ವಿಶ್ವಾಸಾರ್ಹತೆ: ಮಧ್ಯಮ (Medium)',
    low: 'ದೃಶ್ಯ ವಿಶ್ವಾಸಾರ್ಹತೆ: ಕಡಿಮೆ (Low)',
    disclaimer: 'ಇದು ಕೇವಲ ಫೋಟೋ ಆಧಾರಿತ ಪ್ರಾಥಮಿಕ ವೀಕ್ಷಣೆ ಮಾತ್ರ.',
  },
  mr: {
    high: 'दृश्य आत्मविश्वास: उच्च (High)',
    medium: 'दृश्य आत्मविश्वास: मध्यम (Medium)',
    low: 'दृश्य आत्मविश्वास: कमी (Low)',
    disclaimer: 'केवळ दृश्य निरीक्षण. हे प्रयोगशाळा निदान नाही.',
  },
};

export const QUALITY_ERROR_MESSAGES: Record<Language, Record<string, string>> = {
  en: {
    too_small: 'Image resolution is too low. Please provide a clearer photo.',
    severe_dark: 'Photo is too dark. Please take a clearer photo in good daylight.',
    severe_bright: 'Photo has severe white glare. Please shade the leaf and retake.',
    severe_blur: 'Photo is too blurry. Please steady your camera and refocus.',
    decode_error: 'Unable to read image file. Please choose a valid photo.',
    unsupported_crop: 'Photo analysis is currently limited for this crop. Please use voice or text for agronomic guidance.',
    crop_conflict: 'Detected crop differs from your selected farm crop. Please confirm.',
  },
  te: {
    too_small: 'చిత్రం చాలా చిన్నదిగా ఉంది. దయచేసి స్పష్టమైన ఫోటో తీయండి.',
    severe_dark: 'ఫోటో చాలా చీకటిగా ఉంది. మంచి వెలుతురులో స్పష్టమైన ఫోటో తీయండి.',
    severe_bright: 'ఫోటోపై తీవ్రమైన ఎండ వెలుగు పడింది. నీడలో పెట్టి తీయండి.',
    severe_blur: 'ఫోటో అస్పష్టంగా (Blur) ఉంది. కెమెరా కదలకుండా స్పష్టంగా తీయండి.',
    decode_error: 'చిత్రాన్ని చదవడం సాధ్యపడలేదు. దయచేసి సరైన ఫోటోను ఎంచుకోండి.',
    unsupported_crop: 'ఈ పంటకు ప్రస్తుతం ఫోటో విశ్లేషణ పరిమితం. సలహా కోసం వాయిస్ లేదా టెక్స్ట్ వాడండి.',
    crop_conflict: 'ఫోటోలో కనిపించే పంట మరియు మీ పొలంలోని పంట వేరుగా ఉన్నాయి.',
  },
  hi: {
    too_small: 'फोटो का आकार बहुत छोटा है। कृपया साफ फोटो लें।',
    severe_dark: 'फोटो में बहुत अंधेरा है। कृपया अच्छी रोशनी में साफ फोटो लें।',
    severe_bright: 'फोटो पर अत्यधिक तेज धूप या चमक है। कृपया छाया में फोटो लें।',
    severe_blur: 'फोटो धुंधली (Blur) है। कृपया कैमरे को स्थिर रखकर फोकस करें।',
    decode_error: 'फोटो को पढ़ा नहीं जा सका। कृपया वैध फोटो चुनें।',
    unsupported_crop: 'इस फसल के लिए फोटो विश्लेषण अभी सीमित है। सामान्य परामर्श उपलब्ध है।',
    crop_conflict: 'फोटो में पहचानी गई फसल और आपकी चुनी हुई फसल अलग हैं।',
  },
  ta: {
    too_small: 'புகைப்படம் மிகச் சிறியதாக உள்ளது. தெளிவான படம் எடுக்கவும்.',
    severe_dark: 'படம் மிகவும் இருட்டாக உள்ளது. நல்ல வெளிச்சத்தில் படம் எடுக்கவும்.',
    severe_bright: 'படத்தின் மீது அதிக வெளிச்சம் பட்டுள்ளது. நிழலில் படம் எடுக்கவும்.',
    severe_blur: 'படம் மங்கலாக உள்ளது. கேமராவை அசைக்காமல் தெளிவாக எடுக்கவும்.',
    decode_error: 'படத்தை படிக்க முடியவில்லை. சரியான புகைப்படத்தை தேர்ந்தெடுக்கவும்.',
    unsupported_crop: 'இந்த பயிருக்கு புகைப்பட ஆய்வு தற்போது வரம்பிற்குட்பட்டது.',
    crop_conflict: 'புகைப்பட பயிரும் நீங்கள் பதிவுசெய்த பயிரும் வேறுபடுகின்றன.',
  },
  kn: {
    too_small: 'ಚಿತ್ರದ ರೆಸಲ್ಯೂಶನ್ ಕಡಿಮೆಯಿದೆ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟ ಫೋಟೋ ಒದಗಿಸಿ.',
    severe_dark: 'ಫೋಟೋ ತುಂಬಾ ಕತ್ತಲೆಯಾಗಿದೆ. ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಿ.',
    severe_bright: 'ಫೋಟೋ ಮೇಲೆ ಅತಿಯಾದ ಬೆಳಕು ಬಿದ್ದಿದೆ. ನೆರಳಿನಲ್ಲಿ ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಿ.',
    severe_blur: 'ಫೋಟೋ ಮಸುಕಾಗಿದೆ (Blur). ಕ್ಯಾಮರಾವನ್ನು ಸ್ಥಿರವಾಗಿಟ್ಟು ಫೋಟೋ ತೆಗೆಯಿರಿ.',
    decode_error: 'ಚಿತ್ರವನ್ನು ತೆರೆಯಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಮಾನ್ಯ ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ.',
    unsupported_crop: 'ಈ ಬೆಳೆಗೆ ಪ್ರಸ್ತುತ ಫೋಟೋ ವಿಶ್ಲೇಷಣೆ ಲಭ್ಯವಿಲ್ಲ.',
    crop_conflict: 'ಫೋಟೋದಲ್ಲಿನ ಬೆಳೆ ಮತ್ತು ನಿಮ್ಮ ಫಾರ್ಮ್ ಬೆಳೆ ಭಿನ್ನವಾಗಿವೆ.',
  },
  mr: {
    too_small: 'फोटो खूप लहान आहे. कृपया स्पष्ट फोटो घ्या.',
    severe_dark: 'फोटोमध्ये खूप अंधार आहे. कृपया चांगल्या प्रकाशात स्पष्ट फोटो घ्या.',
    severe_bright: 'फोटोवर खूप प्रखर प्रकाश पडला आहे. कृपया सावलीत फोटो काढा.',
    severe_blur: 'फोटो अस्पष्ट (Blur) आला आहे. कॅमेरा स्थिर ठेवून फोटो घ्या.',
    decode_error: 'फोटो उघडता आला नाही. कृपया वैध फोटो निवडा.',
    unsupported_crop: 'या पिकासाठी सध्या फोटो विश्लेषण मर्यादित आहे.',
    crop_conflict: 'फोटोमधील पीक आणि आपल्या शेतातील पीक वेगळे आहे.',
  },
};

/**
 * Agronomic symptom dictionary mapping normalized model classes to rich multilingual explanations.
 */
export const CLASS_AGRONOMIC_KNOWLEDGE: Record<string, Record<Language, LocalizedVisionEntry>> = {
  tomato_early_blight: {
    en: {
      displayName: 'Visual signs consistent with Early Blight',
      visibleSigns: [
        'Concentric target-board rings on mature lower leaves',
        'Chlorotic yellow halos surrounding dark brown necrotic lesions',
        'Localized leaf margin drying',
      ],
      whatItMayIndicate: 'Possible Alternaria solani fungal infection, common during warm humid periods.',
      whatToCheck: 'Check leaf undersides on lower rows and monitor stem collars for dark sunken cankers.',
      safeNextStep: 'Prune severely infected bottom leaves. Avoid wetting leaves during irrigation and verify field drainage.',
      whyMatters: 'Early leaf loss weakens photosynthesis and reduces fruit size during flowering and fruit set.',
    },
    te: {
      displayName: 'టమాటా ముందస్తు ఆకుమచ్చ తెగులు (Early Blight) లక్షణాలు',
      visibleSigns: [
        'కింది ముదిరిన ఆకులపై వలయాకారపు నల్లటి మచ్చలు (కార్న్సెంట్రిక్ రింగులు)',
        'మచ్చల చుట్టూ పసుపు రంగు వలయాలు (క్లోరోసిస్)',
        'ఆకు అంచులు క్రమంగా ఎండిపోవడం',
      ],
      whatItMayIndicate: 'ఆల్టర్నేరియా శిలీంధ్రం వల్ల వచ్చే ముందస్తు ఆకుమచ్చ తెగులు లక్షణాలు కనిపిస్తున్నాయి.',
      whatToCheck: 'మొక్కల కింది వరుసల ఆకుల అడుగుభాగం మరియు మొదళ్ల వద్ద కాండంపై నల్లటి మచ్చలు ఉన్నాయేమో చూడండి.',
      safeNextStep: 'బాగా పాడైన కింది ఆకులను తుంచి నాశనం చేయండి. నీరు పెట్టేటప్పుడు ఆకులపై నీళ్లు పడకుండా మొదళ్ల వద్ద మాత్రమే పారించండి.',
      whyMatters: 'కింది ఆకులు రాలిపోతే మొక్కల్లో ఆహార ఉత్పత్తి తగ్గి కాయ సైజు మరియు దిగుబడి తగ్గుతుంది.',
    },
    hi: {
      displayName: 'टमाटर अगेती झुलसा (Early Blight) के दृश्य लक्षण',
      visibleSigns: [
        'निचली पुरानी पत्तियों पर छल्लेदार गोल कत्थई धब्बे',
        'धब्बों के चारों ओर पीलापन (क्लोरोसिस)',
        'पत्ती के किनारों का सूखना',
      ],
      whatItMayIndicate: 'अल्टरनेरिया कवक संक्रमण के संकेत, जो गर्म और उमस भरे मौसम में फैलता है।',
      whatToCheck: 'निचली पत्तियों की निचली सतह और तने पर काले धब्बों की जांच करें।',
      safeNextStep: 'अधिक संक्रमित निचली पत्तियों को तोड़कर नष्ट करें। पत्तियों पर सीधे पानी न डालें, केवल जड़ों में सिंचाई करें।',
      whyMatters: 'पत्तियां झड़ने से पौधों में भोजन निर्माण घटता है और फलों का आकार छोटा रह जाता है।',
    },
    ta: {
      displayName: 'தக்காளி ஆரம்பக்கால இலைக்கருகல் (Early Blight) அறிகுறிகள்',
      visibleSigns: [
        'கீழ் முதிர்ந்த இலைகளில் வட்ட வளைய கரும் புள்ளிகள்',
        'புள்ளிகளைச் சுற்றி மஞ்சள் வளையம்',
        'இலை ஓரங்கள் காய்ந்து போதல்',
      ],
      whatItMayIndicate: 'ஆல்டர்னேரியா பூஞ்சை தொற்று இருப்பதற்கான சாத்தியக்கூறுகள்.',
      whatToCheck: 'அடி இலைகளின் அடிப்பகுதி மற்றும் தண்டுப் பகுதிகளைப் பரிசோதிக்கவும்.',
      safeNextStep: 'பாதிக்கப்பட்ட அடி இலைகளை அகற்றி அழிக்கவும். பாசன நீரை இலைகளின் மேல் தெளிக்காமல் வேரில் பாய்ச்சவும்.',
      whyMatters: 'இலைகள் உதிர்வதால் பயிர் ஒளிச்சேர்க்கை பாதிக்கப்பட்டு காய் வளர்ச்சி குறையும்.',
    },
    kn: {
      displayName: 'ಟೊಮೆಟೊ ಆರಂಭಿಕ ಎಲೆ ಚುಕ್ಕೆ ರೋಗದ (Early Blight) ಲಕ್ಷಣಗಳು',
      visibleSigns: [
        'ಕೆಳಗಿನ ಎಲೆಗಳ ಮೇಲೆ ವೃತ್ತಾಕಾರದ ಕಂದು ಚುಕ್ಕೆಗಳು',
        'ಚುಕ್ಕೆಗಳ ಸುತ್ತ ಹಳದಿ ಬಳೆಗಳು',
        'ಎಲೆಯ ಅಂಚು ಒಣಗುವುದು',
      ],
      whatItMayIndicate: 'ಆಲ್ಟರ್ನೇರಿಯಾ ಶಿಲೀಂಧ್ರ ಸೋಂಕಿನ ಸಾಧ್ಯತೆ.',
      whatToCheck: 'ಕೆಳಗಿನ ಎಲೆಗಳ ಹಿಂಭಾಗ ಹಾಗೂ ಕಾಂಡದ ಬುಡವನ್ನು ಪರೀಕ್ಷಿಸಿ.',
      safeNextStep: 'ಹಾನಿಗೊಳಗಾದ ಎಲೆಗಳನ್ನು ಕಿತ್ತು ನಾಶಮಾಡಿ. ನೀರು ಹಾಕುವಾಗ ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಬೀಳದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.',
      whyMatters: 'ಎಲೆಗಳು ಉದುರಿದರೆ ಕಾಯಿಯ ಬೆಳವಣಿಗೆ ಕುಂಠಿತವಾಗುತ್ತದೆ.',
    },
    mr: {
      displayName: 'टोमॅटो करपा (Early Blight) सदृश लक्षणे',
      visibleSigns: [
        'खालच्या पानांवर गोल रिंगसारखे तपकिरी ठिपके',
        'ठिपक्यांच्या भोवती पिवळसर वलय',
        'पानांच्या कडा सुकणे',
      ],
      whatItMayIndicate: 'अल्टरनेरिया बुरशीजन्य रोगाची शक्यता.',
      whatToCheck: 'खालच्या पानांची खालची बाजू आणि खोडाचा भाग तपासा.',
      safeNextStep: 'खालची खराब पाने तोडून नष्ट करा. पाणी देताना पानांवर पाणी पडू देऊ नका.',
      whyMatters: 'पाने गळाल्यास फळांचा आकार लहान राहून उत्पादनात घट होते.',
    },
  },

  tomato_healthy: {
    en: {
      displayName: 'Visual signs consistent with Healthy Tomato Foliage',
      visibleSigns: [
        'Vigorous green leaf blades with uniform chlorophyll',
        'Smooth margins without necrotic spots or yellowing',
        'Erect growing shoots without wilting',
      ],
      whatItMayIndicate: 'Healthy vegetative growth without active foliar blight symptoms.',
      whatToCheck: 'Continue routine checks once every 3-4 days under high humidity.',
      safeNextStep: 'Maintain regular irrigation schedule based on topsoil moisture.',
      whyMatters: 'Healthy foliage maintains strong flowering and maximizes fruit set potential.',
    },
    te: {
      displayName: 'ఆరోగ్యకరమైన టమాటా ఆకులు (Healthy Tomato)',
      visibleSigns: [
        'ఏకరీతి ఆకుపచ్చ రంగుతో ఆరోగ్యంగా ఉన్న ఆకులు',
        'ఎటువంటి మచ్చలు లేదా పసుపు రంగు లేకుండా నునుపుగా ఉన్న అంచులు',
        'వాడిపోకుండా నిటారుగా ఎదుగుతున్న పిలకలు',
      ],
      whatItMayIndicate: 'ఎటువంటి తెగులు లక్షణాలు లేని ఆరోగ్యకరమైన ఎదుగుదల.',
      whatToCheck: 'తేమ ఎక్కువగా ఉన్న సమయాల్లో 3-4 రోజులకు ఒకసారి ఆకులను గమనిస్తూ ఉండండి.',
      safeNextStep: 'నేలలో తేమను బట్టి క్రమబద్ధంగా నీటి తడులు అందించండి.',
      whyMatters: 'ఆకులు ఆరోగ్యంగా ఉంటేనే పూత బాగా నిలిచి నాణ్యమైన దిగుబడి వస్తుంది.',
    },
    hi: {
      displayName: 'स्वस्थ टमाटर की पत्तियां (Healthy Tomato)',
      visibleSigns: [
        'समान रूप से हरी और चमकदार पत्तियां',
        'बिना किसी धब्बे या सिकुड़न के स्वस्थ किनारे',
        'बिना मुरझाए सीधा बढ़ता हुआ पौधा',
      ],
      whatItMayIndicate: 'रोगमुक्त और स्वस्थ फसल की सामान्य स्थिति।',
      whatToCheck: 'नमी के समय हर 3-4 दिन में सामान्य निरीक्षण करते रहें।',
      safeNextStep: 'मिट्टी की नमी के अनुसार नियमित सिंचाई जारी रखें।',
      whyMatters: 'स्वस्थ पत्तियों से भरपूर फूल और अच्छे फलों की पैदावार मिलती है।',
    },
    ta: {
      displayName: 'ஆரோக்கியமான தக்காளி இலைகள் (Healthy Tomato)',
      visibleSigns: [
        'சீரான பச்சை நிறத்தில் உள்ள ஆரோக்கியமான இலைகள்',
        'புள்ளிகள் அல்லது கருகல் இல்லாத தெளிவான இலை அமைவு',
        'வாடாமல் நிமிர்ந்து வளரும் குருத்துகள்',
      ],
      whatItMayIndicate: 'நோய் அறிகுறிகள் இல்லாத ஆரோக்கியமான வளர்ச்சி.',
      whatToCheck: 'வழக்கம்போல 3-4 நாட்களுக்கு ஒருமுறை பயிரை கண்காணிக்கவும்.',
      safeNextStep: 'மண்ணின் ஈரப்பதத்திற்கு ஏற்ப வழக்கமான பாசனம் செய்யவும்.',
      whyMatters: 'ஆரோக்கியமான இலைகளே நல்ல பூ பூக்கவும் காய் பிடிக்கவும் வழிவகுக்கும்.',
    },
    kn: {
      displayName: 'ಆರೋಗ್ಯಕರ ಟೊಮೆಟೊ ಎಲೆಗಳು (Healthy Tomato)',
      visibleSigns: [
        'ಏಕರೂಪದ ಹಸಿರು ಬಣ್ಣದ ಆರೋಗ್ಯಕರ ಎಲೆಗಳು',
        'ಯಾವುದೇ ಚುಕ್ಕೆ ಅಥವಾ ಹಳದಿ ಇಲ್ಲದ ನಯವಾದ ಎಲೆಗಳು',
        'ಬಾಡದೆ ನೇರವಾಗಿ ಬೆಳೆಯುತ್ತಿರುವ ಚಿಗುರುಗಳು',
      ],
      whatItMayIndicate: 'ಯಾವುದೇ ರೋಗದ ಲಕ್ಷಣಗಳಿಲ್ಲದ ಉತ್ತಮ ಬೆಳವಣಿಗೆ.',
      whatToCheck: 'ನಿಯಮಿತವಾಗಿ 3-4 ದಿನಗಳಿಗೊಮ್ಮೆ ತಪಾಸಣೆ ಮಾಡಿ.',
      safeNextStep: 'ಮಣ್ಣಿನ ತೇವಾಂಶಕ್ಕೆ ಅನುಗುಣವಾಗಿ ನಿಯಮಿತ ನೀರಾವರಿ ಮುಂದುವರಿಸಿ.',
      whyMatters: 'ಆರೋಗ್ಯಕರ ಎಲೆಗಳು ಉತ್ತಮ ಹೂವು ಮತ್ತು ಕಾಯಿ ಕಟ್ಟಲು ಅವಶ್ಯಕ.',
    },
    mr: {
      displayName: 'निरोगी टोमॅटो पाने (Healthy Tomato)',
      visibleSigns: [
        'एकसमान हिरवेगार व टवटवीत पाने',
        'कोणतेही डाग नसलेली निरोगी पानांची रचना',
        'टवटवीत वाढणारे कोंब',
      ],
      whatItMayIndicate: 'कोणत्याही रोगाची लक्षणे नसलेली निरोगी स्थिती.',
      whatToCheck: 'दर ३-४ दिवसांनी नियमित पाहणी सुरू ठेवा.',
      safeNextStep: 'जमिनीतील ओलाव्यानुसार नियमित पाणी द्या.',
      whyMatters: 'निरोगी पानांमुळे फुलोरा चांगला होऊन फळधारणा उत्तम होते.',
    },
  },

  tomato_late_blight: {
    en: {
      displayName: 'Visual signs consistent with Late Blight in Tomato',
      visibleSigns: [
        'Large, irregular water-soaked pale green to dark brown lesions',
        'White fungal growth visible on leaf undersides under high humidity',
        'Rapid browning and collapse of affected foliage',
      ],
      whatItMayIndicate: 'Phytophthora infestans oomycete infection (Late Blight).',
      whatToCheck: 'Check leaf undersides for white mildew rings during cool, humid mornings.',
      safeNextStep: 'Remove infected shoots immediately to slow down spore progression. Avoid sprinkler irrigation to keep canopy dry.',
      whyMatters: 'Late blight spreads rapidly in cool moist weather and can destroy canopy and green fruit in days.',
    },
    te: {
      displayName: 'టమాటా లేట్ బ్లైట్ (Late Blight) లక్షణాలు',
      visibleSigns: [
        'ఆకులపై నీరు పట్టినట్లు కనిపించే ముదురు గోధుమ లేదా నల్లటి పెద్ద మచ్చలు',
        'గాలిలో తేమ ఎక్కువగా ఉన్నప్పుడు ఆకుల అడుగున తెల్లటి బూజు లాంటి శిలీంధ్రం',
        'ఆకులు మరియు కొమ్మలు త్వరగా మాడిపోయి రాలిపోవడం',
      ],
      whatItMayIndicate: 'ఫైటోఫ్తోరా ఇన్ఫెస్టాన్స్ (Phytophthora infestans) వల్ల వచ్చే లేట్ బ్లైట్ తెగులు.',
      whatToCheck: 'ఉదయం వేళల్లో ఆకుల అడుగుభాగంలో తెల్లటి బూజు వలయాలు ఉన్నాయేమో పరిశీలించండి.',
      safeNextStep: 'బాగా తెగులు సోకిన కొమ్మలను వెంటనే తీసివేసి నాశనం చేయండి. ఆకులపై నీళ్లు పడకుండా డ్రిప్ ద్వారా మాత్రమే నీరు ఇవ్వండి.',
      whyMatters: 'చల్లని మరియు తేమతో కూడిన వాతావరణంలో ఈ తెగులు వేగంగా వ్యాపించి పంటను తీవ్రంగా దెబ్బతీస్తుంది.',
    },
    hi: {
      displayName: 'टमाटर पछेती झुलसा (Late Blight) के दृश्य लक्षण',
      visibleSigns: [
        'पत्तियों पर पानी से भीगे हुए अनियमित बड़े गहरे भूरे धब्बे',
        'अधिक आर्द्रता में पत्तियों की निचली सतह पर सफेद फफूंद की वृद्धि',
        'पत्तियों और टहनियों का तेजी से झुलसना और सूखना',
      ],
      whatItMayIndicate: 'फाइटोफ्थोरा इन्फेस्टन्स (Late Blight) कवक संक्रमण के लक्षण।',
      whatToCheck: 'सुबह की ठंडक और नमी में पत्तियों की निचली सतह पर सफेद फफूंद देखें।',
      safeNextStep: 'संक्रमित पत्तियों और शाखाओं को तुरंत काटकर नष्ट करें। पत्तियों को सूखा रखने के लिए फव्वारा सिंचाई से बचें।',
      whyMatters: 'ठंडे और नम मौसम में यह रोग तेजी से फैलकर कुछ ही दिनों में पूरी फसल को नष्ट कर सकता है।',
    },
    ta: {
      displayName: 'தக்காளி பின் பருவ இலைக்கருகல் (Late Blight) அறிகுறிகள்',
      visibleSigns: [
        'இலைகளில் நீர் ஊறிய ஒழுங்கற்ற கரும்பழுப்பு நிறப் புள்ளிகள்',
        'அதிக ஈரப்பதத்தில் இலைகளின் அடிப்பகுதியில் வெள்ளை நிற பூஞ்சை வளர்ச்சி',
        'இலைகள் மற்றும் தண்டுகள் வேகமாக கருகி உதிர்தல்',
      ],
      whatItMayIndicate: 'பைட்டோப்தோரா பூஞ்சை தொற்று இருப்பதற்கான அறிகுறிகள்.',
      whatToCheck: 'அதிகாலை ஈரப்பதத்தில் இலைகளின் அடிப்பகுதியில் வெள்ளை வளையங்களை சரிபார்க்கவும்.',
      safeNextStep: 'பாதிக்கப்பட்ட பகுதிகளை உடனே அகற்றி அழிக்கவும். மேல் தெளிப்பு நீர்ப்பாசனத்தை தவிர்க்கவும்.',
      whyMatters: 'குளிர்ந்த ஈரப்பதமான சூழலில் இது மிக வேகமாக பரவி செடிகளை அழிக்கும் அபாயம் கொண்டது.',
    },
    kn: {
      displayName: 'ಟೊಮೆಟೊ ತಡವಾದ ರೋಗ (Late Blight) ಲಕ್ಷಣಗಳು',
      visibleSigns: [
        'ಎಲೆಗಳ ಮೇಲೆ ನೀರಿನಿಂದ ಕೂಡಿದ ಗಾಢ ಕಂದು ಬಣ್ಣದ ದೊಡ್ಡ ಚುಕ್ಕೆಗಳು',
        'ತೇವಾಂಶದ ವಾತಾವರಣದಲ್ಲಿ ಎಲೆಯ ಕೆಳಭಾಗದಲ್ಲಿ ಬಿಳಿ ಬೂಷ್ಟು ಬೆಳವಣಿಗೆ',
        'ಎಲೆಗಳು ಹಾಗೂ ಚಿಗುರುಗಳು ವೇಗವಾಗಿ ಒಣಗಿ ಉದುರುವುದು',
      ],
      whatItMayIndicate: 'ಫೈಟೊಪ್ತೊರಾ ಶಿಲೀಂಧ್ರ ಸೋಂಕಿನ ಲಕ್ಷಣಗಳು.',
      whatToCheck: 'ಬೆಳಗಿನ ಜಾವ ಎಲೆಗಳ ಕೆಳಭಾಗದಲ್ಲಿ ಬಿಳಿ ಶಿಲೀಂಧ್ರವನ್ನು ಪರಿಶೀಲಿಸಿ.',
      safeNextStep: 'ಸೋಂಕಿತ ಎಲೆಗಳನ್ನು ಕೂಡಲೇ ಕಿತ್ತು ನಾಶಮಾಡಿ. ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಸಿಂಪಡಿಸಬೇಡಿ.',
      whyMatters: 'ಶೀತ ಮತ್ತು ತೇವಾಂಶದ ವಾತಾವರಣದಲ್ಲಿ ಈ ರೋಗವು ಇಡೀ ಬೆಳೆಯನ್ನು ನಾಶಪಡಿಸಬಹುದು.',
    },
    mr: {
      displayName: 'टोमॅटो उशिरा येणारा करपा (Late Blight) सदृश लक्षणे',
      visibleSigns: [
        'पानांवर पाणावलेले मोठे काळे-तपकिरी रंगाचे डाग',
        'जास्त आर्द्रतेत पानांच्या खालच्या बाजूला पांढरी बुरशी दिसणे',
        'पाने आणि फांद्या वेगाने करपून गळणे',
      ],
      whatItMayIndicate: 'फायटोफ्थोरा बुरशीजन्य रोगाची लक्षणे.',
      whatToCheck: 'सकाळच्या वेळी पानांच्या खालच्या बाजूला पांढऱ्या बुरशीचे वलय तपासा.',
      safeNextStep: 'रोगट पाने व फांद्या तातडीने तोडून नष्ट करा. तुषार सिंचन टाळा.',
      whyMatters: 'थंड व दमट हवामानात हा रोग वेगाने पसरून संपूर्ण पिकाचे नुकसान करू शकतो.',
    },
  },

  rice_blast: {
    en: {
      displayName: 'Visual signs consistent with Rice Blast',
      visibleSigns: [
        'Spindle-shaped or diamond-shaped lesions on leaf blades',
        'Ash-grey or whitish centers with dark reddish-brown margins',
        'Narrow lesions running parallel to leaf venation',
      ],
      whatItMayIndicate: 'Magnaporthe oryzae fungal infection (Rice Leaf Blast).',
      whatToCheck: 'Check collar regions and panicle neck node for dark lesions.',
      safeNextStep: 'Avoid excess nitrogen fertilizer application. Maintain shallow standing water to reduce plant stress.',
      whyMatters: 'Severe leaf blast reduces tiller vigor; neck blast can cause completely blank panicles.',
    },
    te: {
      displayName: 'వరి అగ్గితెగులు (Rice Blast) లక్షణాలు',
      visibleSigns: [
        'ఆకులపై కదురు ఆకారపు లేదా వజ్రాకారపు మచ్చలు',
        'మధ్యలో బూడిద రంగు మరియు అంచులలో ముదురు గోధుమ రంగు వలయం',
        'ఈనెలకు సమాంతరంగా వ్యాపించే పొడవైన మచ్చలు',
      ],
      whatItMayIndicate: 'మాగ్నాపోర్తే శిలీంధ్రం వల్ల వచ్చే వరి అగ్గితెగులు సంకేతాలు.',
      whatToCheck: 'ఆకు కణుపులు మరియు వెన్ను మెడ భాగంలో నల్లటి మచ్చలు ఉన్నాయేమో చూడండి.',
      safeNextStep: 'యూరియా (నత్రజని) వాడకాన్ని తగ్గించండి. పొలంలో నీటి ఎద్దడి లేకుండా తగినంత నీరు నిలకడగా ఉండేలా చూడండి.',
      whyMatters: 'అగ్గితెగులు తీవ్రమైతే ఆకులు మాడిపోతాయి, వెన్ను మెడ విరిగి తాలు గింజలు ఏర్పడతాయి.',
    },
    hi: {
      displayName: 'धान झोंका रोग (Rice Blast) के दृश्य लक्षण',
      visibleSigns: [
        'पत्तियों पर नाव या धुरी के आकार के धब्बे',
        'बीच में राख जैसे धूसर और किनारों पर कत्थई रंग के छल्ले',
        'नसों के समानांतर फैले हुए धब्बे',
      ],
      whatItMayIndicate: 'मैग्नापोर्थे कवक के कारण धान झोंका (ब्लास्ट) रोग के लक्षण।',
      whatToCheck: 'पत्ती के तने और बाली के निचले जोड़ (गर्दन) पर काले धब्बों की जांच करें।',
      safeNextStep: 'यूरिया का अत्यधिक छिड़काव तुरंत रोकें। खेत में हल्की नमी बनाए रखें, सूखा न पड़ने दें।',
      whyMatters: 'ब्लास्ट रोग से बालियों में दाना नहीं भरता और भारी नुकसान हो सकता है।',
    },
    ta: {
      displayName: 'நெல் குலைநோய் (Rice Blast) அறிகுறிகள்',
      visibleSigns: [
        'இலைகளில் கண் வடிவ அல்லது கதிர் வடிவப் புள்ளிகள்',
        'நடுவில் சாம்பல் நிறமும் ஓரங்களில் அடர் பழுப்பு நிறமும் கொண்ட புள்ளிகள்',
        'இலை நரம்புகளுக்கு இணையாக பரவும் புள்ளிகள்',
      ],
      whatItMayIndicate: 'நெல் குலைநோய் (Blast) பூஞ்சை தொற்றின் சாத்தியக்கூறு.',
      whatToCheck: 'கதிர் கழுத்துப் பகுதியில் கரும் புள்ளிகள் உள்ளதா எனப் பார்க்கவும்.',
      safeNextStep: 'தழைச்சத்து (யூரியா) இடுவதைத் தற்காலிகமாக நிறுத்தவும். வயலில் மிதமான நீர் தேக்கி வைக்கவும்.',
      whyMatters: 'குலைநோய் தீவிரமடைந்தால் தானியம் பிடிக்காமல் பதராகிவிடும்.',
    },
    kn: {
      displayName: 'ಭತ್ತದ ಬೆಂಕಿ ರೋಗದ (Rice Blast) ಲಕ್ಷಣಗಳು',
      visibleSigns: [
        'ಎಲೆಗಳ ಮೇಲೆ ಕಣ್ಣಿನ ಆಕಾರದ ಅಥವಾ ದೋಣಿ ಆಕಾರದ ಕಂದು ಚುಕ್ಕೆಗಳು',
        'ಮಧ್ಯದಲ್ಲಿ ಬೂದಿ ಬಣ್ಣ ಮತ್ತು ಅಂಚಿನಲ್ಲಿ ಕಡು ಕಂದು ಬಣ್ಣ',
        'ಎಲೆಯ ಉದ್ದಕ್ಕೂ ಹರಡುವ ರೋಗದ ಕಲೆಗಳು',
      ],
      whatItMayIndicate: 'ಶಿಲೀಂಧ್ರದಿಂದ ಬರುವ ಭತ್ತದ ಬ್ಲಾಸ್ಟ್ ರೋಗದ ಲಕ್ಷಣಗಳು.',
      whatToCheck: 'ತೆನೆಯ ಕುತ್ತಿಗೆ ಭಾಗದಲ್ಲಿ ಕಪ್ಪು ಕಲೆಗಳಿವೆಯೇ ಪರೀಕ್ಷಿಸಿ.',
      safeNextStep: 'ಯೂರಿಯಾ ಗೊಬ್ಬರ ನೀಡುವುದನ್ನು ಕಡಿಮೆ ಮಾಡಿ. ಗದ್ದೆಯಲ್ಲಿ ತೇವಾಂಶ ಕಾಪಾಡಿಕೊಳ್ಳಿ.',
      whyMatters: 'ಬೆಂಕಿ ರೋಗ ತೀವ್ರವಾದರೆ ಕಾಳು ತುಂಬದೆ ಜೊಳ್ಳು ಹೆಚ್ಚಾಗುತ್ತದೆ.',
    },
    mr: {
      displayName: 'भातावरील तांबेरा/करपा (Rice Blast) सदृश लक्षणे',
      visibleSigns: [
        'पानांवर डोळ्याच्या किंवा नावेच्या आकाराचे ठिपके',
        'मध्यभागी राखाडी आणि कडेला गर्द तपकिरी रंग',
        'पानांवर नसांना समांतर पसरलेले डाग',
      ],
      whatItMayIndicate: 'ब्लास्ट बुरशीजन्य रोगाची प्राथमिक लक्षणे.',
      whatToCheck: 'पानांचे सांधे आणि लोंबीची मान तपासा.',
      safeNextStep: 'युरियाचा वापर त्वरित कमी करा. खाचरात पुरेसा ओलावा ठेवा.',
      whyMatters: 'रोग वाढल्यास लोंब्यांमध्ये दाणे भरत नाहीत व मोठे नुकसान होते.',
    },
  },

  maize_common_rust: {
    en: {
      displayName: 'Visual signs consistent with Common Rust in Maize',
      visibleSigns: [
        'Golden-brown to cinnamon-brown powdery pustules on both leaf surfaces',
        'Small circular to elongate pustules that rupture the epidermis',
        'Surrounding chlorotic rings on older leaves',
      ],
      whatItMayIndicate: 'Puccinia sorghi fungal rust, favored by moderate temperatures and high humidity.',
      whatToCheck: 'Check upper leaves near the emerging tassel.',
      safeNextStep: 'Monitor lower leaf coverage. If pustules are localized on lower leaves, avoid overhead irrigation.',
      whyMatters: 'Heavy pustule density reduces leaf surface area and impairs grain filling.',
    },
    te: {
      displayName: 'మొక్కజొన్న కుంకుమ తెగులు (Common Rust) లక్షణాలు',
      visibleSigns: [
        'ఆకుల పైభాగాన మరియు అడుగున ఇటుక రంగు లేదా కాషాయ రంగు పొక్కులు (పుస్టుల్స్)',
        'ఆకు చర్మాన్ని చీల్చుకుని బయటకు వచ్చే పొడి వంటి రేణువులు',
        'పొక్కుల చుట్టూ లేత పసుపు రంగు వలయాలు',
      ],
      whatItMayIndicate: 'పక్సినియా శిలీంధ్రం వల్ల వచ్చే మొక్కజొన్న కుంకుమ తెగులు.',
      whatToCheck: 'కంకి మరియు పై ఆకులపై కొత్తగా పొక్కులు వస్తున్నాయేమో చూడండి.',
      safeNextStep: 'పై ఆకులపై నీరు చిమ్మకుండా భూమి ద్వారా మాత్రమే నీరు అందించండి. గాలిలో తేమ ఎక్కువగా ఉన్నప్పుడు గమనిస్తూ ఉండండి.',
      whyMatters: 'కుంకుమ తెగులు ఎక్కువైతే కంకిలో గింజ బరువు మరియు దిగుబడి తగ్గుతుంది.',
    },
    hi: {
      displayName: 'मक्का गेरुआ/रतुआ रोग (Common Rust) के दृश्य लक्षण',
      visibleSigns: [
        'पत्तियों की दोनों सतहों पर कत्थई या लाल-भूरे रंग के उभरे हुए दाने (फफोले)',
        'पत्ती की त्वचा फाड़कर निकलता हुआ भूरा चूर्ण',
        'धब्बों के आसपास हल्का पीलापन',
      ],
      whatItMayIndicate: 'पक्सीनिया कवक जनित मक्का रतुआ रोग के लक्षण।',
      whatToCheck: 'ऊपरी पत्तियों और भुट्टे के पास वाली पत्तियों की जांच करें।',
      safeNextStep: 'ऊपर से फुहार द्वारा सिंचाई न करें। खेत में जलनिकासी ठीक रखें।',
      whyMatters: 'पत्तियों की कार्यक्षमता घटने से दाने का भराव कमजोर हो जाता है।',
    },
    ta: {
      displayName: 'மக்காச்சோள துரு நோய் (Common Rust) அறிகுறிகள்',
      visibleSigns: [
        'இலைகளின் இருபுறமும் செம்பழுப்பு நிறத் தடிப்புகள்',
        'இலைத்தோலை கிழித்துக் கொண்டு வெளிவரும் தூள் போன்ற துகள்கள்',
        'புள்ளிகளைச் சுற்றியுள்ள மஞ்சள் வளையம்',
      ],
      whatItMayIndicate: 'மக்காச்சோள துரு பூஞ்சை தொற்றுக்கான சாத்தியக்கூறு.',
      whatToCheck: 'மேல் இலைகள் மற்றும் கதிர் உருவாகும் பகுதிகளைப் பார்க்கவும்.',
      safeNextStep: 'இலைகள் நனையாதவாறு பாசனம் செய்யவும். அதிக ஈரப்பதத்தைத் தவிர்க்கவும்.',
      whyMatters: 'துரு நோய் அதிகரித்தால் மணிகள் எடை குறைந்து மகசூல் பாதிக்கும்.',
    },
    kn: {
      displayName: 'ಮೆಕ್ಕೆಜೋಳ ತುಕ್ಕು ರೋಗದ (Common Rust) ಲಕ್ಷಣಗಳು',
      visibleSigns: [
        'ಎಲೆಗಳ ಎರಡೂ ಬದಿಗಳಲ್ಲಿ ಕಂದು ಬಣ್ಣದ ಪುಡಿಯಂತಹ ಗುಳ್ಳೆಗಳು',
        'ಎಲೆಯ ಪದರವನ್ನು ಸೀಳಿಕೊಂಡು ಬರುವ ಕಾವಿ ಬಣ್ಣದ ಹುಡಿ',
        'ಗುಳ್ಳೆಗಳ ಸುತ್ತಲೂ ಹಳದಿ ವರ್ತುಲ',
      ],
      whatItMayIndicate: 'ಮೆಕ್ಕೆಜೋಳದ ತುಕ್ಕು ರೋಗದ (ರಸ್ಟ್) ಲಕ್ಷಣಗಳು.',
      whatToCheck: 'ತೆನೆಯ ಸಮೀಪವಿರುವ ಮೇಲಿನ ಎಲೆಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ.',
      safeNextStep: 'ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಚಿಮುಕಿಸಬೇಡಿ. ಹೊಲದಲ್ಲಿ ಗಾಳಿಯಾಡುವಂತೆ ನೋಡಿಕೊಳ್ಳಿ.',
      whyMatters: 'ರೋಗ ಉಲ್ಬಣಿಸಿದರೆ ತೆನೆಯಲ್ಲಿ ಕಾಳು ಕಟ್ಟುವ ಪ್ರಮಾಣ ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
    },
    mr: {
      displayName: 'मका तांबेरा रोग (Common Rust) सदृश लक्षणे',
      visibleSigns: [
        'पानांच्या दोन्ही बाजूंवर तांबूस-तपकिरी रंगाचे लहान फोड',
        'पानांवरून बाहेर पडणारी तांबूस पावडर',
        'ठिपक्यांच्या भोवती फिकट पिवळेपणा',
      ],
      whatItMayIndicate: 'पक्सिनिया बुरशीमुळे होणारा मका तांबेरा रोग.',
      whatToCheck: 'कणसाजवळील वरची पाने तपासा.',
      safeNextStep: 'पानांवर पाणी पडू देऊ नका. जमिनीतून पाणी द्या.',
      whyMatters: 'दाणे भरण्याच्या काळात तांबेरा वाढल्यास दाण्यांचे वजन घटते.',
    },
  },
};

/**
 * Fallback generator for condition classes not explicitly listed in detailed table.
 */
export function getLocalizedVisionEntry(
  classKey: string,
  cropName: string,
  lang: Language
): LocalizedVisionEntry {
  if (CLASS_AGRONOMIC_KNOWLEDGE[classKey]?.[lang]) {
    return CLASS_AGRONOMIC_KNOWLEDGE[classKey][lang];
  }

  const cleanName = classKey.replace(/^(tomato|rice|maize|chilli)_/, '').replace(/_/g, ' ');
  const cropDisplay = CROP_DISPLAY_NAMES[lang]?.[cropName] || cropName;

  if (lang === 'te') {
    return {
      displayName: `${cropDisplay}లో ${cleanName} సంకేతాలు`,
      visibleSigns: [`ఆకులపై ${cleanName} లక్షణాలు మరియు రంగు మార్పు కనిపిస్తున్నాయి.`],
      whatItMayIndicate: `ప్రాథమిక విశ్లేషణలో ${cleanName} లక్షణాలు గమనించబడ్డాయి.`,
      whatToCheck: 'ఆకుల అడుగుభాగం మరియు పిలకలను నిశితంగా పరిశీలించండి.',
      safeNextStep: 'పంటను నిరంతరం పర్యవేక్షించండి. స్థానిక వ్యవసాయ అధికారి లేదా వాయిస్ కోపైలట్‌ను సంప్రదించండి.',
      whyMatters: 'ప్రారంభ దశలోనే గుర్తిస్తే నివారణ సులభం అవుతుంది.',
    };
  }

  if (lang === 'hi') {
    return {
      displayName: `${cropDisplay} में ${cleanName} के लक्षण`,
      visibleSigns: [`पत्तियों पर ${cleanName} से जुड़े लक्षण और धब्बे दिखाई दे रहे हैं।`],
      whatItMayIndicate: `दृश्य अवलोकन में ${cleanName} की संभावना दिखाई देती है।`,
      whatToCheck: 'पत्तियों की निचली सतह और तने का निरीक्षण करें।',
      safeNextStep: 'फसल की निगरानी रखें और जरूरत पड़ने पर कृषि विशेषज्ञ या वॉइस से संपर्क करें।',
      whyMatters: 'समय रहते पहचान से फसल का नुकसान रोका जा सकता है।',
    };
  }

  return {
    displayName: `Visual signs consistent with ${cleanName} in ${cropDisplay}`,
    visibleSigns: [`Visible foliar symptoms and discoloration patterns indicative of ${cleanName}.`],
    whatItMayIndicate: `Optical assessment shows characteristics of ${cleanName}.`,
    whatToCheck: 'Inspect neighboring plants and underside of leaves for lesion progression.',
    safeNextStep: 'Monitor crop condition closely. Ask KisanAI voice or consult local agronomist before intervention.',
    whyMatters: 'Early detection protects plant health and prevents widespread crop loss.',
  };
}
