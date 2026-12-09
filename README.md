# Latihan SKD CPNS

Situs statis berbahasa Indonesia untuk 10 paket latihan, masing-masing berisi 100 soal.

| Tes | Soal per paket | Skor maksimal |
| --- | ---: | ---: |
| Tes Wawasan Kebangsaan (TWK) | 25 | 125 |
| Tes Intelegensia Umum (TIU) | 35 | 175 |
| Tes Karakteristik Pribadi (TKP) | 40 | 200 |

Buka `index.html` di browser atau jalankan `python3 -m http.server 3000` dari direktori proyek, lalu akses `http://localhost:3000`.

TWK dan TIU memberi 5 poin untuk jawaban benar. Opsi TKP bernilai 1–5. Soal tanpa jawaban bernilai 0. Setiap soal memiliki pembahasan setelah paket diselesaikan. Jawaban dan hasil tersimpan di browser perangkat yang digunakan.

Paket ini memakai format latihan 100 soal. Soal TWK dan TKP menggunakan skenario dasar berulang dengan latar berbeda. TIU memakai variasi parameter, pola, dan contoh verbal. Skor TKP merupakan pembobotan latihan. Rujukan materi konstitusi adalah UUD NRI Tahun 1945.

## GitHub Pages

Jika paket GitHub mendukung Pages dari repositori privat, pilih **Settings → Pages → Deploy from a branch**, lalu branch `main` dan direktori `/ (root)`. URL proyek untuk repositori ini adalah `https://ilhamborki.github.io/cpns-meren/`. Pada repositori privat milik akun pribadi, situs yang diterbitkan dapat diakses publik. Privasi repositori tidak melindungi HTML, JavaScript, dan kunci jawaban yang dikirim melalui situs.

[Dokumentasi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
