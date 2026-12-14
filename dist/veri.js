// Ayarlanabilir oyun verisi (V2). Denge değişkenleri burada; kod buradan okur.

export const KAYIT_SURUM = 2;
export const SOL = 360;             // 1 Mars günü (gerçek saniye)
export const GUNDUZ = 0.65;          // solün gündüz payı
export const OFFLINE_SINIR = 6 * 3600;

// ---------- harita ----------
export const GENIS = 16, YUKS = 28;  // karo
export const BOLGE2_Y = 10;          // y < 10 → 2. bölge (dünyalaştırılana dek kilitli)
export const BUZLAR = [ { x: 11, y: 14 }, { x: 1, y: 12 }, { x: 3, y: 4 } ]; // her biri 2×2 buz kaynağı
export const BASLANGIC = {
  kredi: 400, borc: 5000, su: 12, enerji: 12,
  tohum: { misir: 4, pamuk: 3, bezelye: 3 }                          ,
  merkez: { x: 6, y: 18 },
  tarlalar: [ { x: 3, y: 23 }, { x: 6, y: 23 } ],
};

// ---------- banka ----------
export const TAKSIT = 200;           // her sol ödenmesi gereken en az tutar
export const GECIKME_ORANI = 0.25;
export const TABAN_FON = 150;
export const GENISLEME_KREDISI = { kredi: 5000, borc: 6000, taksit: 300 }; // klimaks sonrası, isteğe bağlı

// ---------- ürünler ----------
// su = büyüme boyunca çekilen TOPLAM su (sürekli); verim = hasat adedi
                                                                                                                                                                        
export const URUNLER                            = {
  misir:   { ad: 'Mutant mısır',  tohumFiyat: 30, sure: 45, verim: 3, su: 6, bolge: 1, deger: 12, gorsel: 'misir', renk: '#f2b632' },
  bezelye: { ad: 'Bezelye',       tohumFiyat: 25, sure: 35, verim: 3, su: 5, bolge: 1, deger: 10, gorsel: 'bezelye', renk: '#7cc35a' },
  pamuk:   { ad: 'Pamuk',         tohumFiyat: 35, sure: 60, verim: 3, su: 9, bolge: 1, deger: 15, gorsel: 'pamuk', renk: '#f4f1ea' },
  patates: { ad: 'Mars patatesi', tohumFiyat: 35, sure: 50, verim: 4, su: 7, bolge: 2, deger: 11, gorsel: null, renk: '#b9854f' },
  bugday:  { ad: 'Buğday',        tohumFiyat: 30, sure: 55, verim: 3, su: 7, bolge: 2, deger: 12, gorsel: 'bugday', renk: '#e0a542' },
};

                                                                       
export const MAMULLER                             = {
  lif:       { ad: 'Pamuk lifi',       deger: 70,  renk: '#e9e4d8' },
  misir_unu: { ad: 'Mısır unu',        deger: 60,  renk: '#f6d77a' },
  protein:   { ad: 'Bezelye proteini', deger: 65,  renk: '#8fd46b' },
  corba:     { ad: 'Vellari çorbası',  deger: 150, renk: '#b07ad8' },
  ekmek:     { ad: 'Mars ekmeği',      deger: 110, renk: '#c98a4a' },
};

// enerji = iş boyunca çekilen TOPLAM enerji (sürekli)
                                                                                                                                             
export const TARIFLER                        = {
  lif:       { ad: 'Pamuk → lif',               girdi: { pamuk: 3 },             su: 0, enerji: 10, sure: 30, cikti: 'lif',       kaynak: 'Başlangıç tarifi' },
  misir_unu: { ad: 'Mısır → un',                girdi: { misir: 3 },             su: 0, enerji: 8,  sure: 25, cikti: 'misir_unu', kaynak: 'Ar-Ge' },
  protein:   { ad: 'Bezelye → protein',         girdi: { bezelye: 3 },           su: 2, enerji: 8,  sure: 25, cikti: 'protein',   kaynak: 'Vellari dili çözülünce' },
  corba:     { ad: 'Protein + mısır → çorba',   girdi: { protein: 1, misir: 2 }, su: 3, enerji: 10, sure: 40, cikti: 'corba',     kaynak: 'Vellari itibarı kademe 2' },
  ekmek:     { ad: 'Buğday + patates → ekmek',  girdi: { bugday: 2, patates: 1 },su: 2, enerji: 12, sure: 35, cikti: 'ekmek',     kaynak: 'Ar-Ge (2. bölge)' },
};
export const DIL_KELIME = 3;

