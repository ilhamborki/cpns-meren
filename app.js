const app = document.querySelector('#app');
const huruf = 'ABCDE';
const bagian = [['TWK','Tes Wawasan Kebangsaan',25],['TIU','Tes Intelegensia Umum',35],['TKP','Tes Karakteristik Pribadi',40]];
const kunci = nomor => `latihan-skd-v1-${nomor}`;
let paket, soal, sesi;

function baca(nomor) {
  try { return JSON.parse(localStorage.getItem(kunci(nomor))); }
  catch { return null; }
}
function simpan() {
  try { localStorage.setItem(kunci(paket), JSON.stringify(sesi)); }
  catch { /* Latihan tetap berjalan ketika penyimpanan browser diblokir. */ }
}
function beranda() {
  const daftar = Array.from({length:10}, (_, i) => {
    const sesi = baca(i+1);
    const jumlah = sesi?.jawaban.filter(x=>x !== null).length ?? 0;
    return {
      nomor: i+1, nama: 'Paket ' + String(i+1).padStart(2,'0'),
      jumlah, aktif: sesi && !sesi.selesai, selesai: sesi?.selesai,
      aksi: sesi?.selesai ? 'Lihat hasil' : sesi ? 'Lanjutkan latihan' : 'Mulai latihan'
    };
  });
  let indeks = Math.max(0, daftar.findIndex(p=>p.aktif));
  if (!daftar[indeks].aktif) indeks = Math.max(0, daftar.findIndex(p=>!p.selesai));
  app.innerHTML = `
    <section class="hero" aria-label="Sorotan paket">
      <div id="sorotan" aria-live="polite"></div>
      <div class="controls">
        <button aria-label="Paket sebelumnya">←</button>
        <span id="urutan"></span>
        <button aria-label="Paket berikutnya">→</button>
      </div>
    </section>
    <div class="exam-title"><h2>Semua paket</h2><small class="muted">${daftar.filter(p=>p.selesai).length} dari 10 selesai</small></div>
    <div class="grid">${daftar.map(p => `
      <button type="button" class="card" data-paket="${p.nomor}">
        <strong>${p.nama}</strong>
        <small>${p.selesai?'Selesai ✓':p.jumlah+' / 100 dijawab'}</small>
        <progress aria-label="Jawaban ${p.nama}" value="${p.jumlah}" max="100"></progress>
        <span>${p.aksi} ↗</span>
      </button>`).join('')}</div>`;
  function sorot() {
    const p = daftar[indeks];
    document.querySelector('#sorotan').innerHTML = `
      <div class="glyph" aria-hidden="true">${p.nama.slice(-2)}</div>
      <b class="label">LATIHAN SKD CPNS</b>
      <h1>${p.nama}</h1>
      <div class="sections">${bagian.map(([id,nama,jumlah])=>`<span title="${nama}">${jumlah} ${id}</span>`).join('')}</div>
      <p>${p.selesai?'Lihat skor dan pelajari pembahasan tiap soal.':p.aktif?p.jumlah+' dari 100 soal sudah dijawab. Lanjutkan dari posisi terakhir.':'Kerjakan 100 soal, lalu cek skor dan pembahasanmu.'}</p>
      <button class="primary" data-paket="${p.nomor}">${p.aksi} →</button>`;
    document.querySelector('#urutan').textContent = (indeks+1)+' / '+daftar.length;
  }
  app.querySelectorAll('.controls button').forEach((button,i)=>{
    button.onclick = () => {
      indeks = (indeks + (i ? 1 : -1) + daftar.length) % daftar.length;
      sorot();
    };
  });
  sorot();
  window.scrollTo(0,0);
}
function mulai(nomor, ulang = false) {
  paket = nomor;
  soal = buatPaket(nomor);
  sesi = (!ulang && baca(nomor)) || { posisi: 0, jawaban: Array(soal.length).fill(null), selesai: false };
  simpan();
  tampil(true);
}
function skor(tes) {
  return soal.reduce((jumlah, item, i) =>
    jumlah + ((!tes || item.tes === tes) ? (item.opsi[sesi.jawaban[i]]?.nilai ?? 0) : 0), 0);
}
function tampil(fokus = false) {
  const {posisi, selesai, jawaban} = sesi;
  const item = soal[posisi];
  const terjawab = jawaban.filter(x=>x !== null).length;
  app.innerHTML = `
    <div class="exam-title"><h1>Paket ${String(paket).padStart(2, '0')}</h1>
    <button class="plain" data-aksi="${selesai?'ulang':'selesai'}">${selesai?'Ulangi paket':'Akhiri latihan'}</button></div>
    ${selesai ? `<section class="panel" aria-label="Hasil latihan"><div class="score">${skor()} / 500</div>
      <div class="legend">${bagian.map(([id,,jumlah])=>`<span>${id} <strong>${skor(id)}/${jumlah*5}</strong></span>`).join(' · ')}</div>
      <p class="muted">${terjawab} dari 100 soal dijawab. Pilih nomor untuk membaca pembahasan.</p></section>` : ''}
    <div class="exam"><section class="panel">
      <p class="muted">${item.tes} · ${item.topik} · Soal ${posisi+1}/100</p>
      <h2 id="pertanyaan" tabindex="-1">${item.pertanyaan}</h2>
      <div aria-labelledby="pertanyaan">${item.opsi.map((opsi,i)=>{
        const isi = `<b>${huruf[i]}</b><span>${opsi.teks}</span>`;
        return selesai
          ? `<div class="option ${opsi.nilai===5?'best':''}">${isi}<em>${opsi.nilai} poin${jawaban[posisi]===i?' · Pilihan Anda':''}</em></div>`
          : `<button class="option" data-pilih="${i}" aria-pressed="${jawaban[posisi]===i}">${isi}</button>`;
      }).join('')}</div>
      ${selesai ? `<h3>Pembahasan</h3><p>${item.pembahasan}</p>` : ''}
      <div class="actions">
        <button class="plain" data-ke="${posisi-1}" ${posisi===0?'disabled':''}>Sebelumnya</button>
        ${!selesai && jawaban[posisi]!==null ? '<button class="plain" data-aksi="hapus">Kosongkan</button>' : ''}
        <button class="primary" data-ke="${posisi+1}" ${posisi===99?'disabled':''}>Selanjutnya</button>
      </div></section>
      <aside class="panel">
        <h3>Nomor soal</h3>
        <label for="progres">${terjawab} / 100 dijawab</label>
        <progress id="progres" value="${terjawab}" max="100"></progress>
        <div class="map">${soal.map(({tes},i)=>`<button aria-label="Soal ${i+1}, ${tes}${jawaban[i]===null?'':' sudah dijawab'}" data-ke="${i}" data-done="${jawaban[i]!==null}" aria-current="${i===posisi}">${i+1}</button>`).join('')}</div>
      </aside></div>`;
  if (fokus) document.querySelector('#pertanyaan').focus();
}
app.addEventListener('click', event => {
  const tombol = event.target.closest('button');
  if (!tombol || tombol.disabled || tombol.closest('.controls')) return;
  const {paket: nomor, pilih, ke, aksi} = tombol.dataset;
  if (nomor !== undefined) return mulai(Number(nomor));
  if (aksi === 'ulang') {
    if (confirm('Hapus hasil paket ini dan mulai latihan baru?')) mulai(paket, true);
    return;
  }
  if (aksi === 'selesai') {
    const kosong = sesi.jawaban.filter(x => x === null).length;
    if (!confirm(kosong ? `Masih ada ${kosong} soal kosong. Akhiri latihan?` : 'Akhiri latihan dan lihat hasil?')) return;
    sesi.selesai = true;
  }
  if (pilih !== undefined) sesi.jawaban[sesi.posisi] = Number(pilih);
  if (aksi === 'hapus') sesi.jawaban[sesi.posisi] = null;
  if (ke !== undefined) sesi.posisi = Number(ke);
  simpan();
  tampil(pilih === undefined);
  if (pilih !== undefined) app.querySelector(`[data-pilih="${pilih}"]`).focus({preventScroll:true});
});
document.querySelector('#home').addEventListener('click', beranda);
beranda();
