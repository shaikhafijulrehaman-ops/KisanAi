const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

// Initialize presentation
const pptx = new pptxgen();
pptx.layout = 'LAYOUT_16x9'; // 13.33 x 7.5 inches
pptx.author = 'KisanAI Team';
pptx.company = 'KisanAI Systems';
pptx.title = 'KisanAI — Your Farm\'s AI Decision Copilot';
pptx.subject = 'Hackathon Showcase 2026';

// Brand Design Palette (Strictly matching KisanAI website design system)
const C = {
  forest: '0B1712',      // Deep Forest Background
  emerald: '0FAF78',     // KisanAI Brand Emerald Accent
  darkGreen: '087A59',   // Deep Botanical Green
  softMint: 'DDF8EA',    // Fresh Seafoam Mint
  cream: 'F8F7F1',       // Warm Sunlit Cream
  softBeige: 'ECE9DE',   // Soft Linen Beige
  white: 'FFFFFF',       // Pure White
  cardBg: 'FFFFFF',      // White Card Fill
  cardBorder: 'E2DFD6',  // Subtle Border
  textDark: '121A15',    // Primary Text Dark
  textSec: '3A4D42',     // Secondary Text
  textMuted: '66736D',   // Muted Text
  red: 'DC2626',         // DO NOW Red
  redBg: 'FEE2E2',       // DO NOW Background
  amber: 'D97706',       // CONSIDER LATER Amber
  amberBg: 'FEF3C7',     // CONSIDER LATER Background
  greenBg: 'D1FAE5'      // MONITOR Background
};

const F = {
  serif: 'Georgia',
  sans: 'Calibri',
  mono: 'Consolas'
};

// Safe margins: Left/Right = 1.25", Top = 0.65", Width = 10.83", Height = 6.2"
const MARGIN = {
  x: 1.25,
  w: 10.83,
  yHeader: 0.65,
  yContent: 1.85,
  yFooter: 6.85
};

// Image assets
const ASSETS = {
  hero: path.join(__dirname, 'assets', 'hero_field.jpg'),
  cropBefore: path.join(__dirname, 'assets', 'crop_leaf_before.jpg'),
  cropAfter: path.join(__dirname, 'assets', 'crop_leaf_after.jpg'),
  farmer: path.join(__dirname, 'assets', 'farmer_field.jpg')
};

// Helper: Add consistent header to light content slides
function addHeader(slide, category, headline) {
  // Category Eyebrow
  slide.addText(category.toUpperCase(), {
    x: MARGIN.x,
    y: 0.55,
    w: MARGIN.w,
    h: 0.3,
    fontSize: 12,
    fontFace: F.mono,
    color: C.darkGreen,
    bold: true,
    letterSpacing: 2
  });

  // Slide Headline
  slide.addText(headline, {
    x: MARGIN.x,
    y: 0.85,
    w: MARGIN.w,
    h: 0.85,
    fontSize: 26,
    fontFace: F.serif,
    color: C.textDark,
    bold: false,
    lineSpacingMultiple: 1.1
  });

  // Subtle Footer
  slide.addText('KisanAI  •  The Explainable AI Farm Copilot', {
    x: MARGIN.x,
    y: MARGIN.yFooter,
    w: 5.5,
    h: 0.3,
    fontSize: 10,
    fontFace: F.mono,
    color: C.textMuted
  });
  slide.addText('Hackathon Showcase 2026', {
    x: 8.0,
    y: MARGIN.yFooter,
    w: 4.08,
    h: 0.3,
    fontSize: 10,
    fontFace: F.mono,
    color: C.textMuted,
    align: 'right'
  });
}

// ==============================================================================
// SLIDE 1 — COVER (Minimal, Spacious, Cinematic)
// ==============================================================================
const s1 = pptx.addSlide();
s1.background = { color: C.forest };

if (fs.existsSync(ASSETS.hero)) {
  s1.addImage({
    path: ASSETS.hero,
    x: 6.8,
    y: 0,
    w: 6.53,
    h: 7.5,
    sizing: { type: 'cover', w: 6.53, h: 7.5 }
  });
  s1.addShape(pptx.ShapeType.rect, {
    x: 6.8,
    y: 0,
    w: 6.53,
    h: 7.5,
    fill: { color: C.forest, transparency: 45 }
  });
}

s1.addText('KISANAI', {
  x: MARGIN.x,
  y: 1.5,
  w: 5.5,
  h: 0.4,
  fontSize: 16,
  fontFace: F.mono,
  color: C.emerald,
  bold: true,
  letterSpacing: 3
});

