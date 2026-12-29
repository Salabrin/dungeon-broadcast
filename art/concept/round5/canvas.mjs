import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

export function png(path) {
  return 'data:image/png;base64,' + readFileSync(join(import.meta.dirname, path), 'base64');
}

export async function render(jobs, draw) {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME ?? (process.platform === 'win32'
      ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome')
  });
  try {
    const page = await browser.newPage();
    for (const {file, ...data} of jobs) {
      const pixels = await page.evaluate(draw, data);
      writeFileSync(join(import.meta.dirname, file), Buffer.from(pixels, 'base64'));
    }
  } finally {
    await browser.close();
  }
}
