"use client";
import { useState, useEffect, useMemo } from "react";
import { decrypt } from "../lib/crypto.mjs";
import { makeCalc, rp, MAXPAX } from "../lib/pricing.mjs";
import { templates, NAMES } from "../lib/templates.mjs";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
async function login(pw) {
  const e = await (await fetch(`${BASE}/config.enc.json`, { cache: "no-store" })).json();
  for (const role of ["admin", "cs"]) {
    try { return { role, data: JSON.parse(await decrypt(e[role], pw)) }; } catch {}
  }
  return null;
}

export default function Page() {
  const [s, setS] = useState(null), [boot, setBoot] = useState(true);
  useEffect(() => {
    const pw = sessionStorage.getItem("pw");
    (pw ? login(pw) : Promise.resolve(null)).then((r) => { setS(r); setBoot(false); }).catch(() => setBoot(false));
  }, []);
  if (boot) return null;
  if (!s) return <Login onOk={(r, pw) => { sessionStorage.setItem("pw", pw); setS(r); }} />;
  return <Tool s={s} out={() => { sessionStorage.removeItem("pw"); setS(null); }} />;
}

function Login({ onOk }) {
  const [pw, setPw] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { const r = await login(pw); r ? onOk(r, pw) : setErr("Password salah."); } catch { setErr("Gagal memuat konfigurasi."); }
    setBusy(false);
  };
  return (
    <main className="min-h-screen grid place-items-center p-4">
      <form onSubmit={go} className="card w-full max-w-sm">
        <div className="text-3xl mb-1">🛶</div>
        <h1 className="text-xl font-bold">CS Tools Rafting</h1>
        <p className="text-sm text-mu mb-2">Masuk untuk membuka kalkulator harga.</p>
        <input className="inp" type="password" autoFocus placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
        {err && <p className="text-sm mt-2 text-red-500">{err}</p>}
        <button disabled={busy || !pw} className="btn w-full mt-3 !bg-pr text-white font-semibold disabled:opacity-50">{busy ? "Memeriksa…" : "Masuk"}</button>
      </form>
    </main>
  );
}

