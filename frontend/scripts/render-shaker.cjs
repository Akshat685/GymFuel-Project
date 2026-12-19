// Run after building the frontend whenever the shaker or its rest pose changes.
const { chromium } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

async function render() {
  const { preview } = await import('vite');
  const server = await preview({
    root: path.join(__dirname, '..'),
    preview: { host: '127.0.0.1', port: 4178, strictPort: false },
  });
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
    const page = await browser.newPage({
      viewport: { width: 2100, height: 1600 },
      reducedMotion: 'reduce',
    });
    // Read the rendered transparent canvas without the background or controls.
    // Only the capture browser needs to retain the drawing buffer.
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, options) {
        if (type === 'webgl2') options = { ...options, preserveDrawingBuffer: true };
        return getContext.call(this, type, options);
      };
    });
    await page.goto(server.resolvedUrls.local[0]);
    const canvas = page.locator('[data-scene-state="ready"] .fuel-canvas canvas');
    await canvas.waitFor();
    const url = await canvas.evaluate(async (node) => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (node.width / node.height !== 0.8) throw new Error('Unexpected shaker aspect ratio');
      return node.toDataURL('image/webp', 0.95);
    });
    const frame = Buffer.from(url.split(',')[1], 'base64');
    if (!url.startsWith('data:image/webp;') || frame.length < 10000) {
      throw new Error('No shaker frame rendered');
    }
    await fs.writeFile(path.join(__dirname, '../src/images/shaker-first-frame.webp'), frame);
  } finally {
    await browser?.close();
    await server.close();
  }
}

render().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
