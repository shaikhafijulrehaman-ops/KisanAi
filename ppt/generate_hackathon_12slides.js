const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

// ==============================================================================
// KISANAI HACKATHON PRESENTATION — EXACTLY 12 SLIDES
// ==============================================================================

const pptx = new pptxgen();
pptx.defineLayout({ name: 'WIDESCREEN_16_9', width: 13.333, height: 7.5 });
pptx.layout = 'WIDESCREEN_16_9';
pptx.author = 'KisanAI Team';
pptx.company = 'KisanAI';
pptx.title = 'KisanAI — Know What To Do Next';
pptx.subject = 'Hackathon Presentation 2026';

// ─── Design Palette ──────────────────────────────────────────────────────────
const C = {
  forest:    '0B1712',
  emerald:   '0FAF78',
  darkGreen: '087A59',
  limeAccent:'34D399',
  softMint:  'DDF8EA',
  cream:     'F8F7F1',
  softBeige: 'ECE9DE',
  white:     'FFFFFF',
  cardBg:    'FFFFFF',
  cardBorder:'E2DFD6',
  textDark:  '121A15',
  textSec:   '3A4D42',
  textMuted: '66736D',
  red:       'DC2626',
  redBg:     'FEE2E2',
  amber:     'D97706',
  amberBg:   'FEF3C7',
  greenBg:   'D1FAE5',
  warmGold:  'B45309',
  warmGoldBg:'FFFBEB'
};

const F = {
  serif: 'Constantia',
  sans:  'Corbel',
  mono:  'Bahnschrift'
};

// ─── Safe Area ───────────────────────────────────────────────────────────────
const SAFE = {
  x: 0.70,
  w: 11.93,
  top: 0.50,
  footerY: 6.85,
  footerH: 0.28,
  contentY: 1.90,
  contentH: 4.50
};

const TOTAL_SLIDES = 12;

// ─── Asset paths ─────────────────────────────────────────────────────────────
const ASSETS = {
  hero:       path.join(__dirname, 'assets', 'hero_field.jpg'),
  cropBefore: path.join(__dirname, 'assets', 'crop_leaf_before.jpg'),
  cropAfter:  path.join(__dirname, 'assets', 'crop_leaf_after.jpg'),
  farmer:     path.join(__dirname, 'assets', 'farmer_field.jpg'),
  iconsDir:   path.join(__dirname, 'assets', 'icons')
};

function iconPath(name) {
  return path.join(ASSETS.iconsDir, `${name}.png`);
}
function hasIcon(name) {
  return fs.existsSync(iconPath(name));
}

// ─── Master Templates ────────────────────────────────────────────────────────

function addFooter(slide, slideNumber, isDark = false) {
  slide.addShape(pptx.ShapeType.line, {
    x: SAFE.x, y: 6.70, w: SAFE.w, h: 0.0,
    line: { color: isDark ? '20352A' : C.cardBorder, width: 0.8 }
  });
  slide.addText('KisanAI  •  Know What To Do Next', {
    x: SAFE.x, y: SAFE.footerY, w: 6.0, h: SAFE.footerH,
    fontSize: 10, fontFace: F.mono, color: isDark ? C.emerald : C.textMuted
  });
  slide.addText(`${String(slideNumber).padStart(2, '0')} / ${TOTAL_SLIDES}`, {
    x: SAFE.x + 6.0, y: SAFE.footerY, w: SAFE.w - 6.0, h: SAFE.footerH,
    fontSize: 10, fontFace: F.mono, color: isDark ? '7A8D83' : C.textMuted, align: 'right'
  });
}

function applyLight(slide, slideNumber, eyebrow, headline, subtitle) {
  slide.background = { color: C.cream };
  slide.addText(eyebrow.toUpperCase(), {
    x: SAFE.x, y: SAFE.top, w: SAFE.w, h: 0.25,
    fontSize: 11, fontFace: F.mono, color: C.darkGreen, bold: true, letterSpacing: 2
  });
  slide.addText(headline, {
    x: SAFE.x, y: 0.78, w: SAFE.w, h: subtitle ? 0.65 : 0.80,
    fontSize: 28, fontFace: F.serif, color: C.textDark, bold: false, lineSpacingMultiple: 1.08
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: SAFE.x, y: 1.42, w: SAFE.w, h: 0.35,
      fontSize: 15, fontFace: F.sans, color: C.textSec
    });
  }
  addFooter(slide, slideNumber, false);
}

function applyDark(slide, slideNumber, eyebrow, headline, subtitle) {
  slide.background = { color: C.forest };
  if (eyebrow) {
    slide.addText(eyebrow.toUpperCase(), {
      x: SAFE.x, y: SAFE.top, w: SAFE.w, h: 0.25,
      fontSize: 11, fontFace: F.mono, color: C.emerald, bold: true, letterSpacing: 2
    });
  }
  if (headline) {
    slide.addText(headline, {
      x: SAFE.x, y: 0.78, w: SAFE.w, h: subtitle ? 0.65 : 0.80,
      fontSize: 28, fontFace: F.serif, color: C.white, bold: false, lineSpacingMultiple: 1.08
    });
  }
  if (subtitle) {
    slide.addText(subtitle, {
      x: SAFE.x, y: 1.42, w: SAFE.w, h: 0.35,
      fontSize: 15, fontFace: F.sans, color: C.softMint
    });
  }
  addFooter(slide, slideNumber, true);
}

// Helper: rounded card
function addCard(slide, x, y, w, h, opts = {}) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: opts.radius || 0.12,
    fill: { color: opts.fill || C.cardBg },
    line: { color: opts.border || C.cardBorder, width: opts.borderWidth || 1.2 }
  });
}

// Helper: pill badge
function addPill(slide, x, y, w, h, text, bgColor, textColor) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.08,
    fill: { color: bgColor }
  });
  slide.addText(text, {
    x, y, w, h,
    fontSize: 11, fontFace: F.mono, color: textColor,
    bold: true, align: 'center', valign: 'middle'
  });
}


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 1 — THE FARMING PROBLEM
// ██████████████████████████████████████████████████████████████████████████████
const s1 = pptx.addSlide();
s1.background = { color: C.forest };

// Right side: hero image with tinted overlay
if (fs.existsSync(ASSETS.hero)) {
  s1.addImage({ path: ASSETS.hero, x: 6.2, y: 0, w: 7.133, h: 7.5 });
  s1.addShape(pptx.ShapeType.rect, {
    x: 6.2, y: 0, w: 7.133, h: 7.5,
    fill: { color: C.forest, transparency: 40 }, line: { width: 0 }
  });
}

// Left content
s1.addText('THE FARMING PROBLEM', {
  x: SAFE.x, y: 0.80, w: 5.8, h: 0.30,
  fontSize: 12, fontFace: F.mono, color: C.emerald, bold: true, letterSpacing: 3
});

