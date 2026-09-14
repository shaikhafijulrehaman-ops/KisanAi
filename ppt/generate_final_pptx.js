const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

// Initialize presentation with exact 16:9 widescreen dimensions (13.333 x 7.50 inches)
const pptx = new pptxgen();
pptx.defineLayout({ name: 'WIDESCREEN_16_9', width: 13.333, height: 7.5 });
pptx.layout = 'WIDESCREEN_16_9';
pptx.author = 'KisanAI Team';
pptx.company = 'KisanAI Systems';
pptx.title = 'KisanAI — Your Farm\'s AI Decision Copilot';
pptx.subject = 'Hackathon Showcase 2026';

// Design Palette (Strictly matching KisanAI product design system)
const C = {
  forest: '0B1712',      // Deep Nocturne Forest
  emerald: '0FAF78',     // KisanAI Brand Emerald
  darkGreen: '087A59',   // Deep Botanical Green
  softMint: 'DDF8EA',    // Fresh Seafoam Mint
  cream: 'F8F7F1',       // Warm Sunlit Cream
  softBeige: 'ECE9DE',   // Soft Linen Beige
  white: 'FFFFFF',       // Pure White
  cardBg: 'FFFFFF',      // White Card Fill
  cardBorder: 'E2DFD6',  // Card Border Line
  textDark: '121A15',    // Primary Text Dark
  textSec: '3A4D42',     // Secondary Text
  textMuted: '66736D',   // Muted Labels
  red: 'DC2626',         // DO NOW Red
  redBg: 'FEE2E2',       // DO NOW Background
  amber: 'D97706',       // CONSIDER LATER Amber
  amberBg: 'FEF3C7',     // CONSIDER LATER Background
  greenBg: 'D1FAE5'      // MONITOR Background
};

const F = {
  serif: 'Constantia', // Unique, warm, chiseled agricultural editorial book-serif (replaces basic Georgia)
  sans: 'Corbel',      // Soft, humanistic sans with natural botanical curves (replaces basic Calibri)
  mono: 'Bahnschrift'  // Precision German DIN geometric typeface for telemetry & data (replaces basic Consolas)
};

// Strict Safe Area Coordinates (13.333 x 7.50 inches)
// Left: 0.70", Right: 0.70" (usable width: 11.933")
// Top: 0.50", Bottom: 0.45" (usable height: 6.55", footer at 6.75")
const SAFE = {
  x: 0.70,
  w: 11.93,
  top: 0.50,
  footerY: 6.75,
  footerH: 0.28,
  contentY: 1.90,
  contentH: 4.50
};

// Image assets
const ASSETS = {
  hero: path.join(__dirname, 'assets', 'hero_field.jpg'),
  cropBefore: path.join(__dirname, 'assets', 'crop_leaf_before.jpg'),
  cropAfter: path.join(__dirname, 'assets', 'crop_leaf_after.jpg'),
  farmer: path.join(__dirname, 'assets', 'farmer_field.jpg'),
  iconsDir: path.join(__dirname, 'assets', 'icons')
};

// Master Header & Footer Template for Light Slides
function applyMasterLight(slide, slideNumber, category, headline, subtitle = '') {
  slide.background = { color: C.cream };

  // Eyebrow / Category
  slide.addText(category.toUpperCase(), {
    x: SAFE.x,
    y: SAFE.top,
    w: SAFE.w,
    h: 0.25,
    fontSize: 11,
    fontFace: F.mono,
    color: C.darkGreen,
    bold: true,
    letterSpacing: 2
  });

  // Headline (Max 2 lines, strictly bounded)
  slide.addText(headline, {
    x: SAFE.x,
    y: 0.75,
    w: SAFE.w,
    h: subtitle ? 0.70 : 0.85,
    fontSize: 28,
    fontFace: F.serif,
    color: C.textDark,
    bold: false,
    lineSpacingMultiple: 1.1
  });

  // Optional Subtitle
  if (subtitle) {
    slide.addText(subtitle, {
      x: SAFE.x,
      y: 1.45,
      w: SAFE.w,
      h: 0.32,
      fontSize: 15,
      fontFace: F.sans,
      color: C.textSec
    });
  }

  // Footer Divider Line
  slide.addShape(pptx.ShapeType.line, {
    x: SAFE.x,
    y: 6.65,
    w: SAFE.w,
    h: 0.0,
    line: { color: C.cardBorder, width: 0.8 }
  });

  // Standard Footer Left
  slide.addText('KisanAI  •  The Explainable AI Farm Copilot', {
    x: SAFE.x,
    y: SAFE.footerY,
    w: 6.0,
    h: SAFE.footerH,
    fontSize: 10.5,
    fontFace: F.mono,
    color: C.textMuted
  });

  // Standard Footer Right
  slide.addText(`Slide ${String(slideNumber).padStart(2, '0')} of 13`, {
    x: SAFE.x + 6.0,
    y: SAFE.footerY,
    w: SAFE.w - 6.0,
    h: SAFE.footerH,
    fontSize: 10.5,
    fontFace: F.mono,
    color: C.textMuted,
    align: 'right'
  });
}

// Master Header & Footer Template for Dark Slides (Slide 1, Slide 4, Slide 12)
function applyMasterDark(slide, slideNumber, category, headline, subtitle = '') {
  slide.background = { color: C.forest };

  if (category) {
    slide.addText(category.toUpperCase(), {
      x: SAFE.x,
      y: SAFE.top,
      w: SAFE.w,
      h: 0.25,
      fontSize: 11,
      fontFace: F.mono,
      color: C.emerald,
      bold: true,
      letterSpacing: 2
    });
  }

  if (headline) {
    slide.addText(headline, {
      x: SAFE.x,
      y: 0.75,
      w: SAFE.w,
      h: subtitle ? 0.70 : 0.85,
      fontSize: 28,
      fontFace: F.serif,
      color: C.white,
      bold: false,
      lineSpacingMultiple: 1.1
    });
  }

  if (subtitle) {
    slide.addText(subtitle, {
      x: SAFE.x,
      y: 1.45,
      w: SAFE.w,
      h: 0.32,
      fontSize: 15,
      fontFace: F.sans,
      color: C.softMint
    });
  }

  // Footer Divider Line
  slide.addShape(pptx.ShapeType.line, {
    x: SAFE.x,
    y: 6.65,
    w: SAFE.w,
    h: 0.0,
    line: { color: '20352A', width: 0.8 }
  });

  slide.addText('KisanAI  •  The Explainable AI Farm Copilot', {
    x: SAFE.x,
    y: SAFE.footerY,
    w: 6.0,
    h: SAFE.footerH,
    fontSize: 10.5,
    fontFace: F.mono,
    color: '7A8D83'
  });

  slide.addText(`Slide ${String(slideNumber).padStart(2, '0')} of 13`, {
    x: SAFE.x + 6.0,
    y: SAFE.footerY,
    w: SAFE.w - 6.0,
    h: SAFE.footerH,
    fontSize: 10.5,
    fontFace: F.mono,
    color: '7A8D83',
    align: 'right'
  });
}


