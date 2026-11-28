import path from "node:path";
import * as ort from "onnxruntime-node";
import { PNG } from "pngjs";

const CHARSET = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const BLANK_IDX = 34;
const WIDTH = 220;
const HEIGHT = 30;

const globalForOrt = globalThis as unknown as {
  captchaSessionPromise?: Promise<ort.InferenceSession>;
};

export function getCaptchaSession(): Promise<ort.InferenceSession> {
  if (!globalForOrt.captchaSessionPromise) {
    const modelPath = path.join(process.cwd(), "src/lib/captcha/model/model.onnx");
    globalForOrt.captchaSessionPromise = ort.InferenceSession.create(modelPath);
  }
  return globalForOrt.captchaSessionPromise;
}

export function decodeCaptchaOutput(logits: Float32Array): string {
  let text = "";
  for (let pos = 0; pos < 5; pos++) {
    const offset = pos * 35;
    let maxIdx = 0;
    let maxVal = logits[offset];

    for (let charIdx = 1; charIdx < 35; charIdx++) {
      const value = logits[offset + charIdx];
      if (value > maxVal) {
        maxVal = value;
        maxIdx = charIdx;
      }
    }

    if (maxIdx === BLANK_IDX) break;
    text += CHARSET[maxIdx];
  }
  return text;
}

export async function solveCaptcha(imageBuffer: Buffer): Promise<string | null> {
  try {
    const png = PNG.sync.read(imageBuffer);
    if (png.width !== WIDTH || png.height !== HEIGHT) {
      throw new Error(`Expected ${WIDTH}x${HEIGHT} PNG, got ${png.width}x${png.height}`);
    }

    const inputData = new Float32Array(WIDTH * HEIGHT);
    for (let i = 0; i < WIDTH * HEIGHT; i++) {
      const r = png.data[i * 4];
      const g = png.data[i * 4 + 1];
      const b = png.data[i * 4 + 2];
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      inputData[i] = gray / 255.0;
    }

    const session = await getCaptchaSession();
    const inputTensor = new ort.Tensor("float32", inputData, [1, 1, HEIGHT, WIDTH]);
    const results = await session.run({
      [session.inputNames[0]]: inputTensor,
    });
    const logits = results[session.outputNames[0]].data as Float32Array;
    const captchaText = decodeCaptchaOutput(logits);

    console.log("Captcha Solved");
    return captchaText || null;
  } catch (error) {
    console.error("[Captcha Solver] Error solving captcha:", error instanceof Error ? error.message : error);
    return null;
  }
}