// ---------- pazar (tüccar) ----------
export const PAZAR = {
  hamOran: 0.5, mamulOran: 0.8,  // değerin tüccar satış oranı
  dusus: 0.08,                    // her satışta doygunluk +1 → fiyat −%8
  taban: 0.2,                     // fiyat en az değerin bu katı
  toparlanma: 1 / 15,             // doygunluk / sn
};

// ---------- yapılar ----------
                                                                                                                          
                            
                                                                                                
                                                                        
                                                     
                   
 
export const YAPILAR                             = {
  merkez:  { ad: 'Merkez',             w: 3, h: 3, kredi: 0,   sure: 0,  sinir: [1, 1, 1],  aciklama: 'Üs. Küçük reaktör, depo ve silo içerir. Seviyesi yapı sınırlarını belirler.' },
  tarla:   { ad: 'Tarla',              w: 2, h: 2, kredi: 100, sure: 5,  sinir: [4, 8, 14], aciklama: 'Ekim alanı. Büyürken su çeker.' },
  silo:    { ad: 'Silo',               w: 2, h: 2, kredi: 250, sure: 20, sinir: [1, 2, 4],  aciklama: 'Ürün ve tohum kapasitesi +60.' },
  isleme:  { ad: 'İşleme istasyonu',   w: 3, h: 2, kredi: 350, sure: 30, sinir: [1, 2, 3],  aciklama: 'Ham ürünü mamule çevirir. Çalışırken enerji çeker.' },
  panel:   { ad: 'Güneş paneli',       w: 1, h: 2, kredi: 180, sure: 10, sinir: [2, 4, 8],  aciklama: 'Gündüz enerji üretir, gece üretmez.' },
  eritici: { ad: 'Buz eritici',        w: 2, h: 2, kredi: 150, sure: 15, sinir: [1, 2, 3],  aciklama: 'Yalnız buz kaynağına kurulur. Enerjiyle su üretir.' },
  depo:    { ad: 'Su deposu',          w: 1, h: 1, kredi: 150, sure: 8,  sinir: [1, 3, 5],  aciklama: 'Su kapasitesi +50.' },
  sera:    { ad: 'Sera',               w: 3, h: 3, kredi: 900, girdi: { lif: 4 }, sure: 60, sinir: [0, 1, 3], arge: 'sera', aciklama: 'Fırtınadan etkilenmeyen kapalı tarla. Daha çok su ve enerji çeker.' },
  arge:    { ad: 'Ar-Ge laboratuvarı', w: 2, h: 2, kredi: 300, sure: 30, sinir: [1, 1, 1],  aciklama: 'Ar-Ge projeleri burada yürür. Çalışırken enerji çeker.' },
  batarya: { ad: 'Batarya',            w: 1, h: 1, kredi: 250, sure: 12, sinir: [1, 2, 4],  arge: 'batarya', aciklama: 'Enerji kapasitesi +120 (gece için).' },
};
export const KAP = {
  merkez: { su: 25, enerji: 40, silo: 30 },
  silo: 60, depo: 50, batarya: 120, panelEnerji: 10,
};
export const MERKEZ_SV = [
  null,
  null,
  { kredi: 1200, girdi: { lif: 3, misir_unu: 3 }                          , sure: 60 },   // → Sv2
  { kredi: 6000, girdi: { ekmek: 4, lif: 6, protein: 4 }                          , sure: 120 }, // → Sv3 (kredisiz çok zor)
];

