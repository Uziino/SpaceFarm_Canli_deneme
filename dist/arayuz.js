// DOM arayüzü (V2): üst gösterge + akışlar, alt düğmeler (İnşa dahil), yapı ekranları, bildirimler.
import { URUNLER, MAMULLER, TARIFLER, ARGE, TERRAFORM, SINIFLAR, BANKACI, VELLARI_ANLAM, KONTRAT, DIL_KELIME, YAPILAR, MERKEZ_SV,
  OTOMASYON, CAM_FIYAT, BRANDA, AKIS, PROFILLER, KAP, GENISLEME_KREDISI, TAKSIT } from './veri.js';
                                                
import * as O from './oyun.js';
                                             
import { secim, yerlestirBasla, tasiBasla } from './ciz.js';

const $ = (s        ) => document.querySelector(s)               ;
const sn = (s        ) => { s = Math.max(0, Math.ceil(s)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s} sn`; };
const sayi = (n        ) => Math.floor(n).toLocaleString('tr-TR');
const ikon = (k        ) => {
  const u = URUNLER[k];
  if (u?.gorsel) return `<img class="ik" src="varlik/${u.gorsel}.png" alt="">`;
  const renk = u?.renk ?? MAMULLER[k]?.renk ?? '#ccc';
  return `<span class="ik kod ${MAMULLER[k] ? 'kutu' : 'yuvarlak'}" style="--r:${renk}"></span>`;
};
const liste = (r                        , sahip                         ) => Object.entries(r).map(([k, n]) => {
  const yok = sahip && (sahip[k] || 0) < n;
  return `<span class="${yok ? 'yok' : ''}">${ikon(k)}${n} ${O.ad(k)}${sahip ? ` <small>(${sahip[k] || 0})</small>` : ''}</span>`;
}).join(' ');
const cubuk = (oran        , renk = '#7fd36b') => `<div class="cubuk"><i style="width:${Math.max(0, Math.min(1, oran)) * 100}%;background:${renk}"></i></div>`;
const ok = (v        ) => Math.abs(v) < 0.005 ? '' : `<b style="color:${v > 0 ? '#3a9a3a' : '#d0402e'}">${v > 0 ? '▲' : '▼'}</b>`;
const akisYaz = (v        ) => Math.abs(v) < 0.005 ? '' : `<small style="color:${v > 0 ? '#9be37f' : '#ff8a7a'}">${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}/sn</small>`;

                                                                                                                                                    
let acik        = null; let sonHtml = '';
export let hiz = 1; export const hizAyarla = (h        ) => { hiz = h; };
let durumRef       ; let sifirla             = () => {};

export function arayuzKur(d       , sifirlaFn            ) {
  durumRef = d; sifirla = sifirlaFn;
  if (!document.querySelector('#altbar [data-ac="insa"]')) {
    const b = document.createElement('button'); b.dataset.ac = 'insa'; b.innerHTML = '<span class="e">🏗</span>İnşa';
    $('#altbar').insertBefore(b, $('#altbar').children[1] ?? null);
  }
  if (!document.getElementById('gorev')) { const g = document.createElement('div'); g.id = 'gorev'; $('#ust').appendChild(g); }
  $('#altbar').addEventListener('click', e => {
    const b = (e.target               ).closest('[data-ac]')                      ; if (b) ac({ tur: b.dataset.ac        });
  });
  $('#sayfa').addEventListener('click', e => {
    const b = (e.target               ).closest('[data-is]')                      ; if (!b || b.classList.contains('kapali')) return;
    eylem(b.dataset.is , b.dataset.a ?? '', b.dataset.b ?? '');
  });
  $('#ortu').addEventListener('click', e => { if (e.target === $('#ortu')) kapat(); });
  $('#hasatTum').addEventListener('click', () => { const n = O.hepsiniHasat(durumRef); if (n) toast(`${n} tarla hasat edildi`, 'iyi'); });
}
export function durumDegis(d       ) { durumRef = d; }
export function ac(e       ) { acik = e; sonHtml = ''; $('#ortu').classList.toggle('acik', !!e); yenile(true); }
export function kapat() { ac(null); }
export const acikEkran = () => acik;

export function toast(m        , onem                           = 'bilgi') {
  const t = document.createElement('div'); t.className = 'toast ' + onem; t.innerHTML = m;
  $('#toastlar').appendChild(t); setTimeout(() => t.classList.add('git'), 2600); setTimeout(() => t.remove(), 3200);
  const hepsi = $('#toastlar').children; if (hepsi.length > 4) hepsi[0].remove();
}

// ---------- eylemler ----------
function eylem(is        , a        , b        ) {
  const d = durumRef; let ok = true;
  switch (is) {
    case 'kapat': kapat(); return;
    case 'git': ac(a === 'yapi' || a === 'tarla' ? { tur: a, id: +b } : { tur: a        }); return;
    // inşa / yapı
    case 'insa': { const r = O.insaEdilebilir(d, a           ); if (r) { toast(r, 'kotu'); ok = false; break; }
      kapat(); yerlestirBasla(d, a           ); toast(`${YAPILAR[a           ].ad}: yerine sürükle, ✓ ile kur.`); return; }
    case 'tasi': kapat(); tasiBasla(d, +a); toast('Yeni yerine sürükle, ✓ ile bırak (ücretsiz).'); return;
    case 'merkezYuk': ok = O.merkezYukselt(d); break;
    case 'temizle': ok = O.panelTemizle(d); break;
    // tarla
    case 'ek': secim.tohum = b; ok = O.ek(d, +a, b); if (ok) { kapat(); return; } break;
    case 'hasat': ok = O.hasat(d, +a); break;
    case 'geriAl': ok = O.tohumaGeriAl(d, +a); break;
    case 'branda': ok = O.brandaKur(d, +a); break;
    case 'cam': ok = O.camKur(d, +a); break;
    case 'oto': ok = O.otoYukselt(d, +a); break;
    case 'otoUrun': ok = O.otoUrunSec(d, +a, b || null); break;
    // işleme / ar-ge
    case 'isle': { const [tarif, adet] = b.split(':'); ok = O.islemeBaslat(d, +a, tarif, +adet); break; }
    case 'isDur': O.islemeDurdur(d, +a); break;
    case 'arge': ok = O.argeBaslat(d, a); break;
    // kontrat
    case 'teslim': ok = O.teslimEt(d, +a); break;
    case 'reddet': O.kontratReddet(d, +a); break;
    // silo / tüccar
    case 'sat': ok = O.sat(d, a, +b); break;
    case 'tohumla': ok = O.tohumaCevir(d, a, 1); break;
    case 'tohumAl': ok = O.tohumAl(d, a, +b); break;
    case 'ayir': O.tohumAyirAyarla(d, +a); break;
    // banka
    case 'ode': ok = O.borcOde(d, a === 'taksit' ? O.taksitKalan(d) : a === 'hepsi' ? d.kredi : +a); break;
    case 'fon': ok = O.tabanFonAl(d); break;
    case 'kredi': ok = O.krediCek(d); break;
    case 'terraform': ok = O.terraformBaslat(d); break;
    case 'reklam': toast('Reklam yer tutucusu: ilk sürümde gelir yok.', 'bilgi'); return;
    case 'hiz': hiz = +a; break;
    case 'sifirla': if (confirm('Tüm ilerleme silinsin mi?')) { sifirla(); kapat(); } return;
  }
  if (!ok) titret();
  yenile(true);
}
function titret() { const s = $('#sayfa'); s.classList.remove('titre'); void s.offsetWidth; s.classList.add('titre'); }

// ---------- yenileme ----------
let sonYenile = 0;
export function yenile(zorla = false) {
  const d = durumRef; const now = performance.now();
  ustBar(d);
  if (!zorla && now - sonYenile < 400) return; sonYenile = now;
  if (!acik) return;
  const html = icerik(d, acik);
  if (html !== sonHtml) { $('#sayfa').innerHTML = html; sonHtml = html; }
}
function ustBar(d       ) {
  $('#kredi').textContent = sayi(d.kredi);
  $('#borc').textContent = sayi(d.borc);
  $('#su').innerHTML = `${Math.floor(d.su)}/${O.suKap(d)}${ok(d.akis.su)}`;
  $('#enerji').innerHTML = `${Math.floor(d.enerji)}/${O.enerjiKap(d)}${ok(d.akis.enerji)}`;
  const isik = O.gunIsigi(d);
  $('#sol').textContent = `Sol ${d.sol} · ${isik > 0 ? '☀' : '☾'} taksite ${sn(O.solKalanSn(d))}`;
  ($('#borcCubuk')               ).style.width = `${100 * (1 - d.borc / d.baslangicBorc)}%`;
  const f = d.firtina, ban = $('#firtina');
  if (f.durum === 'uyari') { ban.className = 'uyari'; ban.textContent = `⚠ Toz fırtınası ${sn(f.kalan)} içinde! Korumasız tarlalar risk altında: branda, cam ya da tohuma geri al`; }
  else if (f.durum === 'aktif') { ban.className = 'aktif'; ban.textContent = `🌪 Toz fırtınası! ${sn(f.kalan)}`; }
  else ban.className = '';
  const g = O.gorevMetni(d); const ge = $('#gorev');
  ge.textContent = g ? `🎯 ${g}` : ''; ge.style.display = g ? '' : 'none';
  const hazirN = O.tarlalar(d).filter(O.hazir).length;
  $('#hasatTum').style.display = hazirN >= 2 ? '' : 'none'; $('#hasatTum').textContent = `Hepsini hasat et (${hazirN})`;
  const tes = d.kontratlar.filter(k => O.teslimEdilebilir(d, k)).length;
  $('#rozKontrat').textContent = tes ? String(tes) : ''; $('#rozKontrat').style.display = tes ? '' : 'none';
  const kurtar = O.kurtarmaGerekli(d) && d.fonSol !== d.sol;
  $('#rozBanka').style.display = kurtar || O.taksitKalan(d) > 0 && O.solKalanSn(d) < 60 ? '' : 'none';
}

// ---------- yardımcılar ----------
const btn = (metin        , is        , a                  = '', b                  = '', kapali = false, sinif = '') =>
  `<button class="btn ${sinif}${kapali ? ' kapali' : ''}" data-is="${is}" data-a="${a}" data-b="${b}">${metin}</button>`;
const bas = (baslik        , alt = '') => `<div class="bas"><div><h2>${baslik}</h2>${alt ? `<div class="alt">${alt}</div>` : ''}</div>${btn('✕', 'kapat', '', '', false, 'kapat')}</div>`;
const neden = (r        ) => r ? `<small class="not">${r}</small>` : '';
const DURDU                         = { su: '💧 Su yok — durdu', enerji: '⚡ Enerji yok — durdu', silo: '🌾 Silo dolu — durdu', tohum: '🌱 Tohum yok — oto ekemiyor' };

function icerik(d       , e                    )         {
  switch (e.tur) {
    case 'kontrat': return kontratlar(d);
    case 'silo': return silo(d);
    case 'tuccar': return tuccar(d);
    case 'banka': return banka(d);
    case 'insa': return insa(d);
    case 'terraform': return terraform(d);
    case 'ayar': return ayar();
    case 'tarla': return tarla(d, e.id);
    case 'yapi': return yapi(d, e.id);
  }
}

// ---------- itibar ----------
function itibarCubuklari(d       ) {
  return `<div>${(Object.keys(SINIFLAR)           ).map(s => {
    const b = O.itibarBilgi(d, s), S = SINIFLAR[s];
    const oran = b.sonrakiEsik === null ? 1 : (b.puan - b.oncekiEsik) / (b.sonrakiEsik - b.oncekiEsik);
    return `<div style="margin:6px 0;font-size:13px"><b style="color:${S.renk}">${S.kisa}</b> kademe ${b.kademe} · ${b.puan} puan
      ${cubuk(oran, S.renk)}<small>${b.sonrakiKilit ? `${b.sonrakiEsik} puanda: ${b.sonrakiKilit}` : 'En üst kademe'}</small></div>`;
  }).join('')}</div>`;
}

// ---------- kontratlar ----------
function kontratlar(d       ) {
  let h = bas('Kontrat panosu', `Yeni kontrat ${sn(d.sonrakiKontrat)} sonra · pano ${d.kontratlar.length}/${KONTRAT.pano}`);
  h += itibarCubuklari(d);
  if (!d.kontratlar.length) h += `<p class="bos">Pano boş. Yeni kontratlar yolda.</p>`;
  for (const k of d.kontratlar) {
    const S = SINIFLAR[k.sinif], P = PROFILLER[k.profil];
    const eksik = O.kontratEksik(k), tamam = O.teslimTamam(d, k), kismi = O.teslimEdilebilir(d, k);
    const istek = Object.entries(k.istek).map(([u, n]) => {
      const v = k.teslim[u] || 0, el = d.depo[u] || 0;
      return `<div class="istek">${ikon(u)} ${O.ad(u)} <b>${v}/${n}</b> <small class="${el >= (eksik[u] || 0) ? 'var' : 'yok'}">silo ${el}</small></div>`;
    }).join('');
    const oduller = [`+${sayi(k.kredi)} ₵`, `+${k.itibar} itibar`];
    if (k.tohum) oduller.push('tohum: ' + Object.entries(k.tohum).map(([u, n]) => `${n} ${O.ad(u)}`).join(', '));
    if (k.ipucu) oduller.push(`ipucu: ${ARGE[k.ipucu]?.ad ?? k.ipucu} (Ar-Ge indirimi)`);
    if (k.kelime) oduller.push('Vellari kelimesi');
    h += `<div class="kart${k.acil ? ' acil' : ''}" style="--r:${S.renk}">
      <div class="ust"><b style="color:${S.renk}">${S.ad}</b> <span class="etiket">${P.ad}</span>${k.buyuk ? ' <span class="etiket">BÜYÜK</span>' : ''}${k.acil ? ` <span class="etiket kirmizi">ACİL ${sn(k.kalan)}</span>` : ''}</div>
      <div class="metin">${k.metin}</div>${istek}
      <div class="odul">${oduller.join(' · ')}</div>
      <div class="satir son">${btn(tamam ? 'Teslim et' : 'Kısmi teslim', 'teslim', k.id, '', !kismi, 'yesil')}
      ${btn('Reddet', 'reddet', k.id, '', false, 'kirmizi')}</div>
      <small class="not">Reddetmek: −${KONTRAT.reddetItibar} itibar, yenisi ${KONTRAT.reddetGecikme} sn gecikir; kısmi teslim geri gelmez.</small></div>`;
  }
  if (d.dil.length) h += `<p class="not">Vellari dili ${d.dil.length}/${DIL_KELIME}: ${d.dil.map(w => VELLARI_ANLAM[w] ? `${w}=${VELLARI_ANLAM[w]}` : w).join(', ')}</p>`;
  return h;
}

// ---------- silo / tüccar ----------
function silo(d       ) {
  let h = bas('Silo', `${O.siloDolu(d)}/${O.siloKap(d)} dolu`) + cubuk(O.siloDolu(d) / O.siloKap(d), '#e8b84a');
  const urunler = Object.entries(d.depo).filter(([, n]) => n > 0);
  h += '<h3>Ürünler</h3>';
  if (!urunler.length) h += `<p class="bos">Silo boş.</p>`;
  for (const [k, n] of urunler) {
    const f = O.satisFiyat(d, k);
    h += `<div class="satir">${ikon(k)} ${O.ad(k)} <b>${n}</b> <small>${f} ₵</small>
      ${btn('Sat 1', 'sat', k, 1)}${btn(`Sat ${n}`, 'sat', k, n, n < 2)}${URUNLER[k] ? btn('Tohuma çevir', 'tohumla', k) : ''}</div>`;
  }
  h += '<h3>Tohumlar</h3>' + (Object.entries(d.tohum).filter(([, n]) => n > 0).map(([k, n]) => `<span class="satir">${ikon(k)} ${O.ad(k)} <b>${n}</b></span>`).join('') || '<p class="bos">Tohum yok.</p>');
  h += `<h3>Hasattan tohum ayır: %${Math.round(d.tohumAyir * 100)}</h3><div class="satir">${[0, 0.1, 0.2, 0.3, 0.5].map(o => btn(`%${o * 100}`, 'ayir', o, '', false, d.tohumAyir === o ? 'yesil' : '')).join('')}</div>`;
  h += `<small class="not">Silo yapısı başına +${KAP.silo} kapasite. Fiyat her satışta düşer, zamanla toparlanır.</small>`;
  return h;
}
function tuccar(d       ) {
  let h = bas('Tüccar', 'Tohum al · ürün sat (satış fiyatı doygunlukla düşer)');
  h += '<h3>Tohum</h3>';
  for (const k of Object.keys(URUNLER)) {
    if (!O.urunAcik(d, k)) { h += `<div class="satir soluk">${ikon(k)} ${URUNLER[k].ad} <small>2. bölge gerekir</small></div>`; continue; }
    const f = O.tohumFiyat(d, k), U = URUNLER[k];
    h += `<div class="satir">${ikon(k)} ${U.ad} <small>${U.sure} sn · ${U.verim} ürün · su ${U.su}</small> <b>${f} ₵</b>
      ${btn('Al 1', 'tohumAl', k, 1, d.kredi < f)}${btn('Al 5', 'tohumAl', k, 5, d.kredi < f * 5)}</div>`;
  }
  h += '<h3>Sat</h3>';
  const urunler = Object.entries(d.depo).filter(([, n]) => n > 0);
  if (!urunler.length) h += `<p class="bos">Satacak ürün yok.</p>`;
  for (const [k, n] of urunler) h += `<div class="satir">${ikon(k)} ${O.ad(k)} <b>${n}</b> <small>${O.satisFiyat(d, k)} ₵</small>${btn('Sat 1', 'sat', k, 1)}${btn('Hepsi', 'sat', k, n)}</div>`;
  return h;
}

// ---------- banka ----------
function banka(d       ) {
  const tk = O.taksitKalan(d);
  let h = bas('Galaktik Kredi Birliği', BANKACI);
  h += `<div class="bankaci"><div class="balon">${O.bankaciSozu(d)}</div></div>`;
  h += `<div class="satir">Borç <b>${sayi(d.borc)} ₵</b></div>${cubuk(1 - d.borc / d.baslangicBorc)}`;
  h += `<div class="satir">Bu sol taksit: ${sayi(Math.min(d.taksit, d.borc))} ₵ · kalan <b>${sayi(tk)} ₵</b> · ${sn(O.solKalanSn(d))}</div>`;
  h += `<div class="satir son">${btn(`Taksidi öde (${sayi(tk)})`, 'ode', 'taksit', '', tk <= 0 || d.kredi < 1, 'yesil')}${btn('500 öde', 'ode', 500, '', d.kredi < 1 || d.borc <= 0)}${btn('Hepsini öde', 'ode', 'hepsi', '', d.kredi < 1 || d.borc <= 0)}</div>`;
  h += `<small class="not">Taksit (en az ${TAKSIT} ₵) sol bitiminde ödenmezse gecikme faizi eklenir.</small>`;
  if (O.kurtarmaGerekli(d)) h += `<div class="kart uyari">Hiçbir şeyin kalmadı. ${btn('Taban fon al', 'fon', '', '', d.fonSol === d.sol, 'yesil')}</div>`;
  if (d.klimaks) h += `<div class="kart"><b>Genişleme kredisi</b><p>${sayi(GENISLEME_KREDISI.kredi)} ₵ al, ${sayi(GENISLEME_KREDISI.borc)} ₵ borçlan (taksit ${GENISLEME_KREDISI.taksit}).</p>${btn('Kredi çek', 'kredi', '', '', false, 'kirmizi')}</div>`;
  return h;
}

// ---------- inşa ----------
function insa(d       ) {
  let h = bas('İnşa', `Merkez Sv${d.merkezSv} · yapı sınırları merkez seviyesine bağlı`);
  for (const tip of Object.keys(YAPILAR)             ) {
    if (tip === 'merkez') continue;
    const T = YAPILAR[tip], f = O.insaFiyat(d, tip), r = O.insaEdilebilir(d, tip), sinir = O.yapiSinir(d, tip);
    h += `<div class="kart${r ? ' soluk' : ''}"><div class="ust"><b>${T.ad}</b> <small>${T.w}×${T.h} · ${O.sayi(d, tip)}/${sinir} · ${T.sure} sn</small></div>
      <div class="metin">${T.aciklama}</div>
      <div class="satir son">${btn(`${sayi(f.kredi)} ₵${Object.keys(f.girdi).length ? ' + ' + Object.entries(f.girdi).map(([k, n]) => `${n} ${O.ad(k)}`).join(', ') : ''}`, 'insa', tip, '', !!r, 'yesil')}${neden(r)}</div></div>`;
  }
  return h;
}

// ---------- tarla ----------
function tarla(d       , id        ) {
  const t = O.yapiBul(d, id); if (!t) return bas('Tarla') + '<p class="bos">Bulunamadı.</p>';
  const T = YAPILAR[t.tip];
  let h = bas(T.ad, [t.cam ? 'cam kubbe' : '', t.branda ? 'brandalı' : '', t.oto ? OTOMASYON[t.oto] .ad : 'elle'].filter(Boolean).join(' · '));
  if (t.insa > 0) return h + `<p>İnşa sürüyor: ${sn(t.insa)}</p>`;
  if (t.durdu) h += `<div class="kart uyari">${DURDU[t.durdu] ?? t.durdu}</div>`;
  if (t.harap > 0) h += `<div class="kart uyari">Fırtına hasarı: ${sn(t.harap)}</div>`;
  if (t.urun) {
    const U = URUNLER[t.urun], oran = t.ilerleme / U.sure;
    h += `<div class="satir">${ikon(t.urun)} ${U.ad} ${O.hazir(t) ? '<b>HAZIR</b>' : sn(U.sure - t.ilerleme)}</div>${cubuk(oran)}`;
    h += `<div class="satir son">${O.hazir(t) ? btn('Hasat et', 'hasat', id, '', false, 'yesil') : btn(`Tohuma geri al (${1 + (oran >= 0.5 ? 1 : 0)})`, 'geriAl', id)}</div>`;
  } else {
    h += '<h3>Ek</h3>';
    const tohumlar = Object.keys(URUNLER).filter(k => O.urunAcik(d, k));
    for (const k of tohumlar) {
      const n = d.tohum[k] || 0, U = URUNLER[k];
      h += `<div class="satir${n ? '' : ' soluk'}">${ikon(k)} ${U.ad} <b>${n}</b> <small>${U.sure} sn · su ${U.su}</small>${btn('Ek', 'ek', id, k, !n, secim.tohum === k ? 'yesil' : '')}</div>`;
    }
    h += `<small class="not">İpucu: boş tarladan sürükleyerek birden çok tarlaya ekebilirsin.</small>`;
  }
  // otomasyon
  h += '<h3>Otomasyon</h3>';
  const sonraki = OTOMASYON[t.oto + 1], on = O.otoYukseltmeNeden(d, id);
  h += `<div class="satir">Kademe: <b>${t.oto ? OTOMASYON[t.oto] .ad : 'Elle'}</b>${t.oto ? ` <small>hız %${Math.round(OTOMASYON[t.oto] .hiz * 100)} · ${OTOMASYON[t.oto] .enerji}⚡/sn</small>` : ''}</div>`;
  if (sonraki) h += `<div class="satir">${btn(`${sonraki.ad}: ${sayi(sonraki.kredi)} ₵`, 'oto', id, '', !!on)} <small>hız %${Math.round(sonraki.hiz * 100)}${sonraki.offline ? ', sen yokken de' : ''}</small>${neden(on)}</div>`;
  if (t.oto) h += `<div class="satir">Oto ekim: ${Object.keys(URUNLER).filter(k => O.urunAcik(d, k)).map(k => btn(URUNLER[k].ad, 'otoUrun', id, k, false, t.otoUrun === k ? 'yesil' : '')).join('')}${btn('Kapalı', 'otoUrun', id, '', false, t.otoUrun ? '' : 'yesil')}</div>`;
  // fırtına önlemleri
  if (t.tip === 'tarla') {
    h += '<h3>Fırtına önlemi</h3>';
    if (t.cam) h += `<p class="not">Cam kubbe: fırtınadan etkilenmez.</p>`;
    else {
      h += `<div class="satir">${btn(`Branda (${BRANDA.lif} lif)`, 'branda', id, '', t.branda || (d.depo.lif || 0) < BRANDA.lif)} <small>${t.branda ? 'kurulu — fırtına bitince söner' : 'zararı yarıya indirir, tek kullanımlık'}</small></div>`;
      const camYok = !d.bitenArge.includes('cam');
      h += `<div class="satir">${btn(`Cam kubbe ${CAM_FIYAT} ₵`, 'cam', id, '', camYok || d.kredi < CAM_FIYAT)}${neden(camYok ? 'Ar-Ge: sera camı tekniği gerekir' : '')}</div>`;
    }
  }
  h += `<div class="satir son">${btn('Taşı', 'tasi', id)}</div>`;
  return h;
}

// ---------- yapılar ----------
function yapi(d       , id        ) {
  const s = O.yapiBul(d, id); if (!s) return bas('Yapı') + '<p class="bos">Bulunamadı.</p>';
  if (O.tarlaMi(s)) return tarla(d, id);
  const T = YAPILAR[s.tip];
  let h = bas(T.ad, T.aciklama);
  if (s.insa > 0) return h + `<p>İnşa sürüyor: ${sn(s.insa)}</p>${cubuk(1 - s.insa / Math.max(1, T.sure), '#e8b84a')}`;
  if (s.durdu) h += `<div class="kart uyari">${DURDU[s.durdu] ?? s.durdu}</div>`;
  switch (s.tip) {
    case 'merkez': h += merkez(d); break;
    case 'silo': h += `<p>Silo: ${O.siloDolu(d)}/${O.siloKap(d)}</p>${cubuk(O.siloDolu(d) / O.siloKap(d), '#e8b84a')}<div class="satir">${btn('Siloyu aç', 'git', 'silo')}${btn('Tüccar', 'git', 'tuccar')}</div>`; break;
    case 'isleme': h += isleme(d, s); break;
    case 'arge': h += arge(d); break;
    case 'eritici': h += `<p>Su: ${Math.floor(d.su)}/${O.suKap(d)} ${akisYaz(d.akis.su)}</p>${cubuk(d.su / O.suKap(d), '#5fb4f0')}
      <small class="not">Çalışırken +${AKIS.eriticiSu} su/sn üretir, ${AKIS.eriticiEnerji} ⚡/sn harcar. Depo doluyken durur.</small>`; break;
    case 'depo': h += `<p>Su: ${Math.floor(d.su)}/${O.suKap(d)}</p>${cubuk(d.su / O.suKap(d), '#5fb4f0')}<small class="not">Depo başına +${KAP.depo} su.</small>`; break;
    case 'batarya': h += `<p>Enerji: ${Math.floor(d.enerji)}/${O.enerjiKap(d)}</p>${cubuk(d.enerji / O.enerjiKap(d), '#f0d65f')}<small class="not">Batarya başına +${KAP.batarya} enerji.</small>`; break;
    case 'panel': {
      const u = O.panelUretim(d);
      h += `<p>Tüm paneller: ${u.toFixed(2)} ⚡/sn ${O.gunIsigi(d) > 0 ? '☀' : '☾ gece'}</p>${cubuk(d.enerji / O.enerjiKap(d), '#f0d65f')}`;
      if (d.panelToz) h += `<div class="kart uyari">Paneller tozlu (verim düşük). ${btn('Temizle', 'temizle', '', '', d.firtina.durum === 'aktif', 'yesil')}</div>`;
      break;
    }
  }
  h += `<div class="satir son">${btn('Taşı', 'tasi', id)}</div>`;
  return h;
}

function merkez(d       ) {
  let h = `<p>Seviye <b>${d.merkezSv}</b> · reaktör +${AKIS.reaktor} ⚡/sn</p>`;
  if (d.merkezYuk > 0) h += `<p>Yükseltme sürüyor: ${sn(d.merkezYuk)}</p>`;
  const sonraki = MERKEZ_SV[d.merkezSv + 1];
  if (sonraki && d.merkezYuk <= 0) {
    const r = O.merkezYukseltmeNeden(d);
    h += `<div class="kart"><b>Sv${d.merkezSv + 1}'e yükselt</b> <small>${sn(sonraki.sure)}</small><div>${sayi(sonraki.kredi)} ₵ ${liste(sonraki.girdi, d.depo)}</div>
      <div class="satir son">${btn('Yükselt', 'merkezYuk', '', '', !!r, 'yesil')}${neden(r)}</div></div>`;
  }
  h += '<h3>Yapı sınırları</h3><div class="satir">' + (Object.keys(YAPILAR)             ).filter(t => t !== 'merkez').map(t =>
    `<small>${YAPILAR[t].ad} ${O.sayi(d, t)}/${O.yapiSinir(d, t)}${sonraki ? `→${YAPILAR[t].sinir[d.merkezSv]}` : ''}</small>`).join(' · ') + '</div>';
  h += `<div class="satir">${btn('Kontratlar', 'git', 'kontrat')}${btn('İnşa', 'git', 'insa')}${btn('Banka', 'git', 'banka')}</div>`;
  return h;
}

function isleme(d       , s      ) {
  const is = s.is ; let h = '';
  if (is.tarif) {
    const tf = TARIFLER[is.tarif];
    h += `<div class="kart"><b>${tf.ad}</b> · kalan ${is.adet} parti ${is.calisiyor ? `· ${sn(is.kalan)}` : ''}${is.bekleme ? ` <span class="yok">(${is.bekleme})</span>` : ''}
      ${is.calisiyor ? cubuk(1 - is.kalan / tf.sure) : ''}<div class="satir son">${btn('Durdur', 'isDur', s.id, '', false, 'kirmizi')}</div></div>`;
  }
  h += '<h3>Tarifler</h3>';
  for (const k of Object.keys(TARIFLER)) {
    const tf = TARIFLER[k], var_ = d.tarifler.includes(k);
    if (!var_) { h += `<div class="satir soluk">🔒 ${tf.ad} <small>${tf.kaynak}</small></div>`; continue; }
    const mesgul = is.calisiyor;
    h += `<div class="kart"><b>${tf.ad}</b> <small>${tf.sure} sn · ${tf.enerji}⚡${tf.su ? ` · ${tf.su}💧` : ''}</small><div>${liste(tf.girdi, d.depo)} → ${ikon(tf.cikti)} ${O.ad(tf.cikti)}</div>
      <div class="satir son">${[1, 3, 10].map(n => btn(`${n} parti`, 'isle', s.id, `${k}:${n}`, mesgul)).join('')}</div></div>`;
  }
  return h;
}

function arge(d       ) {
  let h = '';
  if (d.arge.proje) h += `<div class="kart"><b>${ARGE[d.arge.proje].ad}</b> · ${sn(d.arge.kalan)}${d.arge.durdu ? ` <span class="yok">(${d.arge.durdu})</span>` : ''}${cubuk(1 - d.arge.kalan / ARGE[d.arge.proje].sure, '#9a7cf0')}</div>`;
  h += `<small class="not">Çalışırken ${AKIS.argeEnerji} ⚡/sn harcar.</small>`;
  for (const k of Object.keys(ARGE)) {
    const A = ARGE[k], r = O.argeNeden(d, k), bitti = d.bitenArge.includes(k);
    h += `<div class="kart${bitti ? ' tamam' : r && r !== 'Kredin yetmiyor.' ? ' soluk' : ''}"><b>${bitti ? '✓ ' : ''}${A.ad}</b> <small>${A.sure} sn${d.ipucu.includes(k) ? ' · ipucu indirimi' : ''}</small>
      <div class="metin">${A.aciklama}</div>${bitti ? '' : `<div class="satir son">${btn(`${sayi(O.argeFiyat(d, k))} ₵`, 'arge', k, '', !!r, 'yesil')}${neden(r)}</div>`}</div>`;
  }
  return h;
}

// ---------- dünyalaştırma ----------
function terraform(d       ) {
  let h = bas('Dünyalaştırma', '2. bölge: buğday, patates ve yeni tarifler');
  if (d.bolge2) return h + '<p>2. bölge açık.</p>';
  TERRAFORM.forEach((a, i) => {
    const su = i < d.terraform.adim, simdi = i === d.terraform.adim;
    h += `<div class="kart${su ? ' tamam' : simdi ? '' : ' soluk'}"><b>${su ? '✓ ' : ''}${i + 1}. ${a.ad}</b> <small>${sn(a.sure)}</small><div class="metin">${a.aciklama}</div>`;
    if (simdi) {
      if (d.terraform.calisiyor) h += `<p>Sürüyor: ${sn(d.terraform.kalan)}</p>${cubuk(1 - d.terraform.kalan / a.sure)}`;
      else h += `<div>${a.su} 💧 <small>(${Math.floor(d.su)})</small> · ${sayi(a.kredi)} ₵ ${liste(a.girdi, d.depo)}</div><div class="satir son">${btn('Başlat', 'terraform', '', '', d.su < a.su || d.kredi < a.kredi, 'yesil')}</div>`;
    }
    h += '</div>';
  });
  return h;
}

function ayar() {
  return bas('Ayarlar') + `<div class="satir">Hız: ${[1, 2, 5, 20].map(n => btn(`${n}×`, 'hiz', n, '', false, hiz === n ? 'yesil' : '')).join('')}</div>
    <div class="satir son">${btn('Oyunu sıfırla', 'sifirla', '', '', false, 'kirmizi')}</div>`;
}

// ---------- tam ekran mesajlar ----------
export function tamEkran(baslik        , govde        , dugme = 'Devam') {
  const k = $('#tamekran'); k.innerHTML = `<div class="kutu"><h1>${baslik}</h1>${govde}<button class="btn yesil buyuk">${dugme}</button></div>`;
  k.classList.add('acik'); (k.querySelector('button')               ).onclick = () => k.classList.remove('acik');
}
export { TAKSIT };
