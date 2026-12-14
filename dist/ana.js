// Giriş (V2): döngü, dokunma — sürükleyerek ek/hasat, uzun bas → taşı, hayalet yerleştirme; kayıt, olaylar.
import * as O from './oyun.js';
                                             
import { ciz, kam, K, DUNYA, vurus, karo, resimleriYukle, yuzenMetin, gemiKalk, sars, secim, yer, yerAktif, yerlestirBasla, tasiBasla, yerIptal, yerOnayla, yerNeden } from './ciz.js';
import { arayuzKur, durumDegis, ac, toast, yenile, hiz, tamEkran, acikEkran } from './arayuz.js';
import { URUNLER, SINIFLAR, YAPILAR, KAYIT_SURUM, BUZLAR } from './veri.js';
                                         

const ANAHTAR = 'spacefarm_kayit_v2';
const tuval = document.getElementById('tuval')                     ;
const g = tuval.getContext('2d') ;
let W = 0, H = 0, dpr = 1;
let d       ;

function yukle()        {
  try {
    const k = localStorage.getItem(ANAHTAR);
    if (k) {
      const x = JSON.parse(k)         ;
      if (x.surum === KAYIT_SURUM) {
        if (!x.acilis) O.herSeyAcik(x);
        const gecen = (Date.now() - x.kayit) / 1000;
        if (gecen > 30) {
          const oz = O.offlineIlerle(x, gecen);
          setTimeout(() => tamEkran('Sen yokken çiftlik çalıştı', `<p>${Math.round(oz.sn / 60)} dk geçti${oz.kesildi ? ' (en fazla 6 saat sayılır)' : ''}.</p>
            <p>💧 Su ${oz.su >= 0 ? '+' : ''}${oz.su} · 🌱 ${oz.hazir} tarla hasada hazır${oz.hasat.length ? ' · 🧺 ' + oz.hasat.join(', ') : ''}${oz.islenen.length ? ' · ⚙ ' + oz.islenen.join(', ') : ''}</p>
            <p><small>Fırtına, banka ve acil kontrat süreleri sen yokken durur. Yalnız K3 otomasyonlu tarlalar sen yokken eker/hasat eder.</small></p>`), 300);
        }
        return x;
      }
    }
  } catch { /* bozuk kayıt: yeni oyun */ }
  return O.yeniDurum();
}
function kaydet() { if (location.hash.includes('demo')) return; d.kayit = Date.now(); try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch { /* yer yok */ } }

function boyut() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  tuval.width = W * dpr; tuval.height = H * dpr; tuval.style.width = W + 'px'; tuval.style.height = H + 'px';
  kam.olcek = Math.max(W / 720, H / 1300);
  sinirla();
}
function sinirla() {
  const vw = W / kam.olcek, vh = H / kam.olcek;
  kam.x = Math.max(-40, Math.min(DUNYA.w - vw + 40, kam.x));
  kam.y = Math.max(-60, Math.min(DUNYA.h - vh + 140, kam.y));
  if (vw > DUNYA.w + 80) kam.x = (DUNYA.w - vw) / 2;
}
const dunya = (sx        , sy        ) => ({ x: kam.x + sx / kam.olcek, y: kam.y + sy / kam.olcek });
function odakla(tx        , ty        ) { kam.x = tx * K - W / kam.olcek / 2; kam.y = ty * K - H / kam.olcek / 2; sinirla(); }

// ---------- tohum seçimi ----------
function ekilecek()                {
  if (secim.tohum && (d.tohum[secim.tohum] || 0) > 0 && O.urunAcik(d, secim.tohum)) return secim.tohum;
  return Object.keys(URUNLER).find(k => (d.tohum[k] || 0) > 0 && O.urunAcik(d, k)) ?? null;
}
const bosTarla = (s      ) => O.tarlaMi(s) && O.hazirYapi(s) && !s.urun && !s.oto;

// ---------- girdi ----------
                                                                                                
const isaretler = new Map                                  ();
let mod      = 'yok', basla = { x: 0, y: 0 }, kistirma = 0, uzunBas = 0, baslaYapi              = null;
let hayaletOfset = { x: 0, y: 0 }, dugmeAd = '', surukleSay = 0, ekTohum                = null;
const uzunIptal = () => { if (uzunBas) { clearTimeout(uzunBas); uzunBas = 0; } };

