import { rp } from "./pricing.mjs";
export const NAMES = ["Penawaran", "Follow-up", "DP / Closing", "Keberatan harga"];
export function templates(c, cfg, f, calc) {
  const nm = f.nama.trim() || "Kak", tg = f.tgl.trim(), tgl = tg ? ` pada *${tg}*` : "";
  const dp = Math.ceil((c.tot * cfg.dp) / 100 / 1000) * 1000;
  const incl = cfg.incl.split(",").map((s) => "✅ " + s.trim()).join("\n");
  const head = `Halo ${nm === "Kak" ? "Kak" : "Kak " + nm} 👋 Terima kasih sudah menghubungi *${cfg.brand}*!\n\n`;
  let up = null;
  for (let p = c.pax + 1; p <= c.pax + 6 && !up; p++) { const x = calc(p); if (x.pp < c.pp) up = x; }
  return [
    head + `Untuk rafting Sungai Cisadane *${c.pax} orang*${tgl}, ini penawaran terbaik kami:\n\n💰 *${rp(c.pp)} / orang*\n🧾 Total: *${rp(c.tot)}* (${c.boats} perahu)` + (c.pax < c.bill ? `\n(minimal ${c.bill} peserta per booking)` : "") + `\n\nSudah termasuk:\n${incl}\n\nDurasi sekitar 2–3 jam, aman & dipandu skipper berpengalaman, cocok untuk pemula 🌊\n\n⏳ Slot ${tg ? "tanggal tersebut" : "weekend"} cepat penuh. Untuk amankan jadwal cukup DP *${rp(dp)}* (${cfg.dp}%), sisanya dibayar saat tiba di lokasi.\n\nBoleh kami kunci jadwalnya${tg ? "" : " — tanggal berapa Kak?"} 🙌`,
    `Halo ${nm} 😊 Kami follow-up penawaran rafting Cisadane untuk ${c.pax} orang (${rp(c.pp)}/orang).\n\nBiar tidak kehabisan slot${tgl}, jadwal bisa kami amankan hari ini dengan DP ${rp(dp)} saja.\n\nAda yang ingin ditanyakan dulu, Kak? Kami siap bantu 🙏`,
    `Siap Kak ${nm}! 🎉 Berikut detail pembayaran DP booking:\n\n📌 Rafting Cisadane · ${c.pax} orang${tgl}${f.jam ? " · start " + f.jam : ""}\n💳 DP: *${rp(dp)}*\n🏦 ${cfg.rek}\n\nSetelah transfer, mohon kirim bukti transfer + nama lengkap & no. HP PIC ya Kak. Sisa pelunasan *${rp(c.tot - dp)}* di lokasi.\n\nSetelah DP masuk, booking langsung kami kunci ✅`,
    `Terima kasih sudah mempertimbangkan Kak ${nm} 🙏 Harga kami sudah all-in (pemandu, alat safety, makan siang, kelapa + snack, transport lokal) jadi tidak ada biaya tambahan di lokasi.\n` + (up ? `\n💡 Tips hemat: kalau ikut *${up.pax} orang*, harga turun jadi *${rp(up.pp)}/orang* (hemat ${rp(c.pp - up.pp)} per orang). Bisa ajak teman lagi, Kak?\n` : "") + `\nKalau Kakak oke, kami bisa kunci jadwal dengan DP ${rp(dp)} saja. Bagaimana, Kak? 😊`
  ];
}