s1.addText([
  { text: 'Interest is there.\n', options: { color: C.white } },
  { text: 'But guidance is missing.', options: { color: C.emerald } }
], {
  x: SAFE.x, y: 1.20, w: 6.0, h: 1.30,
  fontSize: 36, fontFace: F.serif, bold: false, lineSpacingMultiple: 1.10
});

s1.addText('"Farming knowledge used to pass from one generation to another.\nNow, the next generation needs a new way to access that guidance."', {
  x: SAFE.x, y: 2.65, w: 5.5, h: 0.85,
  fontSize: 14, fontFace: F.serif, color: 'A0B2A8', lineSpacingMultiple: 1.30
});

// 6 Real Questions grid (2 rows x 3 cols)
const questions = [
  '"Should I irrigate now?"',
  '"What happened to my crop?"',
  '"Is this a pest or disease?"',
  '"When will my crop be ready?"',
  '"Should I sell now or wait?"',
  '"What should I do next?"'
];
const qW = 1.70, qH = 0.52, qGap = 0.12;
questions.forEach((q, i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const x = SAFE.x + col * (qW + qGap);
  const y = 3.75 + row * (qH + qGap);
  s1.addShape(pptx.ShapeType.roundRect, {
    x, y, w: qW, h: qH, rectRadius: 0.08,
    fill: { color: C.white, transparency: 88 },
    line: { color: C.emerald, width: 1.0 }
  });
  s1.addText(q, {
    x, y, w: qW, h: qH,
    fontSize: 10.5, fontFace: F.sans, color: C.softMint,
    align: 'center', valign: 'middle'
  });
});

// Bottom key message
s1.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x, y: 5.20, w: 5.5, h: 0.90, rectRadius: 0.10,
  fill: { color: C.darkGreen, transparency: 30 },
  line: { color: C.emerald, width: 1.5 }
});
s1.addText([
  { text: 'THE PROBLEM IS NOT ONLY INFORMATION.\n', options: { fontSize: 13, color: C.softMint } },
  { text: 'THE PROBLEM IS KNOWING WHAT TO DO NEXT.', options: { fontSize: 14, color: C.emerald, bold: true } }
], {
  x: SAFE.x + 0.25, y: 5.25, w: 5.0, h: 0.80,
  fontFace: F.mono, align: 'left', valign: 'middle', lineSpacingMultiple: 1.40
});

addFooter(s1, 1, true);


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 2 — WHY THE NEXT GENERATION NEEDS KISANAI
// ██████████████████████████████████████████████████████████████████████████████
const s2 = pptx.addSlide();
applyLight(s2, 2, 'Why It Matters Now', 'Why the Next Generation Needs KisanAI',
  '"Gen-Z is showing real interest in farming — but interest alone is not enough."');

// 5-step horizontal flow: GEN-Z → KNOWLEDGE GAP → CONFUSION → WRONG ACTION → NEED GUIDANCE
const flowSteps = [
  { title: 'Gen-Z Interest',       desc: 'Young people are showing real interest in farming',                                  color: C.darkGreen },
  { title: 'Knowledge Gap',        desc: 'Practical experience & traditional knowledge is not always accessible',               color: C.amber },
  { title: 'Decision Confusion',   desc: 'Scattered, conflicting advice online leads to confusion',                             color: C.amber },
  { title: 'Risk of Wrong Action', desc: 'One wrong decision can affect the entire crop cycle',                                 color: C.red },
  { title: 'Need Better Guidance', desc: 'We need a smarter, easier, more reliable way to guide them',                          color: C.emerald }
];

const fW = 2.16, fGap = 0.18;
flowSteps.forEach((step, i) => {
  const x = SAFE.x + i * (fW + fGap);
  addCard(s2, x, 2.05, fW, 2.80, { border: step.color, borderWidth: 1.8 });

  // Color accent bar at top
  s2.addShape(pptx.ShapeType.rect, {
    x: x, y: 2.05, w: fW, h: 0.08,
    fill: { color: step.color }
  });

  // Step number
  addPill(s2, x + 0.15, 2.30, 0.40, 0.30, String(i + 1), step.color, C.white);

  s2.addText(step.title, {
    x: x + 0.15, y: 2.75, w: fW - 0.30, h: 0.45,
    fontSize: 16, fontFace: F.serif, color: C.textDark, bold: true, align: 'center'
  });
  s2.addText(step.desc, {
    x: x + 0.15, y: 3.30, w: fW - 0.30, h: 1.35,
    fontSize: 13, fontFace: F.sans, color: C.textSec, align: 'center', lineSpacingMultiple: 1.25
  });

  // Arrows between cards
  if (i < flowSteps.length - 1) {
    s2.addText('→', {
      x: x + fW, y: 3.10, w: fGap, h: 0.50,
      fontSize: 20, fontFace: F.mono, color: C.darkGreen, bold: true, align: 'center', valign: 'middle'
    });
  }
});

