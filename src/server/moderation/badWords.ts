import wordList from "@/static/badWords.json";
import { plainText, readText, type ReadText } from "./readText";

interface Rule {
  size: number;
  anywhere: boolean;
  patterns: RegExp[];
}

interface Range {
  start: number;
  end: number;
}

const DISGUISES: Record<string, string> = { a: "a4@", b: "b8", c: "c(", e: "e3", g: "g9", h: "h#", i: "i1!|l", l: "l1|!", o: "o0", s: "s5$z", t: "t7+", u: "uv", k: "kq" };
const ENDINGS = ["s", "z", "er", "ers", "ed", "ing", "in", "y"];

const escape = (value: string) => value.replace(/[\\\]^$.*+?()[{}|-]/g, "\\$&");

function letterPattern(char: string, masked: boolean): string {
  const choices = `[${escape(DISGUISES[char] ?? char)}${masked ? "*" : ""}]`;
  return char === "f" ? `(?:${choices}|ph)` : choices;
}

function createRule(word: string, anywhere: boolean): Rule {
  const runs = Array.from(plainText(word).matchAll(/(.)\1*/gu), (match) => ({ char: match[1], count: match[0].length / match[1].length }));
  const size = runs.reduce((total, run) => total + run.count, 0);
  const body = runs.map(({ char, count }, index) => `${letterPattern(char, size > 3 && index > 0 && index < runs.length - 1)}{${count},3}`).join("");
  return { size, anywhere, patterns: [new RegExp(body, "y"), new RegExp(`${body}?`, "y")] };
}

const rules = [...wordList.anywhere.map((word) => createRule(word, true)), ...wordList.whole.map((word) => createRule(word, false))];
const allowed = wordList.allowed.map((phrase) => readText(plainText(phrase), false));
const fillers = new Set(wordList.fillers);
const longestFiller = Math.max(...wordList.fillers.map((word) => word.length));

const isEdge = ({ text, gaps }: ReadText, index: number) => index === text.length || gaps[index] !== "none";

function isFiller(text: string): boolean {
  const reachable = [true];
  for (let end = 1; end <= text.length; end++) {
    for (let size = 1; size <= Math.min(end, longestFiller) && !reachable[end]; size++) reachable[end] = !!reachable[end - size] && fillers.has(text.slice(end - size, end));
  }
  return !!reachable[text.length];
}

function isAllowed(read: ReadText, { start, end }: Range): boolean {
  return allowed.some(({ text, gaps }) => {
    for (let at = read.text.indexOf(text); at !== -1 && at <= start; at = read.text.indexOf(text, at + 1)) {
      if (at + text.length >= end && gaps.every((gap, index) => !index || (gap === "none") === (read.gaps[at + index] === "none"))) return true;
    }
    return false;
  });
}

function isBelievable(value: string): boolean {
  const digits = value.replace(/[^0-9]/g, "").length;
  const masks = value.split("*").length - 1;
  return digits <= value.length * 0.6 && masks <= value.length / 2;
}

function isHiddenInWords(read: ReadText, { start, end }: Range): boolean {
  let from = start;
  let to = end;
  while (!isEdge(read, from)) from--;
  while (!isEdge(read, to)) to++;
  return isFiller(read.text.slice(from, start)) && isFiller(read.text.slice(end, to));
}

function isHit(read: ReadText, rule: Rule, range: Range): boolean {
  const { text, gaps } = read;
  const { start, end } = range;
  const inner = gaps.slice(start + 1, end);
  if (inner.every((gap) => gap === "none")) {
    const endsWord = isEdge(read, end) || (text[end] === "s" && isEdge(read, end + 1));
    return rule.anywhere || (isEdge(read, start) && endsWord) || isHiddenInWords(read, range);
  }

  const ends = isEdge(read, end) || (rule.anywhere && ENDINGS.some((ending) => text.startsWith(ending, end) && isEdge(read, end + ending.length)));
  if (!isEdge(read, start) || !ends) return false;
  const spelled = inner.every((gap, index) => gap !== "none" || text[start + index] === text[start + index + 1]);
  return spelled || rule.anywhere || (rule.size > 3 && !inner.includes("space"));
}

function matches(read: ReadText, rule: Rule): boolean {
  for (const pattern of rule.patterns) {
    for (let start = 0; start < read.text.length; start++) {
      pattern.lastIndex = start;
      const found = pattern.exec(read.text)?.[0];
      if (!found || !isBelievable(found)) continue;
      const range = { start, end: start + found.length };
      if (isHit(read, rule, range) && !isAllowed(read, range)) return true;
    }
  }
  return false;
}

export function hasBadWord(value: string): boolean {
  const plain = plainText(value);
  return [true, false].some((symbolsAsLetters) => {
    const read = readText(plain, symbolsAsLetters);
    return rules.some((rule) => matches(read, rule));
  });
}