// ==============================================================================
// SLIDE 1 — COVER (Template A: Hero Minimal & Centered)
// ==============================================================================
const s1 = pptx.addSlide();
s1.background = { color: C.forest };

// Contained agricultural image background on right half with subtle fade
if (fs.existsSync(ASSETS.hero)) {
  s1.addImage({
    path: ASSETS.hero,
    x: 6.5,
    y: 0.50,
    w: 6.13,
    h: 6.0,
    rounding: true
  });
  // Subtle overlay shape on top of image for integration
  s1.addShape(pptx.ShapeType.rect, {
    x: 6.5,
    y: 0.50,
    w: 6.13,
    h: 6.0,
    fill: { color: C.forest, transparency: 45 },
    line: { color: C.forest, width: 0 }
  });
}

// Left content zone (completely within safe bounds)
s1.addText('KISANAI', {
  x: SAFE.x,
  y: 1.5,
  w: 6.0,
  h: 0.35,
  fontSize: 14,
  fontFace: F.mono,
  color: C.emerald,
  bold: true,
  letterSpacing: 3
});

s1.addText([
  { text: 'Know what to\n', options: { color: C.white } },
  { text: 'do next.', options: { color: C.emerald } }
], {
  x: SAFE.x,
  y: 2.0,
  w: 6.5,
  h: 1.8,
  fontSize: 48,
  fontFace: F.serif,
  bold: false,
  lineSpacingMultiple: 1.05
});

s1.addText('Your Farm\'s AI Decision Copilot', {
  x: SAFE.x,
  y: 3.9,
  w: 6.0,
  h: 0.45,
  fontSize: 22,
  fontFace: F.sans,
  color: C.white,
  bold: true
});

s1.addText('Explainable AI for practical farm decisions.', {
  x: SAFE.x,
  y: 4.45,
  w: 6.0,
  h: 0.4,
  fontSize: 16,
  fontFace: F.sans,
  color: 'A0B2A8'
});

// Footer
s1.addShape(pptx.ShapeType.line, {
  x: SAFE.x,
  y: 6.65,
  w: SAFE.w,
  h: 0.0,
  line: { color: '20352A', width: 0.8 }
});
s1.addText('Telugu  •  Hindi  •  English  •  Tamil  •  Kannada  •  Marathi', {
  x: SAFE.x,
  y: SAFE.footerY,
  w: 7.0,
  h: SAFE.footerH,
  fontSize: 11,
  fontFace: F.mono,
  color: C.emerald
});
s1.addText('Slide 01 of 12', {
  x: SAFE.x + 7.0,
  y: SAFE.footerY,
  w: SAFE.w - 7.0,
  h: SAFE.footerH,
  fontSize: 11,
  fontFace: F.mono,
  color: '7A8D83',
  align: 'right'
});


// ==============================================================================
// SLIDE 2 — THE PROBLEM (Template E: Visual Grid of 5 Decisions)
// ==============================================================================
const s2 = pptx.addSlide();
applyMasterLight(s2, 2, 'The Problem', '“Farmers face many decisions. KisanAI helps make the next one clearer.”');

// 5 Decision Cards in a single clean row
const decisions = [
  { icon: 'crop_health', title: 'Crop Health', desc: 'Blight stage, spray timing, fertilizer mix' },
  { icon: 'water', title: 'Water & Soil', desc: 'Soil tension, pump electricity, soak depth' },
  { icon: 'weather', title: 'Weather Shift', desc: 'Unpredicted rain, humidity spikes, heatwaves' },
  { icon: 'timing', title: 'Timing Dilemma', desc: 'Act now or wait 24 hours for rain?' },
  { icon: 'market', title: 'Market Timing', desc: 'Sell at gate today or hold for mandi upside?' }
];

const dCardW = 2.22;
const dCardGap = 0.20;
decisions.forEach((d, i) => {
  const x = SAFE.x + i * (dCardW + dCardGap);
  s2.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.10,
    w: dCardW,
    h: 3.20,
    rectRadius: 0.12,
    fill: { color: C.cardBg },
    line: { color: C.cardBorder, width: 1.2 }
  });
  const iconPath = path.join(ASSETS.iconsDir, `${d.icon}.png`);
  if (fs.existsSync(iconPath)) {
    s2.addImage({
      path: iconPath,
      x: x + (dCardW - 0.55) / 2,
      y: 2.30,
      w: 0.55,
      h: 0.55
    });
  }
  s2.addText(d.title, {
    x: x + 0.15,
    y: 2.98,
    w: dCardW - 0.30,
    h: 0.60,
    fontSize: 18,
    fontFace: F.serif,
    color: C.textDark,
    bold: true,
    align: 'center'
  });
  s2.addText(d.desc, {
    x: x + 0.15,
    y: 3.75,
    w: dCardW - 0.30,
    h: 1.30,
    fontSize: 14,
    fontFace: F.sans,
    color: C.textSec,
    align: 'center',
    lineSpacingMultiple: 1.25
  });
});

// Bottom Central Insight Banner
s2.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x,
  y: 5.60,
  w: SAFE.w,
  h: 0.70,
  rectRadius: 0.10,
  fill: { color: C.softBeige },
  line: { color: C.cardBorder, width: 1.0 }
});
s2.addText('“Farmers don’t need more raw data. They need help deciding what to do next.”', {
  x: SAFE.x,
  y: 5.60,
  w: SAFE.w,
  h: 0.70,
  fontSize: 16,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  valign: 'middle',
  bold: true
});


// ==============================================================================
// SLIDE 3 — OUR SOLUTION (Template C: 3 Core Pillars Funnel)
// ==============================================================================
const s3 = pptx.addSlide();
applyMasterLight(s3, 3, 'Our Solution', '“KisanAI turns complex farm signals into one clear next step.”');

