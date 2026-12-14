// Oyun durumu ve kuralları (V2: ızgara, inşa, akışlar, otomasyon). DOM'a dokunmaz (Node'da test edilebilir).
import {
  KAYIT_SURUM, SOL, GUNDUZ, OFFLINE_SINIR, GENIS, YUKS, BOLGE2_Y, BUZLAR, BASLANGIC, TAKSIT, GECIKME_ORANI, TABAN_FON,
  GENISLEME_KREDISI, URUNLER, MAMULLER, TARIFLER, DIL_KELIME, PAZAR, YAPILAR, KAP, MERKEZ_SV, AKIS, OTOMASYON,
  OTO_EKIM_GECIKME, CAM_FIYAT, BRANDA, ARGE, IPUCU_INDIRIM, TERRAFORM, FIRTINA, SINIFLAR, KONTRAT, PROFILLER,
  ITIBAR_ESIK, ITIBAR_KILIT, TOHUM_INDIRIM, VELLARI_KELIME, VELLARI_ANLAM, GOREVLER, BANKACI,
} from './veri.js';
                                                        

                                                                                                                  
                       
                                                 
                                                       
                                                                                
                 
                                                                                      
                                                        
           
                    
 
                          
                                                                                          
                                                                                                                             
                                                              
 
                         
                                                                                   
 
                        
                                        
                                                                                                              
                                                                   
                                                                                 
                                                       
                                                                                                                         
                                                                                                             
                                
                                                                                                   
                                                                                  
                                                                                                          
 

// Arayüze giden anlık olaylar (kaydedilmez)
                                                                                   
                                                 
                                                             
                                                                                    
                                                                                                   
export const olaylar         = [];
const mesaj = (metin        , onem                           = 'bilgi') => olaylar.push({ tur: 'mesaj', metin, onem });

let rnd = Math.random;
export function rastgeleAyarla(f              ) { rnd = f; }
const sec =     (a     )    => a[Math.floor(rnd() * a.length)];

// ---------- kurulum ----------
function yapiYap(d       , tip         , x        , y        , insa        )       {
  const y0       = {
    id: d.sayac++, tip, x, y, insa, durdu: '',
    urun: null, ilerleme: 0, cam: false, branda: false, harap: 0, oto: 0, otoUrun: null, otoBekle: 0,
    is: tip === 'isleme' ? { tarif: null, adet: 0, kalan: 0, calisiyor: false, bekleme: '' } : null,
  };
  d.yapilar.push(y0); return y0;
}

export function yeniDurum()        {
  const d        = {
    surum: KAYIT_SURUM, t: 0, sol: 1,
    kredi: BASLANGIC.kredi, borc: BASLANGIC.borc, baslangicBorc: BASLANGIC.borc, taksit: TAKSIT, taksitOdenen: 0, genisleme: 0,
    su: BASLANGIC.su, enerji: BASLANGIC.enerji, akis: { su: 0, enerji: 0 },
    depo: {}, tohum: { ...BASLANGIC.tohum }, tohumAyir: 0,
    yapilar: [], merkezSv: 1, merkezYuk: 0,
    tarifler: ['lif'], arge: { proje: null, kalan: 0, durdu: '' }, bitenArge: [], ipucu: [],
    kontratlar: [], sonrakiKontrat: KONTRAT.aralik, itibar: { koloni: 0, dunya: 0, vellari: 0 }, sayac: 1, dil: [],
    pazar: {},
    firtina: { durum: 'yok', kalan: 0, sonraki: FIRTINA.ilk }, panelToz: false,
    terraform: { adim: 0, kalan: 0, calisiyor: false }, bolge2: false,
    fonSol: 0, klimaks: false, klimaksGoruldu: false, gorev: 0,
    acilis: { hasat: false, insa: false, banka: false, firtina: false, bolge2: false }, kayit: Date.now(),
  };
  yapiYap(d, 'merkez', BASLANGIC.merkez.x, BASLANGIC.merkez.y, 0);
  for (const p of BASLANGIC.tarlalar) yapiYap(d, 'tarla', p.x, p.y, 0);
  // ilk pano: öğretici kolay kontratlar (işleme istasyonu olmadan teslim edilebilir)
  d.kontratlar.push(kontratYap(d, 'koloni', { misir: 4 }, 'para', false));
  d.kontratlar.push(kontratYap(d, 'dunya', { pamuk: 3 }, 'itibar', false));
  d.kontratlar.push(kontratYap(d, 'koloni', { bezelye: 3, misir: 3 }, 'tohum', false));
  return d;
}

export function herSeyAcik(d       ) {
  d.acilis = { hasat: true, insa: true, banka: true, firtina: true, bolge2: true };
}
// ---------- yardımcılar ----------
export const ad = (k        ) => URUNLER[k]?.ad ?? MAMULLER[k]?.ad ?? k;
export const deger = (k        ) => URUNLER[k]?.deger ?? MAMULLER[k]?.deger ?? 0;
export const hazirYapi = (y      ) => y.insa <= 0;
export const tarlaMi = (y      ) => y.tip === 'tarla' || y.tip === 'sera';
export const tarlalar = (d       ) => d.yapilar.filter(tarlaMi);
export const yapiBul = (d       , id        ) => d.yapilar.find(y => y.id === id);
export const sayi = (d       , tip         ) => d.yapilar.filter(y => y.tip === tip).length;
const sayiHazir = (d       , tip         ) => d.yapilar.filter(y => y.tip === tip && hazirYapi(y)).length;
export const siloDolu = (d       ) => Object.values(d.depo).reduce((a, b) => a + b, 0) + Object.values(d.tohum).reduce((a, b) => a + b, 0);
export const siloKap = (d       ) => KAP.merkez.silo + sayiHazir(d, 'silo') * KAP.silo;
export const siloBos = (d       ) => siloKap(d) - siloDolu(d);
export const suKap = (d       ) => KAP.merkez.su + sayiHazir(d, 'depo') * KAP.depo;
export const enerjiKap = (d       ) => KAP.merkez.enerji + sayiHazir(d, 'batarya') * KAP.batarya + sayiHazir(d, 'panel') * KAP.panelEnerji;
export const solFaz = (d       ) => ((d.t % SOL) / SOL + 0.1) % 1; // sol sabahla başlar
export const gunIsigi = (d       ) => { const f = solFaz(d); return f < GUNDUZ ? Math.sin(Math.PI * f / GUNDUZ) : 0; };
export const urunAcik = (d       , k        ) => URUNLER[k].bolge === 1 || d.bolge2;
export function panelUretim(d       ) {
  let c = sayiHazir(d, 'panel') * AKIS.panel * Math.min(1, gunIsigi(d) * 1.4);
  if (d.firtina.durum === 'aktif') c *= FIRTINA.panelFirtina; else if (d.panelToz) c *= FIRTINA.panelTozlu;
  return c;
}
function depoEkle(d       , k        , n        ) { d.depo[k] = (d.depo[k] || 0) + n; }
function depoAl(d       , k        , n        ) { d.depo[k] = (d.depo[k] || 0) - n; if (d.depo[k] <= 0) delete d.depo[k]; }
function yeter(d       , istek                        ) { return Object.entries(istek).every(([k, n]) => (d.depo[k] || 0) >= n); }
const listele = (r                        ) => Object.entries(r).map(([k, n]) => `${n} ${ad(k)}`).join(', ');

