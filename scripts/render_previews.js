const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const artifactDir = 'C:\\Users\\Hammad Raza\\.gemini\\antigravity\\brain\\d5ddfbe7-ee63-4aa0-a331-4900f9b4f4c4';
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const iconSvg = fs.readFileSync(path.join(__dirname, '../assets/arrowway-startup/splash-mark.png')).toString('base64');
const iconDataUri = `data:image/png;base64,${iconSvg}`;

// Common CSS
const baseCss = `
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
  body { width: 390px; height: 844px; overflow: hidden; background-color: #0F172A; display: flex; justify-content: center; align-items: center; }
  .phone-frame { width: 390px; height: 844px; position: relative; overflow: hidden; display: flex; flex-direction: column; }
`;

// 1. HOME SCREEN HTML
const homeHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
${baseCss}
.home-screen {
  width: 100%;
  height: 100%;
  background: #F8FAFF;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 48px 20px 20px 20px;
}
.header-row {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
.header-left {
  display: flex;
  flex-direction: row;
  gap: 12px;
}
.header-btn {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: #FFFFFF;
  border: 1.5px solid #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}
.center-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: -20px;
}
.app-icon {
  width: 120px;
  height: 120px;
  margin-bottom: 8px;
  filter: drop-shadow(0 8px 16px rgba(0, 122, 255, 0.15));
}
.title {
  font-size: 34px;
  font-weight: 900;
  color: #0F172A;
  letter-spacing: -0.6px;
}
.subtitle {
  font-size: 14px;
  color: #64748B;
  margin-top: 4px;
  font-weight: 500;
}
.actions-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.primary-btn {
  width: 88%;
  max-width: 320px;
  background: #007AFF;
  border-radius: 28px;
  padding: 14px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.35);
  cursor: pointer;
}
.primary-btn-title {
  font-size: 18px;
  font-weight: 800;
  color: #FFFFFF;
}
.primary-btn-sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 2px;
  font-weight: 600;
}
.specials-btn {
  width: 88%;
  max-width: 320px;
  background: transparent;
  border: 2px solid #007AFF;
  border-radius: 28px;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.specials-btn-title {
  font-size: 17px;
  font-weight: 800;
  color: #007AFF;
}
.bottom-banner-slot {
  width: 100%;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 10px;
}
.test-banner-box {
  width: 320px;
  height: 50px;
  background: #F1F5F9;
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0 12px;
  gap: 10px;
}
.ad-badge {
  background: #F59E0B;
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 800;
  padding: 2px 5px;
  border-radius: 4px;
}
.ad-text-col {
  display: flex;
  flex-direction: column;
}
.ad-title {
  font-size: 12px;
  font-weight: 700;
  color: #1E293B;
}
.ad-sub {
  font-size: 10px;
  font-weight: 500;
  color: #64748B;
}
</style>
</head>
<body>
  <div class="phone-frame">
    <div class="home-screen">
      <!-- Header Row with matching button shapes -->
      <div class="header-row">
        <div class="header-left">
          <!-- Daily Mission -->
          <div class="header-btn" title="Daily Mission">
            <svg width="22" height="22" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="17" rx="4" stroke="#007AFF" stroke-width="2" fill="none" />
              <path d="M 3 9 L 21 9 M 8 2 L 8 5 M 16 2 L 16 5" stroke="#007AFF" stroke-width="2" stroke-linecap="round" />
              <circle cx="12" cy="14.5" r="2.2" fill="#007AFF" />
            </svg>
          </div>
          <!-- How to Play -->
          <div class="header-btn" title="How to Play">
            <svg width="22" height="22" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9.5" stroke="#007AFF" stroke-width="2" fill="none" />
              <path d="M 9.5 9 C 9.5 7.6 10.6 6.5 12 6.5 C 13.4 6.5 14.5 7.6 14.5 9 C 14.5 10.5 12 11.5 12 13" stroke="#007AFF" stroke-width="2" stroke-linecap="round" fill="none" />
              <circle cx="12" cy="16.5" r="1.2" fill="#007AFF" />
            </svg>
          </div>
        </div>

        <div class="header-right">
          <!-- Settings -->
          <div class="header-btn" title="Settings">
            <svg width="22" height="22" viewBox="0 0 24 24">
              <path d="M 19.4 15 A 1.65 1.65 0 0 0 19.73 16.82 L 20.1 17.2 A 2 2 0 0 1 17.27 20.03 L 16.9 19.66 A 1.65 1.65 0 0 0 15.08 19.33 A 1.65 1.65 0 0 0 14 20.88 L 14 21.4 A 2 2 0 0 1 10 21.4 L 10 20.88 A 1.65 1.65 0 0 0 8.92 19.33 A 1.65 1.65 0 0 0 7.1 19.66 L 6.73 20.03 A 2 2 0 0 1 3.9 17.2 L 4.27 16.83 A 1.65 1.65 0 0 0 4.6 15.01 A 1.65 1.65 0 0 0 3.05 13.93 L 2.53 13.93 A 2 2 0 0 1 2.53 9.93 L 3.05 9.93 A 1.65 1.65 0 0 0 4.6 8.85 A 1.65 1.65 0 0 0 4.27 7.03 L 3.9 6.66 A 2 2 0 0 1 6.73 3.83 L 7.1 4.2 A 1.65 1.65 0 0 0 8.92 4.53 A 1.65 1.65 0 0 0 10 2.98 L 10 2.46 A 2 2 0 0 1 14 2.46 L 14 2.98 A 1.65 1.65 0 0 0 15.08 4.53 A 1.65 1.65 0 0 0 16.9 4.2 L 17.27 3.83 A 2 2 0 0 1 20.1 6.66 L 19.73 7.03 A 1.65 1.65 0 0 0 19.4 8.85 A 1.65 1.65 0 0 0 20.95 9.93 L 21.47 9.93 A 2 2 0 0 1 21.47 13.93 L 20.95 13.93 A 1.65 1.65 0 0 0 19.4 15 Z" stroke="#007AFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" />
              <circle cx="12" cy="12" r="3" stroke="#007AFF" stroke-width="2" fill="none" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Center Logo & Branding -->
      <div class="center-content">
        <img class="app-icon" src="${iconDataUri}" />
        <div class="title">Arrow Way</div>
        <div class="subtitle">Clear the path, free every arrow</div>
      </div>

      <!-- Action Buttons -->
      <div class="actions-area">
        <div class="primary-btn">
          <div class="primary-btn-title">Continue</div>
          <div class="primary-btn-sub">Level 10</div>
        </div>
        <div class="specials-btn">
          <div class="specials-btn-title">Specials</div>
        </div>
      </div>

      <!-- Compact Google AdMob Test Banner (320x50, No bottom nav) -->
      <div class="bottom-banner-slot">
        <div class="test-banner-box">
          <div class="ad-badge">Ad</div>
          <div class="ad-text-col">
            <div class="ad-title">Google AdMob Test Banner</div>
            <div class="ad-sub">320 × 50 • Test Ad Unit Active</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

// 2. LEVEL COMPLETED SCREEN HTML (with Celebration & Sunburst)
const clearHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
${baseCss}
.clear-screen {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 48px 24px 32px 24px;
}
.sunburst-bg {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: 1;
}
.celebration-layer {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: 2;
  pointer-events: none;
}
.content-layer {
  position: relative;
  z-index: 3;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
}
.clear-title {
  font-size: 32px;
  font-weight: 900;
  color: #FFFFFF;
  text-align: center;
  margin-top: 12px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.25);
}
.clear-subtitle {
  font-size: 15px;
  color: #E0F2FE;
  margin-top: 4px;
  font-weight: 600;
  text-align: center;
}
.card-wrapper {
  background: #FFFFFF;
  border-radius: 24px;
  padding: 20px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 16px 0;
}
.action-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 100%;
}
.next-btn {
  width: 85%;
  max-width: 300px;
  background: #FFFFFF;
  border-radius: 28px;
  padding: 14px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}