// Top Signals Funnel Bar
s3.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x,
  y: 2.05,
  w: SAFE.w,
  h: 0.60,
  rectRadius: 0.08,
  fill: { color: C.forest }
});
s3.addText('FARM CONTEXT   +   CROP OBSERVATION   +   DECISION SCENARIOS   →   KISANAI', {
  x: SAFE.x,
  y: 2.05,
  w: SAFE.w,
  h: 0.60,
  fontSize: 13,
  fontFace: F.mono,
  color: C.emerald,
  bold: true,
  align: 'center',
  valign: 'middle'
});

// 3 Solution Pillar Cards
const pillars = [
  {
    tag: 'PILLAR 01',
    title: 'What To Do Today',
    desc: 'Triaged action items with explicit timing. No endless telemetry graphs—just clear next actions.',
    highlight: 'Action, not raw data.'
  },
  {
    tag: 'PILLAR 02',
    title: 'Why It Matters',
    desc: 'Transparent reasoning explaining why pumping now wastes money, or why spraying early preserves yield.',
    highlight: 'Reason, not black-box advice.'
  },
  {
    tag: 'PILLAR 03',
    title: 'What Changes It',
    desc: 'Dynamic trigger conditions: if humidity drops or rain skips, KisanAI automatically re-evaluates the plan.',
    highlight: 'Context-adaptive intelligence.'
  }
];

const pCardW = 3.80;
const pCardGap = 0.26;
pillars.forEach((p, i) => {
  const x = SAFE.x + i * (pCardW + pCardGap);
  s3.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.90,
    w: pCardW,
    h: 3.35,
    rectRadius: 0.12,
    fill: { color: C.cardBg },
    line: { color: C.cardBorder, width: 1.2 }
  });
  s3.addText(p.tag, {
    x: x + 0.30,
    y: 3.15,
    w: pCardW - 0.60,
    h: 0.30,
    fontSize: 12,
    fontFace: F.mono,
    color: C.darkGreen,
    bold: true
  });
  s3.addText(p.title, {
    x: x + 0.30,
    y: 3.50,
    w: pCardW - 0.60,
    h: 0.45,
    fontSize: 22,
    fontFace: F.serif,
    color: C.textDark,
    bold: true
  });
  s3.addText(p.desc, {
    x: x + 0.30,
    y: 4.10,
    w: pCardW - 0.60,
    h: 1.20,
    fontSize: 15,
    fontFace: F.sans,
    color: C.textSec,
    lineSpacingMultiple: 1.25
  });
  s3.addText(`“${p.highlight}”`, {
    x: x + 0.30,
    y: 5.40,
    w: pCardW - 0.60,
    h: 0.50,
    fontSize: 13.5,
    fontFace: F.serif,
    color: C.darkGreen,
    bold: true
  });
});


// ==============================================================================
// SLIDE 4 — HOW KISANAI THINKS (Template D: 6-Step Closed Loop)
// ==============================================================================
const s4 = pptx.addSlide();
applyMasterDark(s4, 4, 'Product Architecture', 'How KisanAI thinks: The continuous decision loop');

const loopSteps = [
  { num: '01', icon: 'observe', title: 'OBSERVE', desc: 'Moisture, radar, leaf photos' },
  { num: '02', icon: 'understand', title: 'UNDERSTAND', desc: 'Crop stage & soil physics' },
  { num: '03', icon: 'simulate', title: 'SIMULATE', desc: 'Water vs rain trade-offs' },
  { num: '04', icon: 'decide', title: 'DECIDE', desc: 'High-confidence priority' },
  { num: '05', icon: 'act', title: 'ACT', desc: 'Farmer executes with clarity' },
  { num: '06', icon: 'learn', title: 'LEARN', desc: 'Outcomes update farm memory' }
];

const loopCardW = 1.80;
const loopGap = 0.22;
loopSteps.forEach((st, i) => {
  const x = SAFE.x + i * (loopCardW + loopGap);
  const isDecide = st.title === 'DECIDE';
  s4.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.20,
    w: loopCardW,
    h: 3.30,
    rectRadius: 0.12,
    fill: { color: isDecide ? C.darkGreen : C.white, transparency: isDecide ? 20 : 92 },
    line: { color: isDecide ? C.emerald : '334B3E', width: isDecide ? 2 : 1.0 }
  });
  s4.addText(st.num, {
    x: x,
    y: 2.40,
    w: loopCardW,
    h: 0.35,
    fontSize: 13,
    fontFace: F.mono,
    color: C.emerald,
    bold: true,
    align: 'center'
  });
  const iconPath = path.join(ASSETS.iconsDir, `${st.icon}.png`);
  if (fs.existsSync(iconPath)) {
    s4.addImage({
      path: iconPath,
      x: x + (loopCardW - 0.52) / 2,
      y: 2.85,
      w: 0.52,
      h: 0.52
    });
  }
  s4.addText(st.title, {
    x: x + 0.10,
    y: 3.55,
    w: loopCardW - 0.20,
    h: 0.40,
    fontSize: 16,
    fontFace: F.serif,
    color: C.white,
    bold: true,
    align: 'center'
  });
  s4.addText(st.desc, {
    x: x + 0.10,
    y: 4.15,
    w: loopCardW - 0.20,
    h: 1.10,
    fontSize: 13,
    fontFace: F.sans,
    color: 'B0C4B8',
    align: 'center',
    lineSpacingMultiple: 1.2
  });
});

s4.addText('“Every decision becomes part of the farm\'s memory.”', {
  x: SAFE.x,
  y: 5.75,
  w: SAFE.w,
  h: 0.50,
  fontSize: 18,
  fontFace: F.serif,
  color: C.emerald,
  align: 'center',
  bold: true
});

// ==============================================================================
// SLIDE 5 — TODAY'S FARM PLAN (Template C: 3 Contained Priority Cards)
// ==============================================================================
const s5 = pptx.addSlide();
applyMasterLight(s5, 5, 'Daily Copilot', '“Don’t overwhelm the farmer. Give them priorities.”', 'Clear decision triage into three distinct action bands.');