tuval.addEventListener('pointerdown', e => {
  tuval.setPointerCapture(e.pointerId); isaretler.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (isaretler.size === 2) { uzunIptal(); const [a, b] = [...isaretler.values()]; kistirma = Math.hypot(a.x - b.x, a.y - b.y); mod = 'pinch'; return; }
  if (isaretler.size > 2) return;
  basla = { x: e.clientX, y: e.clientY }; baslaYapi = null; surukleSay = 0;
  const w = dunya(e.clientX, e.clientY);
  if (yerAktif()) {
    for (const [ad, p] of Object.entries(yer.dugme)) if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 32) { mod = 'dugme'; dugmeAd = ad; return; }
    const k = karo(w.x, w.y), tip = yer.tasiId >= 0 ? O.yapiBul(d, yer.tasiId) .tip : yer.tip , T = YAPILAR[tip];
    if (k.x >= yer.x && k.x < yer.x + T.w && k.y >= yer.y && k.y < yer.y + T.h) { mod = 'hayalet'; hayaletOfset = { x: k.x - yer.x, y: k.y - yer.y }; }
    else mod = 'bekle';
    return;
  }
  mod = 'bekle';
  const h = vurus(d, w.x, w.y);
  if (h?.tur !== 'yapi') return;
  const s = h.s; baslaYapi = s;
  if (O.tarlaMi(s) && O.hazirYapi(s) && O.hazir(s)) { O.hasat(d, s.id); mod = 'hasat'; surukleSay = 1; return; }
  if (bosTarla(s)) mod = 'ekBekle';
  uzunBas = window.setTimeout(() => { // uzun bas → taşı
    uzunBas = 0; if (mod !== 'bekle' && mod !== 'ekBekle') return;
    tasiBasla(d, s.id); mod = 'yok'; navigator.vibrate?.(30);
    toast(`${YAPILAR[s.tip].ad}: yeni yerine sürükle, ✓ ile bırak (ücretsiz).`);
  }, 550);
});

tuval.addEventListener('pointermove', e => {
  const p = isaretler.get(e.pointerId); if (!p) return;
  if (isaretler.size === 2) {
    p.x = e.clientX; p.y = e.clientY; const [a, b] = [...isaretler.values()];
    const m = Math.hypot(a.x - b.x, a.y - b.y); if (kistirma > 0) yakinlas(m / kistirma, (a.x + b.x) / 2, (a.y + b.y) / 2); kistirma = m; return;
  }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  const uzak = Math.hypot(e.clientX - basla.x, e.clientY - basla.y) > 10;
  if (uzak) uzunIptal();
  const w = dunya(e.clientX, e.clientY);
  switch (mod) {
    case 'bekle': if (uzak) mod = 'pan'; else return; // düş: pan
    case 'pan': kam.x -= dx / kam.olcek; kam.y -= dy / kam.olcek; sinirla(); return;
    case 'hayalet': { const k = karo(w.x, w.y); yer.x = k.x - hayaletOfset.x; yer.y = k.y - hayaletOfset.y; return; }
    case 'hasat': {
      const h = vurus(d, w.x, w.y);
      if (h?.tur === 'yapi' && O.tarlaMi(h.s) && O.hazirYapi(h.s) && O.hazir(h.s) && O.hasat(d, h.s.id)) surukleSay++;
      return;
    }
    case 'ekBekle': {
      if (!uzak) return;
      ekTohum = ekilecek();
      if (!ekTohum) { toast('Tohum yok. Silodan tohuma çevir ya da tüccardan al.', 'kotu'); mod = 'pan'; return; }
      if (baslaYapi && O.ek(d, baslaYapi.id, ekTohum, true)) surukleSay = 1;
      mod = 'ek';
    } // düş: ek
    case 'ek': {
      const h = vurus(d, w.x, w.y);
      if (h?.tur === 'yapi' && bosTarla(h.s) && ekTohum) {
        if ((d.tohum[ekTohum] || 0) <= 0) { const y = ekilecek(); if (!y) return; ekTohum = y; }
        if (O.ek(d, h.s.id, ekTohum, true)) surukleSay++;
      }
      return;
    }
  }
});

const birak = (e              ) => {
  const tek = isaretler.size === 1; isaretler.delete(e.pointerId); uzunIptal();
  if (!tek) { if (isaretler.size === 0) mod = 'yok'; return; }
  const iptal = e.type !== 'pointerup';
  const w = dunya(e.clientX, e.clientY);
  if (!iptal) switch (mod) {
    case 'dugme': {
      const p = (yer.dugme       )[dugmeAd];
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 36) { if (dugmeAd === 'iptal') yerIptal(); else yerOnayla(d); }
      break;
    }
    case 'bekle':
      if (yerAktif()) { // boş yere dokun → hayaleti oraya taşı
        const k = karo(w.x, w.y), tip = yer.tasiId >= 0 ? O.yapiBul(d, yer.tasiId) .tip : yer.tip , T = YAPILAR[tip];
        yer.x = k.x - Math.floor((T.w - 1) / 2); yer.y = k.y - Math.floor((T.h - 1) / 2);
      } else dokun(w.x, w.y);
      break;
    case 'ekBekle': dokun(w.x, w.y); break;
    case 'ek': if (surukleSay > 1) yuzenMetin(w.x, w.y - 30, `${surukleSay} tarla ekildi`, '#d8ffc0'); if (ekTohum) secim.tohum = ekTohum; break;
    case 'hasat': if (surukleSay > 1) yuzenMetin(w.x, w.y - 30, `${surukleSay} tarla hasat`, '#ffe9a8'); break;
  }
  mod = 'yok';
};
tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
tuval.addEventListener('wheel', e => { e.preventDefault(); yakinlas(e.deltaY < 0 ? 1.1 : 0.9, e.clientX, e.clientY); }, { passive: false });
function yakinlas(f        , sx        , sy        ) {
  const w = dunya(sx, sy);
  const min = Math.max(W / (DUNYA.w + 40), H / (DUNYA.h + 200)), max = Math.max(W / 300, 1.6);
  kam.olcek = Math.max(min, Math.min(max, kam.olcek * f));
  kam.x = w.x - sx / kam.olcek; kam.y = w.y - sy / kam.olcek; sinirla();
}

