import {existsSync} from 'node:fs';
import puppeteer from 'puppeteer-core';

export async function launch() {
  const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
  return puppeteer.launch({executablePath:process.env.CHROME ??
    (existsSync(chrome) ? chrome : '/usr/bin/google-chrome')});
}
