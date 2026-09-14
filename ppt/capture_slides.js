const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const chromePath = '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"';
const htmlPath = path.resolve(__dirname, 'preview', 'index.html').replace(/\\/g, '/');

console.log('--- Step 1: Rendering all 12 slides to slide-01.png ... slide-12.png ---');

for (let i = 1; i <= 12; i++) {
  const slideNum = String(i).padStart(2, '0');
  const outFile = path.resolve(__dirname, 'preview', `slide-${slideNum}.png`).replace(/\\/g, '/');
  // Also keep slide_01.png for backwards compatibility
  const legacyFile = path.resolve(__dirname, 'preview', `slide_${slideNum}.png`).replace(/\\/g, '/');
  const url = `file:///${htmlPath}?slide=${i}&clean=1`;
  
  const cmd = `${chromePath} --headless=old --screenshot="${outFile}" --window-size=1280,720 --default-background-color=00000000 --virtual-time-budget=1000 "${url}"`;
  
  console.log(`Rendering Slide ${i}/12 -> slide-${slideNum}.png...`);
  try {
    execSync(cmd, { stdio: 'inherit' });
    // Copy to legacy filename as well
    fs.copyFileSync(outFile, legacyFile);
  } catch (err) {
    console.error(`Failed to capture slide ${i}:`, err.message);
  }
}

console.log('--- Step 2: Creating Contact Sheet (4x3 Grid) ---');

// Build HTML for contact sheet
const contactHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>KisanAI Presentation Contact Sheet (12 Slides)</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #0B1712;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 30px;
      width: 1920px;
      height: 1080px;
      color: #fff;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(15, 175, 120, 0.3);
    }
    .title {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 1px;
    }
    .subtitle {
      font-size: 13px;
      color: #0FAF78;
      font-family: monospace;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      grid-template-rows: repeat(3, 1fr);
      gap: 16px;
      height: 960px;
    }
    .slide-card {
      background: #14241D;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 12px rgba(0,0,0,0.5);
    }
    .slide-card img {
      width: 100%;
      height: auto;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      display: block;
    }
    .slide-meta {
      padding: 6px 10px;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      font-family: monospace;
      color: #A0B2A8;
      background: #0B1712;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .slide-meta span.num {
      color: #0FAF78;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">KisanAI — 12-Slide Hackathon Presentation Contact Sheet</div>
    <div class="subtitle">WIDESCREEN 16:9 • STRICT SAFE BOUNDARIES • ZERO OVERFLOW</div>
  </div>
  <div class="grid">
    ${[1,2,3,4,5,6,7,8,9,10,11,12].map(n => {
      const num = String(n).padStart(2, '0');
      const titles = [
        "Cover: Know what to do next",
        "The Problem: 5 Decision Domains",
        "Our Solution: One Clear Next Step",
        "How KisanAI Thinks: 6-Step Loop",
        "Today's Farm Plan: Priorities",
        "Explainable AI: The Reason",
        "Voice + Local Languages",
        "Crop Health + Visual Memory",
        "What-If Simulator: Trade-Offs",
        "Decision Economics (Market Flip)",
        "Farm Memory: Decision Timeline",
        "Closing: Why KisanAI"
      ];
      return `
      <div class="slide-card">
        <img src="slide-${num}.png" alt="Slide ${num}">
        <div class="slide-meta">
          <span class="num">SLIDE ${num}</span>
          <span>${titles[n-1]}</span>
        </div>
      </div>
      `;
    }).join('')}
  </div>
</body>
</html>`;

const contactSheetHtmlFile = path.resolve(__dirname, 'preview', 'contact_sheet_template.html');
fs.writeFileSync(contactSheetHtmlFile, contactHtml, 'utf8');

const contactOutPng = path.resolve(__dirname, 'preview', 'contact-sheet.png').replace(/\\/g, '/');
const contactUrl = `file:///${contactSheetHtmlFile.replace(/\\/g, '/')}`;
const contactCmd = `${chromePath} --headless=old --screenshot="${contactOutPng}" --window-size=1920,1080 --default-background-color=00000000 --virtual-time-budget=1000 "${contactUrl}"`;

console.log('Rendering Contact Sheet -> contact-sheet.png...');
try {
  execSync(contactCmd, { stdio: 'inherit' });
  console.log('✓ Contact Sheet successfully created at ppt/preview/contact-sheet.png');
} catch (err) {
  console.error('Failed to capture contact sheet:', err.message);
}

console.log('All slides and contact sheet completed!');
