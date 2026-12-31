declare const process: { env: Record<string, string | undefined> };

// ISI sesuai dokumentasi resmi Kemenag: susunan URL dan pemetaan respons.
// Jangan mengubah teks ayat.
function buildUrl(_base: string, _surah: number): string { throw new Error("buildUrl belum diisi"); }
function mapVerses(_raw: unknown): { verse: number; arabic: string; translation: string }[] { throw new Error("mapVerses belum diisi"); }

export async function GET(req: Request) {
  const surah = Number(new URL(req.url).searchParams.get("surah"));
  if (!Number.isInteger(surah) || surah < 1 || surah > 114) return Response.json({ error: "Nomor surah tidak valid" }, { status: 400 });
  const { KEMENAG_API_URL: base, KEMENAG_AUTH_HEADER: h, KEMENAG_AUTH_VALUE: v } = process.env;
  if (!base) return Response.json({ demo: true });
  try {
    const res = await fetch(buildUrl(base, surah), { headers: h ? { [h]: v ?? "" } : {}, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Sumber menjawab ${res.status}`);
    return Response.json({ verses: mapVerses(await res.json()) }, { headers: { "Cache-Control": "s-maxage=86400" } });
  } catch (e) {
    console.error(e instanceof Error ? e.message : "gagal");
    return Response.json({ error: "Ayat belum bisa dimuat. Coba lagi." }, { status: 502 });
  }
}