// ---------- itibar ----------
export function itibarKademe(d       , s       ) { let k = 0; for (let i = 0; i < ITIBAR_ESIK.length; i++) if (d.itibar[s] >= ITIBAR_ESIK[i]) k = i; return k; }
export function itibarBilgi(d       , s       ) {
  const kademe = itibarKademe(d, s), puan = d.itibar[s];
  const sonrakiEsik = ITIBAR_ESIK[kademe + 1] ?? null;
  return { kademe, puan, sonrakiEsik, oncekiEsik: ITIBAR_ESIK[kademe], sonrakiKilit: sonrakiEsik === null ? null : ITIBAR_KILIT_METIN(s, kademe + 1) };
}
const ITIBAR_KILIT_METIN = (s       , k        ) => ITIBAR_KILIT[s][k];
function itibarDegis(d       , s       , n        ) {
  const once = itibarKademe(d, s);
  d.itibar[s] = Math.max(0, d.itibar[s] + n);
  const sonra = itibarKademe(d, s);
  if (sonra > once) mesaj(`${SINIFLAR[s].kisa} itibarı kademe ${sonra}: ${ITIBAR_KILIT[s][sonra]}`, 'iyi');
  else if (sonra < once) mesaj(`${SINIFLAR[s].kisa} itibarı düştü (kademe ${sonra}). İyi kontratları gelmeyecek.`, 'kotu');
  if (s === 'vellari' && sonra >= 2 && !d.tarifler.includes('corba')) { d.tarifler.push('corba'); mesaj('Vellari sana bir tarif verdi: Vellari çorbası', 'iyi'); }
}

// ---------- ızgara + inşa ----------
export const karoAcik = (d       , x        , y        ) => x >= 0 && y >= 0 && x < GENIS && y < YUKS && (y >= BOLGE2_Y || d.bolge2);
export const karoBuz = (x        , y        ) => BUZLAR.some(b => x >= b.x && x < b.x + 2 && y >= b.y && y < b.y + 2);
export const yapiKaroda = (d       , x        , y        ) =>
  d.yapilar.find(s => x >= s.x && x < s.x + YAPILAR[s.tip].w && y >= s.y && y < s.y + YAPILAR[s.tip].h) ?? null;

/** '' = uygun, değilse neden */
export function yerUygun(d       , tip         , x        , y        , haricId = -1)         {
  const t = YAPILAR[tip];
  let buz = 0;
  for (let i = 0; i < t.w; i++) for (let j = 0; j < t.h; j++) {
    const tx = x + i, ty = y + j;
    if (tx < 0 || ty < 0 || tx >= GENIS || ty >= YUKS) return 'Harita dışı.';
    if (!karoAcik(d, tx, ty)) return 'Bu toprak henüz dünyalaştırılmadı.';
    const s = yapiKaroda(d, tx, ty); if (s && s.id !== haricId) return 'Yer dolu.';
    if (karoBuz(tx, ty)) buz++;
  }
  if (tip === 'eritici' && buz < t.w * t.h) return 'Buz eritici yalnız buz kaynağının tam üstüne kurulur.';
  if (tip !== 'eritici' && buz > 0) return 'Buz kaynağına yalnız eritici kurulur.';
  return '';
}
export function insaFiyat(d       , tip         ) {
  const t = YAPILAR[tip];
  const kredi = tip === 'tarla' ? t.kredi + 40 * Math.max(0, sayi(d, 'tarla') - BASLANGIC.tarlalar.length) : t.kredi;
  return { kredi, girdi: t.girdi ?? {} };
}
export const yapiSinir = (d       , tip         ) => YAPILAR[tip].sinir[d.merkezSv - 1];
/** '' = inşa edilebilir (yer hariç), değilse neden */
export function insaEdilebilir(d       , tip         )         {
  const t = YAPILAR[tip];
  if (tip === 'merkez') return 'Merkez taşınabilir, ikincisi kurulamaz.';
  if (t.arge && !d.bitenArge.includes(t.arge)) return `Önce Ar-Ge: ${ARGE[t.arge].ad}.`;
  if (sayi(d, tip) >= yapiSinir(d, tip)) return `Sınır doldu (${yapiSinir(d, tip)}). Merkezi yükselt.`;
  const f = insaFiyat(d, tip);
  if (d.kredi < f.kredi) return 'Kredin yetmiyor.';
  if (!yeter(d, f.girdi)) return 'Siloda gereken malzeme yok: ' + listele(f.girdi);
  return '';
}
export function insaEt(d       , tip         , x        , y        )              {
  const r = insaEdilebilir(d, tip) || yerUygun(d, tip, x, y);
  if (r) { mesaj(r, 'kotu'); return null; }
  const f = insaFiyat(d, tip);
  d.kredi -= f.kredi; for (const [k, n] of Object.entries(f.girdi)) depoAl(d, k, n);
  return yapiYap(d, tip, x, y, YAPILAR[tip].sure);
}
export function tasi(d       , id        , x        , y        )          {
  const s = yapiBul(d, id); if (!s) return false;
  const r = yerUygun(d, s.tip, x, y, id);
  if (r) { mesaj(r, 'kotu'); return false; }
  s.x = x; s.y = y; return true;
}
export function merkezYukseltmeNeden(d       )         {
  const h = MERKEZ_SV[d.merkezSv + 1];
  if (!h) return 'Merkez en üst seviyede.';
  if (d.merkezYuk > 0) return 'Yükseltme sürüyor.';
  if (d.kredi < h.kredi) return 'Kredin yetmiyor.';
  if (!yeter(d, h.girdi)) return 'Siloda gereken malzeme yok: ' + listele(h.girdi);
  return '';
}
export function merkezYukselt(d       )          {
  const r = merkezYukseltmeNeden(d); if (r) { mesaj(r, 'kotu'); return false; }
  const h = MERKEZ_SV[d.merkezSv + 1] ;
  d.kredi -= h.kredi; for (const [k, n] of Object.entries(h.girdi)) depoAl(d, k, n);
  d.merkezYuk = h.sure; return true;
}