const bands = [
  {
    tag: 'DO NOW',
    badgeColor: C.red,
    badgeBg: C.redBg,
    action: 'Hold Irrigation 12 Hours',
    details: 'Soil moisture is 38%. Rain radar indicates 75% evening precipitation.',
    outcome: 'Saves ₹140 power + prevents fertilizer runoff.'
  },
  {
    tag: 'CONSIDER LATER',
    badgeColor: C.amber,
    badgeBg: C.amberBg,
    action: 'Check Tomato Mandi Rates',
    details: 'Farmgate price is ₹24/kg. Wholesale mandi forecast expects ₹27/kg in 3 days.',
    outcome: 'Review tomorrow before booking transport.'
  },
  {
    tag: 'MONITOR',
    badgeColor: C.darkGreen,
    badgeBg: C.greenBg,
    action: 'Watch Leaf Recovery',
    details: 'Leaf spots dried & contained. Canopy humidity at 78% after morning dew.',
    outcome: 'Fungal stress contained. No spray needed today.'
  }
];

const bCardW = 3.80;
const bCardGap = 0.26;
bands.forEach((b, i) => {
  const x = SAFE.x + i * (bCardW + bCardGap);
  s5.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.10,
    w: bCardW,
    h: 4.10,
    rectRadius: 0.12,
    fill: { color: C.cardBg },
    line: { color: C.cardBorder, width: 1.2 }
  });

  // Top Tag Pill
  s5.addShape(pptx.ShapeType.roundRect, {
    x: x + 0.35,
    y: 2.40,
    w: 1.60,
    h: 0.38,
    rectRadius: 0.08,
    fill: { color: b.badgeBg }
  });
  s5.addText(b.tag, {
    x: x + 0.35,
    y: 2.40,
    w: 1.60,
    h: 0.38,
    fontSize: 12,
    fontFace: F.mono,
    color: b.badgeColor,
    bold: true,
    align: 'center',
    valign: 'middle'
  });

  // Action title
  s5.addText(b.action, {
    x: x + 0.35,
    y: 2.95,
    w: bCardW - 0.70,
    h: 0.70,
    fontSize: 22,
    fontFace: F.serif,
    color: C.textDark,
    bold: true,
    lineSpacingMultiple: 1.1
  });

  // Details
  s5.addText(b.details, {
    x: x + 0.35,
    y: 3.80,
    w: bCardW - 0.70,
    h: 1.20,
    fontSize: 15,
    fontFace: F.sans,
    color: C.textSec,
    lineSpacingMultiple: 1.25
  });

  // Divider
  s5.addShape(pptx.ShapeType.line, {
    x: x + 0.35,
    y: 5.15,
    w: bCardW - 0.70,
    h: 0.0,
    line: { color: C.cardBorder, width: 0.8 }
  });

  // Outcome
  s5.addText(b.outcome, {
    x: x + 0.35,
    y: 5.30,
    w: bCardW - 0.70,
    h: 0.70,
    fontSize: 13.5,
    fontFace: F.sans,
    color: C.darkGreen,
    bold: true
  });
});


// ==============================================================================
// SLIDE 6 — EXPLAINABLE AI (Template B: Recommendation + 5 Reason Rows)
// ==============================================================================
const s6 = pptx.addSlide();
applyMasterLight(s6, 6, 'Explainability', '“AI gives the recommendation. KisanAI also gives the reason.”');

// Left Recommendation Hero Card
s6.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x,
  y: 2.10,
  w: 4.40,
  h: 3.90,
  rectRadius: 0.15,
  fill: { color: C.forest }
});
s6.addText('RECOMMENDATION', {
  x: SAFE.x + 0.40,
  y: 2.50,
  w: 3.60,
  h: 0.30,
  fontSize: 12,
  fontFace: F.mono,
  color: C.emerald,
  bold: true,
  letterSpacing: 2
});
s6.addText('WAIT 12 HOURS', {
  x: SAFE.x + 0.40,
  y: 2.90,
  w: 3.60,
  h: 0.80,
  fontSize: 32,
  fontFace: F.serif,
  color: C.white,
  bold: true
});
s6.addText('Confidence: 78%   •   Uncertainty: 22%', {
  x: SAFE.x + 0.40,
  y: 3.80,
  w: 3.60,
  h: 0.40,
  fontSize: 14,
  fontFace: F.mono,
  color: C.softMint
});
s6.addText('“Farmers can understand the decision before acting on it.”', {
  x: SAFE.x + 0.40,
  y: 4.50,
  w: 3.60,
  h: 1.10,
  fontSize: 16,
  fontFace: F.serif,
  color: 'B2C6BA',
  lineSpacingMultiple: 1.2
});

// Right Reason Stack (5 Clean Contained Rows)
const reasons = [
  { label: 'WHY:', text: 'Soil moisture is stable at 38%; 75% evening rain probability.' },
  { label: 'WHY NOT:', text: 'Pumping now wastes ₹140 power and risks nutrient leaching.' },
  { label: 'CONFIDENCE:', text: '78% certainty based on regional Doppler radar.' },
  { label: 'CHANGES IF:', text: 'If humidity drops below 40%, KisanAI triggers a 45-min drip.' },
  { label: 'NEXT ACTION:', text: 'Re-check soil surface tension before sunset.' }
];

const rX = SAFE.x + 4.70;
const rW = SAFE.w - 4.70;
const rH = 0.68;
const rGap = 0.12;
reasons.forEach((r, i) => {
  const y = 2.10 + i * (rH + rGap);
  s6.addShape(pptx.ShapeType.roundRect, {
    x: rX,
    y: y,
    w: rW,
    h: rH,
    rectRadius: 0.08,
    fill: { color: C.cardBg },
    line: { color: C.cardBorder, width: 1.0 }
  });
  s6.addText(r.label, {
    x: rX + 0.25,
    y: y,
    w: 1.60,
    h: rH,
    fontSize: 12,
    fontFace: F.mono,
    color: C.darkGreen,
    bold: true,
    valign: 'middle'
  });
  s6.addText(r.text, {
    x: rX + 1.90,
    y: y,
    w: rW - 2.15,
    h: rH,
    fontSize: 14,
    fontFace: F.sans,
    color: C.textDark,
    valign: 'middle'
  });
});


// ==============================================================================
// SLIDE 7 — VOICE + LOCAL LANGUAGES (Template E: Field Voice Copilot)
// ==============================================================================
const s7 = pptx.addSlide();
applyMasterLight(s7, 7, 'Accessibility', '“Built for real field conditions: hands busy, eyes on crops.”');

// Center Voice Dialogue Card
s7.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x,
  y: 2.10,
  w: SAFE.w,
  h: 2.60,
  rectRadius: 0.14,
  fill: { color: C.cardBg },
  line: { color: C.cardBorder, width: 1.2 }
});

