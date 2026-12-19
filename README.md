# CS Tools Rafting – Setup per Customer

1. Salin `config.private.example.json` -> `config.private.json`, isi HPP, brand, rekening, dan 2 password
   (`csPassword` untuk staf CS, `adminPassword` untuk owner/lihat HPP). File ini TIDAK ikut ke GitHub.
2. `npm install` lalu `npm run encrypt` -> membuat `public/config.enc.json` (terenkripsi AES-256, aman di-commit).
3. Test lokal: `npm run dev`. Build: `npm run build` -> folder `out/`.
4. Push ke GitHub (boleh repo public). Settings > Pages > Source: **GitHub Actions**.
   - Project site (user.github.io/nama-repo): Settings > Variables > Actions, buat `BASE_PATH` = `/nama-repo`.
   - Custom domain: kosongkan `BASE_PATH`, isi domain di Settings > Pages.
5. Ganti HPP/password: edit `config.private.json`, `npm run encrypt`, commit `public/config.enc.json`, push.

Role: password CS hanya membuka harga jual & teks WA (HPP tidak ada di data CS). Password admin membuka HPP, profit, dan pengaturan.