// ---------- tarla eylemleri ----------
export const hazir = (t      ) => !!t.urun && t.ilerleme >= URUNLER[t.urun].sure;
function tarlaHazir(d       , id        ) { const t = yapiBul(d, id); return t && tarlaMi(t) && hazirYapi(t) ? t : null; }
export function ek(d       , id        , urun        , sessiz = false)          {
  const t = tarlaHazir(d, id), u = URUNLER[urun];
  if (!t || !u || t.urun) return false;
  if (!urunAcik(d, urun)) { if (!sessiz) mesaj('Bu ürün için toprak yeterince dünyalaşmadı.', 'kotu'); return false; }
  if ((d.tohum[urun] || 0) < 1) { if (!sessiz) mesaj(`${u.ad} tohumun yok. Tüccardan al ya da silodan ürünü tohuma çevir.`, 'kotu'); return false; }
  d.tohum[urun]--; if (!d.tohum[urun]) delete d.tohum[urun];
  t.urun = urun; t.ilerleme = 0; t.harap = 0; t.otoUrun = urun; t.otoBekle = 0;
  return true;
}
export function hasat(d       , id        , sessiz = false)          {
  const t = tarlaHazir(d, id);
  if (!t || !hazir(t)) return false;
  const u = URUNLER[t.urun ];
  if (siloBos(d) < u.verim) { if (!sessiz) mesaj('Silo dolu! Silodan ürün/tohum sat ya da kontrata teslim et.', 'kotu'); t.durdu = 'silo'; return false; }
  const ayir = Math.min(u.verim, Math.round(u.verim * d.tohumAyir));
  if (u.verim - ayir > 0) depoEkle(d, t.urun , u.verim - ayir);
  if (ayir > 0) d.tohum[t.urun ] = (d.tohum[t.urun ] || 0) + ayir;
  olaylar.push({ tur: 'hasat', tarla: t.id, urun: t.urun , adet: u.verim });
  if (d.acilis && !d.acilis.hasat) d.acilis.hasat = true;
  t.urun = null; t.ilerleme = 0; t.otoBekle = 0; if (t.durdu === 'silo') t.durdu = '';
  return true;
}
export function hepsiniHasat(d       ) { let n = 0; for (const t of tarlalar(d)) if (hazir(t) && hasat(d, t.id)) n++; return n; }
/** Fırtına önlemi: büyüyen ekini tohumuna geri al (yarıyı geçtiyse +1) */
export function tohumaGeriAl(d       , id        )          {
  const t = tarlaHazir(d, id);
  if (!t || !t.urun || hazir(t)) return false;
  const n = 1 + (t.ilerleme / URUNLER[t.urun].sure >= 0.5 ? 1 : 0);
  if (siloBos(d) < n) { mesaj('Silo dolu.', 'kotu'); return false; }
  d.tohum[t.urun] = (d.tohum[t.urun] || 0) + n;
  t.urun = null; t.ilerleme = 0; t.otoUrun = t.oto ? t.otoUrun : null;
  return true;
}
/** Fırtına önlemi: lif harcayıp brandayla örte (zarar yarıya iner) */
export function brandaKur(d       , id        )          {
  const t = tarlaHazir(d, id);
  if (!t || t.tip !== 'tarla' || t.cam || t.branda) return false;
  if ((d.depo.lif || 0) < BRANDA.lif) { mesaj('Branda için pamuk lifi gerekli.', 'kotu'); return false; }
  depoAl(d, 'lif', BRANDA.lif); t.branda = true; return true;
}
export function camKur(d       , id        )          {
  const t = tarlaHazir(d, id);
  if (!t || t.tip !== 'tarla' || t.cam) return false;
  if (!d.bitenArge.includes('cam')) { mesaj('Önce Ar-Ge: sera camı tekniği.', 'kotu'); return false; }
  if (d.kredi < CAM_FIYAT) { mesaj('Kredin yetmiyor.', 'kotu'); return false; }
  d.kredi -= CAM_FIYAT; t.cam = true; t.branda = false; return true;
}
export function otoYukseltmeNeden(d       , id        )         {
  const t = tarlaHazir(d, id); if (!t) return 'Tarla hazır değil.';
  const o = OTOMASYON[t.oto + 1]; if (!o) return 'En üst otomasyon kademesi.';
  if (!d.bitenArge.includes(o.arge)) return `Önce Ar-Ge: ${ARGE[o.arge].ad}.`;
  if (d.kredi < o.kredi) return 'Kredin yetmiyor.';
  return '';
}
export function otoYukselt(d       , id        )          {
  const r = otoYukseltmeNeden(d, id); if (r) { mesaj(r, 'kotu'); return false; }
  const t = yapiBul(d, id) , o = OTOMASYON[t.oto + 1] ;
  d.kredi -= o.kredi; t.oto++; if (!t.otoUrun && t.urun) t.otoUrun = t.urun; return true;
}
export function otoUrunSec(d       , id        , urun               ) { const t = tarlaHazir(d, id); if (!t) return false; t.otoUrun = urun; return true; }
export function tohumAyirAyarla(d       , oran        ) { d.tohumAyir = Math.max(0, Math.min(0.5, Math.round(oran * 10) / 10)); }