s1.addText([
  { text: 'Know what to\n', options: { color: C.white } },
  { text: 'do next.', options: { color: C.emerald } }
], {
  x: MARGIN.x,
  y: 2.1,
  w: 5.5,
  h: 2.1,
  fontSize: 48,
  fontFace: F.serif,
  lineSpacingMultiple: 1.05
});

s1.addText('Your Farm\'s AI Decision Copilot', {
  x: MARGIN.x,
  y: 4.4,
  w: 5.5,
  h: 0.45,
  fontSize: 20,
  fontFace: F.sans,
  color: C.softMint,
  bold: true
});

s1.addText('Explainable AI for practical farm decisions.', {
  x: MARGIN.x,
  y: 4.95,
  w: 5.5,
  h: 0.4,
  fontSize: 14,
  fontFace: F.sans,
  color: C.textMuted
});

s1.addText('Telugu  •  Hindi  •  English  •  Tamil  •  Kannada  •  Marathi', {
  x: MARGIN.x,
  y: 6.75,
  w: 8.0,
  h: 0.3,
  fontSize: 11,
  fontFace: F.mono,
  color: C.emerald
});


// ==============================================================================
// SLIDE 2 — THE PROBLEM (5 Key Areas & 5-Second Clarity)
// ==============================================================================
const s2 = pptx.addSlide();
s2.background = { color: C.cream };
addHeader(s2, 'The Problem', '“Farmers face too many decisions.”');

// 5 Simple Decision Area Pills
const areas = [
  { icon: '', name: 'Crop Health' },
  { icon: '', name: 'Water' },
  { icon: '', name: 'Weather' },
  { icon: '', name: 'Timing' },
  { icon: '', name: 'Market' }
];

const cardW = 1.95;
const cardGap = 0.27;
areas.forEach((a, i) => {
  const x = MARGIN.x + i * (cardW + cardGap);
  s2.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.1,
    w: cardW,
    h: 2.1,
    rectRadius: 0.15,
    fill: { color: C.cardBg },
    line: { color: C.cardBorder, width: 1.2 }
  });
  s2.addText(a.icon, {
    x: x,
    y: 2.4,
    w: cardW,
    h: 0.6,
    fontSize: 28,
    align: 'center'
  });
  s2.addText(a.name, {
    x: x,
    y: 3.1,
    w: cardW,
    h: 0.5,
    fontSize: 16,
    fontFace: F.serif,
    color: C.textDark,
    bold: true,
    align: 'center'
  });
});

// Large Core Problem Statement
s2.addShape(pptx.ShapeType.roundRect, {
  x: MARGIN.x,
  y: 4.6,
  w: MARGIN.w,
  h: 1.8,
  rectRadius: 0.15,
  fill: { color: C.forest },
  line: { color: C.emerald, width: 1.5 }
});

s2.addText('“Too much information.\nNot enough clarity on what to do next.”', {
  x: MARGIN.x,
  y: 4.8,
  w: MARGIN.w,
  h: 1.4,
  fontSize: 26,
  fontFace: F.serif,
  color: C.white,
  align: 'center',
  valign: 'middle',
  lineSpacingMultiple: 1.25
});


// ==============================================================================
// SLIDE 3 — OUR SOLUTION (The Single Clear Next Step)
// ==============================================================================
const s3 = pptx.addSlide();
s3.background = { color: C.cream };
addHeader(s3, 'Our Solution', '“KisanAI turns farm information into one clear next step.”');

// 3 Input Pills
const inputs = ['Farm Context', 'Crop Observation', 'Decision Scenarios'];
inputs.forEach((inp, i) => {
  const x = MARGIN.x + i * 3.75;
  s3.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.05,
    w: 3.35,
    h: 0.9,
    rectRadius: 0.15,
    fill: { color: C.cardBg },
    line: { color: C.cardBorder, width: 1.2 }
  });
  s3.addText(inp, {
    x: x,
    y: 2.05,
    w: 3.35,
    h: 0.9,
    fontSize: 16,
    fontFace: F.serif,
    color: C.textDark,
    bold: true,
    align: 'center',
    valign: 'middle'
  });
});

// Arrow Down
s3.addText('↓', {
  x: MARGIN.x,
  y: 2.95,
  w: MARGIN.w,
  h: 0.5,
  fontSize: 24,
  color: C.darkGreen,
  align: 'center',
  valign: 'middle',
  bold: true
});

// Center Copilot Banner
s3.addShape(pptx.ShapeType.roundRect, {
  x: 4.15,
  y: 3.5,
  w: 5.0,
  h: 0.85,
  rectRadius: 0.2,
  fill: { color: C.softMint },
  line: { color: C.emerald, width: 1.5 }
});
s3.addText('KISANAI DECISION ENGINE', {
  x: 4.15,
  y: 3.5,
  w: 5.0,
  h: 0.85,
  fontSize: 15,
  fontFace: F.mono,
  color: C.darkGreen,
  bold: true,
  align: 'center',
  valign: 'middle'
});

