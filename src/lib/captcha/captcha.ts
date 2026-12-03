import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

const WIDTH = 220;
const HEIGHT = 30;
const INK_THRESHOLD = 128;

interface LoadedTemplates {
  numChars: number;
  tW: number;
  tH: number;
  dim: number;
  chars: string[];
  normTemplates: Float32Array;
}

const globalForTm = globalThis as unknown as {
  captchaTemplates?: LoadedTemplates;
};

export function getTemplates(): LoadedTemplates {
  if (!globalForTm.captchaTemplates) {
    const binPath = path.join(process.cwd(), "src/lib/captcha/model/model.bin");
    const raw = fs.readFileSync(binPath);

    const numChars = raw[0];
    const tW = raw[1];
    const tH = raw[2];
    const dim = tW * tH;

    let offset = 4;
    const chars: string[] = [];
    for (let i = 0; i < numChars; i++) {
      chars.push(String.fromCharCode(raw[offset + i]));
    }
    offset += numChars;

    const norms = new Float32Array(numChars);
    for (let i = 0; i < numChars; i++) {
      norms[i] = raw.readFloatLE(offset + i * 4);
    }
    offset += numChars * 4;

    const normTemplates = new Float32Array(numChars * dim);
    for (let c = 0; c < numChars; c++) {
      const invNorm = norms[c] > 0 ? 1.0 / norms[c] : 1.0;
      const base = c * dim;
      for (let p = 0; p < dim; p++) {
        normTemplates[base + p] = raw[offset + base + p] * invNorm;
      }
    }

    globalForTm.captchaTemplates = { numChars, tW, tH, dim, chars, normTemplates };
  }
  return globalForTm.captchaTemplates;
}

const grayBuffer = new Uint8Array(WIDTH * HEIGHT);
const columnInk = new Uint8Array(WIDTH);
const cropBuffer = new Float32Array(24 * 24);

export async function solveCaptcha(imageBuffer: Buffer): Promise<string | null> {
  try {
    const { numChars, tW, tH, dim, chars, normTemplates } = getTemplates();
    const png = PNG.sync.read(imageBuffer);
    if (png.width !== WIDTH || png.height !== HEIGHT) {
      throw new Error(`Expected ${WIDTH}x${HEIGHT} PNG, got ${png.width}x${png.height}`);
    }

    const rgba = png.data;
    columnInk.fill(0);

    for (let y = 0; y < HEIGHT; y++) {
      const rowOffset = y * WIDTH;
      for (let x = 0; x < WIDTH; x++) {
        const index = (rowOffset + x) * 4;
        const gray = (0.299 * rgba[index] + 0.587 * rgba[index + 1] + 0.114 * rgba[index + 2]) | 0;
        grayBuffer[rowOffset + x] = gray;
        if (gray < INK_THRESHOLD) {
          columnInk[x] = 1;
        }
      }
    }

    let result = "";
    let x = 0;
    while (x < WIDTH) {
      if (columnInk[x] === 0) {
        x++;
        continue;
      }
      const x0 = x;
      while (x < WIDTH && columnInk[x] === 1) x++;
      const x1 = x;
      const cropW = x1 - x0;

      let y0 = HEIGHT;
      let y1 = -1;
      for (let y = 0; y < HEIGHT; y++) {
        const rowOffset = y * WIDTH;
        for (let cropX = x0; cropX < x1; cropX++) {
          if (grayBuffer[rowOffset + cropX] < INK_THRESHOLD) {
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
            break;
          }
        }
      }
      if (y1 < y0) continue;
      const cropH = y1 - y0 + 1;

      const scaleX = cropW / tW;
      const scaleY = cropH / tH;
      for (let ty = 0; ty < tH; ty++) {
        const sy = (ty + 0.5) * scaleY - 0.5;
        const sy0 = sy < 0 ? 0 : sy >= cropH - 1 ? cropH - 1 : sy | 0;
        const sy1 = sy0 + 1 < cropH ? sy0 + 1 : sy0;
        const wy = sy < 0 ? 0 : sy >= cropH - 1 ? 0 : sy - sy0;
        const row0 = (y0 + sy0) * WIDTH + x0;
        const row1 = (y0 + sy1) * WIDTH + x0;
        const destinationRow = ty * tW;

        for (let tx = 0; tx < tW; tx++) {
          const sx = (tx + 0.5) * scaleX - 0.5;
          const sx0 = sx < 0 ? 0 : sx >= cropW - 1 ? cropW - 1 : sx | 0;
          const sx1 = sx0 + 1 < cropW ? sx0 + 1 : sx0;
          const wx = sx < 0 ? 0 : sx >= cropW - 1 ? 0 : sx - sx0;

          const p00 = grayBuffer[row0 + sx0];
          const p01 = grayBuffer[row0 + sx1];
          const p10 = grayBuffer[row1 + sx0];
          const p11 = grayBuffer[row1 + sx1];

          const top = p00 + (p01 - p00) * wx;
          const bottom = p10 + (p11 - p10) * wx;
          const value = top + (bottom - top) * wy;
          cropBuffer[destinationRow + tx] = 1.0 - value * (1.0 / 255.0);
        }
      }

      let bestChar = chars[0];
      let bestScore = -Infinity;
      for (let c = 0; c < numChars; c++) {
        const base = c * dim;
        let dot = 0;
        for (let p = 0; p < dim; p++) {
          dot += cropBuffer[p] * normTemplates[base + p];
        }
        if (dot > bestScore) {
          bestScore = dot;
          bestChar = chars[c];
        }
      }
      result += bestChar;
    }

    return result || null;
  } catch (error) {
    console.error("[Captcha Solver] Error solving captcha:", error instanceof Error ? error.message : error);
    return null;
  }
}