// ---------- tüccar ----------
export function tohumaCevir(d       , urun        , n = 1)          {
  if ((d.depo[urun] || 0) < n || !URUNLER[urun]) return false;
  depoAl(d, urun, n); d.tohum[urun] = (d.tohum[urun] || 0) + n; return true;
}
export const tohumFiyat = (d       , urun        ) => Math.round(URUNLER[urun].tohumFiyat * (1 - TOHUM_INDIRIM[itibarKademe(d, 'koloni')]));
export function tohumAl(d       , urun        , n = 1)          {
  if (!urunAcik(d, urun)) return false;
  const f = tohumFiyat(d, urun) * n;
  if (d.kredi < f) { mesaj('Kredin yetmiyor.', 'kotu'); return false; }
  if (siloBos(d) < n) { mesaj('Silo dolu.', 'kotu'); return false; }
  d.kredi -= f; d.tohum[urun] = (d.tohum[urun] || 0) + n; return true;
}
export function satisFiyat(d       , k        ) {
  const oran = MAMULLER[k] ? PAZAR.mamulOran : PAZAR.hamOran;
  const doy = Math.max(PAZAR.taban, 1 - PAZAR.dusus * (d.pazar[k] || 0));
  return Math.max(1, Math.round(deger(k) * oran * doy));
}
export const tohumSatisFiyat = (_d       , urun        ) => Math.max(1, Math.floor((URUNLER[urun]?.deger ?? 4) * 0.3));
export function tohumSat(d       , urun        , n = 1)          {
  if ((d.tohum[urun] || 0) < n || n < 1 || !URUNLER[urun]) return false;
  d.kredi += tohumSatisFiyat(d, urun) * n;
  d.tohum[urun] -= n; if (d.tohum[urun] <= 0) delete d.tohum[urun];
  return true;
}
export function sat(d       , k        , n = 1)          {
  if ((d.depo[k] || 0) < n) return false;
  for (let i = 0; i < n; i++) { d.kredi += satisFiyat(d, k); d.pazar[k] = (d.pazar[k] || 0) + 1; }
  depoAl(d, k, n); return true;
}

// ---------- işleme ----------
export function islemeBaslat(d       , yapiId        , tarif        , adet        )          {
  const s = yapiBul(d, yapiId);
  if (!s || !s.is || !hazirYapi(s) || !d.tarifler.includes(tarif) || adet < 1) return false;
  if (s.is.calisiyor) { mesaj('İstasyon meşgul; önce bitsin ya da durdur.', 'kotu'); return false; }
  s.is = { tarif, adet, kalan: 0, calisiyor: false, bekleme: '' };
  return true;
}
export function islemeDurdur(d       , yapiId        ) {
  const s = yapiBul(d, yapiId); if (!s || !s.is) return;
  s.is.adet = s.is.calisiyor ? 1 : 0; if (!s.is.calisiyor) s.is.tarif = null;
}

// ---------- Ar-Ge ----------
export function argeFiyat(d       , k        ) {
  let f = ARGE[k].fiyat;
  if (d.ipucu.includes(k)) f *= 1 - IPUCU_INDIRIM;
  if (itibarKademe(d, 'dunya') >= 2) f *= 0.8;
  return Math.round(f / 5) * 5;
}
/** '' = başlatılabilir */
export function argeNeden(d       , k        )         {
  const a = ARGE[k]; if (!a) return '?';
  if (d.bitenArge.includes(k)) return 'Tamamlandı.';
  if (d.arge.proje) return d.arge.proje === k ? 'Sürüyor.' : 'Laboratuvar meşgul.';
  if (!sayiHazir(d, 'arge')) return 'Önce Ar-Ge laboratuvarı kur.';
  if (a.on && !d.bitenArge.includes(a.on)) return `Önce: ${ARGE[a.on].ad}.`;
  if (a.bolge2 && !d.bolge2) return 'Önce 2. bölgeyi dünyalaştır.';
  if (a.itibar && itibarKademe(d, a.itibar[0]) < a.itibar[1]) return `${SINIFLAR[a.itibar[0]].kisa} itibarı kademe ${a.itibar[1]} gerekli.`;
  if (d.kredi < argeFiyat(d, k)) return 'Kredin yetmiyor.';
  return '';
}
export function argeBaslat(d       , k        )          {
  const r = argeNeden(d, k); if (r) { mesaj(r, 'kotu'); return false; }
  d.kredi -= argeFiyat(d, k); d.arge = { proje: k, kalan: ARGE[k].sure, durdu: '' }; return true;
}

// ---------- dünyalaştırma ----------
export function terraformBaslat(d       )          {
  const a = TERRAFORM[d.terraform.adim];
  if (!a || d.terraform.calisiyor || d.bolge2) return false;
  if (d.su < a.su) { mesaj(`Su yetmiyor (${a.su}). Su deposu kur.`, 'kotu'); return false; }
  if (d.kredi < a.kredi) { mesaj('Kredin yetmiyor.', 'kotu'); return false; }
  if (!yeter(d, a.girdi)) { mesaj('Siloda gereken malzeme yok: ' + listele(a.girdi), 'kotu'); return false; }
  d.su -= a.su; d.kredi -= a.kredi; for (const [k, n] of Object.entries(a.girdi)) depoAl(d, k, n);
  d.terraform.kalan = a.sure; d.terraform.calisiyor = true; return true;
}

