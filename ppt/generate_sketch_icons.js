const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const iconsDir = path.resolve(__dirname, 'assets', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Collection of minimalist hand-drawn / botanical sketch art SVGs
const icons = {
  // Slide 2: 5 Problem domains (Dark Green #087A59)
  crop_health: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#087A59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 52 C12 52, 16 32, 34 20 C48 10, 54 8, 54 8 C54 8, 52 14, 42 28 C30 46, 12 52, 12 52 Z" />
    <path d="M12 52 C24 40, 36 30, 48 18" />
    <path d="M28 38 C32 35, 36 35, 40 37" />
    <path d="M22 45 C25 43, 29 44, 32 46" />
  </svg>`,

  water: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#087A59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M32 10 C32 10, 16 32, 16 42 C16 51, 23 58, 32 58 C41 58, 48 51, 48 42 C48 32, 32 10, 32 10 Z" />
    <path d="M26 44 C26 48, 29 51, 33 52" />
    <path d="M10 54 C16 58, 48 58, 54 54" stroke-width="2" stroke-dasharray="3 3" />
  </svg>`,

  weather: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#087A59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="24" cy="22" r="8" />
    <path d="M24 8 L24 11" />
    <path d="M14 12 L16 14" />
    <path d="M10 22 L13 22" />
    <path d="M20 40 C16 40, 12 36, 12 32 C12 28, 15 25, 19 25 C20 20, 25 17, 30 19 C34 16, 40 18, 42 22 C46 22, 50 26, 50 30 C50 35, 46 40, 41 40 Z" fill="#F8F7F1" />
    <path d="M22 46 L19 54" stroke-width="2.5" />
    <path d="M32 46 L29 54" stroke-width="2.5" />
    <path d="M42 46 L39 54" stroke-width="2.5" />
  </svg>`,

  timing: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#087A59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="32" cy="34" r="22" />
    <path d="M32 20 L32 34 L42 34" />
    <path d="M28 6 L36 6" />
    <path d="M32 6 L32 12" />
    <circle cx="32" cy="34" r="2" fill="#087A59" />
  </svg>`,

  market: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#087A59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 52 L54 52" />
    <path d="M10 52 L10 12" />
    <path d="M14 42 L26 30 L36 38 L50 18" />
    <path d="M42 18 L50 18 L50 26" />
    <circle cx="26" cy="30" r="2.5" fill="#087A59" />
    <circle cx="36" cy="38" r="2.5" fill="#087A59" />
    <circle cx="50" cy="18" r="2.5" fill="#087A59" />
  </svg>`,

  // Slide 4: 6 Loop Steps (Emerald #0FAF78 for dark theme)
  observe: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#0FAF78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M6 32 C14 18, 50 18, 58 32 C50 46, 14 46, 6 32 Z" />
    <circle cx="32" cy="32" r="8" />
    <circle cx="32" cy="32" r="3" fill="#0FAF78" />
  </svg>`,

  understand: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#0FAF78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M32 10 C22 10, 16 18, 16 26 C16 32, 20 36, 24 40 L24 46 L40 46 L40 40 C44 36, 48 32, 48 26 C48 18, 42 10, 32 10 Z" />
    <path d="M26 52 L38 52" />
    <path d="M28 46 L28 38 C28 34, 36 34, 36 38 L36 46" stroke-width="2" />
  </svg>`,

  simulate: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#0FAF78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M34 8 L18 34 L32 34 L30 56 L46 30 L32 30 Z" />
  </svg>`,

  decide: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#0FAF78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="32" cy="32" r="22" />
    <circle cx="32" cy="32" r="14" />
    <circle cx="32" cy="32" r="6" fill="#0FAF78" />
    <path d="M32 6 L32 14" />
    <path d="M32 50 L32 58" />
    <path d="M6 32 L14 32" />
    <path d="M50 32 L58 32" />
  </svg>`,

  act: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#0FAF78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 52 C24 48, 40 48, 52 52" />
    <path d="M32 50 L32 28" />
    <path d="M32 28 C32 18, 20 18, 18 24 C16 30, 24 32, 32 28 Z" />
    <path d="M32 34 C32 24, 44 24, 46 30 C48 36, 40 38, 32 34 Z" />
  </svg>`,

  learn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#0FAF78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 14 C20 12, 28 14, 32 18 C36 14, 44 12, 52 14 L52 48 C44 46, 36 48, 32 52 C28 48, 20 46, 12 48 Z" />
    <path d="M32 18 L32 52" />
    <path d="M18 24 C22 23, 26 24, 28 26" stroke-width="2" />
    <path d="M18 32 C22 31, 26 32, 28 34" stroke-width="2" />
    <path d="M36 26 C38 24, 42 23, 46 24" stroke-width="2" />
  </svg>`,

  // Slide 7: Voice Copilot (Dark green #087A59 / Emerald #0FAF78)
  mic_sketch: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#087A59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <rect x="24" y="10" width="16" height="28" rx="8" />
    <path d="M16 26 C16 38, 48 38, 48 26" />
    <path d="M32 38 L32 50" />
    <path d="M22 50 L42 50" />
    <path d="M24 20 L40 20" stroke-width="2" />
    <path d="M24 26 L40 26" stroke-width="2" />
  </svg>`,

  copilot_sketch: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none" stroke="#0FAF78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="32" cy="32" r="18" />
    <circle cx="25" cy="29" r="3" fill="#0FAF78" />
    <circle cx="39" cy="29" r="3" fill="#0FAF78" />
    <path d="M24 40 C28 44, 36 44, 40 40" />
    <path d="M32 6 L32 14" />
    <circle cx="32" cy="6" r="2.5" fill="#0FAF78" />
    <path d="M10 32 L14 32" />
    <path d="M50 32 L54 32" />
  </svg>`
};

console.log('Generating sketch art icons...');

// Write all SVGs and render to PNG
const chromePath = '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"';

for (const [name, svgContent] of Object.entries(icons)) {
  const svgPath = path.join(iconsDir, `${name}.svg`);
  const pngPath = path.join(iconsDir, `${name}.png`).replace(/\\/g, '/');
  fs.writeFileSync(svgPath, svgContent, 'utf8');

  // Wrap in a tiny HTML page for rendering with transparent background
  const htmlContent = `<!DOCTYPE html>
  <html>
  <head>
    <style>
      body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
      svg { width: 128px; height: 128px; display: block; }
    </style>
  </head>
  <body>
    ${svgContent.replace('width="256" height="256"', 'width="128" height="128"')}
  </body>
  </html>`;
  const tmpHtml = path.join(iconsDir, `${name}_tmp.html`);
  fs.writeFileSync(tmpHtml, htmlContent, 'utf8');

  const cmd = `${chromePath} --headless=old --screenshot="${pngPath}" --window-size=128,128 --default-background-color=00000000 --virtual-time-budget=500 "file:///${tmpHtml.replace(/\\/g, '/')}"`;
  try {
    execSync(cmd, { stdio: 'ignore' });
    console.log(`✓ Created sketch icon: ${name}.png`);
  } catch (err) {
    console.error(`Error rendering icon ${name}:`, err.message);
  } finally {
    if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
  }
}

console.log('All sketch art icons successfully generated!');