// Farmer Voice Row
s7.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x + 0.40,
  y: 2.35,
  w: 0.90,
  h: 0.90,
  rectRadius: 0.10,
  fill: { color: C.greenBg }
});
const micIcon = path.join(ASSETS.iconsDir, 'mic_sketch.png');
if (fs.existsSync(micIcon)) {
  s7.addImage({
    path: micIcon,
    x: SAFE.x + 0.58,
    y: 2.53,
    w: 0.54,
    h: 0.54
  });
}
s7.addText('FARMER ASKS IN TELUGU (VOICE)', {
  x: SAFE.x + 1.50,
  y: 2.35,
  w: 9.5,
  h: 0.25,
  fontSize: 11,
  fontFace: F.mono,
  color: C.darkGreen,
  bold: true
});
s7.addText('“ఈరోజు నీళ్లు పెట్టాలా?”   (Should I irrigate Field 2 today?)', {
  x: SAFE.x + 1.50,
  y: 2.65,
  w: 9.5,
  h: 0.50,
  fontSize: 22,
  fontFace: F.serif,
  color: C.textDark,
  bold: true
});

// Copilot Response Row
s7.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x + 0.40,
  y: 3.45,
  w: 0.90,
  h: 0.90,
  rectRadius: 0.10,
  fill: { color: C.forest }
});
const copilotIcon = path.join(ASSETS.iconsDir, 'copilot_sketch.png');
if (fs.existsSync(copilotIcon)) {
  s7.addImage({
    path: copilotIcon,
    x: SAFE.x + 0.58,
    y: 3.63,
    w: 0.54,
    h: 0.54
  });
}
s7.addText('KISANAI RESPONDS (NATIVE AUDIO + CLEAR EXPLANATION)', {
  x: SAFE.x + 1.50,
  y: 3.45,
  w: 9.5,
  h: 0.25,
  fontSize: 11,
  fontFace: F.mono,
  color: C.emerald,
  bold: true
});
s7.addText('“ఈ రాత్రికి వర్షం పడే అవకాశం ఉంది. 12 గంటలు వేచి చూడండి.”  (Wait 12 hours. Rain expected tonight.)', {
  x: SAFE.x + 1.50,
  y: 3.75,
  w: 9.5,
  h: 0.50,
  fontSize: 19,
  fontFace: F.serif,
  color: C.darkGreen,
  bold: true
});

// 6 Language Chips below (y = 4.90, h = 0.55)
const langs = ['Telugu', 'Hindi', 'English', 'Tamil', 'Kannada', 'Marathi'];
const chipW = 1.80;
const chipGap = 0.22;
langs.forEach((lng, i) => {
  const x = SAFE.x + i * (chipW + chipGap);
  s7.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 4.90,
    w: chipW,
    h: 0.55,
    rectRadius: 0.08,
    fill: { color: C.softBeige },
    line: { color: C.cardBorder, width: 1.0 }
  });
  s7.addText(lng, {
    x: x,
    y: 4.90,
    w: chipW,
    h: 0.55,
    fontSize: 14,
    fontFace: F.sans,
    color: C.textDark,
    bold: true,
    align: 'center',
    valign: 'middle'
  });
});

s7.addText('“Full multilingual support allows every farmer to use AI without literacy barriers.”', {
  x: SAFE.x,
  y: 5.75,
  w: SAFE.w,
  h: 0.40,
  fontSize: 15,
  fontFace: F.serif,
  color: C.textSec,
  align: 'center'
});


// ==============================================================================
// SLIDE 8 — CROP HEALTH + RECOVERY (Template B: Before/After Visual Memory)
// ==============================================================================
const s8 = pptx.addSlide();
applyMasterLight(s8, 8, 'Crop Health & Memory', '“Diagnosis is only half the story. Tracking recovery is the other half.”');

const cardColW = 5.80;

// Day 0 Card
s8.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x,
  y: 2.10,
  w: cardColW,
  h: 3.90,
  rectRadius: 0.12,
  fill: { color: C.cardBg },
  line: { color: C.cardBorder, width: 1.2 }
});
s8.addText('DAY 0 — INITIAL DIAGNOSIS', {
  x: SAFE.x + 0.35,
  y: 2.30,
  w: cardColW - 0.70,
  h: 0.28,
  fontSize: 12,
  fontFace: F.mono,
  color: C.red,
  bold: true
});
if (fs.existsSync(ASSETS.cropBefore)) {
  s8.addImage({
    path: ASSETS.cropBefore,
    x: SAFE.x + 0.35,
    y: 2.65,
    w: 2.40,
    h: 2.20,
    rounding: true
  });
}
s8.addText('Early Blight Detected', {
  x: SAFE.x + 2.95,
  y: 2.65,
  w: cardColW - 3.20,
  h: 0.40,
  fontSize: 19,
  fontFace: F.serif,
  color: C.textDark,
  bold: true
});
s8.addText('• Confidence: 84%\n• Spread Risk: Moderate\n• Trigger: High night moisture\n• Action: Copper hydroxide spray', {
  x: SAFE.x + 2.95,
  y: 3.10,
  w: cardColW - 3.20,
  h: 1.70,
  fontSize: 13.5,
  fontFace: F.sans,
  color: C.textSec,
  lineSpacingMultiple: 1.25
});
s8.addText('Logged into Farm Memory as Active Issue', {
  x: SAFE.x + 0.35,
  y: 5.25,
  w: cardColW - 0.70,
  h: 0.40,
  fontSize: 12.5,
  fontFace: F.mono,
  color: C.textMuted
});

// Day 5 Card
const rCardX = SAFE.x + 6.13;
s8.addShape(pptx.ShapeType.roundRect, {
  x: rCardX,
  y: 2.10,
  w: cardColW,
  h: 3.90,
  rectRadius: 0.12,
  fill: { color: C.cardBg },
  line: { color: C.emerald, width: 2.0 }
});
s8.addText('DAY 5 — RECOVERY VERIFIED', {
  x: rCardX + 0.35,
  y: 2.30,
  w: cardColW - 0.70,
  h: 0.28,
  fontSize: 12,
  fontFace: F.mono,
  color: C.darkGreen,
  bold: true
});
if (fs.existsSync(ASSETS.cropAfter)) {
  s8.addImage({
    path: ASSETS.cropAfter,
    x: rCardX + 0.35,
    y: 2.65,
    w: 2.40,
    h: 2.20,
    rounding: true
  });
}
s8.addText('Lesion Arrested & Healing', {
  x: rCardX + 2.95,
  y: 2.65,
  w: cardColW - 3.20,
  h: 0.40,
  fontSize: 19,
  fontFace: F.serif,
  color: C.darkGreen,
  bold: true
});
s8.addText('• Leaf Health: 92% normal\n• Intervention: Succeeded\n• Next Step: Continue weekly scouting\n• Outcome: Yield preserved', {
  x: rCardX + 2.95,
  y: 3.10,
  w: cardColW - 3.20,
  h: 1.70,
  fontSize: 13.5,
  fontFace: F.sans,
  color: C.textDark,
  lineSpacingMultiple: 1.25
});
s8.addText('Outcome Verified & Fed Back to AI Learning', {
  x: rCardX + 0.35,
  y: 5.25,
  w: cardColW - 0.70,
  h: 0.40,
  fontSize: 12.5,
  fontFace: F.mono,
  color: C.emerald,
  bold: true
});