// ---------- akışlar (sn başına) ----------
export const AKIS = {
  reaktor: 0.10,          // Merkez sabit enerji üretimi (net 0.06 — eriticiye tek başına yetmez)
  merkezTuketim: 0.04,    // Merkez sabit enerji tüketimi
  panel: 0.5,             // tepe gün ışığında panel başına
  eriticiSu: 0.4, eriticiEnerji: 0.25,
  argeEnerji: 0.15,
  seraSu: 1.5,            // sera su çarpanı
  seraEnerji: 0.08,
};

// ---------- tarla otomasyonu ----------
// hiz = büyüme hızı çarpanı (elle = 1). enerji = sürekli tüketim. offline = çevrimdışı ek/hasat
export const OTOMASYON = [
  null,
  { ad: 'K1 otomatik', kredi: 300,  arge: 'oto1', hiz: 0.6, enerji: 0.03, offline: false },
  { ad: 'K2 otomatik', kredi: 700,  arge: 'oto2', hiz: 0.9, enerji: 0.05, offline: false },
  { ad: 'K3 otomatik', kredi: 1500, arge: 'oto3', hiz: 1.2, enerji: 0.08, offline: true },
];
export const OTO_EKIM_GECIKME = 3; // sn
export const CAM_FIYAT = 150;
export const BRANDA = { lif: 1, koruma: 0.5 }; // zararı yarıya indirir, fırtına bitince söner

// ---------- Ar-Ge ----------
                                                   
                                                                                                                                                 
export const ARGE                            = {
  misir_unu: { ad: 'Mısır unu tarifi',       fiyat: 250,  sure: 40,  aciklama: 'İşleme istasyonu mısırı una çevirir.' },
  cam:       { ad: 'Sera camı tekniği',      fiyat: 250,  sure: 40,  aciklama: 'Tarlalara fırtınaya dayanıklı cam kubbe kurulabilir.' },
  radar1:    { ad: 'Toz falı + rüzgâr gülü', fiyat: 300,  sure: 45,  aciklama: 'Fırtınayı ~2 dk önceden görürsün.' },
  batarya:   { ad: 'Batarya hücresi',        fiyat: 200,  sure: 30,  aciklama: 'Batarya yapısı açılır: gece enerjisi.' },
  oto1:      { ad: 'Basit tarla robotu',     fiyat: 400,  sure: 60,  aciklama: 'Tarla otomasyonu K1: kendi eker, kendi biçer (elle hızın %60\'ı).' },
  oto2:      { ad: 'Akıllı sulama',          fiyat: 1200, sure: 90,  aciklama: 'Otomasyon K2 (%90 hız).', on: 'oto1', itibar: ['dunya', 1] },
  sera:      { ad: 'Kapalı sera',            fiyat: 800,  sure: 90,  aciklama: 'Sera yapısı açılır: fırtınaya bağışık tarla.', on: 'cam' },
  oto3:      { ad: 'Otonom çiftlik',         fiyat: 3000, sure: 150, aciklama: 'Otomasyon K3 (%120 hız, sen yokken de çalışır).', on: 'oto2', itibar: ['dunya', 2] },
  ekmek:     { ad: 'Mars ekmeği tarifi',     fiyat: 600,  sure: 60,  aciklama: 'Buğday + patatesten ekmek.', bolge2: true },
};
export const IPUCU_INDIRIM = 0.4; // tarif ipucu ödülü: o Ar-Ge'de indirim

// ---------- dünyalaştırma (2. bölge karo bloğu) ----------
export const TERRAFORM = [
  { ad: 'Perklorat yıkama', su: 40, kredi: 600,  girdi: {}                          ,           sure: 60, aciklama: 'Zehirli tuzları topraktan yıka.' },
  { ad: 'Yosun ekimi',      su: 30, kredi: 0,    girdi: { bezelye: 6 }                          , sure: 90, aciklama: 'Öncü yosun toprağa azot bağlar.' },
  { ad: 'Toprak karışımı',  su: 20, kredi: 1200, girdi: { lif: 4 }                          ,     sure: 60, aciklama: 'Lif örtüsüyle toprağı tut, tarıma aç.' },
];

