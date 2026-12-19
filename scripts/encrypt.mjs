import fs from "node:fs";
import { encrypt } from "../lib/crypto.mjs";
import { calc, MAXPAX } from "../lib/pricing.mjs";
const f = "config.private.json";
if (!fs.existsSync(f)) { console.error("Buat dulu " + f + " (salin dari config.private.example.json)"); process.exit(1); }
const { csPassword, adminPassword, ...cfg } = JSON.parse(fs.readFileSync(f, "utf8"));
if (!csPassword || !adminPassword) { console.error("csPassword & adminPassword wajib diisi"); process.exit(1); }
const table = [null];
for (let p = 1; p <= MAXPAX; p++) { const { bill, boats, pp, tot } = calc(cfg, p); table.push({ bill, boats, pp, tot }); }
const cs = { brand: cfg.brand, dp: cfg.dp, rek: cfg.rek, incl: cfg.incl, table };
const out = { cs: await encrypt(JSON.stringify(cs), csPassword), admin: await encrypt(JSON.stringify(cfg), adminPassword) };
fs.writeFileSync("public/config.enc.json", JSON.stringify(out));
console.log("OK -> public/config.enc.json (aman di-commit ke GitHub)");
