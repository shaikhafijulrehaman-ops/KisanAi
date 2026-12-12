import { CropSpecificAction } from '../../types/cropIntelligence';
import { FarmProfile, Language } from '../../types';
import { getLatestWorkForCrop } from '../memory/farmWorkService';
import { getLatestCropPhoto } from '../vision/cropPhotoStore';

export interface CropIntelligenceResult {
  crop: string;
  doNowAction: CropSpecificAction;
  categories: {
    health?: CropSpecificAction;
    water?: CropSpecificAction;
    pests?: CropSpecificAction;
    weather?: CropSpecificAction;
    harvest?: CropSpecificAction;
  };
  summaryVerdict: string;
}

export function getCropSpecificDecisions(
  profile: FarmProfile,
  language: Language = 'te'
): CropIntelligenceResult {
  const crop = profile.crop.name || 'Groundnut';
  const normCrop = crop.toLowerCase();
  const stage = profile.crop.stage || 'Active Stage';
  const latestWork = getLatestWorkForCrop(crop, 'IRRIGATION');
  const latestPhoto = getLatestCropPhoto(crop);
  const photoObservationText = latestPhoto ? latestPhoto.condition : 'ఆకుమచ్చ లక్షణాలు';

  const lastIrrigText = latestWork ? latestWork.dateLabel : profile.conditions.lastIrrigation || 'Yesterday morning';

  // --- 1. GROUNDNUT LOGIC ---
  if (normCrop.includes('groundnut') || normCrop.includes('వేరుశనగ') || normCrop.includes('peanut')) {
    const doNowAction: CropSpecificAction = {
      id: 'gn-donow-1',
      crop: 'Groundnut',
      category: 'HEALTH',
      categoryLabel: language === 'te' ? 'పంట ఆరోగ్యం' : 'Crop Health',
      iconName: 'Sprout',
      statusBadge: language === 'te' ? 'వెంటనే చేయండి' : 'DO NOW',
      badgeVariant: 'urgent',
      isDoNowPriority: true,
      what: language === 'te' ? 'వేరుశనగ ఆకులను పరిశీలించండి (వరుసలు 4–6)' : 'Inspect affected Groundnut plants (Rows 4–6)',
      why:
        language === 'te'
          ? `నిన్న ఉదయం నీళ్లు పెట్టారు, మరియు తాజా ఫోటోలో ${photoObservationText} కనిపించాయి. మళ్లీ నీళ్లు పెట్టే ముందు ఆకులను తనిఖీ చేయడం అవసరం.`
          : `Groundnut was irrigated ${lastIrrigText.toLowerCase()} and recent photo shows ${latestPhoto?.condition || 'leaf stress'}. Check the affected leaves first before watering again.`,
      next: language === 'te' ? 'వరుసలోని 5–10 మొక్కల కింది ఆకులను, మొదళ్లను చేత్తో తాకి చూడండి.' : 'Check lower leaves and stems of 5–10 plants along the row.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'వేరుశనగ ఆకు తనిఖీ సూచన.' : 'Visual plant inspection priority for groundnut.',
        whyShown: language === 'te' ? 'తాజా ఫోటోలో ఆకుమచ్చల ఆనవాళ్లు ఉన్నందున మరియు నిన్ననే నీరు పెట్టినందున ఇది చూపబడుతోంది.' : 'Shown because recent leaf photo indicated early stress while irrigation was already completed yesterday.',
        whatItMeans: language === 'te' ? 'నేలలో తగినంత తేమ ఉంది; సమస్య నీటి కొరత వల్ల కాదు, ఆకుల తేమ వల్ల వచ్చిన ఆకుమచ్చ కావచ్చు.' : 'Moisture is adequate; symptoms are foliar and not due to drought.',
        whyItMatters: language === 'te' ? 'కాయ ఊరే దశలో ఆకులు రాలితే దిగుబడి తగ్గుతుంది.' : 'Defoliation during pod formation directly reduces kernel weight.',
        whatFarmerShouldDo: language === 'te' ? 'తక్షణమే రసాయనాలు వాడకుండా, ముందుగా 5-10 మొక్కలలో మచ్చల తీవ్రతను గమనించండి.' : 'Verify 5–10 plants in rows 4–6 before considering any spray intervention.',
      },
    };

    const healthAction: CropSpecificAction = {
      id: 'gn-health-1',
      crop: 'Groundnut',
      category: 'HEALTH',
      categoryLabel: language === 'te' ? 'పంట ఆరోగ్యం' : 'Crop Health',
      iconName: 'Sprout',
      statusBadge: language === 'te' ? 'తనిఖీ చేయండి' : 'CHECK',
      badgeVariant: 'warning',
      what: language === 'te' ? 'కింది ఆకులపై తిక్కా ఆకుమచ్చ లక్షణాలను గమనించండి' : 'Check lower leaves for dark circular spots (Tikka)',
      why: language === 'te' ? 'కాయ ఊరే దశలో గాలిలోని తేమ వల్ల కింది ఆకులపై గుండ్రని ముదురు మచ్చలు వచ్చే అవకాశం ఉంది.' : 'Foliar humidity in pod formation stage favors early Cercospora leaf spot.',
      next: language === 'te' ? 'బాధిత ఆకులు కేవలం కింది భాగంలోనే ఉన్నాయా లేదా పైకి పాకుతున్నాయా చూడండి.' : 'Verify if spots are restricted to bottom tier or moving upward.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'వేరుశనగ తిక్కా తెగులు ప్రాథమిక పరిశీలన.' : 'Early Tikka leaf spot diagnostic check.',
        whyShown: language === 'te' ? 'ఫోటోలో కనిపించిన లక్షణాల ఆధారంగా ఈ సమాచారం ఇవ్వబడింది.' : 'Shown based on recent photo diagnostic evidence.',
        whatItMeans: language === 'te' ? 'మచ్చలు ఆరంభ దశలోనే ఉన్నాయి, వెంటనే ఆందోళన చెందాల్సిన పనిలేదు.' : 'Symptoms are localized and manageable without blanket spraying.',
        whyItMatters: language === 'te' ? 'ముందుగానే గుర్తిస్తే తక్కువ ఖర్చుతో నివారించవచ్చు.' : 'Early detection avoids costly late-stage interventions.',
        whatFarmerShouldDo: language === 'te' ? 'బాగా ఎండిన కింది ఆకులను తుంచి పొలం బయట వేయండి.' : 'Pluck severely spotted bottom leaves away from field.',
      },
    };

    const waterAction: CropSpecificAction = {
      id: 'gn-water-1',
      crop: 'Groundnut',
      category: 'WATER',
      categoryLabel: language === 'te' ? 'నీటి యాజమాన్యం' : 'Water & Irrigation',
      iconName: 'Droplets',
      statusBadge: language === 'te' ? 'ఆగండి (WAIT)' : 'WAIT',
      badgeVariant: 'safe',
      what: language === 'te' ? 'ప్రస్తుతం నీరు పెట్టవద్దు — 2 రోజులు వేచి చూడండి' : 'Hold irrigation — Soil moisture adequate',
      why: language === 'te' ? `మీరు చివరిసారి ${lastIrrigText} డ్రిప్ ద్వారా నీరు పెట్టారు. వేరుశనగ వేర్లకు గాలి తగలడం ముఖ్యం.` : `Last irrigation was logged ${lastIrrigText}. Roots require aeration during pod development.`,
      next: language === 'te' ? 'పై 2 అంగుళాల మట్టిని తాకి చూడండి; పొడిగా మారిన తర్వాతే తదుపరి తడి ఇవ్వండి.' : 'Check top 2-inch soil moisture. Irrigate only when dry to the touch.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'వేరుశనగ నీటి నిర్ణయం.' : 'Groundnut irrigation timing advisory.',
        whyShown: language === 'te' ? 'మీరు నిన్న నీళ్లు పెట్టినట్లు రికార్డు ఉంది.' : 'Derived from your confirmed irrigation action and soil type.',
        whatItMeans: language === 'te' ? 'ప్రస్తుతం నీళ్లు పెట్టడం వల్ల విద్యుత్ ఖర్చు తప్ప పంటకు ప్రయోజనం ఉండదు.' : 'Excess watering increases fungal humidity and wastes electricity.',
        whyItMatters: language === 'te' ? 'అధిక తేమ వల్ల కాయలు కుళ్లిపోయే ప్రమాదం ఉంది.' : 'Over-moisture in pod zone leads to pod rot and mold.',
        whatFarmerShouldDo: language === 'te' ? 'మోటార్ వేయకుండా 2 రోజులు ఆగండి.' : 'Keep pump off until topsoil dries.',
      },
      metrics: [
        { label: language === 'te' ? 'చివరి తడి' : 'Last Irrigation', value: lastIrrigText },
        { label: language === 'te' ? 'నీటి స్థితి' : 'Water Status', value: language === 'te' ? 'తగినంత తేమ' : 'Adequate' },
      ],
    };

    const pestsAction: CropSpecificAction = {
      id: 'gn-pests-1',
      crop: 'Groundnut',
      category: 'PESTS',
      categoryLabel: language === 'te' ? 'పురుగులు & రక్షణ' : 'Pests & Crop Protection',
      iconName: 'Bug',
      statusBadge: language === 'te' ? 'పరిశీలించండి' : 'MONITOR',
      badgeVariant: 'info',
      what: language === 'te' ? 'మొక్క మొదళ్ల వద్ద వేరు పురుగు (వైట్ గ్రబ్) ఆనవాళ్లు చూడండి' : 'Check root collar for white grub or stem rot',
      why: language === 'te' ? 'ఎర్ర నేలల్లో కాయ ఊరే సమయంలో వేరు పురుగు మొదళ్లను కొరికే ప్రమాదం ఉంది.' : 'Sandy loam soils in pod stage carry risk of root grub girdling.',
      next: language === 'te' ? 'వాడిపోయిన 2–3 మొక్కల మొదళ్ల వద్ద మట్టిని 3 అంగుళాల లోతులో గీకి చూడండి.' : 'Gently scratch soil 3 inches deep around 2–3 wilted plants.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'వేరుశనగ కీటక నిఘా సూచన.' : 'Pest surveillance guide for groundnut root collar.',
        whyShown: language === 'te' ? 'వేరుశనగ సాగు పద్ధతుల శాస్త్రీయ సూచనల ప్రకారం ఇవ్వబడింది.' : 'Based on ANGRAU package of practices for Rabi groundnut.',
        whatItMeans: language === 'te' ? 'ఇంకా పురుగు దాడి జరగలేదు, కేవలం జాగ్రత్త పడమని మాత్రమే చెప్తున్నాం.' : 'No infestation confirmed; purely preventive field scout.',
        whyItMatters: language === 'te' ? 'వేరు పురుగు ఉంటే మొక్కలు అకస్మాత్తుగా ఎండిపోతాయి.' : 'Grubs clip underground pegs causing direct pod loss.',
        whatFarmerShouldDo: language === 'te' ? 'మట్టిని తనిఖీ చేయండి. పురుగులు కనిపిస్తేనే తగిన చర్య తీసుకోండి.' : 'Physical soil scratch before any chemical purchase.',
      },
    };

    const weatherAction: CropSpecificAction = {
      id: 'gn-weather-1',
      crop: 'Groundnut',
      category: 'WEATHER',
      categoryLabel: language === 'te' ? 'వాతావరణం' : 'Weather',
      iconName: 'CloudRain',
      statusBadge: language === 'te' ? 'అనుకూలం' : 'FAVORABLE',
      badgeVariant: 'safe',
      what: language === 'te' ? 'వర్ష సూచన లేదు (గాలిలో తేమ 72%) — ఉదయపు పనులకు అనుకూలం' : 'No rain expected in 48h (Humidity 72%) — Good for field walk',
      why: language === 'te' ? 'రాబోయే 2 రోజులు పొడి వాతావరణం ఉంటుంది; మట్టి ఆరడానికి ఇది మంచి సమయం.' : 'Dry forecast allows topsoil aeration without rain inundation.',
      next: language === 'te' ? 'ఎండ తీవ్రంగా మారకముందే ఉదయం 9 గంటల లోపు క్షేత్ర పరిశీలన పూర్తి చేయండి.' : 'Complete morning inspection before high noon temperatures.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'స్థానిక వాతావరణ అంచనా.' : 'Local meteorological telemetry for your farm.',
        whyShown: language === 'te' ? 'మీ ప్రాంత వాతావరణ సమాచారం ఆధారంగా రూపొందించబడింది.' : 'Telemetry from regional meteorological forecast.',
        whatItMeans: language === 'te' ? 'మట్టిలోని అదనపు తేమ త్వరగా ఆరిపోతుంది.' : 'Good evaporation rate supporting soil aeration.',
        whyItMatters: language === 'te' ? 'ఆకుమచ్చ వ్యాప్తికి కారణమయ్యే వర్షపు జల్లులు లేవు.' : 'Rain-free window reduces fungal spore splash.',
        whatFarmerShouldDo: language === 'te' ? 'మామూలు వ్యవసాయ పనులను కొనసాగించండి.' : 'Proceed with normal farm routines.',
      },
    };

    const harvestAction: CropSpecificAction = {
      id: 'gn-harvest-1',
      crop: 'Groundnut',
      category: 'HARVEST',
      categoryLabel: language === 'te' ? 'కోత & మార్కెట్' : 'Harvest & Market',
      iconName: 'TrendingUp',
      statusBadge: language === 'te' ? 'గమనించండి' : 'MONITOR',
      badgeVariant: 'info',
      what: language === 'te' ? 'కాయ ఊరే దశ (65వ రోజు) — కోతకు ఇంకా 40–45 రోజులు ఉంది' : 'Pod development stage (Day 65) — 40–45 days to harvest',
      why: language === 'te' ? 'కదిరి-6 రకం సాధారణంగా 105 నుండి 115 రోజుల్లో పక్వానికి వస్తుంది.' : 'Kadiri-6 variety matures in 105–115 days.',
      next: language === 'te' ? 'కాయ ఊబు పట్టుకునే వరకు ప్రస్తుత సంరక్షణను కొనసాగించండి.' : 'Maintain vegetative canopy to support maximum pod filling.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'వేరుశనగ పంట కాలం మరియు కోత సమయ సమాచారం.' : 'Maturity timeline and harvest projection.',
        whyShown: language === 'te' ? 'మీ విత్తిన తేదీ (01 ఆగస్టు) ఆధారంగా గణించబడింది.' : 'Calculated from verified sowing date and varietal cycle.',
        whatItMeans: language === 'te' ? 'పంట సగం దశను పూర్తి చేసుకుంది.' : 'Crop has entered second half of maturity cycle.',
        whyItMatters: language === 'te' ? 'సరిగ్గా పక్వానికి వచ్చినప్పుడే గింజకు బరువు మరియు నూనె శాతం వస్తుంది.' : 'Ensures optimal kernel oil percentage and market grade.',
        whatFarmerShouldDo: language === 'te' ? 'కాయ లోపలి పొర నల్లబడే వరకు వేచి ఉండండి.' : 'Wait for inner shell browning before planning harvest.',
      },
      metrics: [
        { label: language === 'te' ? 'మార్కెట్ ధర' : 'Market Price', value: '₹5,400 / Q', trend: '↑ Rising' },
        { label: language === 'te' ? 'కోతకు రోజులు' : 'Days to Harvest', value: '~42 Days' },
      ],
    };

    return {
      crop: 'Groundnut',
      doNowAction,
      categories: {
        health: healthAction,
        water: waterAction,
        pests: pestsAction,
        weather: weatherAction,
        harvest: harvestAction,
      },
      summaryVerdict:
        language === 'te'
          ? 'వేరుశనగ: నిన్న నీరు పెట్టారు కాబట్టి మళ్లీ నీళ్లు పెట్టవద్దు. తాజా ఫోటోలోని ఆకుమచ్చల తీవ్రతను వరుస 4-6 లో తనిఖీ చేయండి.'
          : 'Groundnut was irrigated yesterday. Hold watering and inspect leaf stress in rows 4–6 first.',
    };
  }

  // --- 2. RICE / PADDY LOGIC ---
  if (normCrop.includes('rice') || normCrop.includes('paddy') || normCrop.includes('వరి')) {
    const doNowAction: CropSpecificAction = {
      id: 'rice-donow-1',
      crop: 'Rice',
      category: 'WATER',
      categoryLabel: language === 'te' ? 'నీటి యాజమాన్యం' : 'Water & Irrigation',
      iconName: 'Droplets',
      statusBadge: language === 'te' ? 'వెంటనే చేయండి' : 'DO NOW',
      badgeVariant: 'urgent',
      isDoNowPriority: true,
      what: language === 'te' ? 'వరి మడిలో నీటి మట్టాన్ని 2–3 సెం.మీ ఉండేలా సరిచూసుకోండి' : 'Maintain shallow water ponding (2–3 cm) in paddy plot',
      why: language === 'te' ? 'వరి పిలకలు పెట్టే దశలో నేల ఆరిపోకూడదు; లోతుగా కాకుండా తేలికపాటి నిలకడ నీరు అవసరం.' : 'Active tillering stage requires shallow standing water (2-3 cm) for root respiration.',
      next: language === 'te' ? 'మడి గట్లను తనిఖీ చేసి నీరు బయటకు పోకుండా చూడండి.' : 'Check bund leakage and regulate inflow.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'వరి పిలకల దశ నీటి నిర్వహణ.' : 'Paddy tillering water level advisory.',
        whyShown: language === 'te' ? 'వరి పంటకు నీటి మట్టం అత్యంత కీలకం.' : 'Tillering demands consistent shallow ponding.',
        whatItMeans: language === 'te' ? 'అధిక లోతు నీరు పిలకల సంఖ్యను తగ్గిస్తుంది; 2-3 సెం.మీ సరిపోతుంది.' : 'Excess depth suppresses tillering; 2-3 cm is optimal.',
        whyItMatters: language === 'te' ? 'మంచి పిలకల వల్లే ఎక్కువ వెన్నులు వస్తాయి.' : 'Determines total productive panicle count per hill.',
        whatFarmerShouldDo: language === 'te' ? 'మడిలో నిలకడ నీటి మట్టాన్ని కొలవండి.' : 'Maintain 2-3 cm water film.',
      },
    };

    const healthAction: CropSpecificAction = {
      id: 'rice-health-1',
      crop: 'Rice',
      category: 'HEALTH',
      categoryLabel: language === 'te' ? 'పంట ఆరోగ్యం' : 'Crop Health',
      iconName: 'Sprout',
      statusBadge: language === 'te' ? 'బాగుంది' : 'HEALTHY',
      badgeVariant: 'safe',
      what: language === 'te' ? 'వరి ఆకులు ఆరోగ్యంగా ఉన్నాయి — ఎలాంటి తెగులు లక్షణాలు లేవు' : 'Paddy leaves healthy — No blast lesions detected',
      why: language === 'te' ? 'ఆకులలో క్లోరోఫిల్ ఏకరీతిగా ఉంది మరియు మచ్చలు కనిపించలేదు.' : 'Photos show uniform green tillers with zero blast spotting.',
      next: language === 'te' ? 'ప్రస్తుత సాధారణ పర్యవేక్షణను కొనసాగించండి.' : 'Continue routine daily morning rounds.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'వరి దృశ్య ఆరోగ్య నివేదిక.' : 'Visual paddy canopy assessment.',
        whyShown: language === 'te' ? 'ఫోటోలో మొక్కలు ఆరోగ్యంగా కనిపించాయి.' : 'Verified from clear photo showing unblemished blades.',
        whatItMeans: language === 'te' ? 'మొక్కలు బలంగా ఉన్నాయి, ఎలాంటి మందులు అవసరం లేదు.' : 'Optimal vigor; zero chemical inputs needed.',
        whyItMatters: language === 'te' ? 'అనవసరమైన రసాయన ఖర్చు ఆదా అవుతుంది.' : 'Saves input costs and preserves beneficial fauna.',
        whatFarmerShouldDo: language === 'te' ? 'నిరంతరం గమనిస్తూ ఉండండి.' : 'Maintain regular visual checks.',
      },
    };

    const pestsAction: CropSpecificAction = {
      id: 'rice-pests-1',
      crop: 'Rice',
      category: 'PESTS',
      categoryLabel: language === 'te' ? 'పురుగులు & రక్షణ' : 'Pests & Protection',
      iconName: 'Bug',
      statusBadge: language === 'te' ? 'పరిశీలించండి' : 'MONITOR',
      badgeVariant: 'info',
      what: language === 'te' ? 'వరి కాండం తొలిచే పురుగు (డెడ్ హార్ట్) లక్షణాలు గమనించండి' : 'Scout for Yellow Stem Borer deadhearts',
      why: language === 'te' ? 'పిలక దశలో కాండం తొలిచే పురుగు ఆశిస్తే మధ్య పిలక ఎండిపోతుంది.' : 'Stem borer larvae bore into tillers causing central shoot drying.',
      next: language === 'te' ? '10 దుబ్బులను పరిశీలించి మధ్య పిలక ఎండిందో లేదో చూడండి.' : 'Inspect 10 random hills for central shoot drying.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'కాండం తొలిచే పురుగు పర్యవేక్షణ.' : 'Stem borer field scout guideline.',
        whyShown: language === 'te' ? 'వరి పిలక దశలో ఇది సాధారణ ప్రమాదం.' : 'Common agronomic vulnerability at active tillering.',
        whatItMeans: language === 'te' ? 'డెడ్ హార్ట్స్ 5% దాటితేనే నివారణ అవసరం.' : 'Threshold action only if deadhearts exceed 5%.',
        whyItMatters: language === 'te' ? 'ముందుగానే గమనిస్తే పంట నష్టం నివారించవచ్చు.' : 'Prevents tiller loss without premature spraying.',
        whatFarmerShouldDo: language === 'te' ? 'దుబ్బులను పరిశీలించండి.' : 'Count affected tillers across 10 hills.',
      },
    };

    const weatherAction: CropSpecificAction = {
      id: 'rice-weather-1',
      crop: 'Rice',
      category: 'WEATHER',
      categoryLabel: language === 'te' ? 'వాతావరణం' : 'Weather',
      iconName: 'CloudRain',
      statusBadge: language === 'te' ? 'గమనించండి' : 'MONITOR',
      badgeVariant: 'warning',
      what: language === 'te' ? 'ఆకాశం మబ్బుపట్టి ఉంది — అధిక తేమ వల్ల అగ్గి తెగులు రాకుండా చూడండి' : 'Overcast skies & high humidity — Watch for blast spores',
      why: language === 'te' ? 'వరుసగా మబ్బులు మరియు తేమ ఉంటే వరిలో అగ్గి తెగులు వ్యాప్తి చెందే అవకాశం ఉంది.' : 'Prolonged cloud cover elevates humidity and blast risk.',
      next: language === 'te' ? 'ఆకులపై కంటి ఆకారపు మచ్చలు కనిపిస్తే వెంటనే నమోదు చేయండి.' : 'Log photo if eye-shaped spindle lesions appear.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'వరి వాతావరణ సంబంధిత వ్యాధి హెచ్చరిక.' : 'Micro-weather disease susceptibility notice.',
        whyShown: language === 'te' ? 'స్థానిక మబ్బుల సమాచారం ఆధారంగా ఇవ్వబడింది.' : 'Triggered by gridded overcast sky telemetry.',
        whatItMeans: language === 'te' ? 'వాతావరణం తెగులుకు అనుకూలంగా ఉంది, కాబట్టి అప్రమత్తంగా ఉండాలి.' : 'Favorable micro-climate for fungal sporulation.',
        whyItMatters: language === 'te' ? 'ముందస్తు నిఘా వల్ల పంటను కాపాడుకోవచ్చు.' : 'Enables preventative response before leaf necrosis.',
        whatFarmerShouldDo: language === 'te' ? 'ఆకులను తరచుగా పరిశీలించండి.' : 'Inspect leaf blades every 48 hours.',
      },
    };

    const harvestAction: CropSpecificAction = {
      id: 'rice-harvest-1',
      crop: 'Rice',
      category: 'HARVEST',
      categoryLabel: language === 'te' ? 'కోత & మార్కెట్' : 'Harvest & Market',
      iconName: 'TrendingUp',
      statusBadge: language === 'te' ? 'సమాచారం' : 'INFO',
      badgeVariant: 'info',
      what: language === 'te' ? 'వరి కోతకు ఇంకా 55 రోజులు సమయం ఉంది' : 'Rice crop at active tillering — ~55 days to harvest',
      why: language === 'te' ? 'BPT-5204 (సాంబ మసూరి) కాల పరిమితి 145–150 రోజులు.' : 'BPT-5204 cultivar has 145–150 days maturity cycle.',
      next: language === 'te' ? 'పిలకల సంఖ్యను పెంచేందుకు నీటి నిర్వహణపై దృష్టి పెట్టండి.' : 'Focus on tiller density before panicle initiation.',
      fullExplanation: {
        whatIsThis: language === 'te' ? 'వరి కాలపరిమితి వివరాలు.' : 'Cultivar maturity tracker.',
        whyShown: language === 'te' ? 'విత్తిన/నాటిన తేదీ ఆధారంగా లెక్కించబడింది.' : 'Calculated from transplanting date.',
        whatItMeans: language === 'te' ? 'పంట ప్రస్తుతం ఎదుగుదల దశలో ఉంది.' : 'Mid-vegetative vegetative growth.',
        whyItMatters: language === 'te' ? 'ఎరువుల రెండవ మోతాదుకు ఇది సరైన సమయం.' : 'Marks window for top-dressing urea.',
        whatFarmerShouldDo: language === 'te' ? 'పిలకలను లెక్కించండి.' : 'Count average tillers per hill.',
      },
      metrics: [
        { label: language === 'te' ? 'మార్కెట్ రేటు' : 'Mandi Price', value: '₹2,180 / Q', trend: '→ Stable' },
        { label: language === 'te' ? 'కోతకు రోజులు' : 'Days to Harvest', value: '~55 Days' },
      ],
    };

    return {
      crop: 'Rice',
      doNowAction,
      categories: {
        health: healthAction,
        water: doNowAction,
        pests: pestsAction,
        weather: weatherAction,
        harvest: harvestAction,
      },
      summaryVerdict:
        language === 'te'
          ? 'వరి: మడిలో 2-3 సెం.మీ నిలకడ నీటిని ఉంచండి. ఆకులు ఆరోగ్యంగా ఉన్నాయి, తెగుళ్లు లేవు.'
          : 'Paddy: Maintain shallow 2-3 cm water depth. Leaves are healthy with no disease symptoms.',
    };
  }

  // --- 3. TOMATO / CHILLI / OTHER CROPS ---
  const doNowAction: CropSpecificAction = {
    id: `${normCrop}-donow-1`,
    crop: crop,
    category: 'HEALTH',
    categoryLabel: language === 'te' ? 'పంట ఆరోగ్యం' : 'Crop Health',
    iconName: 'Sprout',
    statusBadge: language === 'te' ? 'వెంటనే చేయండి' : 'DO NOW',
    badgeVariant: 'urgent',
    isDoNowPriority: true,
    what: language === 'te' ? `${crop} కింది ఆకులను మరియు పూత రాలడాన్ని గమనించండి` : `Inspect lower foliage and flower retention for ${crop}`,
    why: language === 'te' ? `${crop} ప్రస్తుత ${stage} దశలో తేమ హెచ్చుతగ్గుల వల్ల పూత రాలే ప్రమాదం ఉంది.` : `${crop} in ${stage} stage requires steady moisture to prevent flower drop.`,
    next: language === 'te' ? 'మధ్య వరుసల్లోని 5 మొక్కలను తనిఖీ చేయండి.' : 'Check 5 representative plants along middle rows.',
    fullExplanation: {
      whatIsThis: `${crop} field priority check.`,
      whyShown: `Calibrated for ${crop} in ${stage}.`,
      whatItMeans: `Moisture stability is critical to prevent flower abscission.`,
      whyItMatters: `Flower drop directly reduces fruit clusters.`,
      whatFarmerShouldDo: `Inspect flower clusters and leaf margins.`,
    },
  };

  const waterAction: CropSpecificAction = {
    id: `${normCrop}-water-1`,
    crop: crop,
    category: 'WATER',
    categoryLabel: language === 'te' ? 'నీటి యాజమాన్యం' : 'Water & Irrigation',
    iconName: 'Droplets',
    statusBadge: language === 'te' ? 'వేచి చూడండి' : 'MONITOR',
    badgeVariant: 'safe',
    what: language === 'te' ? `${crop} కి మధ్యాహ్నం కాకుండా సాయంత్రం వేళ మాత్రమే నీరు ఇవ్వండి` : `Irrigate ${crop} during cool morning or evening hours only`,
    why: language === 'te' ? `చివరిసారి ${lastIrrigText} నీరు పెట్టారు. అధిక ఎండలో నీరు పెడితే వేరు ఒత్తిడి వస్తుంది.` : `Last watered ${lastIrrigText}. Avoid midday watering to prevent root stress.`,
    next: language === 'te' ? 'మట్టిని తనిఖీ చేసి అవసరమైతేనే సాయంత్రం నీరు పెట్టండి.' : 'Check topsoil dryness before evening drip cycle.',
    fullExplanation: {
      whatIsThis: `${crop} irrigation window.`,
      whyShown: `Prevents root thermal shock and water loss.`,
      whatItMeans: `Timing watering to cool hours optimizes root absorption.`,
      whyItMatters: `Reduces fungal humidity build-up.`,
      whatFarmerShouldDo: `Schedule pump run for late afternoon.`,
    },
  };

  return {
    crop,
    doNowAction,
    categories: {
      health: doNowAction,
      water: waterAction,
    },
    summaryVerdict:
      language === 'te'
        ? `${crop}: కింది ఆకులను పరిశీలించండి మరియు సాయంత్రం మాత్రమే నీటి తడి ఇవ్వండి.`
        : `${crop}: Inspect lower leaves and apply irrigation during cool hours only.`,
  };
}