// Arrow Down
s3.addText('↓', {
  x: MARGIN.x,
  y: 4.35,
  w: MARGIN.w,
  h: 0.5,
  fontSize: 24,
  color: C.darkGreen,
  align: 'center',
  valign: 'middle',
  bold: true
});

// The Central Question Hero Badge
s3.addShape(pptx.ShapeType.roundRect, {
  x: 3.4,
  y: 4.85,
  w: 6.5,
  h: 1.0,
  rectRadius: 0.2,
  fill: { color: C.forest },
  line: { color: C.emerald, width: 2 }
});
s3.addText('“WHAT SHOULD I DO NOW?”', {
  x: 3.4,
  y: 4.85,
  w: 6.5,
  h: 1.0,
  fontSize: 22,
  fontFace: F.serif,
  color: C.white,
  align: 'center',
  valign: 'middle',
  bold: true
});

// Bottom takeaway
s3.addText('KisanAI is an explainable AI copilot built around farm decisions — not just questions.', {
  x: MARGIN.x,
  y: 6.1,
  w: MARGIN.w,
  h: 0.45,
  fontSize: 14,
  fontFace: F.sans,
  color: C.textSec,
  align: 'center'
});


// ==============================================================================
// SLIDE 4 — HOW IT WORKS (The 6-Step Loop)
// ==============================================================================
const s4 = pptx.addSlide();
s4.background = { color: C.forest };

// Category Eyebrow
s4.addText('PRODUCT ARCHITECTURE', {
  x: MARGIN.x,
  y: 0.7,
  w: MARGIN.w,
  h: 0.3,
  fontSize: 12,
  fontFace: F.mono,
  color: C.emerald,
  bold: true,
  letterSpacing: 2
});

s4.addText('How KisanAI thinks', {
  x: MARGIN.x,
  y: 1.05,
  w: MARGIN.w,
  h: 0.8,
  fontSize: 36,
  fontFace: F.serif,
  color: C.white
});

// 6 Horizontal Loop Cards
const loopSteps = [
  { num: '01', icon: '', title: 'OBSERVE' },
  { num: '02', icon: '', title: 'UNDERSTAND' },
  { num: '03', icon: '', title: 'SIMULATE' },
  { num: '04', icon: '', title: 'DECIDE' },
  { num: '05', icon: '', title: 'ACT' },
  { num: '06', icon: '', title: 'LEARN' }
];

const loopCardW = 1.62;
const loopGap = 0.22;
loopSteps.forEach((st, i) => {
  const x = MARGIN.x + i * (loopCardW + loopGap);
  const isDecide = st.title === 'DECIDE';
  s4.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.35,
    w: loopCardW,
    h: 2.8,
    rectRadius: 0.15,
    fill: { color: isDecide ? C.darkGreen : C.white, transparency: isDecide ? 20 : 92 },
    line: { color: isDecide ? C.emerald : C.white, width: isDecide ? 2 : 0.8 }
  });
  s4.addText(st.num, {
    x: x,
    y: 2.6,
    w: loopCardW,
    h: 0.35,
    fontSize: 13,
    fontFace: F.mono,
    color: C.emerald,
    bold: true,
    align: 'center'
  });
  s4.addText(st.icon, {
    x: x,
    y: 3.1,
    w: loopCardW,
    h: 0.7,
    fontSize: 28,
    align: 'center'
  });
  s4.addText(st.title, {
    x: x,
    y: 3.95,
    w: loopCardW,
    h: 0.6,
    fontSize: 14,
    fontFace: F.serif,
    color: C.white,
    bold: true,
    align: 'center'
  });
});

// Bottom Callout
s4.addText('“Every decision can become part of the farm\'s memory.”', {
  x: MARGIN.x,
  y: 5.5,
  w: MARGIN.w,
  h: 0.6,
  fontSize: 20,
  fontFace: F.serif,
  color: C.softMint,
  align: 'center'
});


// ==============================================================================
// SLIDE 5 — TODAY'S FARM PLAN (Prioritized Execution)
// ==============================================================================
const s5 = pptx.addSlide();
s5.background = { color: C.cream };
addHeader(s5, 'Daily Execution', '“Start with what matters today.”');

const planCards = [
  {
    tier: 'DO NOW',
    action: 'Check crop',
    detail: 'Hold irrigation 12 hours before rain',
    badgeCol: C.red,
    bgCol: C.redBg
  },
  {
    tier: 'CONSIDER LATER',
    action: 'Review irrigation timing',
    detail: 'Inspect soil tension at 4:30 PM',
    badgeCol: C.amber,
    bgCol: C.amberBg
  },
  {
    tier: 'MONITOR',
    action: 'Watch crop recovery',
    detail: 'Track foliage elasticity post-rainfall',
    badgeCol: C.darkGreen,
    bgCol: C.greenBg
  }
];

