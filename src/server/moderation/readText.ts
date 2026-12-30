export type Gap = "none" | "symbol" | "space";

export interface ReadText {
  text: string;
  gaps: Gap[];
}

const LOOKALIKES: Record<string, string> = {
  а: "a", в: "b", с: "c", ԁ: "d", е: "e", һ: "h", н: "h", і: "i", ј: "j", к: "k", ӏ: "l", м: "m", о: "o", р: "p", ѕ: "s", т: "t", у: "y", х: "x",
  α: "a", β: "b", ε: "e", η: "n", ι: "i", κ: "k", ν: "v", ο: "o", ρ: "p", τ: "t", υ: "u", χ: "x", μ: "u",
  ı: "i", ł: "l", ø: "o", đ: "d", ß: "b", æ: "a", ɑ: "a", ɡ: "g", ʜ: "h", ɪ: "i", ᴀ: "a", ʙ: "b", ᴄ: "c", ᴅ: "d", ᴇ: "e", ɢ: "g", ᴋ: "k", ʟ: "l", ɴ: "n", ᴏ: "o", ᴘ: "p", ꜱ: "s", ᴛ: "t", ᴜ: "u",
  "€": "e", "£": "l", "¥": "y", "¡": "i", "¢": "c",
};

const LETTER = /[\p{L}\p{M}\p{N}]/u;
const LETTER_SYMBOLS = "@$!|+#(*";

export function plainText(value: string): string {
  const visible = value.normalize("NFKD").toLowerCase().replace(/[\p{Cf}\u0300-\u036f\ufe00-\ufe0f]/gu, "");
  return Array.from(visible, (char) => LOOKALIKES[char] ?? char).join("");
}

export function readText(value: string, symbolsAsLetters: boolean): ReadText {
  const gaps: Gap[] = [];
  let text = "";
  let gap: Gap = "space";
  for (const char of value) {
    const counts = LETTER.test(char) || (symbolsAsLetters && LETTER_SYMBOLS.includes(char));
    if (!counts) {
      if (/\s/.test(char)) gap = "space";
      else if (gap === "none") gap = "symbol";
      continue;
    }
    const stretched = gap === "none" && text.endsWith(char.repeat(3));
    if (stretched) continue;
    text += char;
    for (let unit = 0; unit < char.length; unit++) gaps.push(unit ? "none" : gap);
    gap = "none";
  }
  return { text, gaps };
}