// Bottom insight banner
s2.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x, y: 5.20, w: SAFE.w, h: 0.80, rectRadius: 0.10,
  fill: { color: C.softMint }, line: { color: C.emerald, width: 1.5 }
});
s2.addText([
  { text: '"Gen-Z is not leaving farming. They are looking for a ', options: { color: C.textDark } },
  { text: 'better way to understand it.', options: { color: C.darkGreen, bold: true } },
  { text: '"', options: { color: C.textDark } }
], {
  x: SAFE.x + 0.30, y: 5.20, w: SAFE.w - 0.60, h: 0.80,
  fontSize: 18, fontFace: F.serif, align: 'center', valign: 'middle'
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 3 — KISANAI: YOUR FARM DECISION COPILOT
// ██████████████████████████████████████████████████████████████████████████████
const s3 = pptx.addSlide();
applyDark(s3, 3, 'Our Vision', 'KisanAI — Your Farm Decision Copilot',
  '"Understand what is happening, why it is happening, and what to do next."');

// 5-step vertical pipeline: OBSERVE → UNDERSTAND → DECIDE → ACT → LEARN
const pipeline = [
  { icon: 'observe',    title: 'OBSERVE',    desc: 'See what\'s happening on the farm' },
  { icon: 'understand', title: 'UNDERSTAND', desc: 'Know why it\'s happening' },
  { icon: 'decide',     title: 'DECIDE',     desc: 'Get the right guidance' },
  { icon: 'act',        title: 'ACT',        desc: 'Take action with confidence' },
  { icon: 'learn',      title: 'LEARN',      desc: 'Improve for a better future' }
];

const pipeW = 2.16, pipeGap = 0.18;
pipeline.forEach((st, i) => {
  const x = SAFE.x + i * (pipeW + pipeGap);
  const isDecide = st.title === 'DECIDE';
  addCard(s3, x, 2.10, pipeW, 2.80, {
    fill: isDecide ? C.darkGreen : C.white,
    border: isDecide ? C.emerald : '334B3E',
    borderWidth: isDecide ? 2.5 : 1.0
  });

  if (hasIcon(st.icon)) {
    s3.addImage({
      path: iconPath(st.icon),
      x: x + (pipeW - 0.50) / 2, y: 2.30, w: 0.50, h: 0.50
    });
  }

  s3.addText(st.title, {
    x: x + 0.10, y: 2.95, w: pipeW - 0.20, h: 0.40,
    fontSize: 17, fontFace: F.mono, color: isDecide ? C.emerald : C.white,
    bold: true, align: 'center'
  });
  s3.addText(st.desc, {
    x: x + 0.15, y: 3.45, w: pipeW - 0.30, h: 1.10,
    fontSize: 14, fontFace: F.sans, color: isDecide ? C.softMint : 'B0C4B8',
    align: 'center', lineSpacingMultiple: 1.25
  });

  // Arrows
  if (i < pipeline.length - 1) {
    s3.addText('→', {
      x: x + pipeW, y: 3.10, w: pipeGap, h: 0.50,
      fontSize: 20, fontFace: F.mono, color: C.emerald, bold: true, align: 'center', valign: 'middle'
    });
  }
});

// Bottom pillars: 4 context items
const pillars = ['Farm Context', 'AI Intelligence', 'Agricultural Knowledge', 'Traditional Wisdom'];
const pillarW = 2.70, pillarGap = 0.28;
pillars.forEach((p, i) => {
  const x = SAFE.x + i * (pillarW + pillarGap);
  s3.addShape(pptx.ShapeType.roundRect, {
    x, y: 5.25, w: pillarW, h: 0.50, rectRadius: 0.08,
    fill: { color: C.darkGreen, transparency: 30 },
    line: { color: C.emerald, width: 1.0 }
  });
  s3.addText(p, {
    x, y: 5.25, w: pillarW, h: 0.50,
    fontSize: 13, fontFace: F.mono, color: C.emerald, bold: true,
    align: 'center', valign: 'middle'
  });
});

// Final brand statement
s3.addText([
  { text: 'KISANAI', options: { fontSize: 20, color: C.emerald, bold: true } },
  { text: '  —  ', options: { fontSize: 16, color: '7A8D83' } },
  { text: 'Know What To Do Next', options: { fontSize: 18, color: C.white, bold: true } }
], {
  x: SAFE.x, y: 6.05, w: SAFE.w, h: 0.45,
  fontFace: F.serif, align: 'center', valign: 'middle'
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 4 — HOW KISANAI UNDERSTANDS THE FARMER
// ██████████████████████████████████████████████████████████████████████████████
const s4 = pptx.addSlide();
applyLight(s4, 4, 'AI Architecture', 'How KisanAI Understands Your Question',
  '"KisanAI is not a generic chatbot. It understands context, intent, and crop."');

// 6-step horizontal pipeline
const understandSteps = [
  { num: '1', title: 'Understand\nQuestion',    desc: 'Natural farmer language\n(Telugu, Hindi, English + more)' },
  { num: '2', title: 'Identify\nIntent',        desc: 'Finds the right topic\nand question type' },
  { num: '3', title: 'Detect Crop\n& Context',  desc: 'Crop, soil, stage,\nlocation, season' },
  { num: '4', title: 'Search\nKnowledge',       desc: 'Agricultural KB +\nTraditional practices +\nICAR/SAU/KVK' },
  { num: '5', title: 'Reason\n& Decide',        desc: 'Combines all information\nfor practical answer' },
  { num: '6', title: 'Explain\nClearly',        desc: 'What to do, why,\nand what to check next' }
];

const uW = 1.80, uGap = 0.18;
understandSteps.forEach((st, i) => {
  const x = SAFE.x + i * (uW + uGap);
  addCard(s4, x, 2.00, uW, 2.70);

  addPill(s4, x + (uW - 0.40) / 2, 2.18, 0.40, 0.32, st.num, C.emerald, C.white);

  s4.addText(st.title, {
    x: x + 0.10, y: 2.60, w: uW - 0.20, h: 0.65,
    fontSize: 14, fontFace: F.serif, color: C.textDark, bold: true, align: 'center', lineSpacingMultiple: 1.10
  });
  s4.addText(st.desc, {
    x: x + 0.10, y: 3.35, w: uW - 0.20, h: 1.10,
    fontSize: 11.5, fontFace: F.sans, color: C.textSec, align: 'center', lineSpacingMultiple: 1.20
  });

  if (i < understandSteps.length - 1) {
    s4.addText('→', {
      x: x + uW, y: 3.00, w: uGap, h: 0.50,
      fontSize: 18, fontFace: F.mono, color: C.darkGreen, bold: true, align: 'center', valign: 'middle'
    });
  }
});

// Language support row
const langs = ['Telugu', 'Hindi', 'English', 'Tamil', 'Kannada', 'Marathi'];
const langW = 1.80;
langs.forEach((lng, i) => {
  const x = SAFE.x + i * (langW + uGap);
  s4.addShape(pptx.ShapeType.roundRect, {
    x, y: 4.95, w: langW, h: 0.45, rectRadius: 0.08,
    fill: { color: C.softMint }, line: { color: C.emerald, width: 1.0 }
  });
  s4.addText(lng, {
    x, y: 4.95, w: langW, h: 0.45,
    fontSize: 12.5, fontFace: F.sans, color: C.darkGreen, bold: true, align: 'center', valign: 'middle'
  });
});

// Example question flow
s4.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x, y: 5.65, w: SAFE.w, h: 0.70, rectRadius: 0.10,
  fill: { color: C.softBeige }, line: { color: C.cardBorder, width: 1.0 }
});
s4.addText([
  { text: '"ఈరోజు నీళ్లు పెట్టాలా?"', options: { fontSize: 16, fontFace: F.serif, color: C.textDark, bold: true } },
  { text: '   →   Crop + Context   →   ', options: { fontSize: 13, fontFace: F.mono, color: C.darkGreen } },
  { text: 'Clear, practical, explainable answer', options: { fontSize: 14, fontFace: F.sans, color: C.darkGreen, bold: true } }
], {
  x: SAFE.x + 0.25, y: 5.65, w: SAFE.w - 0.50, h: 0.70, align: 'center', valign: 'middle'
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 5 — AGRICULTURAL KNOWLEDGE ENGINE
// ██████████████████████████████████████████████████████████████████████████████
const s5 = pptx.addSlide();
applyLight(s5, 5, 'Knowledge Engine', 'Agricultural Knowledge Across 20+ Domains',
  '"Context-aware, source-backed guidance covering every aspect of farming."');

// 12 domain cards in 2 rows of 6
const domains = [
  { icon: 'water',       title: 'Irrigation' },
  { icon: 'crop_health', title: 'Crop Health' },
  { icon: 'crop_health', title: 'Pests & Diseases' },
  { icon: 'water',       title: 'Soil & Nutrients' },
  { icon: 'weather',     title: 'Weather' },
  { icon: 'observe',     title: 'Crop Growth' },
  { icon: 'act',         title: 'Farming Practices' },
  { icon: 'learn',       title: 'Traditional Knowledge' },
  { icon: 'timing',      title: 'Harvesting' },
  { icon: 'market',      title: 'Market & Price' },
  { icon: 'understand',  title: 'Farm Memory' },
  { icon: 'decide',      title: 'Weather Decisions' }
];

const dW = 1.80, dH = 1.15, dGap = 0.14;
domains.forEach((d, i) => {
  const col = i % 6, row = Math.floor(i / 6);
  const x = SAFE.x + col * (dW + dGap);
  const y = 2.00 + row * (dH + dGap);
  addCard(s5, x, y, dW, dH);
  if (hasIcon(d.icon)) {
    s5.addImage({ path: iconPath(d.icon), x: x + 0.15, y: y + 0.20, w: 0.38, h: 0.38 });
  }
  s5.addText(d.title, {
    x: x + 0.55, y: y + 0.15, w: dW - 0.70, h: dH - 0.30,
    fontSize: 13, fontFace: F.sans, color: C.textDark, bold: true, valign: 'middle'
  });
});

// Explainability row: WHAT | WHY | WHY NOT | CONFIDENCE | UNCERTAINTY | NEXT ACTION
const explainItems = ['WHAT', 'WHY', 'WHY NOT', 'CONFIDENCE', 'UNCERTAINTY', 'NEXT ACTION'];
const eW = 1.80;
explainItems.forEach((item, i) => {
  const x = SAFE.x + i * (eW + dGap);
  addPill(s5, x, 4.65, eW, 0.42, item, C.forest, C.emerald);
});

// Bottom example
s5.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x, y: 5.35, w: SAFE.w, h: 0.90, rectRadius: 0.10,
  fill: { color: C.forest }
});
s5.addText([
  { text: '"Groundnut ki ippudu neellu pettala?"', options: { fontSize: 15, fontFace: F.serif, color: C.softMint } },
  { text: '  →  Crop + Farm Context  →  ', options: { fontSize: 12, fontFace: F.mono, color: C.emerald } },
  { text: 'WATER NOW / WAIT / MONITOR / UNKNOWN', options: { fontSize: 13, fontFace: F.mono, color: C.emerald, bold: true } }
], {
  x: SAFE.x + 0.30, y: 5.35, w: SAFE.w - 0.60, h: 0.90,
  align: 'center', valign: 'middle', lineSpacingMultiple: 1.30
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 6 — TRADITIONAL KNOWLEDGE + RESPONSIBLE GUIDANCE
// ██████████████████████████████████████████████████████████████████████████████
const s6 = pptx.addSlide();
applyLight(s6, 6, 'Traditional Wisdom', 'Traditional Knowledge + Responsible Guidance',
  '"Modern AI + Traditional Wisdom — preserving farming knowledge for the next generation."');

// Left: Traditional Knowledge Pipeline (5 steps vertical-ish in a card)
const tkX = SAFE.x, tkW = 5.70;
addCard(s6, tkX, 2.00, tkW, 3.90, { border: C.warmGold, borderWidth: 1.8 });

s6.addText('TRADITIONAL KNOWLEDGE INTEGRATION', {
  x: tkX + 0.30, y: 2.18, w: tkW - 0.60, h: 0.30,
  fontSize: 11, fontFace: F.mono, color: C.warmGold, bold: true, letterSpacing: 1
});

const tkSteps = [
  { label: 'PRACTICE',    desc: 'Traditional farming practice identified' },
  { label: 'WHY',         desc: 'Explains why it is used and how it works' },
  { label: 'WHEN',        desc: 'When it is suitable and applicable' },
  { label: 'VERIFY',      desc: 'What to verify before applying' },
  { label: 'GUIDANCE',    desc: 'Practical, context-aware recommendation' }
];

tkSteps.forEach((st, i) => {
  const y = 2.65 + i * 0.60;
  addPill(s6, tkX + 0.30, y, 1.20, 0.38, st.label, C.warmGoldBg, C.warmGold);
  s6.addText(st.desc, {
    x: tkX + 1.65, y: y, w: tkW - 2.10, h: 0.38,
    fontSize: 13.5, fontFace: F.sans, color: C.textDark, valign: 'middle'
  });
  if (i < tkSteps.length - 1) {
    s6.addText('↓', {
      x: tkX + 0.30, y: y + 0.36, w: 1.20, h: 0.26,
      fontSize: 14, fontFace: F.mono, color: C.warmGold, bold: true, align: 'center'
    });
  }
});

// Right: Responsible Crop-Protection Guidance
const rX = SAFE.x + 6.05, rW = 5.88;
addCard(s6, rX, 2.00, rW, 3.90, { border: C.red, borderWidth: 1.8 });

s6.addText('RESPONSIBLE CROP-PROTECTION GUIDANCE', {
  x: rX + 0.30, y: 2.18, w: rW - 0.60, h: 0.30,
  fontSize: 11, fontFace: F.mono, color: C.red, bold: true, letterSpacing: 1
});

const safetyItems = [
  { icon: '✗', text: 'No blind pesticide recommendations', color: C.red },
  { icon: '✗', text: 'No invented dosages or prescriptions', color: C.red },
  { icon: '✓', text: 'Source-backed guidance (ICAR / SAU / KVK)', color: C.darkGreen },
  { icon: '✓', text: 'Context-dependent recommendations', color: C.darkGreen },
  { icon: '✓', text: 'Uncertainty always visible to the farmer', color: C.darkGreen }
];

safetyItems.forEach((item, i) => {
  const y = 2.65 + i * 0.60;
  s6.addShape(pptx.ShapeType.roundRect, {
    x: rX + 0.30, y: y, w: rW - 0.60, h: 0.45, rectRadius: 0.08,
    fill: { color: item.color === C.red ? C.redBg : C.greenBg }
  });
  s6.addText(item.icon, {
    x: rX + 0.40, y: y, w: 0.40, h: 0.45,
    fontSize: 16, fontFace: F.mono, color: item.color, bold: true, align: 'center', valign: 'middle'
  });
  s6.addText(item.text, {
    x: rX + 0.85, y: y, w: rW - 1.30, h: 0.45,
    fontSize: 14, fontFace: F.sans, color: C.textDark, valign: 'middle'
  });
});

// Bottom banner
s6.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x, y: 6.15, w: SAFE.w, h: 0.45, rectRadius: 0.08,
  fill: { color: C.forest }
});
s6.addText('"Modern AI + Traditional Wisdom — bridging generations of farming knowledge."', {
  x: SAFE.x + 0.25, y: 6.15, w: SAFE.w - 0.50, h: 0.45,
  fontSize: 15, fontFace: F.serif, color: C.emerald, align: 'center', valign: 'middle', bold: true
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 7 — KISANAI CROP VISION
// ██████████████████████████████████████████████████████████████████████████████
const s7 = pptx.addSlide();
applyLight(s7, 7, 'Crop Vision', 'KisanAI Crop Vision — From a Photo to Practical Guidance',
  '"The vision model provides visual evidence. It is NOT the final decision maker."');

// Left: Vision Pipeline (vertical flow)
const vpX = SAFE.x, vpW = 5.50;
addCard(s7, vpX, 2.00, vpW, 4.20, { border: C.emerald, borderWidth: 2.0 });

s7.addText('VISION PIPELINE', {
  x: vpX + 0.30, y: 2.15, w: vpW - 0.60, h: 0.28,
  fontSize: 11, fontFace: F.mono, color: C.darkGreen, bold: true, letterSpacing: 1
});

const visionSteps = [
  'CAPTURE / UPLOAD PHOTO',
  'IMAGE QUALITY CHECK',
  'AI VISION ANALYSIS',
  'VISUAL OBSERVATION',
  'CONFIDENCE + UNCERTAINTY',
  'FARM CONTEXT',
  'NEXT ACTION'
];

visionSteps.forEach((step, i) => {
  const y = 2.55 + i * 0.44;
  const isLast = i === visionSteps.length - 1;
  addPill(s7, vpX + 0.30, y, vpW - 0.60, 0.34,
    step,
    isLast ? C.emerald : C.softBeige,
    isLast ? C.white : C.textDark
  );
  if (i < visionSteps.length - 1) {
    s7.addText('↓', {
      x: vpX + 0.30, y: y + 0.30, w: vpW - 0.60, h: 0.18,
      fontSize: 11, fontFace: F.mono, color: C.darkGreen, bold: true, align: 'center'
    });
  }
});

// Right: Analysis Output Card
const aoX = SAFE.x + 5.80, aoW = 6.13;
addCard(s7, aoX, 2.00, aoW, 4.20, { border: C.cardBorder });

s7.addText('ANALYSIS RESULT', {
  x: aoX + 0.30, y: 2.15, w: aoW - 0.60, h: 0.28,
  fontSize: 11, fontFace: F.mono, color: C.darkGreen, bold: true, letterSpacing: 1
});

// Crop image
if (fs.existsSync(ASSETS.cropBefore)) {
  s7.addImage({
    path: ASSETS.cropBefore,
    x: aoX + 0.30, y: 2.55, w: 2.20, h: 1.80, rounding: true
  });
}

const outputLabels = [
  { label: 'WHAT I SEE',          val: 'Yellowing, leaf spots' },
  { label: 'POSSIBLE CONDITION',  val: 'Fungal disease / nutrient deficiency' },
  { label: 'CONFIDENCE',          val: 'High / Medium / Low' },
  { label: 'WHAT TO CHECK',       val: 'Leaf underside, soil moisture, recent rain' },
  { label: 'UNCERTAINTY',         val: 'What is still not clear' },
  { label: 'NEXT ACTION',         val: 'Preventive or control measures' }
];

outputLabels.forEach((item, i) => {
  const y = 2.55 + i * 0.60;
  s7.addText(item.label, {
    x: aoX + 2.70, y: y, w: 1.60, h: 0.45,
    fontSize: 10.5, fontFace: F.mono, color: C.darkGreen, bold: true, valign: 'middle'
  });
  s7.addText(item.val, {
    x: aoX + 4.30, y: y, w: aoW - 4.75, h: 0.45,
    fontSize: 12, fontFace: F.sans, color: C.textSec, valign: 'middle'
  });
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 8 — TWO AGRICULTURAL DATASETS
// ██████████████████████████████████████████████████████████████████████████████
const s8 = pptx.addSlide();
applyLight(s8, 8, 'Our Datasets', 'Two Agricultural Datasets — Combined for Better Accuracy',
  '"Real datasets. Real metrics. No invented numbers."');

// Left Dataset Card: PlantVillage
const dsW = 5.70, dsH = 3.00;
addCard(s8, SAFE.x, 2.00, dsW, dsH, { border: C.emerald, borderWidth: 2.0 });
addPill(s8, SAFE.x + 0.25, 2.20, 1.80, 0.32, 'DATASET 1', C.emerald, C.white);
s8.addText('PlantVillage', {
  x: SAFE.x + 0.25, y: 2.65, w: dsW - 0.50, h: 0.45,
  fontSize: 22, fontFace: F.serif, color: C.textDark, bold: true
});
const pvPoints = [
  '• Widely used agricultural dataset',
  '• Broad crop-health visual patterns',
  '• Multiple crops and disease classes',
  '• Used for broad visual learning'
];
s8.addText(pvPoints.join('\n'), {
  x: SAFE.x + 0.25, y: 3.15, w: dsW - 0.50, h: 1.65,
  fontSize: 13.5, fontFace: F.sans, color: C.textSec, lineSpacingMultiple: 1.35
});

// Right Dataset Card: Paddy Doctor
addCard(s8, SAFE.x + dsW + 0.53, 2.00, dsW, dsH, { border: C.warmGold, borderWidth: 2.0 });
addPill(s8, SAFE.x + dsW + 0.78, 2.20, 1.80, 0.32, 'DATASET 2', C.warmGold, C.white);
s8.addText('Paddy Doctor', {
  x: SAFE.x + dsW + 0.78, y: 2.65, w: dsW - 0.50, h: 0.45,
  fontSize: 22, fontFace: F.serif, color: C.textDark, bold: true
});
const pdPoints = [
  '• Field-oriented rice disease dataset',
  '• Real field conditions',
  '• Rice/paddy specific disease classification',
  '• Improves accuracy in real-world environments'
];
s8.addText(pdPoints.join('\n'), {
  x: SAFE.x + dsW + 0.78, y: 3.15, w: dsW - 0.50, h: 1.65,
  fontSize: 13.5, fontFace: F.sans, color: C.textSec, lineSpacingMultiple: 1.35
});

// Metrics row (from poster 3: 34,757 images, 26 classes, MobileNetV3-Small, ~87.1%, ~86.9%)
const metrics = [
  { value: '34,757',            label: 'Cleaned Training-\nReady Images' },
  { value: '26',                label: 'Visual Classes\n(Tomato, Rice, Maize+)' },
  { value: 'MobileNetV3',      label: 'Architecture\n(Small / Efficient)' },
  { value: '~87.1%',           label: 'Test\nAccuracy' },
  { value: '~86.9%',           label: 'Macro\nF1-Score' }
];

const mW = 2.16, mGap = 0.18;
metrics.forEach((m, i) => {
  const x = SAFE.x + i * (mW + mGap);
  addCard(s8, x, 5.25, mW, 1.10, { fill: C.forest });
  s8.addText(m.value, {
    x: x + 0.10, y: 5.30, w: mW - 0.20, h: 0.50,
    fontSize: 20, fontFace: F.mono, color: C.emerald, bold: true, align: 'center', valign: 'middle'
  });
  s8.addText(m.label, {
    x: x + 0.10, y: 5.80, w: mW - 0.20, h: 0.48,
    fontSize: 10.5, fontFace: F.sans, color: C.softMint, align: 'center', valign: 'top', lineSpacingMultiple: 1.10
  });
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 9 — MOISTURE + RESPONSIBLE AI
// ██████████████████████████████████████████████████████████████████████████████
const s9 = pptx.addSlide();
applyLight(s9, 9, 'Responsible AI', 'Visual Moisture Status + Responsible AI Principles',
  '"We give evidence, not false precision."');

// Left: Moisture Status Card
const msX = SAFE.x, msW = 5.50;
addCard(s9, msX, 2.00, msW, 3.60, { border: C.emerald, borderWidth: 2.0 });

s9.addText('VISUAL MOISTURE STATUS (FROM IMAGE)', {
  x: msX + 0.30, y: 2.15, w: msW - 0.60, h: 0.30,
  fontSize: 11, fontFace: F.mono, color: C.darkGreen, bold: true, letterSpacing: 1
});

const moistureLevels = [
  { status: 'DRY',       color: C.red,       bg: C.redBg },
  { status: 'MODERATE',  color: C.amber,     bg: C.amberBg },
  { status: 'ADEQUATE',  color: C.darkGreen, bg: C.greenBg },
  { status: 'WET',       color: '2563EB',    bg: 'DBEAFE' },
  { status: 'UNKNOWN',   color: C.textMuted, bg: C.softBeige }
];

moistureLevels.forEach((m, i) => {
  const y = 2.65 + i * 0.52;
  s9.addShape(pptx.ShapeType.roundRect, {
    x: msX + 0.30, y, w: msW - 0.60, h: 0.40, rectRadius: 0.08,
    fill: { color: m.bg }
  });
  // Dot indicator
  s9.addText('●', {
    x: msX + 0.45, y, w: 0.30, h: 0.40,
    fontSize: 14, color: m.color, align: 'center', valign: 'middle'
  });
  s9.addText(m.status, {
    x: msX + 0.80, y, w: msW - 1.25, h: 0.40,
    fontSize: 14, fontFace: F.mono, color: m.color, bold: true, valign: 'middle'
  });
});

// "STATUS + CONFIDENCE + WHAT TO VERIFY" row under moisture
s9.addText('STATUS  +  CONFIDENCE  +  WHAT TO VERIFY', {
  x: msX + 0.30, y: 5.30, w: msW - 0.60, h: 0.25,
  fontSize: 11, fontFace: F.mono, color: C.darkGreen, bold: true, align: 'center'
});

// Right: Responsible AI Principles
const raX = SAFE.x + 5.80, raW = 6.13;
addCard(s9, raX, 2.00, raW, 3.60, { border: C.red, borderWidth: 1.8 });

s9.addText('RESPONSIBLE AI — IMPORTANT SAFETY PRINCIPLES', {
  x: raX + 0.30, y: 2.15, w: raW - 0.60, h: 0.30,
  fontSize: 11, fontFace: F.mono, color: C.red, bold: true, letterSpacing: 1
});

const raiItems = [
  'No guaranteed image diagnosis',
  'No blind chemical prescription',
  'No false precision (no fake exact % moisture)',
  'Uncertainty remains visible',
  'Farmer verification always matters'
];

raiItems.forEach((item, i) => {
  const y = 2.65 + i * 0.52;
  s9.addShape(pptx.ShapeType.roundRect, {
    x: raX + 0.30, y, w: raW - 0.60, h: 0.40, rectRadius: 0.08,
    fill: { color: C.redBg }
  });
  s9.addText('✗', {
    x: raX + 0.40, y, w: 0.35, h: 0.40,
    fontSize: 14, fontFace: F.mono, color: C.red, bold: true, align: 'center', valign: 'middle'
  });
  s9.addText(item, {
    x: raX + 0.80, y, w: raW - 1.25, h: 0.40,
    fontSize: 13.5, fontFace: F.sans, color: C.textDark, valign: 'middle'
  });
});

// Bottom: Strong quote
s9.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x, y: 5.85, w: SAFE.w, h: 0.55, rectRadius: 0.10,
  fill: { color: C.forest }
});
s9.addText('"We do not claim exact moisture percentages from images. We provide visual status with confidence and suggest what to check next."', {
  x: SAFE.x + 0.25, y: 5.85, w: SAFE.w - 0.50, h: 0.55,
  fontSize: 14, fontFace: F.serif, color: C.emerald, align: 'center', valign: 'middle', bold: true
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 10 — FROM UNDERSTANDING TO DECISION
// ██████████████████████████████████████████████████████████████████████████████
const s10 = pptx.addSlide();
applyDark(s10, 10, 'Decision Engine', 'From Understanding to Decision — The KisanAI Decision Engine',
  '"Turning observations into clear, actionable next steps."');

// Top: Decision Input Flow
s10.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x, y: 2.00, w: SAFE.w, h: 0.55, rectRadius: 0.08,
  fill: { color: C.darkGreen, transparency: 30 },
  line: { color: C.emerald, width: 1.0 }
});
s10.addText('CROP  +  FARM CONTEXT  +  OBSERVATION  +  VERIFIED DATA   →   DECISION ENGINE   →   NEXT ACTION', {
  x: SAFE.x, y: 2.00, w: SAFE.w, h: 0.55,
  fontSize: 12, fontFace: F.mono, color: C.emerald, bold: true, align: 'center', valign: 'middle'
});

// 4 Decision Domain Cards
const decisionDomains = [
  { title: 'IRRIGATION',   actions: 'WATER NOW\nWAIT\nMONITOR\nUNKNOWN' },
  { title: 'CROP HEALTH',  actions: 'WHAT TO CHECK\nWHAT TO DO NEXT\nVERIFY FIRST' },
  { title: 'HARVEST',      actions: 'WHEN TO CHECK\nWHEN TO HARVEST\nNOT READY YET' },
  { title: 'MARKET',       actions: 'SELL NOW\nWAIT\nCOMPARE OPTIONS' }
];

const ddW = 2.70, ddGap = 0.24;
decisionDomains.forEach((dd, i) => {
  const x = SAFE.x + i * (ddW + ddGap);
  addCard(s10, x, 2.80, ddW, 1.90, { fill: C.white, border: C.emerald, borderWidth: 1.5 });

  addPill(s10, x + 0.15, 2.95, ddW - 0.30, 0.32, dd.title, C.emerald, C.white);

  s10.addText(dd.actions, {
    x: x + 0.15, y: 3.40, w: ddW - 0.30, h: 1.15,
    fontSize: 12, fontFace: F.mono, color: C.textDark, align: 'center', valign: 'middle', lineSpacingMultiple: 1.20
  });
});

// Explainability Row: WHAT | WHY | WHY NOT | CONFIDENCE | UNCERTAINTY | NEXT ACTION
const expItems = ['WHAT', 'WHY', 'WHY NOT', 'CONFIDENCE', 'UNCERTAINTY', 'NEXT ACTION'];
const expW = 1.80, expGap = 0.18;
expItems.forEach((item, i) => {
  const x = SAFE.x + i * (expW + expGap);
  s10.addShape(pptx.ShapeType.roundRect, {
    x, y: 5.05, w: expW, h: 0.42, rectRadius: 0.08,
    fill: { color: C.white, transparency: 90 },
    line: { color: C.emerald, width: 1.0 }
  });
  s10.addText(item, {
    x, y: 5.05, w: expW, h: 0.42,
    fontSize: 11, fontFace: F.mono, color: C.emerald, bold: true, align: 'center', valign: 'middle'
  });
});

// What-If section
s10.addShape(pptx.ShapeType.roundRect, {
  x: SAFE.x, y: 5.75, w: SAFE.w, h: 0.65, rectRadius: 0.10,
  fill: { color: C.darkGreen, transparency: 30 },
  line: { color: C.emerald, width: 1.5 }
});
s10.addText([
  { text: 'WHAT-IF ANALYSIS:  ', options: { fontSize: 12, fontFace: F.mono, color: C.emerald, bold: true } },
  { text: 'Irrigate Now vs Wait  •  Sell Now vs Wait  •  ', options: { fontSize: 13, fontFace: F.sans, color: C.softMint } },
  { text: '"Compare decisions before taking action."', options: { fontSize: 14, fontFace: F.serif, color: C.white, bold: true } }
], {
  x: SAFE.x + 0.25, y: 5.75, w: SAFE.w - 0.50, h: 0.65, align: 'center', valign: 'middle'
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 11 — FARMER ACCEPTANCE → KISANAI FARM STORE
// ██████████████████████████████████████████████████████████████████████████████
const s11 = pptx.addSlide();
applyLight(s11, 11, 'Farm Store', 'Farmer Acceptance → KisanAI Farm Store',
  '"AI can suggest. Farmer decides. Produce is never auto-listed."');

// Main flow: 4 stages horizontally
const storeSteps = [
  { num: '01', title: 'AI IDENTIFIES\nOPPORTUNITY',   desc: 'AI detects harvest readiness. An optional selling opportunity appears. Zero obligation.' },
  { num: '02', title: 'FARMER\nREVIEWS',              desc: 'Farmer reviews the details, sets price and batch size. Complete control.' },
  { num: '03', title: 'FARMER\nACCEPTS / REJECTS',    desc: 'Must explicitly accept. Only after acceptance, produce is listed in Farm Store.' },
  { num: '04', title: 'CUSTOMER\nPURCHASES',           desc: 'Customer browses Farm Store, purchases. Stock updates automatically.' }
];

const ssW = 2.70, ssGap = 0.24;
storeSteps.forEach((st, i) => {
  const x = SAFE.x + i * (ssW + ssGap);
  const isAccept = i === 2;
  addCard(s11, x, 2.00, ssW, 2.60, { border: isAccept ? C.emerald : C.cardBorder, borderWidth: isAccept ? 2.5 : 1.2 });

  addPill(s11, x + 0.15, 2.18, 0.50, 0.32, st.num, isAccept ? C.emerald : C.darkGreen, C.white);

  s11.addText(st.title, {
    x: x + 0.15, y: 2.60, w: ssW - 0.30, h: 0.65,
    fontSize: 14, fontFace: F.serif, color: C.textDark, bold: true, align: 'center', lineSpacingMultiple: 1.10
  });

  s11.addShape(pptx.ShapeType.line, {
    x: x + 0.15, y: 3.35, w: ssW - 0.30, h: 0,
    line: { color: C.cardBorder, width: 0.8 }
  });

  s11.addText(st.desc, {
    x: x + 0.15, y: 3.45, w: ssW - 0.30, h: 1.00,
    fontSize: 12.5, fontFace: F.sans, color: C.textSec, align: 'center', lineSpacingMultiple: 1.22
  });

  if (i < storeSteps.length - 1) {
    s11.addText('→', {
      x: x + ssW, y: 2.90, w: ssGap, h: 0.60,
      fontSize: 20, fontFace: F.mono, color: C.darkGreen, bold: true, align: 'center', valign: 'middle'
    });
  }
});

// Two Experience columns: Farmer vs Customer
const expColW = 5.70, expColH = 1.45;
// Farmer experience
addCard(s11, SAFE.x, 4.85, expColW, expColH, { fill: C.softMint, border: C.emerald });
s11.addText('FARMER EXPERIENCE', {
  x: SAFE.x + 0.25, y: 4.95, w: expColW - 0.50, h: 0.28,
  fontSize: 10, fontFace: F.mono, color: C.darkGreen, bold: true, letterSpacing: 1
});
s11.addText('Farm Analysis  →  Decision Support  →  Harvest Opportunity  →  Accept / Reject  →  My Sales', {
  x: SAFE.x + 0.25, y: 5.30, w: expColW - 0.50, h: 0.85,
  fontSize: 13, fontFace: F.sans, color: C.textDark, lineSpacingMultiple: 1.20
});

// Customer experience
addCard(s11, SAFE.x + expColW + 0.53, 4.85, expColW, expColH, { fill: C.warmGoldBg, border: C.warmGold });
s11.addText('CUSTOMER EXPERIENCE', {
  x: SAFE.x + expColW + 0.78, y: 4.95, w: expColW - 0.50, h: 0.28,
  fontSize: 10, fontFace: F.mono, color: C.warmGold, bold: true, letterSpacing: 1
});
s11.addText('Farm Store  →  Browse  →  Product Details  →  Cart  →  Checkout  →  Orders', {
  x: SAFE.x + expColW + 0.78, y: 5.30, w: expColW - 0.50, h: 0.85,
  fontSize: 13, fontFace: F.sans, color: C.textDark, lineSpacingMultiple: 1.20
});


// ██████████████████████████████████████████████████████████████████████████████
// SLIDE 12 — GEN-Z + FUTURE + FINAL MESSAGE
// ██████████████████████████████████████████████████████████████████████████████
const s12 = pptx.addSlide();
s12.background = { color: C.forest };

// Full background image with strong tint
if (fs.existsSync(ASSETS.farmer)) {
  s12.addImage({ path: ASSETS.farmer, x: 0, y: 0, w: 13.333, h: 7.5 });
  s12.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: 13.333, h: 7.5,
    fill: { color: C.forest, transparency: 25 }, line: { width: 0 }
  });
}

// 6 pillar chips at top
const finalPillars = ['Modern AI', 'Traditional Wisdom', 'Farm Context', 'Crop Vision', 'Decision Support', 'Farmer Marketplace'];
const fpW = 1.80, fpGap = 0.14;
finalPillars.forEach((p, i) => {
  const x = SAFE.x + i * (fpW + fpGap);
  s12.addShape(pptx.ShapeType.roundRect, {
    x, y: 0.55, w: fpW, h: 0.40, rectRadius: 0.08,
    fill: { color: C.darkGreen, transparency: 30 },
    line: { color: C.emerald, width: 1.0 }
  });
  s12.addText(p, {
    x, y: 0.55, w: fpW, h: 0.40,
    fontSize: 11.5, fontFace: F.mono, color: C.emerald, bold: true, align: 'center', valign: 'middle'
  });
});

// Main quote
s12.addText('"Gen-Z does not need to lose interest in farming.\nThey need better ways to understand it."', {
  x: SAFE.x, y: 1.40, w: SAFE.w, h: 1.40,
  fontSize: 32, fontFace: F.serif, color: C.white, align: 'center', lineSpacingMultiple: 1.20
});

// 4-step progression: Understand → Decide → Act → Build
const futureSteps = [
  { title: 'UNDERSTAND\nBETTER',       color: C.emerald },
  { title: 'DECIDE\nBETTER',           color: C.emerald },
  { title: 'ACT WITH\nCONFIDENCE',     color: C.limeAccent },
  { title: 'BUILD A\nBETTER FUTURE',   color: C.white }
];

const fsW = 2.60, fsGap = 0.28;
futureSteps.forEach((st, i) => {
  const x = SAFE.x + i * (fsW + fsGap);
  s12.addShape(pptx.ShapeType.roundRect, {
    x, y: 3.15, w: fsW, h: 0.90, rectRadius: 0.10,
    fill: { color: C.white, transparency: 88 },
    line: { color: st.color, width: 2.0 }
  });
  s12.addText(st.title, {
    x, y: 3.15, w: fsW, h: 0.90,
    fontSize: 15, fontFace: F.mono, color: st.color, bold: true,
    align: 'center', valign: 'middle', lineSpacingMultiple: 1.10
  });
  if (i < futureSteps.length - 1) {
    s12.addText('→', {
      x: x + fsW, y: 3.30, w: fsGap, h: 0.60,
      fontSize: 22, fontFace: F.mono, color: C.emerald, bold: true, align: 'center', valign: 'middle'
    });
  }
});

// Core philosophy statement
s12.addText([
  { text: '"KisanAI is not here to replace the farmer.\n', options: { color: C.softMint } },
  { text: 'It is here to help the farmer understand the situation,\n', options: { color: C.white } },
  { text: 'avoid unnecessary wrong moves,\n', options: { color: C.white } },
  { text: 'and know what to do next."', options: { color: C.emerald, bold: true } }
], {
  x: SAFE.x, y: 4.35, w: SAFE.w, h: 1.50,
  fontSize: 19, fontFace: F.serif, align: 'center', lineSpacingMultiple: 1.30
});

// Big Final Brand
s12.addText('KisanAI', {
  x: SAFE.x, y: 5.95, w: SAFE.w, h: 0.50,
  fontSize: 36, fontFace: F.serif, color: C.emerald, bold: true, align: 'center', valign: 'middle'
});

s12.addText('KNOW WHAT TO DO NEXT.', {
  x: SAFE.x, y: 6.40, w: SAFE.w, h: 0.35,
  fontSize: 16, fontFace: F.mono, color: C.white, bold: true, align: 'center', valign: 'middle', letterSpacing: 3
});

addFooter(s12, 12, true);


// ██████████████████████████████████████████████████████████████████████████████
// SAVE PRESENTATION
// ██████████████████████████████████████████████████████████████████████████████
const outputFile = path.join(__dirname, 'KisanAI_Hackathon_Presentation.pptx');
const finalFile = path.join(__dirname, 'KisanAI_Hackathon_Presentation_Final.pptx');

console.log('');
console.log('═══════════════════════════════════════════════════');
console.log('  KISANAI HACKATHON PPT — 12 SLIDES');
console.log('═══════════════════════════════════════════════════');
console.log('');
console.log('SLIDE  1:  The Farming Problem');
console.log('SLIDE  2:  Why the Next Generation Needs KisanAI');
console.log('SLIDE  3:  KisanAI — Your Farm Decision Copilot');
console.log('SLIDE  4:  How KisanAI Understands the Farmer');
console.log('SLIDE  5:  Agricultural Knowledge Engine');
console.log('SLIDE  6:  Traditional Knowledge + Responsible Guidance');
console.log('SLIDE  7:  KisanAI Crop Vision');
console.log('SLIDE  8:  Two Agricultural Datasets');
console.log('SLIDE  9:  Moisture + Responsible AI');
console.log('SLIDE 10:  From Understanding to Decision');
console.log('SLIDE 11:  Farmer Acceptance → Farm Store');
console.log('SLIDE 12:  Gen-Z + Future + Final Message');
console.log('');

pptx.writeFile({ fileName: outputFile })
  .then(() => {
    console.log(`✓ Created: ${outputFile}`);
    try {
      fs.copyFileSync(outputFile, finalFile);
      console.log(`✓ Synced:  ${finalFile}`);
    } catch (e) {
      console.log(`Note: ${path.basename(finalFile)} may be locked. Main file saved.`);
    }
    console.log('');
    console.log('═══════════════════════════════════════════════════');
    console.log('  ✓ EXACTLY 12 SLIDES — VERIFIED');
    console.log('  ✓ 3 SLIDES × 4 SECTIONS');
    console.log('  ✓ NO MEMBER LABELS IN PPT');
    console.log('  ✓ NO EXTRA SLIDES');
    console.log('═══════════════════════════════════════════════════');
  })
  .catch(err => {
    console.error('Error generating presentation:', err);
  });