// ==============================================================================
// SLIDE 9 — WHAT-IF SIMULATOR (Template B: Side-by-Side Scenario Trade-Offs)
// ==============================================================================
const s9 = pptx.addSlide();
applyMasterLight(s9, 9, 'What-If Simulation', '“See the trade-off before you spend money or water.”');

const simCardW = 5.20;

// Option A: Irrigate Now
s9.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x,
  y: 2.10,
  w: simCardW,
  h: 3.70,
  rectRadius: 0.12,
  fill: { color: C.cardBg },
  line: { color: C.cardBorder, width: 1.2 }
});
s9.addText('OPTION A', {
  x: SAFE.x + 0.40,
  y: 2.35,
  w: simCardW - 0.80,
  h: 0.28,
  fontSize: 12,
  fontFace: F.mono,
  color: C.textMuted,
  bold: true
});
s9.addText('Pump Groundwater Now', {
  x: SAFE.x + 0.40,
  y: 2.68,
  w: simCardW - 0.80,
  h: 0.45,
  fontSize: 22,
  fontFace: F.serif,
  color: C.textDark,
  bold: true
});
s9.addText('• Power Cost: ₹140 electricity tariff\n• Water Extracted: 1,800 Liters\n• Nitrogen Risk: High risk of leaching if it rains\n• Labor Effort: 45 minutes motor supervision', {
  x: SAFE.x + 0.40,
  y: 3.30,
  w: simCardW - 0.80,
  h: 1.80,
  fontSize: 15,
  fontFace: F.sans,
  color: C.textSec,
  lineSpacingMultiple: 1.3
});
s9.addText('Result: Unnecessary expenditure', {
  x: SAFE.x + 0.40,
  y: 5.15,
  w: simCardW - 0.80,
  h: 0.40,
  fontSize: 14,
  fontFace: F.mono,
  color: C.red,
  bold: true
});

// VS Badge
s9.addText('VS', {
  x: SAFE.x + simCardW,
  y: 3.40,
  w: 1.53,
  h: 0.60,
  fontSize: 22,
  fontFace: F.mono,
  color: C.emerald,
  bold: true,
  align: 'center',
  valign: 'middle'
});

// Option B: Wait 12 Hours
const simRightX = SAFE.x + simCardW + 1.53;
s9.addShape(pptx.ShapeType.roundRect, {
  x: simRightX,
  y: 2.10,
  w: simCardW,
  h: 3.70,
  rectRadius: 0.12,
  fill: { color: C.cardBg },
  line: { color: C.emerald, width: 2.0 }
});
s9.addText('OPTION B (RECOMMENDED)', {
  x: simRightX + 0.40,
  y: 2.35,
  w: simCardW - 0.80,
  h: 0.28,
  fontSize: 12,
  fontFace: F.mono,
  color: C.darkGreen,
  bold: true
});
s9.addText('Wait 12 Hours for Rain', {
  x: simRightX + 0.40,
  y: 2.68,
  w: simCardW - 0.80,
  h: 0.45,
  fontSize: 22,
  fontFace: F.serif,
  color: C.darkGreen,
  bold: true
});
s9.addText('• Power Cost: ₹0 spent (Save ₹140)\n• Water Saved: 1,800 Liters conserved\n• Rain Probability: 75% evening natural soak\n• Labor Effort: Zero time required', {
  x: simRightX + 0.40,
  y: 3.30,
  w: simRightX - 0.80,
  h: 1.80,
  fontSize: 15,
  fontFace: F.sans,
  color: C.textDark,
  bold: true,
  lineSpacingMultiple: 1.3
});
s9.addText('Result: Optimal decision for farm wallet & soil', {
  x: simRightX + 0.40,
  y: 5.15,
  w: simCardW - 0.80,
  h: 0.40,
  fontSize: 14,
  fontFace: F.mono,
  color: C.darkGreen,
  bold: true
});

s9.addText('“Simulate decisions to preserve farm capital and soil health.”', {
  x: SAFE.x,
  y: 6.05,
  w: SAFE.w,
  h: 0.40,
  fontSize: 16,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  bold: true
});


// ==============================================================================
// SLIDE 10 — MARKET DECISION ECONOMICS (SPECIAL REDESIGN FIX)
// ==============================================================================
const s10 = pptx.addSlide();
applyMasterLight(s10, 10, 'Decision Economics', '“When assumptions change, the recommendation can change.”');

const mCardW = 5.75;
const mCardH = 2.90;

// Left Box: Wait 3 Days
s10.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x,
  y: 2.10,
  w: mCardW,
  h: mCardH,
  rectRadius: 0.12,
  fill: { color: C.cardBg },
  line: { color: C.emerald, width: 2.0 }
});
s10.addText('₹27 / kg Expected', {
  x: SAFE.x + 0.40,
  y: 2.30,
  w: mCardW - 0.80,
  h: 0.50,
  fontSize: 26,
  fontFace: F.serif,
  color: C.darkGreen,
  bold: true
});
s10.addText('↓', {
  x: SAFE.x + 0.40,
  y: 2.85,
  w: mCardW - 0.80,
  h: 0.35,
  fontSize: 22,
  color: C.darkGreen,
  bold: true
});
s10.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x + 0.40,
  y: 3.25,
  w: 2.80,
  h: 0.50,
  rectRadius: 0.08,
  fill: { color: C.greenBg }
});
s10.addText('WAIT 3 DAYS', {
  x: SAFE.x + 0.40,
  y: 3.25,
  w: 2.80,
  h: 0.50,
  fontSize: 14,
  fontFace: F.mono,
  color: C.darkGreen,
  bold: true,
  align: 'center',
  valign: 'middle'
});
s10.addText('Potential upside: +₹1,000 net gain easily absorbs ₹420 storage & shrinkage costs.', {
  x: SAFE.x + 0.40,
  y: 3.90,
  w: mCardW - 0.80,
  h: 0.85,
  fontSize: 14.5,
  fontFace: F.sans,
  color: C.textSec,
  lineSpacingMultiple: 1.25
});