const pCardW = 3.38;
const pGap = 0.345;
planCards.forEach((pc, i) => {
  const x = MARGIN.x + i * (pCardW + pGap);
  s5.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.1,
    w: pCardW,
    h: 3.8,
    rectRadius: 0.15,
    fill: { color: C.cardBg },
    line: { color: pc.badgeCol, width: 2 }
  });

  // Badge
  s5.addShape(pptx.ShapeType.roundRect, {
    x: x + 0.35,
    y: 2.45,
    w: 2.0,
    h: 0.45,
    rectRadius: 0.2,
    fill: { color: pc.bgCol }
  });
  s5.addText(pc.tier, {
    x: x + 0.35,
    y: 2.45,
    w: 2.0,
    h: 0.45,
    fontSize: 12,
    fontFace: F.mono,
    color: pc.badgeCol,
    bold: true,
    align: 'center',
    valign: 'middle'
  });

  // Large Action
  s5.addText(pc.action, {
    x: x + 0.35,
    y: 3.2,
    w: pCardW - 0.7,
    h: 1.0,
    fontSize: 24,
    fontFace: F.serif,
    color: C.textDark,
    bold: true,
    lineSpacingMultiple: 1.15
  });

  // Simple Detail
  s5.addText(pc.detail, {
    x: x + 0.35,
    y: 4.45,
    w: pCardW - 0.7,
    h: 1.1,
    fontSize: 15,
    fontFace: F.sans,
    color: C.textSec,
    lineSpacingMultiple: 1.2
  });
});

s5.addText('“KisanAI converts farm context into priorities.”', {
  x: MARGIN.x,
  y: 6.15,
  w: MARGIN.w,
  h: 0.4,
  fontSize: 16,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  bold: true
});


// ==============================================================================
// SLIDE 6 — EXPLAINABLE AI (Reasoning Architecture)
// ==============================================================================
const s6 = pptx.addSlide();
s6.background = { color: C.cream };
addHeader(s6, 'Explainable Reasoning', '“AI gives the recommendation. KisanAI also gives the reason.”');

// Center Big Advice Card
s6.addShape(pptx.ShapeType.roundRect, {
  x: MARGIN.x,
  y: 2.1,
  w: 4.6,
  h: 3.8,
  rectRadius: 0.2,
  fill: { color: C.forest },
  line: { color: C.emerald, width: 2 }
});

s6.addText('RECOMMENDATION', {
  x: MARGIN.x + 0.4,
  y: 2.5,
  w: 3.8,
  h: 0.35,
  fontSize: 11,
  fontFace: F.mono,
  color: C.emerald,
  bold: true,
  letterSpacing: 2
});

s6.addText('WAIT 12 HOURS', {
  x: MARGIN.x + 0.4,
  y: 3.0,
  w: 3.8,
  h: 1.0,
  fontSize: 32,
  fontFace: F.serif,
  color: C.white,
  bold: true
});

s6.addText('Confidence: 78%\nUncertainty: 22% (Radar drift risk)', {
  x: MARGIN.x + 0.4,
  y: 4.25,
  w: 3.8,
  h: 0.8,
  fontSize: 15,
  fontFace: F.mono,
  color: C.softMint,
  lineSpacingMultiple: 1.25
});

// 5 Compact Surrounding Points on the Right
const explainItems = [
  { label: 'WHY', text: 'Soil moisture is stable at 38%; rain expected tonight.' },
  { label: 'WHY NOT', text: 'Pumping now wastes ₹140 power and risks fertilizer runoff.' },
  { label: 'CONFIDENCE', text: '78% certainty based on local humidity and radar.' },
  { label: 'WHAT WOULD CHANGE', text: 'If humidity drops below 40%, trigger drip cycle.' },
  { label: 'NEXT ACTION', text: 'Check soil surface tension before sunset.' }
];

explainItems.forEach((it, idx) => {
  const y = 2.1 + idx * 0.77;
  s6.addShape(pptx.ShapeType.roundRect, {
    x: 6.2,
    y: y,
    w: 5.88,
    h: 0.67,
    rectRadius: 0.1,
    fill: { color: C.cardBg },
    line: { color: C.cardBorder, width: 1 }
  });

  s6.addText(it.label, {
    x: 6.4,
    y: y,
    w: 1.7,
    h: 0.67,
    fontSize: 11,
    fontFace: F.mono,
    color: C.darkGreen,
    bold: true,
    valign: 'middle'
  });

  s6.addText(it.text, {
    x: 8.0,
    y: y,
    w: 3.9,
    h: 0.67,
    fontSize: 13,
    fontFace: F.sans,
    color: C.textDark,
    valign: 'middle'
  });
});