// ---------- kontratlar ----------
export const kontratEksik = (k         ) => Object.fromEntries(Object.entries(k.istek).map(([u, n]) => [u, n - (k.teslim[u] || 0)]).filter(([, n]) => (n          ) > 0))                          ;
export const teslimEdilebilir = (d       , k         ) => Object.entries(kontratEksik(k)).some(([u]) => (d.depo[u] || 0) > 0);
export const teslimTamam = (d       , k         ) => yeter(d, kontratEksik(k));
/** Kısmi teslim serbest: siloda ne varsa verir; kontrat dolunca ödül */
export function teslimEt(d       , id        )          {
  const i = d.kontratlar.findIndex(k => k.id === id); if (i < 0) return false;
  const k = d.kontratlar[i];
  let verilen = 0;
  for (const [u, n] of Object.entries(kontratEksik(k))) {
    const v = Math.min(n, d.depo[u] || 0);
    if (v > 0) { depoAl(d, u, v); k.teslim[u] = (k.teslim[u] || 0) + v; verilen += v; }
  }
  if (!verilen) { mesaj('Siloda bu kontrat için ürün yok.', 'kotu'); return false; }
  if (Object.keys(kontratEksik(k)).length) { mesaj(`Kısmi teslim: kalan ${listele(kontratEksik(k))}`, 'bilgi'); return true; }
  d.kredi += k.kredi; itibarDegis(d, k.sinif, k.itibar);
  d.kontratlar.splice(i, 1);
  olaylar.push({ tur: 'teslim', sinif: k.sinif, odul: k.kredi });
  if (d.acilis && !d.acilis.banka) { d.acilis.banka = true; mesaj(`Banka sekmesi açıldı. ${BANKACI} Sol ${d.sol} sonunda taksit bekliyor.`, 'bilgi'); }
  if (k.tohum) { for (const [u, n] of Object.entries(k.tohum)) d.tohum[u] = (d.tohum[u] || 0) + n; mesaj('Tohum ödülü: ' + listele(k.tohum), 'iyi'); }
  if (k.ipucu && !d.ipucu.includes(k.ipucu)) { d.ipucu.push(k.ipucu); mesaj(`Tarif ipucu: ${ARGE[k.ipucu].ad} artık %${IPUCU_INDIRIM * 100} ucuz.`, 'iyi'); }
  if (k.kelime && d.dil.length < VELLARI_KELIME.length) {
    const yeni = VELLARI_KELIME[d.dil.length]; d.dil.push(yeni);
    mesaj(`Vellari'den yeni kelime: "${yeni}"${VELLARI_ANLAM[yeni] ? ` (${VELLARI_ANLAM[yeni]})` : ''}`, 'iyi');
    if (d.dil.length >= DIL_KELIME && !d.tarifler.includes('protein')) { d.tarifler.push('protein'); mesaj('Vellari dilini çözdün! Yeni tarif: Bezelye → protein', 'iyi'); }
  }
  return true;
}
/** Reddetmenin bedeli: küçük itibar + yenisi gecikir. Kısmi teslim edilen mal geri gelmez. */
export function kontratReddet(d       , id        ) {
  const i = d.kontratlar.findIndex(k => k.id === id); if (i < 0) return;
  const k = d.kontratlar[i];
  itibarDegis(d, k.sinif, -KONTRAT.reddetItibar);
  d.kontratlar.splice(i, 1);
  d.sonrakiKontrat = Math.max(d.sonrakiKontrat, 0) + KONTRAT.reddetGecikme;
}
function kontratYap(d       , sinif       , istek                        , profil        , acil         , buyuk = false)          {
  const s = SINIFLAR[sinif], p = PROFILLER[profil], kad = itibarKademe(d, sinif);
  const taban = Object.entries(istek).reduce((a, [k, n]) => a + deger(k) * n, 0);
  let kredi = taban * s.carpan * p.kredi * (1 + KONTRAT.kademeBonus * kad) * (buyuk ? KONTRAT.buyukCarpan : 1);
  if (acil) kredi *= KONTRAT.acilCarpan * (sinif === 'dunya' && kad >= 3 ? 1.3 : 1);
  if (sinif === 'vellari' && kad >= 3) kredi *= 1.25;
  let tohum                                = null, ipucu                = null;
  if (profil === 'tohum') {
    tohum = {}; const ham = Object.keys(URUNLER).filter(k => urunAcik(d, k));
    const n = 3 * (sinif === 'vellari' && kad >= 1 ? 2 : 1);
    for (let i = 0; i < 2; i++) { const u = sec(ham); tohum[u] = (tohum[u] || 0) + n; }
  }
  if (profil === 'ipucu') ipucu = sec(Object.keys(ARGE).filter(a => !d.bitenArge.includes(a) && !d.ipucu.includes(a))) ?? null;
  return {
    id: d.sayac++, sinif, istek, teslim: {}, kredi: Math.round(kredi / 5) * 5, itibar: p.itibar + (acil ? 1 : 0), profil, tohum, ipucu,
    kelime: profil === 'kelime', buyuk, acil, kalan: acil ? KONTRAT.acilSure : 0, metin: kontratMetni(d, sinif, acil),
  };
}
function kontratMetni(d       , sinif       , acil         ) {
  if (sinif === 'koloni') return acil ? 'Kubbe 4\'te erzak bitti. Hemen!' : sec(['Kolonistler taze gıda istiyor.', 'Kantin menüsü yenileniyor.', 'Yeni gelenler için erzak.']);
  if (sinif === 'dunya') return acil ? 'Yardım konvoyu kalkıyor, son çağrı.' : sec(['Kurak bölgelere işlenmiş ürün.', 'Konsey deposu için sipariş.', 'Dünya\'ya dönen gemiye yük.']);
  const bilinen = (w        ) => d.dil.includes(w) ? `<b>${VELLARI_ANLAM[w] ?? w}</b>` : `<i>${w}</i>`;
  return `“${bilinen('zhaa')} ${bilinen('krit')} vo ${bilinen('ommu')} tal ruun!”`;
}
/** Tarif oyuncunun mevcut yapıları, tarifleri ve açık bölgeleriyle üretilebilir mi? */
export function tarifUretilebilir(d       , tarif        , ziyaret = new Set        ())          {
  if (sayiHazir(d, 'isleme') <= 0) return false;
  if (!d.tarifler.includes(tarif) || ziyaret.has(tarif)) return false;
  ziyaret.add(tarif);
  const tf = TARIFLER[tarif]; if (!tf) return false;
  return Object.keys(tf.girdi).every(g => {
    if (URUNLER[g]) return urunAcik(d, g);
    if (MAMULLER[g]) {
      const alt = Object.keys(TARIFLER).find(k => TARIFLER[k].cikti === g);
      return !!alt && tarifUretilebilir(d, alt, ziyaret);
    }
    return false;
  });
}
export function kontratUret(d       , acilZorla = false)          {
  const agirlik = (Object.keys(SINIFLAR)           ).flatMap(s => Array(SINIFLAR[s].agirlik).fill(s)           );
  const sinif        = acilZorla ? 'koloni' : sec(agirlik);
  const kad = itibarKademe(d, sinif);
  const ham = Object.keys(URUNLER).filter(k => urunAcik(d, k));
  const mamul = d.tarifler.filter(t => tarifUretilebilir(d, t)).map(t => TARIFLER[t].cikti);
  const istek                         = {};
  const ekle = (k        , n        ) => { istek[k] = (istek[k] || 0) + n; };
  let buyuk = false;
  if (sinif === 'koloni') {
    for (let i = 0; i < 2; i++) {
      if (mamul.length && rnd() < 0.4) ekle(sec(mamul), 1 + Math.floor(rnd() * 2));
      else ekle(sec(ham), 3 + Math.floor(rnd() * 4));
    }
    if (kad >= 1 && !acilZorla && rnd() < 0.35) { buyuk = true; for (const k in istek) istek[k] *= 2; }
  } else if (sinif === 'dunya') {
    if (mamul.length) {
      ekle(sec(mamul), 1 + Math.floor(rnd() * (2 + kad)));
      if (rnd() < 0.5) ekle(sec(ham), 3 + Math.floor(rnd() * 4));
    } else {
      ekle(sec(ham), 3 + Math.floor(rnd() * 4));
      if (rnd() < 0.5) ekle(sec(ham), 2 + Math.floor(rnd() * 3));
    }
  } else {
    ekle(sec(ham), 2 + Math.floor(rnd() * 3));
    if (mamul.length) ekle(sec(mamul), 1 + Math.floor(rnd() * 2));
    else ekle(sec(ham), 2 + Math.floor(rnd() * 3));
  }
  // ödünleşim profili: hepsi aynı anda iyi değil; itibar düşükse "para" seyrek gelir
  let profil        ;
  const havuz           = ['itibar', 'tohum'];
  if (kad >= 1 || rnd() < 0.3) havuz.push('para', 'para');
  if (sinif === 'dunya' && Object.keys(ARGE).some(a => !d.bitenArge.includes(a) && !d.ipucu.includes(a))) havuz.push('ipucu');
  if (sinif === 'vellari' && d.dil.length < VELLARI_KELIME.length && rnd() < 0.6) profil = 'kelime';
  else profil = sec(havuz);
  const acil = acilZorla || (kad >= 1 && rnd() < KONTRAT.acilOlasilik);
  return kontratYap(d, sinif, istek, acil ? 'para' : profil, acil, buyuk);
}