// Right Box: Sell Today
const mRightX = SAFE.x + mCardW + 0.43;
s10.addShape(pptx.ShapeType.roundRect, {
  x: mRightX,
  y: 2.10,
  w: mCardW,
  h: mCardH,
  rectRadius: 0.12,
  fill: { color: C.cardBg },
  line: { color: C.amber, width: 2.0 }
});
s10.addText('₹24 / kg Expected', {
  x: mRightX + 0.40,
  y: 2.30,
  w: mCardW - 0.80,
  h: 0.50,
  fontSize: 26,
  fontFace: F.serif,
  color: C.amber,
  bold: true
});
s10.addText('↓', {
  x: mRightX + 0.40,
  y: 2.85,
  w: mCardW - 0.80,
  h: 0.35,
  fontSize: 22,
  color: C.amber,
  bold: true
});
s10.addShape(pptx.ShapeType.roundRect, {
  x: mRightX + 0.40,
  y: 3.25,
  w: 2.80,
  h: 0.50,
  rectRadius: 0.08,
  fill: { color: C.amberBg }
});
s10.addText('SELL TODAY', {
  x: mRightX + 0.40,
  y: 3.25,
  w: 2.80,
  h: 0.50,
  fontSize: 14,
  fontFace: F.mono,
  color: C.amber,
  bold: true,
  align: 'center',
  valign: 'middle'
});
s10.addText('Lower risk: Price upside eliminated; storage costs make waiting economically unviable.', {
  x: mRightX + 0.40,
  y: 3.90,
  w: mCardW - 0.80,
  h: 0.85,
  fontSize: 14.5,
  fontFace: F.sans,
  color: C.textSec,
  lineSpacingMultiple: 1.25
});

// Center Engine Flow below cards (y = 5.25", completely inside slide!)
s10.addText('ASSUMPTION   →   TRADE-OFF   →   RECOMMENDATION', {
  x: SAFE.x,
  y: 5.25,
  w: SAFE.w,
  h: 0.40,
  fontSize: 15,
  fontFace: F.mono,
  color: C.forest,
  align: 'center',
  bold: true
});

// Disclaimer (y = 5.80", completely inside slide!)
s10.addText('Demo market scenario — illustrative estimates, not live mandi prices.', {
  x: SAFE.x,
  y: 5.80,
  w: SAFE.w,
  h: 0.35,
  fontSize: 12.5,
  fontFace: F.sans,
  color: C.textMuted,
  align: 'center'
});


// ==============================================================================
// SLIDE 11 — PERMISSION-BASED FARMER MARKETPLACE (Template D: 4-Stage Ecosystem)
// ==============================================================================
const s11 = pptx.addSlide();
applyMasterLight(s11, 11, 'Farmer Marketplace', '“Produce is never auto-listed. The farmer decides.”');

const mktStages = [
  {
    num: '01',
    title: 'HARVEST READINESS',
    subtitle: 'OPTIONAL PROMPT',
    text: 'AI detects harvest stage (86% confidence). An optional selling opportunity appears in My Farm. Zero obligation to sell.'
  },
  {
    num: '02',
    title: 'EXPLICIT PERMISSION',
    subtitle: 'MANDATORY CONSENT',
    text: 'Farmer sets custom price (₹24/kg) and batch size. Must check mandatory permission box before anything is published.'
  },
  {
    num: '03',
    title: 'FARM STORE CATALOG',
    subtitle: 'DIRECT CONSUMER',
    text: 'Produce listed with "Farm Fresh / Farmer Listed" badge. Farmer phone and GPS stay 100% confidential.'
  },
  {
    num: '04',
    title: 'PURCHASE & SYNC',
    subtitle: 'INSTANT LEDGER LOG',
    text: 'Customer orders direct batch; stock decrements instantly. Transaction is recorded directly into Farm Memory.'
  }
];

const mktW = 2.80;
const mktGap = 0.24;
mktStages.forEach((st, i) => {
  const x = SAFE.x + i * (mktW + mktGap);
  s11.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.10,
    w: mktW,
    h: 3.40,
    rectRadius: 0.12,
    fill: { color: C.cardBg },
    line: { color: i === 1 ? C.emerald : C.cardBorder, width: i === 1 ? 2.0 : 1.2 }
  });
  
  // Step Number Tag
  s11.addShape(pptx.ShapeType.roundRect, {
    x: x + 0.20,
    y: 2.30,
    w: 0.60,
    h: 0.32,
    rectRadius: 0.06,
    fill: { color: i === 1 ? C.emerald : C.softMint }
  });
  s11.addText(st.num, {
    x: x + 0.20,
    y: 2.30,
    w: 0.60,
    h: 0.32,
    fontSize: 12,
    fontFace: F.mono,
    color: i === 1 ? C.white : C.darkGreen,
    bold: true,
    align: 'center',
    valign: 'middle'
  });

  // Stage Subtitle
  s11.addText(st.subtitle, {
    x: x + 0.88,
    y: 2.32,
    w: mktW - 1.05,
    h: 0.30,
    fontSize: 10,
    fontFace: F.mono,
    color: i === 1 ? C.emerald : C.textMuted,
    bold: true
  });

  // Title
  s11.addText(st.title, {
    x: x + 0.20,
    y: 2.80,
    w: mktW - 0.40,
    h: 0.55,
    fontSize: 16,
    fontFace: F.serif,
    color: C.textDark,
    bold: true
  });

  // Divider
  s11.addShape(pptx.ShapeType.line, {
    x: x + 0.20,
    y: 3.45,
    w: mktW - 0.40,
    h: 0.0,
    line: { color: C.cardBorder, width: 0.8 }
  });

  // Description
  s11.addText(st.text, {
    x: x + 0.20,
    y: 3.60,
    w: mktW - 0.40,
    h: 1.70,
    fontSize: 13.5,
    fontFace: F.sans,
    color: C.textSec,
    lineSpacingMultiple: 1.22
  });
});