s6.addText('“Farmers can understand the decision before acting on it.”', {
  x: MARGIN.x,
  y: 6.15,
  w: MARGIN.w,
  h: 0.4,
  fontSize: 16,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  bold: true
});


// ==============================================================================
// SLIDE 7 — VOICE + LOCAL LANGUAGE
// ==============================================================================
const s7 = pptx.addSlide();
s7.background = { color: C.cream };
addHeader(s7, 'Multilingual Voice Native', '“Ask KisanAI in your language.”');

// 6 Language Badges
const vLangs = ['తెలుగు (Telugu)', 'हिन्दी (Hindi)', 'English', 'தமிழ் (Tamil)', 'ಕನ್ನಡ (Kannada)', 'मराठी (Marathi)'];
vLangs.forEach((lng, idx) => {
  const x = MARGIN.x + idx * 1.82;
  s7.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.1,
    w: 1.72,
    h: 0.45,
    rectRadius: 0.2,
    fill: { color: C.softMint },
    line: { color: C.darkGreen, width: 1 }
  });
  s7.addText(lng, {
    x: x,
    y: 2.1,
    w: 1.72,
    h: 0.45,
    fontSize: 10.5,
    fontFace: F.sans,
    color: C.darkGreen,
    bold: true,
    align: 'center',
    valign: 'middle'
  });
});

// Center Voice Dialogue Card
s7.addShape(pptx.ShapeType.roundRect, {
  x: MARGIN.x,
  y: 2.8,
  w: MARGIN.w,
  h: 2.9,
  rectRadius: 0.2,
  fill: { color: C.cardBg },
  line: { color: C.cardBorder, width: 1.2 }
});

// Voice Tag
s7.addText('VOICE', {
  x: MARGIN.x + 0.6,
  y: 3.4,
  w: 1.2,
  h: 1.2,
  fontSize: 24,
  fontFace: F.mono,
  color: C.darkGreen,
  bold: true,
  align: 'center',
  valign: 'middle'
});

// Spoken Query & Flow
s7.addText('FARMER SPOKEN QUERY:', {
  x: MARGIN.x + 2.0,
  y: 3.2,
  w: 8.0,
  h: 0.35,
  fontSize: 12,
  fontFace: F.mono,
  color: C.textMuted,
  bold: true
});

s7.addText('“ఈరోజు నీళ్లు పెట్టాలా?” (Should I irrigate today?)', {
  x: MARGIN.x + 2.0,
  y: 3.6,
  w: 8.0,
  h: 0.6,
  fontSize: 22,
  fontFace: F.serif,
  color: C.textDark,
  bold: true
});

s7.addText('VOICE  →  UNDERSTAND  →  DECIDE', {
  x: MARGIN.x + 2.0,
  y: 4.4,
  w: 8.0,
  h: 0.45,
  fontSize: 16,
  fontFace: F.mono,
  color: C.emerald,
  bold: true
});

s7.addText('“Voice-first interaction reduces the need to navigate complex dashboards.”', {
  x: MARGIN.x,
  y: 6.0,
  w: MARGIN.w,
  h: 0.45,
  fontSize: 16,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  bold: true
});


// ==============================================================================
// SLIDE 8 — CROP HEALTH + MEMORY
// ==============================================================================
const s8 = pptx.addSlide();
s8.background = { color: C.cream };
addHeader(s8, 'Crop Health Tracking', '“Don\'t just detect. Track what changed.”');

// Left: Yesterday
s8.addShape(pptx.ShapeType.roundRect, {
  x: MARGIN.x,
  y: 2.1,
  w: 5.15,
  h: 3.6,
  rectRadius: 0.15,
  fill: { color: C.cardBg },
  line: { color: C.cardBorder, width: 1.2 }
});
s8.addText('YESTERDAY', {
  x: MARGIN.x + 0.4,
  y: 2.35,
  w: 4.35,
  h: 0.35,
  fontSize: 13,
  fontFace: F.mono,
  color: C.amber,
  bold: true
});
s8.addText('Observation: Leaf droop detected\nAI Advice: Hold irrigation 12 hours\nStatus: Mild moisture stress', {
  x: MARGIN.x + 0.4,
  y: 2.85,
  w: 4.35,
  h: 2.4,
  fontSize: 18,
  fontFace: F.serif,
  color: C.textDark,
  lineSpacingMultiple: 1.35
});

