import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FONT_PATH = fileURLToPath(new URL('../../assets/fonts/mikhak-fd.woff2', import.meta.url));

let cachedCss = null;

export function getMikhakFontFaceCss() {
  if (cachedCss === null) {
    const base64 = fs.readFileSync(FONT_PATH).toString('base64');
    cachedCss = `@font-face {
  font-family: 'Mikhak';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  ascent-override: 92%;
  descent-override: 30%;
  line-gap-override: 0%;
  src: url(data:font/woff2;base64,${base64}) format('woff2');
}`;
  }
  return cachedCss;
}

export const MIKHAK_FONT_FACE_CSS = getMikhakFontFaceCss();