// ---------- banka ----------
export function borcOde(d       , miktar        )          {
  miktar = Math.min(miktar, d.kredi, d.borc); if (miktar <= 0) return false;
  d.kredi -= miktar; d.borc -= miktar; d.taksitOdenen += miktar;
  if (d.acilis && !d.acilis.bolge2 && d.taksitOdenen >= d.taksit) d.acilis.bolge2 = true;
  klimaksKontrol(d); return true;
}
function klimaksKontrol(d       ) { if (d.borc <= 0 && !d.klimaks) { d.borc = 0; d.klimaks = true; olaylar.push({ tur: 'klimaks' }); } }
/** Klimaks sonrası isteğe bağlı genişleme kredisi: telaş oyuncunun kararıyla geri döner */
export function krediCek(d       )          {
  if (d.borc > 0) { mesaj('Önce mevcut borcu kapat.', 'kotu'); return false; }
  const g = GENISLEME_KREDISI;
  d.kredi += g.kredi; d.borc = g.borc; d.baslangicBorc = g.borc; d.taksit = g.taksit; d.taksitOdenen = 0;
  d.genisleme++; d.klimaks = false; d.klimaksGoruldu = false;
  mesaj(`${BANKACI}: "Sizi yeniden aramızda görmek güzel."`, 'bilgi'); return true;
}
function likitDeger(d       )         {
  let top = 0;
  for (const [k, n] of Object.entries(d.depo)) if (n > 0) top += satisFiyat(d, k) * n;
  for (const [k, n] of Object.entries(d.tohum)) if (n > 0) top += tohumSatisFiyat(d, k) * n;
  return top;
}
export function kurtarmaGerekli(d       ) {
  const enUcuz = Math.min(...Object.keys(URUNLER).filter(k => urunAcik(d, k)).map(k => tohumFiyat(d, k)));
  const tohumVar = Object.values(d.tohum).some(n => n > 0);
  const ekili = tarlalar(d).some(t => t.urun);
  const depoVar = Object.values(d.depo).some(n => n > 0);
  if (d.kredi < enUcuz && !tohumVar && !ekili && !depoVar) return true;
  // Su kilitlenmesi: eritici yok, su bitti, hazır hasat yok ve tüm malı satsa bile eritici alamıyor
  return d.su < 1 && sayi(d, 'eritici') === 0 && !tarlalar(d).some(hazir) && (d.kredi + likitDeger(d)) < YAPILAR.eritici.kredi;
}
export function tabanFonAl(d       )          {
  if (!kurtarmaGerekli(d) || d.fonSol === d.sol) return false;
  d.kredi += TABAN_FON; d.fonSol = d.sol; mesaj(`${BANKACI}: "Bir kerelik destek. Boşa harcama."`, 'bilgi'); return true;
}
export function bankaciSozu(d       ) {
  const o = d.borc / d.baslangicBorc;
  if (d.klimaks) return '"Hesabınız kapandı. Genişlemek isterseniz kapımız açık… her zaman."';
  if (o > 0.8) return '"Taksitlerinizi takip ediyoruz. Her sol."';
  if (o > 0.5) return '"Ödemeleriniz düzenli. Not alındı."';
  if (o > 0.2) return '"Açıkçası şaşırdım. Mars size yaramış."';
  return '"Neredeyse bitti. Size yeni bir kredi ürünü önerebilir miyim? Şaka."';
}
export const taksitKalan = (d       ) => Math.max(0, Math.min(d.taksit, d.borc) - d.taksitOdenen);
export const solKalanSn = (d       ) => SOL - (d.t % SOL);
function solBitti(d       ) {
  if (d.borc <= 0) { d.taksitOdenen = 0; return; }
  const eksik = Math.max(0, Math.min(d.taksit, d.borc) - d.taksitOdenen);
  if (eksik > 0) {
    const al = Math.min(d.kredi, eksik);
    d.kredi -= al; d.borc -= al;
    const kalan = eksik - al;
    if (kalan > 0) { const ceza = Math.round(kalan * GECIKME_ORANI); d.borc += ceza; mesaj(`Taksit eksik kaldı: gecikme cezası +${ceza} borç.`, 'kotu'); }
    else mesaj(`Banka taksiti otomatik çekti: −${al} kredi.`, 'bilgi');
  } else mesaj('Bu solün taksiti ödenmişti. Banka memnun.', 'iyi');
  d.taksitOdenen = 0;
  klimaksKontrol(d);
}