// Arrow
s8.addText('→', {
  x: 6.45,
  y: 3.4,
  w: 0.8,
  h: 0.8,
  fontSize: 32,
  color: C.darkGreen,
  align: 'center',
  valign: 'middle',
  bold: true
});

// Right: Today
s8.addShape(pptx.ShapeType.roundRect, {
  x: 7.25,
  y: 2.1,
  w: 4.83,
  h: 3.6,
  rectRadius: 0.15,
  fill: { color: C.cardBg },
  line: { color: C.emerald, width: 2 }
});
s8.addText('TODAY', {
  x: 7.65,
  y: 2.35,
  w: 4.0,
  h: 0.35,
  fontSize: 13,
  fontFace: F.mono,
  color: C.emerald,
  bold: true
});
s8.addText('Outcome: Stem elasticity restored\nRain Event: 8mm rainfall soaked plot\nStatus: Turgor recovered naturally', {
  x: 7.65,
  y: 2.85,
  w: 4.0,
  h: 2.4,
  fontSize: 18,
  fontFace: F.serif,
  color: C.textDark,
  lineSpacingMultiple: 1.35
});

// 4 Step Flow Bar
s8.addText('Observation  →  Comparison  →  Confidence  →  Next Step', {
  x: MARGIN.x,
  y: 5.95,
  w: MARGIN.w,
  h: 0.35,
  fontSize: 14,
  fontFace: F.mono,
  color: C.textMuted,
  align: 'center'
});

s8.addText('“KisanAI keeps visual context over time.”', {
  x: MARGIN.x,
  y: 6.3,
  w: MARGIN.w,
  h: 0.4,
  fontSize: 16,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  bold: true
});


// ==============================================================================
// SLIDE 9 — WHAT-IF SIMULATOR (Trade-Offs Before Acting)
// ==============================================================================
const s9 = pptx.addSlide();
s9.background = { color: C.cream };
addHeader(s9, 'What-If Simulation', '“See the trade-off before you act.”');

// Option A
s9.addShape(pptx.ShapeType.roundRect, {
  x: MARGIN.x,
  y: 2.1,
  w: 4.9,
  h: 3.8,
  rectRadius: 0.15,
  fill: { color: C.cardBg },
  line: { color: C.cardBorder, width: 1.2 }
});
s9.addText('OPTION A: IRRIGATE NOW', {
  x: MARGIN.x + 0.4,
  y: 2.4,
  w: 4.1,
  h: 0.35,
  fontSize: 13,
  fontFace: F.mono,
  color: C.textMuted,
  bold: true
});
s9.addText('Groundwater Pumping', {
  x: MARGIN.x + 0.4,
  y: 2.8,
  w: 4.1,
  h: 0.5,
  fontSize: 22,
  fontFace: F.serif,
  color: C.textDark,
  bold: true
});
s9.addText('• Cost: ₹140 power tariff\n• Water: 1,800L extracted\n• Risk: Fertilizer runoff', {
  x: MARGIN.x + 0.4,
  y: 3.6,
  w: 4.1,
  h: 2.0,
  fontSize: 18,
  fontFace: F.sans,
  color: C.textSec,
  lineSpacingMultiple: 1.35
});

// VS Badge
s9.addText('VS', {
  x: 6.25,
  y: 3.5,
  w: 1.0,
  h: 0.8,
  fontSize: 22,
  fontFace: F.mono,
  color: C.emerald,
  bold: true,
  align: 'center',
  valign: 'middle'
});

// Option B
s9.addShape(pptx.ShapeType.roundRect, {
  x: 7.35,
  y: 2.1,
  w: 4.73,
  h: 3.8,
  rectRadius: 0.15,
  fill: { color: C.cardBg },
  line: { color: C.emerald, width: 2 }
});
s9.addText('OPTION B: WAIT 12 HOURS', {
  x: 7.75,
  y: 2.4,
  w: 4.0,
  h: 0.35,
  fontSize: 13,
  fontFace: F.mono,
  color: C.emerald,
  bold: true
});
s9.addText('Wait for Evening Rain', {
  x: 7.75,
  y: 2.8,
  w: 4.0,
  h: 0.5,
  fontSize: 22,
  fontFace: F.serif,
  color: C.darkGreen,
  bold: true
});
s9.addText('• Cost: ₹0 spent (Save ₹140)\n• Water: 1,800L saved\n• Risk: 75% natural soak', {
  x: 7.75,
  y: 3.6,
  w: 4.0,
  h: 2.0,
  fontSize: 18,
  fontFace: F.sans,
  color: C.textDark,
  bold: true,
  lineSpacingMultiple: 1.35
});

s9.addText('“Change the assumptions. See the decision change.”', {
  x: MARGIN.x,
  y: 6.15,
  w: MARGIN.w,
  h: 0.4,
  fontSize: 16,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  bold: true
});


