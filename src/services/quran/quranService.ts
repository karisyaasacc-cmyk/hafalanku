import { SURAHS } from "../../lib/meta.mjs";
export type Verse = { verse: number; arabic: string; translation: string };
export async function getVerses(surah: number): Promise<{ demo: boolean; verses: Verse[] }> {
  const res = await fetch(`/api/quran?surah=${surah}`);
  // Saat `npm run dev`, /api tidak dijalankan Vite, jadi dipakai data simulasi.
  const json = res.headers.get("content-type")?.includes("json") ? await res.json() : import.meta.env.DEV ? { demo: true } : null;
  if (!json || (!res.ok && !json.demo)) throw new Error(json?.error ?? "Ayat belum bisa dimuat.");
  const count = SURAHS[surah - 1].ayahCount;
  const verses: Verse[] = json.demo ? Array.from({ length: count }, (_, i) => ({ verse: i + 1, arabic: `[Teks Arab ayat ${i + 1}]`, translation: "[Terjemahan]" })) : json.verses;
  if (verses.length !== count || verses.some((v, i) => v.verse !== i + 1)) throw new Error("Data ayat tidak lengkap.");
  return { demo: !!json.demo, verses };
}
