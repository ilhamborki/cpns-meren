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
  app.innerHTML = `
    <section class="hero">
      <h1>Latihan SKD CPNS</h1>
      <p>Kerjakan 10 paket latihan, masing-masing berisi 100 soal. Lihat skor dan pembahasan setelah menyelesaikan paket.</p>
      <div class="sections">${bagian.map(([id,nama,jumlah])=>`<span title="${nama}">${jumlah} ${id}</span>`).join('')}</div>
    </section>
    <h2>Pilih paket</h2>
    <div class="grid">${Array.from({length:10}, (_, i) => {
      const nomor = i + 1;
      const tersimpan = baca(nomor);
      const status = tersimpan?.selesai ? 'Lihat hasil' : tersimpan ? 'Lanjutkan latihan' : 'Mulai latihan';
      return `<button type="button" class="card" data-paket="${nomor}"><strong>Paket ${String(nomor).padStart(2,'0')}</strong><small>${status}</small></button>`;
    }).join('')}</div>`;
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
  if (!tombol || tombol.disabled) return;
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