// ==============================================================================
// SLIDE 10 — MARKET DECISION WOW MOMENT (Dynamic Flip)
// ==============================================================================
const s10 = pptx.addSlide();
s10.background = { color: C.cream };
addHeader(s10, 'Decision Economics', '“KisanAI can change its recommendation when the assumptions change.”');

// Left Box
s10.addShape(pptx.ShapeType.roundRect, {
  x: MARGIN.x,
  y: 2.1,
  w: 4.9,
  h: 3.2,
  rectRadius: 0.15,
  fill: { color: C.cardBg },
  line: { color: C.emerald, width: 2 }
});
s10.addText('₹27 / kg Expected', {
  x: MARGIN.x + 0.4,
  y: 2.4,
  w: 4.1,
  h: 0.5,
  fontSize: 26,
  fontFace: F.serif,
  color: C.darkGreen,
  bold: true
});
s10.addText('↓', {
  x: MARGIN.x + 0.4,
  y: 3.0,
  w: 4.1,
  h: 0.4,
  fontSize: 24,
  color: C.darkGreen,
  bold: true
});
s10.addShape(pptx.ShapeType.roundRect, {
  x: MARGIN.x + 0.4,
  y: 3.5,
  w: 3.5,
  h: 0.6,
  rectRadius: 0.15,
  fill: { color: C.greenBg }
});
s10.addText('WAIT 3 DAYS', {
  x: MARGIN.x + 0.4,
  y: 3.5,
  w: 3.5,
  h: 0.6,
  fontSize: 15,
  fontFace: F.mono,
  color: C.darkGreen,
  bold: true,
  align: 'center',
  valign: 'middle'
});
s10.addText('+₹1,000 gain absorbs storage & shrinkage', {
  x: MARGIN.x + 0.4,
  y: 4.3,
  w: 4.1,
  h: 0.7,
  fontSize: 14,
  fontFace: F.sans,
  color: C.textSec
});

// Right Box
s10.addShape(pptx.ShapeType.roundRect, {
  x: 7.18,
  y: 2.1,
  w: 4.9,
  h: 3.2,
  rectRadius: 0.15,
  fill: { color: C.cardBg },
  line: { color: C.amber, width: 2 }
});
s10.addText('₹24 / kg Expected', {
  x: 7.58,
  y: 2.4,
  w: 4.1,
  h: 0.5,
  fontSize: 26,
  fontFace: F.serif,
  color: C.amber,
  bold: true
});
s10.addText('↓', {
  x: 7.58,
  y: 3.0,
  w: 4.1,
  h: 0.4,
  fontSize: 24,
  color: C.amber,
  bold: true
});
s10.addShape(pptx.ShapeType.roundRect, {
  x: 7.58,
  y: 3.5,
  w: 3.5,
  h: 0.6,
  rectRadius: 0.15,
  fill: { color: C.amberBg }
});
s10.addText('SELL TODAY', {
  x: 7.58,
  y: 3.5,
  w: 3.5,
  h: 0.6,
  fontSize: 15,
  fontFace: F.mono,
  color: C.amber,
  bold: true,
  align: 'center',
  valign: 'middle'
});
s10.addText('Storage costs exceed gain; selling today is safer', {
  x: 7.58,
  y: 4.3,
  w: 4.1,
  h: 0.7,
  fontSize: 14,
  fontFace: F.sans,
  color: C.textSec
});

// Center Engine Flow
s10.addText('ASSUMPTION  →  TRADE-OFF  →  RECOMMENDATION', {
  x: MARGIN.x,
  y: 5.55,
  w: MARGIN.w,
  h: 0.4,
  fontSize: 15,
  fontFace: F.mono,
  color: C.forest,
  align: 'center',
  bold: true
});

s10.addText('Demo market scenario — illustrative estimates, not live mandi prices.', {
  x: MARGIN.x,
  y: 6.05,
  w: MARGIN.w,
  h: 0.35,
  fontSize: 12,
  fontFace: F.sans,
  color: C.textMuted,
  align: 'center'
});


// ==============================================================================
// SLIDE 11 — FARM MEMORY (Connecting Decisions Over Time)
// ==============================================================================
const s11 = pptx.addSlide();
s11.background = { color: C.cream };
addHeader(s11, 'Farm Memory', '“KisanAI remembers the farm story.”');

// 5 Timeline Steps
const memSteps = [
  { num: '01', title: 'OBSERVATION', text: 'Leaf droop noticed' },
  { num: '02', title: 'DECISION', text: 'Advice: Hold pumping' },
  { num: '03', title: 'ACTION', text: 'Farmer held pumping' },
  { num: '04', title: 'FOLLOW-UP', text: '8mm rain arrived' },
  { num: '05', title: 'OUTCOME', text: 'Plant recovery logged' }
];