// ---------- görevler ----------
export const gorevMetni = (d       ) => GOREVLER[d.gorev]?.metin ?? null;
function gorevKontrol(d       ) {
  const g = GOREVLER[d.gorev]; if (!g) return;
  const tamam = g.k === 'merkez2' ? d.merkezSv >= 2 : sayiHazir(d, g.k           ) > 0;
  if (!tamam) return;
  d.kredi += g.odul; d.gorev++;
  olaylar.push({ tur: 'gorev', metin: g.metin, odul: g.odul });
  mesaj(`Görev tamam: ${g.metin} (+${g.odul} kredi)`, 'iyi');
}

function acilisKontrol(d       , offline         ) {
  if (!d.acilis) { herSeyAcik(d); return; }
  if (!d.acilis.insa && (d.acilis.hasat || d.su < suKap(d) * 0.42 || d.gorev >= 1 || sayi(d, 'eritici') > 0)) {
    d.acilis.insa = true;
    if (!offline) mesaj('Su azalıyor! İnşa sekmesi açıldı: buz kaynağına Buz Eritici kur.', 'bilgi');
  }
  if (!d.acilis.banka && (d.sol >= 2 || solKalanSn(d) < 90 || kurtarmaGerekli(d) || d.taksitOdenen > 0)) {
    d.acilis.banka = true;
    if (!offline) mesaj(`Banka sekmesi açıldı. ${BANKACI} taksit bekliyor.`, 'bilgi');
  }
  if (!d.acilis.firtina && (d.firtina.durum !== 'yok' || d.bitenArge.includes('cam'))) d.acilis.firtina = true;
  if (!d.acilis.bolge2 && (d.merkezSv >= 2 || d.gorev >= 4 || d.taksitOdenen >= d.taksit || d.sol >= 2 || d.bolge2)) d.acilis.bolge2 = true;
}

// ---------- zaman adımı ----------
export function adim(d       , dt        , offline = false) {
  d.t += dt;
  const eKap = enerjiKap(d), sKap = suKap(d);
  let suNet = 0, enNet = 0;
  // üretim + Merkez sabit
  const uret = (AKIS.reaktor + panelUretim(d)) * dt;
  d.enerji = Math.min(eKap, d.enerji + uret); enNet += uret;
  const sabit = Math.min(d.enerji, AKIS.merkezTuketim * dt); d.enerji -= sabit; enNet -= sabit;
  const harca = (su        , en        ) => {
    if (d.su < su) return 'su'; if (d.enerji < en) return 'enerji';
    d.su -= su; d.enerji -= en; suNet -= su; enNet -= en; return '';
  };
  // inşa + yapılar
  for (const s of d.yapilar) {
    if (s.insa > 0) {
      s.insa -= dt;
      if (s.insa <= 0) { s.insa = 0; olaylar.push({ tur: 'insaBitti', id: s.id, tip: s.tip }); if (!offline) mesaj(`İnşa bitti: ${YAPILAR[s.tip].ad}`, 'iyi'); }
      continue;
    }
    if (s.tip === 'eritici') {
      if (d.su >= sKap) { s.durdu = ''; continue; }
      const en = AKIS.eriticiEnerji * dt;
      if (d.enerji < en) { s.durdu = 'enerji'; continue; }
      d.enerji -= en; enNet -= en; const su = Math.min(AKIS.eriticiSu * dt, sKap - d.su); d.su += su; suNet += su; s.durdu = '';
    }
  }
  // tarlalar: büyüme boyunca sürekli su; otomasyon + sera enerji
  for (const t of tarlalar(d)) {
    if (!hazirYapi(t)) continue;
    if (t.harap > 0) t.harap = Math.max(0, t.harap - dt);
    const o = OTOMASYON[t.oto];
    const otoAktif = !!o && (!offline || o.offline);
    let en = (o ? o.enerji : 0) * dt;
    const buyuyor = !!t.urun && !hazir(t);
    if (t.tip === 'sera' && buyuyor) en += AKIS.seraEnerji * dt;
    const hiz = o ? o.hiz : 1;
    const su = buyuyor ? URUNLER[t.urun ].su / URUNLER[t.urun ].sure * hiz * dt * (t.tip === 'sera' ? AKIS.seraSu : 1) : 0;
    const r = (su || en) ? harca(su, en) : '';
    if (r) { t.durdu = r; continue; }
    if (t.durdu === 'su' || t.durdu === 'enerji') t.durdu = '';
    if (buyuyor) t.ilerleme = Math.min(URUNLER[t.urun ].sure, t.ilerleme + hiz * dt);
    if (otoAktif) {
      if (hazir(t)) hasat(d, t.id, true);
      if (!t.urun && t.otoUrun) {
        t.otoBekle += dt;
        if (t.otoBekle >= OTO_EKIM_GECIKME) {
          if (ek(d, t.id, t.otoUrun, true)) t.durdu = '';
          else { t.durdu = 'tohum'; t.otoBekle = OTO_EKIM_GECIKME; }
        }
      }
    }
  }
  // işleme
  for (const s of d.yapilar) {
    const is = s.is; if (!is || !hazirYapi(s) || !is.tarif) continue;
    const tf = TARIFLER[is.tarif];
    if (!is.calisiyor && is.adet > 0) {
      const girdiSayi = Object.values(tf.girdi).reduce((a, b) => a + b, 0);
      if (!yeter(d, tf.girdi)) is.bekleme = 'malzeme yok';
      else if (d.su < tf.su) is.bekleme = 'su yok';
      else if (siloBos(d) < 1 - girdiSayi) is.bekleme = 'silo dolu';
      else {
        for (const [k, n] of Object.entries(tf.girdi)) depoAl(d, k, n);
        d.su -= tf.su; suNet -= tf.su; is.calisiyor = true; is.kalan = tf.sure; is.bekleme = '';
      }
    }
    if (is.calisiyor) {
      const r = harca(0, tf.enerji / tf.sure * dt);
      if (r) { is.bekleme = 'enerji yok'; s.durdu = 'enerji'; continue; }
      is.bekleme = ''; s.durdu = '';
      is.kalan -= dt;
      if (is.kalan <= 0) {
        depoEkle(d, tf.cikti, 1); is.calisiyor = false; is.adet--;
        if (is.adet <= 0) { is.tarif = null; is.adet = 0; if (!offline) mesaj(`İşleme bitti: ${ad(tf.cikti)}`, 'iyi'); }
      }
    } else s.durdu = '';
  }
  // Ar-Ge
  if (d.arge.proje) {
    const r = harca(0, AKIS.argeEnerji * dt);
    d.arge.durdu = r;
    if (!r) {
      d.arge.kalan -= dt;
      if (d.arge.kalan <= 0) {
        const k = d.arge.proje; d.bitenArge.push(k); d.arge = { proje: null, kalan: 0, durdu: '' };
        if (TARIFLER[k] && !d.tarifler.includes(k)) d.tarifler.push(k);
        mesaj(`Ar-Ge tamamlandı: ${ARGE[k].ad}`, 'iyi');
      }
    }
  }
  // Merkez yükseltme
  if (d.merkezYuk > 0) {
    d.merkezYuk -= dt;
    if (d.merkezYuk <= 0) { d.merkezYuk = 0; d.merkezSv++; mesaj(`Merkez seviye ${d.merkezSv}! Yapı sınırları arttı.`, 'iyi'); }
  }
  // dünyalaştırma
  if (d.terraform.calisiyor) {
    d.terraform.kalan -= dt;
    if (d.terraform.kalan <= 0) {
      d.terraform.calisiyor = false; d.terraform.adim++;
      if (d.terraform.adim >= TERRAFORM.length) { d.bolge2 = true; mesaj('2. bölge dünyalaştı! Patates ve buğday ekilebilir, kuzeye inşa edebilirsin.', 'iyi'); }
      else mesaj(`Dünyalaştırma adımı bitti. Sıradaki: ${TERRAFORM[d.terraform.adim].ad}`, 'iyi');
    }
  }
  // pazar toparlanır
  for (const k in d.pazar) { d.pazar[k] -= PAZAR.toparlanma * dt; if (d.pazar[k] <= 0) delete d.pazar[k]; }
  // akış (sn başına, yumuşatılmış)
  const a = Math.min(1, dt);
  d.akis.su += (suNet / dt - d.akis.su) * a * 0.5;
  d.akis.enerji += (enNet / dt - d.akis.enerji) * a * 0.5;
  gorevKontrol(d);
  acilisKontrol(d, offline);
  if (offline) return;
  // kontratlar
  for (const k of d.kontratlar) if (k.acil) k.kalan -= dt;
  for (const k of d.kontratlar.filter(k => k.acil && k.kalan <= 0)) {
    itibarDegis(d, k.sinif, -KONTRAT.acilKacirma); mesaj(`Acil kontrat kaçtı (${SINIFLAR[k.sinif].kisa}): itibar −${KONTRAT.acilKacirma}`, 'kotu');
  }
  d.kontratlar = d.kontratlar.filter(k => !(k.acil && k.kalan <= 0));
  d.sonrakiKontrat -= dt;
  if (d.sonrakiKontrat <= 0) {
    if (d.kontratlar.filter(k => !k.acil).length < KONTRAT.pano) d.kontratlar.push(kontratUret(d));
    d.sonrakiKontrat = KONTRAT.aralik;
  }
  firtinaAdim(d, dt);
  const yeniSol = Math.floor(d.t / SOL) + 1;
  if (yeniSol > d.sol) { solBitti(d); d.sol = yeniSol; }
}