function dokun(wx        , wy        ) {
  const h = vurus(d, wx, wy); if (!h) return;
  if (h.tur === 'kontratRozet') { ac({ tur: 'kontrat' }); return; }
  if (h.tur === 'kilit') {
    if (!d.acilis || d.acilis.bolge2 || d.bolge2) ac({ tur: 'terraform' });
    else toast('2. bölge daha sonra açılır — önce çiftliği büyüt ve ilk taksiti öde.', 'bilgi');
    return;
  }
  if (h.tur === 'bos') { secim.yapi = -1; return; }
  const s = h.s; secim.yapi = s.id;
  const T = YAPILAR[s.tip], ux = (s.x + T.w / 2) * K, uy = s.y * K;
  if (s.insa > 0) { yuzenMetin(ux, uy, `İnşa: ${Math.ceil(s.insa)} sn`, '#ffe9a8'); return; }
  if (O.tarlaMi(s)) {
    if (s.urun && !O.hazir(s) && !acikEkran()) yuzenMetin(ux, uy, `${Math.ceil(URUNLER[s.urun].sure - s.ilerleme)} sn`, '#fff');
    ac({ tur: 'tarla', id: s.id }       ); return;
  }
  if (s.tip === 'panel' && d.panelToz && d.firtina.durum !== 'aktif') { O.panelTemizle(d); return; }
  ac({ tur: 'yapi', id: s.id }       );
}

// ---------- olaylar ----------
function yapiUst(id        ) { const s = O.yapiBul(d, id); if (!s) return { x: DUNYA.w / 2, y: DUNYA.h / 2 }; const T = YAPILAR[s.tip]; return { x: (s.x + T.w / 2) * K, y: s.y * K }; }
function olaylariIsle() {
  while (O.olaylar.length) {
    const o = O.olaylar.shift() ;
    if (o.tur === 'mesaj') toast(o.metin, o.onem);
    else if (o.tur === 'hasat') { const p = yapiUst(o.tarla); yuzenMetin(p.x, p.y, `+${o.adet} ${URUNLER[o.urun].ad}`, '#ffe9a8'); }
    else if (o.tur === 'insaBitti') { const p = yapiUst(o.id); yuzenMetin(p.x, p.y, `${YAPILAR[o.tip].ad} hazır!`, '#c8ffd0'); }
    else if (o.tur === 'gorev') toast(`Görev tamam: ${o.metin}${o.odul ? ` (+${o.odul} ₵)` : ''}`, 'iyi');
    else if (o.tur === 'teslim') { gemiKalk(SINIFLAR[o.sinif].renk); toast(`Kontrat teslim edildi: +${o.odul} ₵`, 'iyi'); }
    else if (o.tur === 'firtinaVurdu') { sars(); toast(`Fırtına vurdu! ${o.kayip} tarla ürününü kaybetti, ${o.gerileyen} tarla geriledi.`, 'kotu'); }
    else if (o.tur === 'klimaks') tamEkran('BORÇ BİTTİ', `<p>Galaktik Kredi Birliği'ne son kuruşu ödedin.</p><p>Halvorsen ilk kez gülümsüyor: <i>"Hesabınız kapandı. Mars artık sizin."</i></p><p>Banka yeni bir <b>genişleme kredisi</b> teklif ediyor — almak senin kararın.</p>`, 'Çiftliğe dön');
  }
}

// ---------- döngü ----------
let son = performance.now(), birikim = 0, kayitSayac = 0, z = 0;
function kare(simdi        ) {
  const gercek = Math.min(0.25, (simdi - son) / 1000); son = simdi; z += gercek;
  birikim += gercek * hiz;
  while (birikim >= 0.1) { O.adim(d, 0.1); birikim -= 0.1; }
  olaylariIsle();
  ciz(g, d, W, H, dpr, z, gercek);
  yenile();
  kayitSayac += gercek; if (kayitSayac > 5 && !location.hash.includes('demo')) { kayitSayac = 0; kaydet(); }
  requestAnimationFrame(kare);
}