.next-btn-title {
  font-size: 18px;
  font-weight: 800;
  color: #007AFF;
}
.next-btn-sub {
  font-size: 12px;
  font-weight: 700;
  color: #007AFF;
  opacity: 0.85;
  margin-top: 2px;
}
.main-link {
  font-size: 16px;
  font-weight: 800;
  color: #FFFFFF;
  padding: 6px 12px;
  cursor: pointer;
  opacity: 0.95;
}
</style>
</head>
<body>
  <div class="phone-frame">
    <div class="clear-screen">
      <!-- Sunburst Radiant Background -->
      <svg class="sunburst-bg" width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0084FF" />
            <stop offset="100%" stop-color="#0284C7" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#skyGrad)" />
        ${(() => {
          const cx = 195, cy = 300, num = 16, r = 700;
          let rays = '';
          for (let i = 0; i < num; i++) {
            const a1 = (i * 2 * Math.PI) / num;
            const a2 = ((i + 0.5) * 2 * Math.PI) / num;
            const x1 = (cx + Math.cos(a1) * r).toFixed(1);
            const y1 = (cy + Math.sin(a1) * r).toFixed(1);
            const x2 = (cx + Math.cos(a2) * r).toFixed(1);
            const y2 = (cy + Math.sin(a2) * r).toFixed(1);
            rays += `<path d="M ${cx} ${cy} L ${x1} ${y1} L ${x2} ${y2} Z" fill="#FFFFFF" opacity="0.08" />`;
          }
          return rays;
        })()}
      </svg>

      <!-- Celebratory Particles & Arrow Confetti Burst -->
      <svg class="celebration-layer" width="390" height="844" viewBox="0 0 390 844">
        ${(() => {
          const cx = 195, cy = 300;
          const colors = ['#FFFFFF', '#38BDF8', '#FBBF24', '#34D399', '#F43F5E', '#A78BFA', '#60A5FA'];
          let particles = '';
          const count = 38;
          for (let i = 0; i < count; i++) {
            const angle = (i / count) * 2 * Math.PI + ((i * 7) % 5 - 2) * 0.1;
            const dist = 110 + ((i * 37) % 130);
            const px = cx + Math.cos(angle) * dist;
            const py = cy + Math.sin(angle) * dist + ((dist / 140) * 25);
            const col = colors[i % colors.length];
            const rot = (i * 53) % 360;
            const type = i % 3;

            if (type === 0) {
              // Arrowhead celebratory confetti
              particles += `<g transform="translate(${px}, ${py}) rotate(${rot})">
                <path d="M -6 7 L 0 -7 L 6 7 L 0 3 Z" fill="${col}" opacity="0.9" />
              </g>`;
            } else if (type === 1) {
              // Rectangular ribbon
              particles += `<g transform="translate(${px}, ${py}) rotate(${rot})">
                <rect x="-3" y="-7" width="6" height="14" rx="2" fill="${col}" opacity="0.92" />
              </g>`;
            } else {
              // Confetti circle
              particles += `<circle cx="${px}" cy="${py}" r="4.5" fill="${col}" opacity="0.9" />`;
            }
          }
          return particles;
        })()}
      </svg>

      <!-- Main Content -->
      <div class="content-layer">
        <div>
          <div class="clear-title">Level Completed!</div>
          <div class="clear-subtitle">Revealed: Butterfly • Solved in 24 Moves</div>
        </div>

        <!-- Solved Puzzle Card -->
        <div class="card-wrapper">
          <svg width="220" height="220" viewBox="0 0 220 220">
            <rect width="220" height="220" rx="16" fill="#F8FAFC" />
            <!-- L-shaped Arrow 1 (Blue) -->
            <path d="M 50 170 L 50 70 L 150 70" stroke="#007AFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            <polygon points="166,70 148,60 148,80" fill="#007AFF" />

            <!-- U-bend Arrow 2 (Navy) -->
            <path d="M 170 170 L 170 110 L 110 110 L 110 150" stroke="#0F172A" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            <polygon points="110,166 100,148 120,148" fill="#0F172A" />

            <!-- Straight Exit Arrow 3 (Emerald) -->
            <path d="M 70 130 L 140 130" stroke="#10B981" stroke-width="8" stroke-linecap="round" fill="none" />
            <polygon points="156,130 138,120 138,140" fill="#10B981" />
          </svg>
        </div>

        <!-- Actions -->
        <div class="action-area">
          <div class="next-btn">
            <div class="next-btn-title">Next Game</div>
            <div class="next-btn-sub">Level 11</div>
          </div>
          <div class="main-link">Main Menu</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

