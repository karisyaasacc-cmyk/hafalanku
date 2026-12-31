import { useEffect, useState } from "react";
import { SURAHS, juzRanges } from "./lib/meta.mjs";
import { DAYS, done, ids, surahIds, juzIds, percent } from "./lib/progress.mjs";
import { getVerses, type Verse } from "./services/quran/quranService";

type St = "BELUM_HAFAL" | "SEDANG_MENGHAFAL" | "HAFAL" | "LANCAR";
type Rec = { st: St; step: number; due: number; reviewed?: boolean };
type Data = { rec: Record<string, Rec>; history: string[]; dark?: boolean };
const LABEL: Record<St, string> = { BELUM_HAFAL: "Belum hafal", SEDANG_MENGHAFAL: "Sedang menghafal", HAFAL: "Hafal", LANCAR: "Lancar" };
const STATES = Object.keys(LABEL) as St[];
const DAY = 864e5;

const Bar = ({ value }: { value: number }) => <div className="h-3 rounded-full bg-blue" role="progressbar" aria-valuenow={value}><div className="h-3 rounded-full bg-pink" style={{ width: `${value}%` }} /></div>;
const card = "rounded-3xl border border-blue p-4 shadow-sm text-left w-full";

export default function App() {
  const [data, setData] = useState<Data>(() => { try { return JSON.parse(localStorage.getItem("hafalanku") ?? "") } catch { return { rec: {}, history: [] } } });
  const [tab, setTab] = useState("Home");
  const [surah, setSurah] = useState(1);
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(7);
  const [quran, setQuran] = useState<{ demo?: boolean; verses?: Verse[]; error?: string }>({});
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [retry, setRetry] = useState(0);

  useEffect(() => { try { localStorage.setItem("hafalanku", JSON.stringify(data)) } catch {} document.body.classList.toggle("dark", !!data.dark) }, [data]);
  useEffect(() => { let live = true; setQuran({}); getVerses(surah).then(q => live && setQuran(q), e => live && setQuran({ error: e.message })); return () => { live = false } }, [surah, retry]);

  const go = (s: number, a = 1, b = SURAHS[s - 1].ayahCount) => { setSurah(s); setFrom(a); setTo(b); setOpen([]); setTab("Al-Qur'an") };
  const make = (st: St, old?: Rec): Rec => ({ ...old, st, step: 0, due: Date.now() + DAY });
  const apply = (keys: string[], st: St) => setData(d => ({ ...d, rec: { ...d.rec, ...Object.fromEntries(keys.map(k => [k, make(st, d.rec[k])])) } }));
  const setor = (st: St) => { apply(ids(surah, from, to), st); setData(d => ({ ...d, history: [`${new Date().toLocaleDateString("id-ID")}: setoran ${SURAHS[surah - 1].name} ${from}–${to}, ${LABEL[st]}${note && ` (${note})`}`, ...d.history] })); setNote("") };
  const review = (k: string, ok: boolean) => setData(d => {
    const r = d.rec[k], step = ok ? Math.min(r.step + 1, DAYS.length - 1) : 0;
    return { ...d, rec: { ...d.rec, [k]: { st: ok ? "LANCAR" : "HAFAL", step, due: Date.now() + DAYS[step] * DAY, reviewed: true } }, history: [`${new Date().toLocaleDateString("id-ID")}: murajaah ${k}, ${ok ? "lancar" : "perlu diulang"}`, ...d.history] };
  });
  const clamp = (n: number) => Math.min(SURAHS[surah - 1].ayahCount, Math.max(1, n || 1));
  const all = Object.values(data.rec);
  const due = Object.entries(data.rec).filter(([, r]) => done(r) && r.due <= Date.now());
  const finished = SURAHS.filter(s => percent(surahIds(s.number), data.rec) === 100).length;

  return <main className="mx-auto max-w-2xl space-y-4 px-4 pt-6 pb-28">
    <header><h1 className="text-3xl font-bold text-pink">HafalanKu</h1><p className="text-sm">Teman Setia Menjaga Hafalan Al-Qur'an</p></header>
    {tab === "Home" && <>
      <section className={card}><p className="mb-2">{all.filter(done).length} dari 6.236 ayat dihafal, {all.filter(r => r.st === "LANCAR").length} lancar, {finished} surah selesai.</p><Bar value={Math.floor(all.filter(done).length / 6236 * 100)} /></section>
      <button className={`${card} bg-lemon text-ink`} onClick={() => setTab("Murajaah")}>{due.length} ayat perlu murajaah hari ini</button>
      <button className={`${card} bg-pink font-bold text-ink`} onClick={() => setTab("Al-Qur'an")}>Mulai hafalan</button>
      <h2 className="font-bold">Aktivitas terakhir</h2>{data.history.slice(0, 5).map((h, i) => <p key={i}>{h}</p>)}{!data.history.length && <p>Belum ada. Mulai setoran pertama Anda.</p>}
      <button onClick={() => setData({ ...data, dark: !data.dark })}>{data.dark ? "Mode terang" : "Mode gelap"}</button>
    </>}
    {tab === "Al-Qur'an" && <>
      <select className="w-full" aria-label="Surah" value={surah} onChange={e => go(+e.target.value)}>{SURAHS.map(s => <option key={s.number} value={s.number}>{s.number}. {s.name}</option>)}</select>
      <div className="flex flex-wrap items-center gap-2">
        <label>Ayat <input className="w-20" type="number" value={from} onChange={e => { const n = clamp(+e.target.value); setFrom(n); if (n > to) setTo(n) }} /></label>
        <label>sampai <input className="w-20" type="number" value={to} onChange={e => { const n = clamp(+e.target.value); setTo(n); if (n < from) setFrom(n) }} /></label>
        <button onClick={() => { setHide(!hide); setOpen([]) }}>{hide ? "Tampilkan semua" : "Mode hafalan"}</button>
      </div>
      {quran.demo && <p className="rounded-2xl bg-lemon p-3 font-bold text-ink">DEVELOPMENT DATA: ini data simulasi, bukan teks Al-Qur'an.</p>}
      {quran.error ? <p>{quran.error} <button onClick={() => setRetry(retry + 1)}>Coba lagi</button></p> : !quran.verses ? <p>Memuat ayat…</p> : quran.verses.slice(from - 1, to).map(v => {
        const k = `${surah}:${v.verse}`;
        return <article key={k} className={card}>
          <div className="flex justify-between gap-2"><b>Ayat {v.verse}</b><select aria-label={`Status ayat ${v.verse}`} value={data.rec[k]?.st ?? "BELUM_HAFAL"} onChange={e => apply([k], e.target.value as St)}>{STATES.map(s => <option key={s} value={s}>{LABEL[s]}</option>)}</select></div>
          {hide && !open.includes(v.verse) ? <button className="mt-3 w-full border-dashed bg-blue text-ink" onClick={() => setOpen([...open, v.verse])}>Ingat dulu, lalu ketuk untuk memeriksa</button> : <><p dir="rtl" lang="ar" className="font-arab text-3xl leading-loose">{v.arabic}</p><p>{v.translation}</p></>}
        </article>;
      })}
      {quran.demo === false && <p className="text-sm">Sumber teks Al-Qur'an: API Qur'an Kemenag — Lajnah Pentashihan Mushaf Al-Qur'an, Kementerian Agama Republik Indonesia.</p>}
      <section className={card}><h2 className="font-bold">Setoran ayat {from}–{to}</h2>
        <input className="my-2 w-full" placeholder="Catatan kesalahan / nama penilai" value={note} onChange={e => setNote(e.target.value)} />
        <div className="flex flex-wrap gap-2">{STATES.slice(1).map(s => <button key={s} onClick={() => setor(s)}>Simpan: {LABEL[s]}</button>)}</div></section>
    </>}
    {tab === "Murajaah" && <>
      {!due.length && <p>Tidak ada jadwal hari ini. Ayat yang dihafal akan muncul sesuai jadwalnya.</p>}
      {due.slice(0, 30).map(([k]) => { const [s, a] = k.split(":").map(Number); return <div key={k} className={card}>
        <button onClick={() => { go(s, a, a); setHide(true) }}>Uji {SURAHS[s - 1].name} ayat {a}</button>
        <div className="mt-2 flex gap-2"><button className="bg-lime text-ink" onClick={() => review(k, true)}>Lancar</button><button className="bg-violet text-ink" onClick={() => review(k, false)}>Perlu diulang</button></div></div> })}
    </>}
    {tab === "Surah" && <>
      <select aria-label="Filter" value={filter} onChange={e => setFilter(e.target.value)}>{["Semua", "Belum Dimulai", "Sedang Dihafalkan", "Selesai"].map(f => <option key={f}>{f}</option>)}</select>
      {SURAHS.map(s => { const list = surahIds(s.number), n = list.filter(k => done(data.rec[k])).length, lancar = list.filter(k => data.rec[k]?.st === "LANCAR").length;
        const status = n === list.length ? "Selesai" : list.some(k => data.rec[k] && data.rec[k].st !== "BELUM_HAFAL") ? "Sedang Dihafalkan" : "Belum Dimulai";
        return filter !== "Semua" && filter !== status ? null : <button key={s.number} className={card} onClick={() => go(s.number)}><b>{s.number}. {s.name}</b><p className="text-sm">{status}: {n}/{s.ayahCount} dihafal, {lancar} lancar, sisa {s.ayahCount - n} ({percent(list, data.rec)}%)</p><Bar value={percent(list, data.rec)} /></button> })}
    </>}
    {tab === "Juz" && <><h2 className="font-bold">Perjalanan 30 Juz</h2><p className="text-sm">Batas juz perlu diverifikasi dengan mushaf Kemenag.</p>
      <div className="grid grid-cols-2 gap-3">{Array.from({ length: 30 }, (_, i) => { const list = juzIds(i + 1), r = juzRanges(i + 1)[0];
        return <button key={i} className={card} onClick={() => go(r.surah, r.from, r.to)}><b>Juz {i + 1}</b><p className="text-sm">{list.filter(k => done(data.rec[k])).length}/{list.length} dihafal, {list.filter(k => data.rec[k]?.reviewed).length} dimurajaah</p><Bar value={percent(list, data.rec)} /></button> })}</div></>}
    <nav className="fixed inset-x-0 bottom-0 flex justify-center gap-1 border-t border-blue bg-white px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] text-sm text-ink">{["Home", "Al-Qur'an", "Murajaah", "Surah", "Juz"].map(t => <button key={t} aria-current={tab === t} className={tab === t ? "bg-pink font-bold" : ""} onClick={() => setTab(t)}>{t}</button>)}</nav>
  </main>;
}