// ---------- fırtına ----------
export function uyariSuresi(d       ) { return d.bitenArge.includes('radar1') ? FIRTINA.uyari1 : FIRTINA.uyari0; }
function firtinaAdim(d       , dt        ) {
  const f = d.firtina;
  if (f.durum === 'yok') {
    const kalanSn = f.sonraki - d.t;
    if (kalanSn <= uyariSuresi(d)) {
      f.durum = 'uyari'; f.kalan = Math.max(1, kalanSn);
      mesaj(uyariSuresi(d) > FIRTINA.uyari0
        ? `Toz falı: ~${Math.round(f.kalan)} sn içinde toz fırtınası! Ekinleri tohuma geri al ya da branda ger.`
        : 'Gökyüzü kızıllaşıyor… rüzgâr sertleşiyor! Ekinleri koru.', 'kotu');
    }
  } else if (f.durum === 'uyari') {
    f.kalan -= dt;
    if (f.kalan <= 0) {
      f.durum = 'aktif'; f.kalan = FIRTINA.sure;
      let kayip = 0, ger = 0;
      for (const t of tarlalar(d)) {
        if (t.tip !== 'tarla' || !hazirYapi(t) || !t.urun || t.cam) continue;
        const c = t.branda ? BRANDA.koruma : 1;
        if (rnd() < FIRTINA.kayip * c) { t.urun = null; t.ilerleme = 0; t.harap = 40; kayip++; }
        else { t.ilerleme *= (1 - FIRTINA.gerileme * c); ger++; }
      }
      d.panelToz = true;
      olaylar.push({ tur: 'firtinaVurdu', kayip, gerileyen: ger });
    }
  } else {
    f.kalan -= dt;
    if (f.kalan <= 0) {
      f.durum = 'yok';
      f.sonraki = d.t + SOL * (FIRTINA.aralikMin + rnd() * (FIRTINA.aralikMax - FIRTINA.aralikMin));
      for (const t of tarlalar(d)) t.branda = false;
      mesaj('Fırtına dindi. Paneller tozlu: temizlemek için panele dokun.', 'bilgi');
      const k = kontratUret(d, true); k.metin = 'Fırtına seralarımızı vurdu, acil gıda lazım!';
      d.kontratlar.push(k);
    }
  }
}
export function panelTemizle(d       ) { if (d.panelToz && d.firtina.durum !== 'aktif') { d.panelToz = false; mesaj('Paneller temizlendi, verim normale döndü.', 'iyi'); return true; } return false; }

// ---------- kayıt ----------
export function offlineIlerle(d       , gecenSn        ) {
  const sn = Math.min(OFFLINE_SINIR, Math.max(0, gecenSn));
  const once = { su: d.su, hazir: tarlalar(d).filter(hazir).length, depo: { ...d.depo } };
  let kalan = sn;
  while (kalan > 0) { const s = Math.min(1, kalan); adim(d, s, true); kalan -= s; }
  const fark = (f                        ) => Object.entries(d.depo).filter(([k, n]) => f(k) && n > (once.depo[k] || 0)).map(([k, n]) => `${n - (once.depo[k] || 0)} ${ad(k)}`);
  return {
    sn, su: Math.round(d.su - once.su), hazir: tarlalar(d).filter(hazir).length - once.hazir,
    islenen: fark(k => !!MAMULLER[k]), hasat: fark(k => !!URUNLER[k]), kesildi: gecenSn > OFFLINE_SINIR,
  };
}