const memCardW = 1.95;
const memGap = 0.27;
memSteps.forEach((m, i) => {
  const x = MARGIN.x + i * (memCardW + memGap);
  s11.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.15,
    w: memCardW,
    h: 3.3,
    rectRadius: 0.15,
    fill: { color: C.cardBg },
    line: { color: C.cardBorder, width: 1.2 }
  });
  s11.addText(m.num, {
    x: x,
    y: 2.45,
    w: memCardW,
    h: 0.35,
    fontSize: 14,
    fontFace: F.mono,
    color: C.emerald,
    bold: true,
    align: 'center'
  });
  s11.addText(m.title, {
    x: x + 0.1,
    y: 2.9,
    w: memCardW - 0.2,
    h: 0.5,
    fontSize: 13,
    fontFace: F.mono,
    color: C.darkGreen,
    bold: true,
    align: 'center'
  });
  s11.addText(m.text, {
    x: x + 0.15,
    y: 3.65,
    w: memCardW - 0.3,
    h: 1.5,
    fontSize: 15,
    fontFace: F.serif,
    color: C.textDark,
    align: 'center',
    lineSpacingMultiple: 1.25
  });
});

s11.addText('“Instead of treating every question separately, KisanAI connects decisions over time.”', {
  x: MARGIN.x,
  y: 5.95,
  w: MARGIN.w,
  h: 0.5,
  fontSize: 17,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  bold: true
});


// ==============================================================================
// SLIDE 12 — FINAL / WHY KISANAI (Closing Vision)
// ==============================================================================
const s12 = pptx.addSlide();
s12.background = { color: C.forest };

if (fs.existsSync(ASSETS.farmer)) {
  s12.addImage({
    path: ASSETS.farmer,
    x: 0,
    y: 0,
    w: 13.33,
    h: 7.5,
    sizing: { type: 'cover', w: 13.33, h: 7.5 }
  });
  s12.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 7.5,
    fill: { color: C.forest, transparency: 65 }
  });
}

s12.addText('“Don\'t just give farmers answers.\nHelp them make better decisions.”', {
  x: MARGIN.x,
  y: 1.2,
  w: MARGIN.w,
  h: 1.5,
  fontSize: 36,
  fontFace: F.serif,
  color: C.white,
  align: 'center',
  lineSpacingMultiple: 1.2
});

s12.addText('KisanAI  •  Your Farm\'s AI Decision Copilot', {
  x: MARGIN.x,
  y: 3.1,
  w: MARGIN.w,
  h: 0.45,
  fontSize: 18,
  fontFace: F.mono,
  color: C.emerald,
  align: 'center',
  bold: true
});

s12.addText('“KisanAI doesn’t make the farm decision for you.\nIt helps you make the decision with better context.”', {
  x: MARGIN.x,
  y: 3.85,
  w: MARGIN.w,
  h: 1.2,
  fontSize: 22,
  fontFace: F.serif,
  color: C.softMint,
  align: 'center',
  lineSpacingMultiple: 1.3
});

s12.addText('OBSERVE  •  UNDERSTAND  •  SIMULATE  •  DECIDE  •  ACT  •  LEARN', {
  x: MARGIN.x,
  y: 5.6,
  w: MARGIN.w,
  h: 0.4,
  fontSize: 14,
  fontFace: F.mono,
  color: C.white,
  align: 'center',
  letterSpacing: 2
});

s12.addText('LIVE DEMO: http://localhost:8080/  •  HACKATHON SHOWCASE 2026', {
  x: MARGIN.x,
  y: 6.4,
  w: MARGIN.w,
  h: 0.4,
  fontSize: 12,
  fontFace: F.mono,
  color: C.emerald,
  align: 'center',
  bold: true
});

// Output path with fallback if file is currently open in PowerPoint
const primaryPath = path.join(__dirname, 'KisanAI_Hackathon_Presentation.pptx');
const secondaryPath = path.join(__dirname, 'KisanAI_Hackathon_Presentation_v2.pptx');

pptx.writeFile({ fileName: primaryPath })
  .then(fileName => {
    console.log(`Presentation generated successfully: ${fileName}`);
    try { fs.copyFileSync(primaryPath, secondaryPath); } catch (_) {}
  })
  .catch(err => {
    if (err.code === 'EBUSY') {
      console.warn(`Primary file is open/locked in PowerPoint. Writing to ${secondaryPath}...`);
      return pptx.writeFile({ fileName: secondaryPath })
        .then(fileName => {
          console.log(`Presentation generated successfully as: ${fileName}`);
        });
    }
    console.error('Error generating presentation:', err);
    process.exit(1);
  });
