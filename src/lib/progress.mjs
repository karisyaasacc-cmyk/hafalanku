import { SURAHS, juzRanges } from "./meta.mjs";
export const done = r => r?.st === "HAFAL" || r?.st === "LANCAR";
export const ids = (surah, from, to) => Array.from({ length: to - from + 1 }, (_, i) => `${surah}:${from + i}`);
export const surahIds = n => ids(n, 1, SURAHS[n - 1].ayahCount);
export const juzIds = j => juzRanges(j).flatMap(r => ids(r.surah, r.from, r.to));
export const percent = (list, rec) => Math.floor(list.filter(k => done(rec[k])).length / list.length * 100);
export const DAYS = [1, 2, 4, 7, 14];