function Tool({ s, out }) {
  const admin = s.role === "admin";
  const [f, setF] = useState({ nama: "", hp: "", tgl: "", jam: "09.00" });
  const [pax, setPax] = useState(10), [tab, setTab] = useState(0), [msg, setMsg] = useState("");
  const [ov, setOv] = useState({});
  const [hide, setHide] = useState(false);
  useEffect(() => { try { setOv(JSON.parse(localStorage.getItem("ov") || "{}")); } catch {} }, []);
  const cfg = useMemo(() => (admin ? { ...s.data, ...ov } : s.data), [s, ov, admin]);
  const calc = useMemo(() => makeCalc(cfg), [cfg]);
  const p = Math.min(MAXPAX, Math.max(1, pax || 1)), c = calc(p);
  const text = templates(c, cfg, f, calc)[tab];
  const setO = (k, v) => { const n = { ...ov, [k]: Number(v) }; setOv(n); try { localStorage.setItem("ov", JSON.stringify(n)); } catch {} };
  const ff = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }), className: "inp" });
  const showInt = admin && !hide;
  return (
    <div className="max-w-5xl mx-auto p-3">
      <header className="flex justify-between items-center mb-3">
        <h1 className="text-lg font-bold">🛶 {cfg.brand}</h1>
        <div className="flex gap-2">
          {admin && <button className="btn" onClick={() => setHide(!hide)}>👁 HPP</button>}
          <button className="btn" onClick={out}>Keluar</button>
        </div>
      </header>
      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <div className="card">
            <div className="h2">Data Lead</div>
            <label className="lbl">Jumlah peserta (pax)</label>
            <div className="flex gap-2">
              <button className="btn" onClick={() => setPax(Math.max(1, p - 1))}>−</button>
              <input className="inp text-center text-2xl font-bold" type="number" value={pax} onChange={(e) => setPax(+e.target.value)} />
              <button className="btn" onClick={() => setPax(Math.min(MAXPAX, p + 1))}>+</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="lbl">Nama</label><input {...ff("nama")} placeholder="Kak Budi" /></div>
              <div><label className="lbl">No. WA</label><input {...ff("hp")} placeholder="62812…" /></div>
              <div><label className="lbl">Tanggal</label><input {...ff("tgl")} placeholder="Sabtu, 10 Jan" /></div>
              <div><label className="lbl">Jam start</label><input {...ff("jam")} /></div>
            </div>
            {p < c.bill && <p className="text-sm mt-2 text-amber-600">⚠ Minimal {c.bill} pax ditagih.</p>}
          </div>
          <div className="card">
            <div className="h2">Harga</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-pr2 rounded-lg p-2"><small className="text-mu">Harga / pax</small><div className="text-2xl font-bold">{rp(c.pp)}</div></div>
              <div className="bg-pr2 rounded-lg p-2"><small className="text-mu">Total</small><div className="text-2xl font-bold">{rp(c.tot)}</div></div>
              {showInt && <>
                <div className="bg-pr2 rounded-lg p-2"><small className="text-mu">HPP</small><div className="font-semibold">{rp(c.hpp)}</div></div>
                <div className="bg-pr2 rounded-lg p-2"><small className="text-mu">Profit · margin</small><div className="font-semibold text-ok">{rp(c.prf)} · {c.mg.toFixed(0)}%</div></div>
              </>}
            </div>
            {showInt && <table className="w-full text-sm mt-3"><tbody>{c.rows.map((r) => <tr key={r[0]} className="border-b border-bd"><td className="py-1">{r[0]}</td><td className="text-right">{rp(r[1])}</td></tr>)}</tbody></table>}
          </div>
          {showInt && (
            <div className="card">
              <div className="h2">Atur cepat (tersimpan di browser ini)</div>
              <div className="grid grid-cols-3 gap-2">
                {[["margin", "Margin %"], ["minPax", "Min pax"], ["dp", "DP %"]].map(([k, l]) => (
                  <div key={k}><label className="lbl">{l}</label><input className="inp" type="number" value={cfg[k]} onChange={(e) => setO(k, e.target.value)} /></div>
                ))}
              </div>
              <p className="text-xs text-mu mt-2">Perubahan HPP/komponen: edit config.private.json lalu jalankan npm run encrypt.</p>
            </div>
          )}
        </div>
        <div>
          <div className="card">
            <div className="h2">Balasan WhatsApp</div>
            <div className="flex flex-wrap gap-2 mb-2">
              {NAMES.map((n, i) => <button key={n} onClick={() => setTab(i)} className={"btn " + (i === tab ? "!bg-pr2 !border-pr text-pr" : "")}>{n}</button>)}
            </div>
            <textarea className="inp h-72 leading-relaxed" value={text} readOnly />
            <div className="flex gap-2 mt-2">
              <button className="btn !bg-pr text-white" onClick={() => navigator.clipboard.writeText(text).then(() => setMsg("Tersalin ✓"))}>📋 Salin</button>
              <button className="btn !bg-green-600 text-white" onClick={() => window.open("https://wa.me/" + f.hp.replace(/\D/g, "").replace(/^0/, "62") + "?text=" + encodeURIComponent(text), "_blank")}>Buka WhatsApp</button>
            </div>
            <p className="text-xs text-mu mt-1">{msg}</p>
          </div>
          <div className="card">
            <div className="h2">Tabel harga per pax</div>
            <div className="max-h-64 overflow-auto"><table className="w-full text-sm">
              <thead><tr className="text-mu"><th className="text-left">Pax</th><th className="text-right">Perahu</th><th className="text-right">/pax</th><th className="text-right">Total</th></tr></thead>
              <tbody>{Array.from({ length: 40 }, (_, i) => i + 1).map((n) => { const x = calc(n); return (
                <tr key={n} className={"border-b border-bd " + (n === p ? "bg-pr2 font-semibold" : "")}><td>{n}</td><td className="text-right">{x.boats}</td><td className="text-right">{rp(x.pp)}</td><td className="text-right">{rp(x.tot)}</td></tr>); })}</tbody>
            </table></div>
          </div>
        </div>
      </div>
    </div>
  );
}