// Görsel test kancası: index.html#demo=<sn>&insa=1&ac=<ekran>&kam=<karoY>&yer=<tip>&tasi=<id>  (kayıt kullanılmaz)
function demo(p                 )        {
  const x = O.yeniDurum(); O.herSeyAcik(x); let s = 3; O.rastgeleAyarla(() => (s = (s * 16807) % 2147483647) / 2147483647);
  if (p.has('insa')) { // her yapı türünden birini kur (görsel test)
    x.kredi = 20000; x.merkezSv = 2; x.bitenArge.push('sera', 'batarya'); x.depo.lif = 10;
    const kur                              = [['eritici', BUZLAR[0].x, BUZLAR[0].y], ['panel', 10, 18], ['panel', 11, 18], ['silo', 1, 18],
      ['isleme', 10, 21], ['depo', 13, 18], ['arge', 13, 23], ['batarya', 14, 18], ['sera', 9, 24], ['tarla', 0, 23], ['tarla', 0, 15]];
    for (const [t, a, b] of kur) O.insaEt(x, t, a, b);
    x.kredi = 400;
  }
  const sure = +(p.get('demo') || 0);
  for (let t = 0; t < sure; t += 0.5) {
    for (const tr of O.tarlalar(x)) {
      if (!O.hazirYapi(tr)) continue;
      if (O.hazir(tr)) O.hasat(x, tr.id, true);
      if (!tr.urun) { const u = Object.keys(URUNLER).find(k => (x.tohum[k] || 0) > 0 && O.urunAcik(x, k)); if (u) O.ek(x, tr.id, u, true); else { const k = Object.keys(URUNLER).find(k => (x.depo[k] || 0) > 0); if (k) O.tohumaCevir(x, k); } }
    }
    for (const k of [...x.kontratlar]) if (O.teslimEdilebilir(x, k)) O.teslimEt(x, k.id);
    O.adim(x, 0.5);
  }
  O.olaylar.length = 0;
  return x;
}

function baslat() {
  const hp = new URLSearchParams(location.hash.slice(1));
  const demoMu = hp.has('demo');
  d = demoMu ? demo(hp) : yukle();
  arayuzKur(d, () => { d = O.yeniDurum(); durumDegis(d); kaydet(); (window       ).oyun.d = d; yerIptal(); }, odakla);
  boyut();
  const m = d.yapilar.find(s => s.tip === 'merkez') ; odakla(m.x + 1.5, m.y + 2.5);
  window.addEventListener('resize', boyut);
  document.addEventListener('visibilitychange', () => { if (document.hidden) kaydet(); else son = performance.now(); });
  window.addEventListener('pagehide', kaydet);
  (window       ).oyun = { get d() { return d; }, O, kam, ac, vurus: (wx        , wy        ) => vurus(d, wx, wy), yer, K, YAPILAR, URUNLER, yerNeden: () => yerNeden(d), acikEkran, yerlestirBasla: (t         ) => yerlestirBasla(d, t), tasiBasla: (id        ) => tasiBasla(d, id) };
  if (demoMu) {
    if (hp.get('kam')) odakla(GENIS_ORTA, +hp.get('kam') );
    if (hp.get('yer')) yerlestirBasla(d, hp.get('yer')           );
    if (hp.get('tasi')) tasiBasla(d, +hp.get('tasi') );
    if (hp.get('ac')) { const a = hp.get('ac') ; ac((a.startsWith('tarla') ? { tur: 'tarla', id: +a.slice(5) } : a.startsWith('yapi') ? { tur: 'yapi', id: +a.slice(4) } : { tur: a })       ); }
    window.removeEventListener('pagehide', kaydet);
  } else if (d.t < 1) setTimeout(() => tamEkran('Mars, Ares Vadisi', `<p>Galaktik Kredi Birliği sana bu araziyi <b>5.000 ₵ borçla</b> sattı.</p>
    <p>İlk iş: boş tarlaya dokunup <b>Mısır ek</b>. Su, enerji ve yeni yapılar adım adım açılacak.</p>
    <p><small>Tarlalarda sürükleyerek toplu ek/hasat yap; bir yapıya uzun basarak taşı.</small></p>`, 'Başla'), 200);
  requestAnimationFrame(kare);
}
const GENIS_ORTA = DUNYA.w / K / 2;
resimleriYukle(['yasam', 'silo', 'isleme', 'buz_eritici', 'gunes_panel', 'misir', 'bezelye', 'pamuk', 'bugday']).then(baslat);