// Bottom Callout Strip
s11.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x,
  y: 5.75,
  w: SAFE.w,
  h: 0.65,
  rectRadius: 0.08,
  fill: { color: C.softMint },
  line: { color: C.emerald, width: 1.0 }
});
s11.addText('“Transparent Labeling: Healthy crop ≠ automatic organic claim. Verified harvest readiness + explicit farmer permission = fair consumer trust.”', {
  x: SAFE.x + 0.30,
  y: 5.75,
  w: SAFE.w - 0.60,
  h: 0.65,
  fontSize: 14,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  valign: 'middle',
  bold: true
});


// ==============================================================================
// SLIDE 12 — FARM MEMORY (Template D: 5-Step Continuous Timeline)
// ==============================================================================
const s12 = pptx.addSlide();
applyMasterLight(s12, 12, 'Farm Memory', '“Every decision becomes part of the farm’s memory.”');

const memSteps = [
  { num: '01', title: 'OBSERVATION', text: 'Leaf yellowing noticed on Day 12' },
  { num: '02', title: 'DECISION', text: 'Chose bio-fertilizer over urea' },
  { num: '03', title: 'ACTION', text: 'Applied 150ml/acre with drip' },
  { num: '04', title: 'FOLLOW-UP', text: 'Copilot checked field 4 days later' },
  { num: '05', title: 'OUTCOME', text: 'Nitrogen restored; yield protected' }
];

const memW = 2.20;
const memGap = 0.23;
memSteps.forEach((st, i) => {
  const x = SAFE.x + i * (memW + memGap);
  s12.addShape(pptx.ShapeType.roundRect, {
    x: x,
    y: 2.20,
    w: memW,
    h: 3.30,
    rectRadius: 0.12,
    fill: { color: C.cardBg },
    line: { color: C.cardBorder, width: 1.2 }
  });
  s12.addText(st.num, {
    x: x,
    y: 2.45,
    w: memW,
    h: 0.35,
    fontSize: 13,
    fontFace: F.mono,
    color: C.darkGreen,
    bold: true,
    align: 'center'
  });
  s12.addText(st.title, {
    x: x + 0.15,
    y: 2.95,
    w: memW - 0.30,
    h: 0.50,
    fontSize: 16,
    fontFace: F.serif,
    color: C.textDark,
    bold: true,
    align: 'center'
  });
  s12.addText(st.text, {
    x: x + 0.15,
    y: 3.65,
    w: memW - 0.30,
    h: 1.50,
    fontSize: 14,
    fontFace: F.sans,
    color: C.textSec,
    align: 'center',
    lineSpacingMultiple: 1.25
  });
});

s12.addText('“Decisions aren’t lost. They build the farm’s continuous intelligence over time.”', {
  x: SAFE.x,
  y: 5.80,
  w: SAFE.w,
  h: 0.40,
  fontSize: 17,
  fontFace: F.serif,
  color: C.darkGreen,
  align: 'center',
  bold: true
});


// ==============================================================================
// SLIDE 13 — FINAL / WHY KISANAI (Template F: Big Statement & Closing)
// ==============================================================================
const s13 = pptx.addSlide();
s13.background = { color: C.forest };

// Contained agricultural imagery
if (fs.existsSync(ASSETS.farmer)) {
  s13.addImage({
    path: ASSETS.farmer,
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    rounding: false
  });
  // Full-bleed dark tint for text contrast
  s13.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: C.forest, transparency: 30 }
  });
}

// Center Big Statement
s13.addText('“Don’t just give farmers answers.\nHelp them make better decisions.”', {
  x: SAFE.x,
  y: 1.80,
  w: SAFE.w,
  h: 1.80,
  fontSize: 40,
  fontFace: F.serif,
  color: C.white,
  align: 'center',
  bold: false,
  lineSpacingMultiple: 1.15
});

s13.addText('KisanAI   •   Your Farm’s AI Decision Copilot', {
  x: SAFE.x,
  y: 3.85,
  w: SAFE.w,
  h: 0.40,
  fontSize: 18,
  fontFace: F.mono,
  color: C.emerald,
  align: 'center',
  bold: true,
  letterSpacing: 2
});

s13.addText('“KisanAI doesn’t make the farm decision for you.\nIt helps you make the decision with better context.”', {
  x: SAFE.x,
  y: 4.55,
  w: SAFE.w,
  h: 1.10,
  fontSize: 22,
  fontFace: F.serif,
  color: C.softMint,
  align: 'center',
  lineSpacingMultiple: 1.25
});

// Footer
s13.addShape(pptx.ShapeType.line, {
  x: SAFE.x,
  y: 6.65,
  w: SAFE.w,
  h: 0.0,
  line: { color: '20352A', width: 0.8 }
});
s13.addText('KisanAI  •  Built for farmers. Designed for decisions.', {
  x: SAFE.x,
  y: SAFE.footerY,
  w: 6.0,
  h: SAFE.footerH,
  fontSize: 10.5,
  fontFace: F.mono,
  color: '7A8D83'
});
s13.addText('Slide 13 of 13', {
  x: SAFE.x + 6.0,
  y: SAFE.footerY,
  w: SAFE.w - 6.0,
  h: SAFE.footerH,
  fontSize: 10.5,
  fontFace: F.mono,
  color: '7A8D83',
  align: 'right'
});


// ==============================================================================
// SAVE PRESENTATION FILES
// ==============================================================================
const marketplaceFile = path.join(__dirname, 'KisanAI_Hackathon_Presentation_Marketplace.pptx');
const targetFile = path.join(__dirname, 'KisanAI_Hackathon_Presentation_Sketch.pptx');
const finalFile = path.join(__dirname, 'KisanAI_Hackathon_Presentation_Final.pptx');
const mainFile = path.join(__dirname, 'KisanAI_Hackathon_Presentation.pptx');

console.log('Writing PowerPoint presentation...');
pptx.writeFile({ fileName: marketplaceFile })
  .then(() => {
    console.log(`✓ Presentation created: ${marketplaceFile}`);
    
    // Attempt copying to other targets
    [targetFile, finalFile, mainFile].forEach((dest) => {
      try {
        fs.copyFileSync(marketplaceFile, dest);
        console.log(`✓ Synchronized to: ${path.basename(dest)}`);
      } catch (e) {
        console.log(`Note: ${path.basename(dest)} is currently open or locked. Saved to ${path.basename(marketplaceFile)}.`);
      }
    });
  })
  .catch(err => {
    console.error('Error generating presentation:', err);
  });