// ---------- fırtına ----------
export const FIRTINA = {
  ilk: 600,                         // ilk fırtına (oyun sn)
  aralikMin: 3, aralikMax: 5,       // sol
  uyari0: 40, uyari1: 120,          // algılama kademesine göre önceden görme (sn)
  sure: 30,
  kayip: 0.5,                       // korumasız tarlada ürünün tamamen gitme olasılığı
  gerileme: 0.5,                    // kaybolmazsa büyümenin geri gitme oranı
  panelFirtina: 0.1, panelTozlu: 0.4,
};

// ---------- kontrat + itibar ----------
export const SINIFLAR                                                                                             = {
  koloni:  { ad: 'Ares Vadisi Kolonisi', kisa: 'Koloni',  renk: '#e0773a', carpan: 1.5, agirlik: 5 },
  dunya:   { ad: 'Dünya Yardım Konseyi', kisa: 'Dünya',   renk: '#4a8fd6', carpan: 1.4, agirlik: 3 },
  vellari: { ad: 'Vellari tüccarları',   kisa: 'Vellari', renk: '#a85ee0', carpan: 1.3, agirlik: 2 },
};
export const KONTRAT = {
  pano: 3, aralik: 150, reddetGecikme: 90, reddetItibar: 1,
  acilOlasilik: 0.1, acilSure: 180, acilCarpan: 1.8, acilKacirma: 2,
  kademeBonus: 0.15, buyukCarpan: 1.2,
};
                                                                      
export const PROFILLER                                                                = {
  para:   { ad: 'Yüksek ödeme',  kredi: 1.5, itibar: 1 },
  itibar: { ad: 'İtibar',        kredi: 0.8, itibar: 3 },
  tohum:  { ad: 'Tohum ödülü',   kredi: 0.7, itibar: 1 },
  ipucu:  { ad: 'Tarif ipucu',   kredi: 0.8, itibar: 1 },
  kelime: { ad: 'Vellari kelimesi', kredi: 0.6, itibar: 2 },
};
export const ITIBAR_ESIK = [0, 4, 10, 20]; // kademe 0..3
export const ITIBAR_KILIT                          = {
  koloni:  ['—', 'Büyük toplu siparişler', 'Tohum %20 indirim', 'Tohum %35 indirim'],
  dunya:   ['—', 'Ar-Ge: Akıllı sulama', 'Ar-Ge: Otonom çiftlik + Ar-Ge %20 indirim', 'Acil kontrat ödülü +%30'],
  vellari: ['—', 'Tohum ödülleri iki kat', 'Tarif: Vellari çorbası', 'Vellari ödülleri +%25'],
};
export const TOHUM_INDIRIM = [0, 0, 0.2, 0.35]; // koloni kademesine göre

export const VELLARI_KELIME = ['zhaa', 'krit', 'ommu', 'vesh', 'tal', 'ruun'];
export const VELLARI_ANLAM                         = { zhaa: 'tohum', krit: 'yeşil', ommu: 'ezmek' };

// ---------- öğretici görevler ----------
export const GOREVLER = [
  { k: 'eritici', metin: 'Buz kaynağına buz eritici kur', odul: 100 },
  { k: 'panel',   metin: 'Güneş paneli kur',               odul: 80 },
  { k: 'isleme',  metin: 'İşleme istasyonu kur',            odul: 100 },
  { k: 'silo',    metin: 'Silo kur',                        odul: 100 },
  { k: 'arge',    metin: 'Ar-Ge laboratuvarı kur',          odul: 100 },
  { k: 'merkez2', metin: 'Merkezi 2. seviyeye yükselt',     odul: 300 },
];

export const BANKACI = 'Temsilci Halvorsen';