// 3. HOW TO PLAY SCREEN HTML
const howHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
${baseCss}
.how-screen {
  width: 100%;
  height: 100%;
  background: #F8FAFF;
  display: flex;
  flex-direction: column;
  padding: 48px 20px 24px 20px;
}
.header-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.back-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.header-title {
  font-size: 22px;
  font-weight: 800;
  color: #0F172A;
}
.cards-scroll {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
  overflow: hidden;
}
.card {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 18px;
  padding: 14px 16px;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 14px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
}
.badge {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 16px;
  flex-shrink: 0;
}
.card-content {
  display: flex;
  flex-direction: column;
}
.card-title {
  font-size: 16px;
  font-weight: 800;
  color: #0F172A;
  margin-bottom: 3px;
}
.card-body {
  font-size: 13px;
  color: #64748B;
  line-height: 18px;
}
.play-btn-box {
  margin-top: 12px;
  display: flex;
  justify-content: center;
}
.play-btn {
  width: 100%;
  max-width: 320px;
  background: #007AFF;
  border-radius: 28px;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  font-size: 17px;
  font-weight: 800;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.25);
  cursor: pointer;
}
</style>
</head>
<body>
  <div class="phone-frame">
    <div class="how-screen">
      <div class="header-row">
        <div class="back-btn">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <path d="M 15 19 L 8 12 L 15 5" stroke="#007AFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
          </svg>
        </div>
        <div class="header-title">How to Play</div>
        <div style="width: 44px;"></div>
      </div>

      <div class="cards-scroll">
        <div class="card">
          <div class="badge" style="background: #E0F2FE; color: #007AFF;">1</div>
          <div class="card-content">
            <div class="card-title">Tap to Free Arrows</div>
            <div class="card-body">Tap an arrow to send it gliding in the direction of its pointed tip. Clear all arrows to win!</div>
          </div>
        </div>

        <div class="card">
          <div class="badge" style="background: #FEF3C7; color: #D97706;">2</div>
          <div class="card-content">
            <div class="card-title">Follow the Bends</div>
            <div class="card-body">Arrows can have straight paths, L-bends, or U-turns. Follow the body from tail to head to verify its exit.</div>
          </div>
        </div>

        <div class="card">
          <div class="badge" style="background: #FEE2E2; color: #EF4444;">❤</div>
          <div class="card-content">
            <div class="card-title">Avoid Collisions</div>
            <div class="card-body">You have 3 lives. Colliding with another arrow costs 1 life. Free outer blocking arrows first!</div>
          </div>
        </div>

        <div class="card">
          <div class="badge" style="background: #FEF9C3; color: #CA8A04;">💡</div>
          <div class="card-content">
            <div class="card-title">Use Free Hints</div>
            <div class="card-body">Stuck? Tap the lightbulb icon anytime to highlight an arrow that is ready to escape safely.</div>
          </div>
        </div>

        <div class="card">
          <div class="badge" style="background: #EDE9FE; color: #7C3AED;">★</div>
          <div class="card-content">
            <div class="card-title">Daily Missions &amp; Specials</div>
            <div class="card-body">Enjoy a fresh challenge every morning, and discover over 100 custom shape levels in Specials!</div>
          </div>
        </div>
      </div>

      <div class="play-btn-box">
        <div class="play-btn">Got It — Let's Play!</div>
      </div>
    </div>
  </div>
</body>
</html>`;

const tempDir = path.join(__dirname, '../scratch');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const homePath = path.join(tempDir, 'preview_home.html');
const clearPath = path.join(tempDir, 'preview_cleared.html');
const howPath = path.join(tempDir, 'preview_how.html');

fs.writeFileSync(homePath, homeHtml);
fs.writeFileSync(clearPath, clearHtml);
fs.writeFileSync(howPath, howHtml);

const outHome = path.join(artifactDir, 'screenshot_home.png');
const outCleared = path.join(artifactDir, 'screenshot_cleared.png');
const outHow = path.join(artifactDir, 'screenshot_how.png');

console.log('Generating screenshots via Chrome headless...');

function capture(htmlFile, outFile) {
  const args = [
    '--headless',
    '--disable-gpu',
    '--window-size=390,844',
    '--hide-scrollbars',
    `--screenshot=${outFile}`,
    `file:///${htmlFile.replace(/\\/g, '/')}`,
  ];
  spawnSync(chromePath, args);
  console.log('Saved:', outFile, fs.existsSync(outFile));
}

capture(homePath, outHome);
capture(clearPath, outCleared);
capture(howPath, outHow);

console.log('Done rendering previews!');
