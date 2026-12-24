const { test, expect } = require('@playwright/test');
const fs = require('node:fs');

const threeUrl = 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js';
function observeRenderer() {
  function wrapRenderer(Original) {
    return class extends Original {
      constructor(...args) {
        super(...args);
        const render = this.render.bind(this);
        this.render = (scene, camera) => {
          render(scene, camera);
          if (!window.__capture3d) return;
          const figures = scene.children.filter(child => child.isGroup);
          const gl = this.getContext();
          const sample = {
            x: figures[0].position.x,
            visible: figures.filter(figure => figure.visible).length,
            triangles: this.info.render.triangles,
            left: camera.left, right: camera.right
          };
          if (window.__startX === undefined) window.__startX = sample.x;
          const rect = this.domElement.getBoundingClientRect();
          const cell = document.querySelector('[data-num="2"]').getBoundingClientRect();
          const targetX = camera.left + (cell.left + cell.width / 2 - rect.left) / rect.width * (camera.right - camera.left);
          const moved = Math.abs(sample.x - window.__startX);
          const remaining = Math.abs(targetX - sample.x);
          const intermediate = moved > 0.02 && remaining > 0.02;
          if (!window.__initialPixels || (intermediate && !window.__motionPixels)) {
            const pixels = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
            gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
            sample.opaquePixels = pixels.filter((_, i) => i % 4 === 3 && pixels[i] > 0).length;
            if (intermediate) window.__motionPixels = true;
            window.__initialPixels = true;
          }
          window.__frames3d.push(sample);
        };
      }
    };
  }
  let three;
  Object.defineProperty(window, 'THREE', {
    configurable: true,
    get: () => three,
    set: value => {
      three = value;
      Object.defineProperty(value, 'WebGLRenderer', {
        configurable: true,
        set: Original => {
          Object.defineProperty(value, 'WebGLRenderer', {
            configurable: true,
            writable: true,
            enumerable: true,
            value: wrapRenderer(Original),
          });
        },
      });
    },
  });
}

test('eight players see a real 3D walk and continue playing', async ({ page }, testInfo) => {
  const events = [];
  let cdnStatus;
  page.on('console', message => {
    if (['error', 'warning'].includes(message.type())) events.push(`console ${message.type()}: ${message.text()} ${message.location().url}`);
  });
  page.on('pageerror', error => events.push(`pageerror: ${error.stack || error.message}`));
  page.on('requestfailed', request => events.push(`requestfailed: ${request.url()} ${request.failure()?.errorText}`));
  page.on('response', response => {
    if (response.url() === threeUrl) cdnStatus = response.status();
  });
  await page.addInitScript(observeRenderer);

  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(cdnStatus, 'The unmodified Three.js CDN request must succeed').toBe(200);
    await expect.poll(() => page.evaluate(() => window.THREE?.REVISION), {
      message: 'Three.js must load; a 2D fallback is not a pass',
      timeout: 10000,
    }).toBe('160');
    await expect(page.locator('html')).toHaveClass(/bible-3d-on/);
    const canvas = page.locator('.bible-3d-stage canvas');
    await expect(canvas).toBeVisible();
    if (await page.locator('#introSkipBtn').isVisible()) await page.locator('#introSkipBtn').click();
    await page.locator('#fxEnabled').uncheck();
    await page.locator('#playerCount').selectOption('8');
    await expect(page.locator('#playerInputs .player-edit')).toHaveCount(8);
    await page.locator('#startGame').click();
    await expect(page.locator('#scoreList').locator(':scope > *')).toHaveCount(8);
    await expect(page.locator('#turnName')).toContainText('David');

    await page.evaluate(() => {
      window.__frames3d = [];
      window.__capture3d = true;
      window.__originalRandom = Math.random;
      Math.random = () => 0.25;
    });
    await page.locator('#roll').click();
    await page.evaluate(() => { Math.random = window.__originalRandom; });
    await expect(page.locator('#skipCinema')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('#dieResult')).toContainText('2');
    await expect(page.locator('#turnPosition')).toContainText('Feld 2');
    const evidence = await page.evaluate(() => {
      window.__capture3d = false;
      const rect = document.querySelector('.bible-3d-stage canvas').getBoundingClientRect();
      const cell = document.querySelector('[data-num="2"]').getBoundingClientRect();
      const frames = window.__frames3d;
      const last = frames[frames.length - 1];
      return {
        frames,
        expectedX: last.left + (cell.left + cell.width / 2 - rect.left) / rect.width * (last.right - last.left),
      };
    });
    expect(evidence.frames.length).toBeGreaterThan(10);
    expect(evidence.frames.some(frame => frame.opaquePixels > 100 && frame.triangles > 0 && frame.visible === 8)).toBeTruthy();
    const xs = evidence.frames.map(frame => frame.x);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(0.1);
    expect(new Set(xs.map(x => x.toFixed(3))).size).toBeGreaterThan(2);
    expect(evidence.frames.some(frame => frame.opaquePixels > 100 && frame.triangles > 0
      && frame.x > Math.min(...xs) + 0.02 && frame.x < Math.max(...xs) - 0.02)).toBeTruthy();
    expect(evidence.frames.at(-1).x).toBeCloseTo(evidence.expectedX, 1);
    const evidencePath = testInfo.outputPath('3d-frame-evidence.json');
    fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
    await testInfo.attach('3d-frame-evidence.json', { path: evidencePath, contentType: 'application/json' });
    await page.locator('#skipCinema').click();
    await expect(page.locator('.question-card')).toBeVisible();
    const wrongAnswer = await page.evaluate(() => window.__activeQuestion.opts.findIndex(option => option !== window.__activeQuestion.q.a));
    await page.locator(`.answer[data-answer="${wrongAnswer}"]`).click();
    await page.locator('#continue').click();
    await expect(page.locator('#turnName')).toContainText('Mirjam');
    await expect(page.locator('#roll')).toBeEnabled();
    const screenshotPath = testInfo.outputPath('3d-after-walk.png');
    await canvas.screenshot({ path: screenshotPath });
    await testInfo.attach('3d-after-walk.png', { path: screenshotPath, contentType: 'image/png' });
    expect(events.filter(event =>
      (/^(pageerror:|console error:)|3D-Animation übersprungen|3D-Figur nicht verfügbar/.test(event)
        && !event.includes('static.cloudflareinsights.com'))
    )).toEqual([]);
  } finally {
    console.log(`Three.js CDN response: ${cdnStatus ?? 'no response'}`);
    console.log(`Browser errors and warnings:\n${events.length ? events.join('\n') : '(none)'}`);
    const eventsPath = testInfo.outputPath('browser-events.txt');
    fs.writeFileSync(eventsPath, events.join('\n') || '(none)');
    await testInfo.attach('browser-events.txt', { path: eventsPath, contentType: 'text/plain' });
  }
});
