// Canvas çizimi (V2): karo ızgarası, yapılar, inşa iskelesi, hayalet yerleştirme, efektler. Görseli olmayanlar kodla çizilir.
import { URUNLER, TERRAFORM, YAPILAR, GENIS, YUKS, BOLGE2_Y, BUZLAR, TARIFLER, ARGE, MERKEZ_SV } from './veri.js';
                                         
                                             
import * as O from './oyun.js';

export const K = 64; // karo kenarı (dünya pikseli)
export const DUNYA = { w: GENIS * K, h: YUKS * K };
export const kam = { x: 0, y: 0, olcek: 1 };
let sonW = 400, sonH = 800;

// Paylaşılan seçim/yerleştirme durumu (ana.ts ve arayuz.ts kullanır)
export const secim = { tohum: null                 , yapi: -1 };
export const yer = { tip: null                  , tasiId: -1, x: 0, y: 0, dugme: { ok: { x: -99, y: -99 }, iptal: { x: -99, y: -99 } } };
export const yerAktif = () => yer.tip !== null;
const yerTip = (d       )                 => yer.tasiId >= 0 ? (O.yapiBul(d, yer.tasiId)?.tip ?? null) : yer.tip;
export function yerNeden(d       )         {
  const t = yerTip(d); if (!t) return '';
  return (yer.tasiId < 0 ? O.insaEdilebilir(d, t) : '') || O.yerUygun(d, t, yer.x, yer.y, yer.tasiId);
}
function yakinYer(d       , tip         , haric        ) {
  const T = YAPILAR[tip];
  const cx = Math.round((kam.x + sonW / kam.olcek / 2) / K - T.w / 2), cy = Math.round((kam.y + sonH / kam.olcek / 2) / K - T.h / 2);
  for (let r = 0; r < 24; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    if (!O.yerUygun(d, tip, cx + dx, cy + dy, haric)) return { x: cx + dx, y: cy + dy };
  }
  return { x: Math.max(0, Math.min(GENIS - T.w, cx)), y: Math.max(BOLGE2_Y, Math.min(YUKS - T.h, cy)) };
}
export function yerlestirBasla(d       , tip         ) { const p = yakinYer(d, tip, -1); yer.tip = tip; yer.tasiId = -1; yer.x = p.x; yer.y = p.y; }
export function tasiBasla(d       , id        ) {
  const s = O.yapiBul(d, id); if (!s) return;
  yer.tip = s.tip; yer.tasiId = id; yer.x = s.x; yer.y = s.y;
}
export function yerIptal() { yer.tip = null; yer.tasiId = -1; }
/** true = yapıldı, mod kapandı */
export function yerOnayla(d       )          {
  const t = yerTip(d); if (!t) { yerIptal(); return true; }
  const ok = yer.tasiId >= 0 ? O.tasi(d, yer.tasiId, yer.x, yer.y) : !!O.insaEt(d, t, yer.x, yer.y);
  if (ok) yerIptal();
  return ok;
}

// ---------- resimler ----------
const resim                                   = {};
export function resimleriYukle(adlar          ) {
  return Promise.all(adlar.map(a => new Promise      (ok => {
    const r = new Image(); r.onload = () => ok(); r.onerror = () => ok(); r.src = `varlik/${a}.png`; resim[a] = r;
  })));
}
const hazirResim = (a               ) => !!a && resim[a]?.complete && resim[a].naturalWidth > 0;
const GORSEL                                             = { // resim, genişlik (karo cinsinden çarpan)
  merkez: ['yasam', 3.3], silo: ['silo', 2.05], isleme: ['isleme', 3.1], eritici: ['buz_eritici', 2.15], panel: ['gunes_panel', 1.55],
};

// ---------- zemin (bir kez çizilir) ----------
let zemin                           = null;
function zeminYap() {
  const S = 1.25, c = document.createElement('canvas'); c.width = DUNYA.w * S; c.height = DUNYA.h * S;
  const g = c.getContext('2d') ; g.scale(S, S);
  const gr = g.createLinearGradient(0, 0, 0, DUNYA.h); gr.addColorStop(0, '#c8673a'); gr.addColorStop(1, '#b4532d');
  g.fillStyle = gr; g.fillRect(0, 0, DUNYA.w, DUNYA.h);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 180; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(235,150,95,0.18)' : 'rgba(120,45,20,0.12)';
    g.beginPath(); g.ellipse(r() * DUNYA.w, r() * DUNYA.h, 20 + r() * 70, 8 + r() * 25, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 12; i++) {
    const x = r() * DUNYA.w, y = r() * DUNYA.h, rr = 18 + r() * 30;
    g.fillStyle = 'rgba(110,40,18,0.3)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.55, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(245,170,120,0.3)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, rr, rr * 0.55, 0, 3.4, 6.1); g.stroke();
  }
  for (let i = 0; i < 80; i++) {
    const x = r() * DUNYA.w, y = r() * DUNYA.h, rr = 3 + r() * 8;
    g.fillStyle = 'rgba(70,25,10,0.25)'; g.beginPath(); g.ellipse(x + 2, y + 3, rr, rr * 0.5, 0, 0, 7); g.fill();
    g.fillStyle = r() < 0.5 ? '#8f3d1f' : '#a5502a'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, 0, 0, 7); g.fill();
  }
  // buz kaynakları (2×2)
  for (const b of BUZLAR) {
    const x = b.x * K, y = b.y * K, w = 2 * K;
    g.fillStyle = 'rgba(90,40,25,0.35)'; g.beginPath(); g.ellipse(x + w / 2, y + w / 2 + 4, w * 0.52, w * 0.44, 0, 0, 7); g.fill();
    const ig = g.createRadialGradient(x + w * 0.4, y + w * 0.4, 6, x + w / 2, y + w / 2, w * 0.55);
    ig.addColorStop(0, '#f4fbff'); ig.addColorStop(0.6, '#bfe3f0'); ig.addColorStop(1, '#8fc2d6');
    g.fillStyle = ig; g.beginPath(); g.ellipse(x + w / 2, y + w / 2, w * 0.47, w * 0.4, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(90,150,180,0.7)'; g.lineWidth = 2; g.beginPath();
    g.moveTo(x + 30, y + 50); g.lineTo(x + 60, y + 66); g.lineTo(x + 92, y + 58); g.moveTo(x + 60, y + 66); g.lineTo(x + 66, y + 96); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(x + 44, y + 40, 12, 5, -0.4, 0, 7); g.fill();
  }
  zemin = c;
}

// ---------- efektler ----------
                                                                            
const yuzenler          = [];
export function yuzenMetin(x        , y        , m        , renk = '#fff') { yuzenler.push({ x, y, m, renk, t: 0 }); }
let gemi = -1, gemiRenk = '#e0773a', gemiX = 0, gemiY = 0;
export function gemiKalk(renk        ) { gemi = 0; gemiRenk = renk; }
let sarsinti = 0; export function sars() { sarsinti = 0.6; }
const toz = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), h: 0.5 + Math.random(), b: 1 + Math.random() * 3 }));

                                  
function rrect(g   , x        , y        , w        , h        , r        ) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function golge(g   , x        , y        , w        ) { g.fillStyle = 'rgba(70,20,5,0.28)'; g.beginPath(); g.ellipse(x, y, w * 0.45, w * 0.13, 0, 0, 7); g.fill(); }
function sprite(g   , a        , x        , y        , gen        , sy = 1) {
  const r = resim[a]; const h = gen * r.naturalHeight / r.naturalWidth;
  g.save(); g.translate(x, y); g.scale(2 - sy, sy); g.drawImage(r, -gen / 2, -h, gen, h); g.restore();
  return h;
}
function yazi(g   , m        , x        , y        , boy        , renk        ) {
  g.font = `bold ${boy}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = renk; g.fillText(m, x, y);
}
function etiket(g   , x        , y        , m        ) {
  if (!m) return;
  g.font = 'bold 15px system-ui, sans-serif'; const w = g.measureText(m).width + 16;
  g.fillStyle = 'rgba(20,60,64,0.82)'; rrect(g, x - w / 2, y, w, 23, 11.5); g.fill();
  yazi(g, m, x, y + 12, 15, '#f3fbf8');
}
function rozet(g   , x        , y        , m        , renk        , z        ) {
  const s = 1 + Math.sin(z * 5) * 0.08;
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = renk; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
  yazi(g, m, 0, 1, 17, '#fff'); g.restore();
}
const merkezRozet = { x: 0, y: 0, w: 0, h: 0, aktif: false };
function merkezRozetCiz(g   , cx        , cy        , m        , renk        , z        ) {
  const s = 1 + Math.sin(z * 4) * 0.04;
  g.font = 'bold 22px system-ui, sans-serif';
  const w = Math.max(118, g.measureText(m).width + 28), h = 42;
  merkezRozet.x = cx - w / 2; merkezRozet.y = cy - h / 2; merkezRozet.w = w; merkezRozet.h = h; merkezRozet.aktif = true;
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,0.32)'; rrect(g, -w / 2 + 2, -h / 2 + 4, w, h, 21); g.fill();
  g.fillStyle = renk; rrect(g, -w / 2, -h / 2, w, h, 21); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.stroke();
  yazi(g, m, 0, 1, 22, '#fff'); g.restore();
}
function uyariHap(g   , cx        , cy        , m        , renk        , z        ) {
  const a = 0.85 + Math.sin(z * 5) * 0.15;
  g.font = 'bold 15px system-ui, sans-serif';
  const w = g.measureText(m).width + 18, h = 26;
  g.save(); g.globalAlpha = a;
  g.fillStyle = renk; rrect(g, cx - w / 2, cy - h / 2, w, h, 13); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  yazi(g, m, cx, cy + 1, 15, '#fff'); g.restore();
}
function yapiMerkez(s      ) { const T = YAPILAR[s.tip]; return { x: (s.x + T.w / 2) * K, y: (s.y + T.h / 2) * K }; }
function akisCizgi(g   , ax        , ay        , bx        , by        , renk        , z        , adet = 3, cap = 5.5) {
  g.save();
  g.strokeStyle = renk; g.globalAlpha = 0.32; g.lineWidth = 3; g.setLineDash([7, 7]);
  g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); g.setLineDash([]);
  g.globalAlpha = 0.92;
  for (let i = 0; i < adet; i++) {
    const f = (z * 0.55 + i / adet) % 1;
    const px = ax + (bx - ax) * f, py = ay + (by - ay) * f - Math.sin(f * Math.PI) * 14;
    g.fillStyle = renk; g.beginPath(); g.arc(px, py, cap, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px - cap * 0.28, py - cap * 0.28, cap * 0.35, 0, 7); g.fill();
  }
  g.restore();
}
function akislarCiz(g   , d       , z        ) {
  const m = d.yapilar.find(s => s.tip === 'merkez'); if (!m) return;
  const mp = yapiMerkez(m);
  // Buz kaynağı vurgusu (eritici görevi aktifken)
  if (d.gorev === 0 && d.acilis?.insa && O.sayi(d, 'eritici') === 0) {
    for (const b of BUZLAR) {
      if (b.y < BOLGE2_Y && !d.bolge2) continue;
      const bx = (b.x + 1) * K, by = (b.y + 1) * K, r = K * (0.95 + Math.sin(z * 4) * 0.08);
      g.save(); g.strokeStyle = `rgba(120,230,255,${0.55 + Math.sin(z * 4) * 0.35})`; g.lineWidth = 4;
      g.beginPath(); g.arc(bx, by, r, 0, 7); g.stroke(); g.restore();
      uyariHap(g, bx, b.y * K - 14, '💧 Buz kaynağı', 'rgba(26,118,148,0.92)', z);
    }
  }
  // Su akışı: çalışan eritici → merkez → büyüyen tarlalar
  let suAkiyor = false;
  for (const s of d.yapilar) {
    if (s.tip === 'eritici' && O.hazirYapi(s) && !s.durdu && d.su < O.suKap(d)) {
      const sp = yapiMerkez(s); akisCizgi(g, sp.x, sp.y, mp.x, mp.y, '#58cfff', z, 3, 5.5); suAkiyor = true;
    }
  }
  if (suAkiyor) {
    for (const t of O.tarlalar(d)) if (O.hazirYapi(t) && t.urun && !O.hazir(t) && !t.durdu) {
      const tp = yapiMerkez(t); akisCizgi(g, mp.x, mp.y, tp.x, tp.y, '#58cfff', z + 0.3, 2, 4.5);
    }
  }
  // Enerji akışı: gündüz paneller → merkez → çalışan eritici/işleme/ar-ge
  if (O.panelUretim(d) > 0.05) {
    for (const s of d.yapilar) if (s.tip === 'panel' && O.hazirYapi(s)) {
      const sp = yapiMerkez(s); akisCizgi(g, sp.x, sp.y, mp.x, mp.y, '#ffe055', z * 1.15, 3, 5);
    }
    for (const s of d.yapilar) {
      if (!O.hazirYapi(s) || s.durdu) continue;
      if ((s.tip === 'eritici' && d.su < O.suKap(d)) || (s.tip === 'isleme' && s.is?.calisiyor) || (s.tip === 'arge' && d.arge.proje)) {
        const sp = yapiMerkez(s); akisCizgi(g, mp.x, mp.y, sp.x, sp.y, '#ffe055', z * 1.15 + 0.4, 2, 4.5);
      }
    }
  }
}
function cubuk(g   , x        , y        , w        , p        , renk        ) {
  g.fillStyle = 'rgba(0,0,0,0.45)'; rrect(g, x, y, w, 9, 4.5); g.fill();
  g.fillStyle = renk; rrect(g, x + 1, y + 1, (w - 2) * Math.max(0, Math.min(1, p)), 7, 3.5); g.fill();
}
function buhar(g   , x        , y        , z        ) {
  for (let i = 0; i < 3; i++) {
    const f = (z * 0.6 + i / 3) % 1;
    g.fillStyle = `rgba(255,255,255,${0.5 * (1 - f)})`; g.beginPath(); g.arc(x + Math.sin(f * 6 + i) * 8, y - f * 55, 7 + f * 12, 0, 7); g.fill();
  }
}
const DURDU_IKON                         = { su: '💧', enerji: '⚡', silo: '📦', tohum: '🌱' };

// ---------- tarla / sera ----------
function bitki(g   , x        , y        , urun        , p        , z        , i        ) {
  const u = URUNLER[urun]; const sal = Math.sin(z * 2 + i) * 2 * p, h = 6 + p * 24;
  g.strokeStyle = '#4e8a2e'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sal, y - h / 2, x + sal, y - h); g.stroke();
  g.fillStyle = '#6fb544';
  g.beginPath(); g.ellipse(x + sal - 5, y - h * 0.55, 6 * (0.4 + p), 3 * (0.4 + p), -0.6, 0, 7); g.fill();
  g.beginPath(); g.ellipse(x + sal + 5, y - h * 0.7, 6 * (0.4 + p), 3 * (0.4 + p), 0.6, 0, 7); g.fill();
  if (p > 0.55) { g.fillStyle = u.renk; g.beginPath(); g.arc(x + sal, y - h - 2, 3 + (p - 0.55) * 9, 0, 7); g.fill(); }
}
function patates(g   , x        , y        , z        ) {
  g.fillStyle = '#4e8a2e'; g.beginPath(); g.ellipse(x, y - 18, 10, 6, Math.sin(z) * 0.2, 0, 7); g.fill();
  g.fillStyle = '#b9854f'; g.beginPath(); g.ellipse(x, y - 6, 13, 10, 0.3, 0, 7); g.fill();
  g.fillStyle = '#8f6235'; g.beginPath(); g.arc(x - 4, y - 8, 1.6, 0, 7); g.arc(x + 4, y - 4, 1.6, 0, 7); g.fill();
}
function kubbe(g   , x        , y        , w        , h        , a = 0.18) {
  const cx = x + w / 2;
  g.fillStyle = `rgba(190,240,255,${a})`; g.strokeStyle = 'rgba(220,250,255,0.85)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x + 2, y + h - 2); g.bezierCurveTo(x + 2, y - h * 0.45, x + w - 2, y - h * 0.45, x + w - 2, y + h - 2); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 4; g.beginPath(); g.arc(cx - w * 0.15, y + h * 0.15, w * 0.27, 3.6, 4.4); g.stroke();
}
function tarlaCiz(g   , d       , t      , x        , y        , w        , h        , z        ) {
  const m = 5, X = x + m, Y = y + m, W = w - 2 * m, H = h - 2 * m;
  g.fillStyle = 'rgba(70,20,5,0.3)'; rrect(g, X + 3, Y + 6, W, H, 14); g.fill();
  g.fillStyle = t.tip === 'sera' ? '#8f8a7a' : '#8a5232'; rrect(g, X, Y, W, H, 14); g.fill();
  g.fillStyle = t.harap > 0 ? '#5d4a3e' : '#65361e'; rrect(g, X + 6, Y + 6, W - 12, H - 12, 10); g.fill();
  const sira = t.tip === 'sera' ? 3 : 2, kol = 3;
  g.strokeStyle = 'rgba(40,15,5,0.35)'; g.lineWidth = 2;
  for (let i = 1; i <= sira; i++) { const yy = Y + 6 + i * (H - 12) / (sira + 1) + 8; g.beginPath(); g.moveTo(X + 12, yy); g.lineTo(X + W - 12, yy); g.stroke(); }
  if (t.urun) {
    const u = URUNLER[t.urun], p = Math.min(1, t.ilerleme / u.sure);
    for (let j = 0; j < sira; j++) for (let i = 0; i < kol; i++) {
      const px = X + W * (i + 0.5) / kol, py = Y + 6 + (j + 1) * (H - 12) / (sira + 1) + 8, k = j * kol + i;
      if (p >= 1) { if (u.gorsel && hazirResim(u.gorsel)) sprite(g, u.gorsel, px, py + Math.sin(z * 3 + k) * 0.6, 30); else patates(g, px, py, z + k); }
      else bitki(g, px, py, t.urun, p, z, k);
    }
    if (p < 1) cubuk(g, X + 12, Y + H + 2, W - 24, p, '#8fe06a');
    else rozet(g, X + W - 6, Y + 6, '✓', '#3fae5a', z);
  } else if (t.harap > 0) {
    g.strokeStyle = '#3e2f25'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(X + 18 + i * (W - 36) / 4, Y + H * 0.7); g.lineTo(X + 24 + i * (W - 36) / 4, Y + H * 0.5); g.stroke(); }
  } else if (!t.oto && !t.insa && t.id >= 0) yazi(g, 'Ek', X + W / 2, Y + H / 2, 15, 'rgba(255,245,230,0.6)');
  if (t.branda) {
    g.fillStyle = 'rgba(150,120,80,0.82)'; rrect(g, X + 2, Y + 8, W - 4, H - 10, 10); g.fill();
    g.strokeStyle = '#5e4a30'; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X + 6 + i * (W - 12) / 3, Y + 8); g.lineTo(X + 6 + i * (W - 12) / 3, Y + H - 2); g.stroke(); }
    yazi(g, 'Branda', X + W / 2, Y + H / 2, 13, '#fff5e0');
  }
  if (t.cam || t.tip === 'sera') kubbe(g, X, Y, W, H, t.tip === 'sera' ? 0.22 : 0.16);
  if (t.oto) {
    g.fillStyle = '#2f6f9a'; rrect(g, X + 4, Y + H - 22, 30, 20, 7); g.fill();
    yazi(g, 'A' + t.oto, X + 19, Y + H - 11.5, 13, '#fff');
  }
}

// ---------- kodla çizilen küçük yapılar ----------
function depoCiz(g   , d       , cx        , by        ) {
  golge(g, cx, by, 60);
  g.fillStyle = '#d9e6e4'; rrect(g, cx - 22, by - 78, 44, 78, 10); g.fill();
  g.fillStyle = '#9fb9b6'; g.fillRect(cx - 22, by - 16, 44, 5);
  const p = Math.min(1, d.su / O.suKap(d));
  g.fillStyle = 'rgba(30,60,70,0.35)'; rrect(g, cx - 7, by - 70, 14, 56, 5); g.fill();
  g.fillStyle = '#3fb7d8'; rrect(g, cx - 5, by - 16 - 52 * p, 10, 52 * p, 4); g.fill();
  g.fillStyle = '#eef6f5'; g.beginPath(); g.ellipse(cx, by - 78, 22, 7, 0, 0, 7); g.fill();
  return 80;
}
function bataryaCiz(g   , d       , cx        , by        ) {
  golge(g, cx, by, 60);
  g.fillStyle = '#3d4a52'; rrect(g, cx - 24, by - 52, 48, 50, 8); g.fill();
  g.fillStyle = '#c9d3d6'; g.fillRect(cx - 8, by - 58, 16, 7);
  const p = Math.min(1, d.enerji / O.enerjiKap(d)), n = Math.ceil(p * 4);
  for (let i = 0; i < 4; i++) { g.fillStyle = i < n ? '#7ee06a' : 'rgba(255,255,255,0.15)'; rrect(g, cx - 16, by - 14 - i * 10, 32, 7, 2); g.fill(); }
  return 58;
}
function argeCiz(g   , d       , cx        , by        , z        ) {
  const w = 2 * K - 12; golge(g, cx, by, w + 10);
  g.fillStyle = '#e4ecea'; rrect(g, cx - w / 2, by - 46, w, 44, 10); g.fill();
  g.fillStyle = '#2f8f8a'; g.fillRect(cx - w / 2, by - 30, w, 8);
  g.fillStyle = '#f3f8f7'; g.beginPath(); g.ellipse(cx, by - 46, w * 0.36, w * 0.36, 0, Math.PI, 0); g.fill();
  g.fillStyle = 'rgba(120,200,230,0.6)'; g.beginPath(); g.ellipse(cx - 12, by - 58, 10, 8, 0, 0, 7); g.fill();
  g.strokeStyle = '#7a8a8a'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 26, by - 70); g.lineTo(cx + 26, by - 96); g.stroke();
  g.save(); g.translate(cx + 26, by - 98); g.rotate(Math.sin(z * 0.8) * 0.5);
  g.fillStyle = '#c9d3d6'; g.beginPath(); g.ellipse(0, 0, 14, 6, -0.3, 0, Math.PI); g.fill(); g.restore();
  return 100;
}

// ---------- yapı ----------
function yapiCiz(g   , d       , s      , z        ) {
  const T = YAPILAR[s.tip], x = s.x * K, y = s.y * K, w = T.w * K, h = T.h * K, cx = x + w / 2, by = y + h - 4;
  const insa = s.insa > 0, tasiniyor = yer.tasiId === s.id;
  const a0 = g.globalAlpha; if (tasiniyor) g.globalAlpha = 0.3;
  if (insa) { // iskele: yarı saydam yapı + direkler + çubuk
    g.fillStyle = 'rgba(90,30,10,0.25)'; rrect(g, x + 3, y + 3, w - 6, h - 6, 8); g.fill();
    g.setLineDash([7, 6]); g.strokeStyle = 'rgba(255,235,210,0.75)'; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]);
    g.globalAlpha = a0 * 0.45;
  }
  let ust = 90;
  if (O.tarlaMi(s)) { tarlaCiz(g, d, s, x, y, w, h, z); ust = h; }
  else if (s.tip === 'depo') ust = depoCiz(g, d, cx, by);
  else if (s.tip === 'batarya') ust = bataryaCiz(g, d, cx, by);
  else if (s.tip === 'arge') ust = argeCiz(g, d, cx, by, z);
  else {
    const gs = GORSEL[s.tip] ; const gen = gs[1] * K;
    let sy = 1 + Math.sin(z * 1.7 + s.x) * 0.012;
    if (s.tip === 'isleme' && s.is?.calisiyor && !insa) sy = 1 + Math.sin(z * 9) * 0.035;
    golge(g, cx, by, gen);
    ust = hazirResim(gs[0]) ? sprite(g, gs[0], cx, by + 6, gen, sy) : 100;
    if (s.tip === 'panel') {
      if (d.panelToz || d.firtina.durum === 'aktif') { g.fillStyle = 'rgba(150,70,30,0.55)'; g.beginPath(); g.ellipse(cx, by - ust * 0.55, 30, 22, 0, 0, 7); g.fill(); }
      else if (O.panelUretim(d) > 0.05) { g.fillStyle = `rgba(255,255,220,${0.25 + Math.sin(z * 3 + s.x) * 0.15})`; g.beginPath(); g.ellipse(cx - 8, by - ust * 0.7, 9, 4, -0.4, 0, 7); g.fill(); }
    }
  }
  g.globalAlpha = a0;
  if (insa) {
    g.strokeStyle = '#d9a441'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x + 10, by); g.lineTo(x + 10, y + 8); g.moveTo(x + w - 10, by); g.lineTo(x + w - 10, y + 8); g.moveTo(x + 10, y + h * 0.45); g.lineTo(x + w - 10, y + h * 0.45); g.stroke();
    cubuk(g, x + 8, y + h / 2 - 4, w - 16, 1 - s.insa / Math.max(1, T.sure), '#ffd35c');
    yazi(g, `${Math.ceil(s.insa)} sn`, cx, y + h / 2 + 18, 14, '#fff5e0');
    return;
  }
  if (tasiniyor) return;
  const tepe = by - Math.min(ust, h + 40);
  // çalışma göstergeleri
  if (s.tip === 'isleme' && s.is) {
    if (s.is.calisiyor) { buhar(g, cx + 30, tepe + 20, z); const tr = s.is.tarif ? TARIFLER[s.is.tarif] : null; if (tr) cubuk(g, cx - 45, by + 4, 90, 1 - s.is.kalan / tr.sure, '#ffd35c'); }
    if (s.is.bekleme) rozet(g, x + w - 12, tepe + 12, '!', '#d8a12f', z);
  }
  if (s.tip === 'arge' && d.arge.proje) { buhar(g, cx - 12, tepe + 30, z); rozet(g, x + w - 8, tepe + 18, '⚗', '#4a8fd6', z); cubuk(g, cx - 40, by + 4, 80, 1 - d.arge.kalan / ARGE[d.arge.proje].sure, '#7ab8ff'); }
  if (s.tip === 'eritici' && !s.durdu && d.su < O.suKap(d)) buhar(g, cx + 20, tepe + 20, z);
  if (s.tip === 'merkez') {
    gemiX = cx + w * 0.3; gemiY = y + 10;
    const n = d.kontratlar.filter(k => O.teslimTamam(d, k)).length;
    if (n) merkezRozetCiz(g, cx, tepe + 6, `📋 ${n} hazır`, '#3fae5a', z);
    else if (d.kontratlar.some(k => k.acil)) merkezRozetCiz(g, cx, tepe + 6, '! Acil', '#d8452f', z);
    if (d.merkezYuk > 0) { const hh = MERKEZ_SV[d.merkezSv + 1]; if (hh) cubuk(g, x + 20, by + 4, w - 40, 1 - d.merkezYuk / hh.sure, '#ffd35c'); }
  }
  if (s.tip === 'panel' && d.panelToz && d.firtina.durum !== 'aktif') rozet(g, cx, tepe + 8, '🧹', '#d8a12f', z);
  if (s.durdu && DURDU_IKON[s.durdu]) {
    rozet(g, x + 14, O.tarlaMi(s) ? y + 16 : tepe + 16, DURDU_IKON[s.durdu], '#d8452f', z);
    if (s.durdu === 'enerji' && !O.tarlaMi(s)) uyariHap(g, cx, tepe - 14, '⚡ Enerji yetmiyor', '#c8452f', z);
  }
  if (O.tarlaMi(s) && s.urun && !O.hazir(s) && !s.durdu && d.su < O.suKap(d) * 0.3)
    uyariHap(g, cx, y - 14, '💧 Su azalıyor', '#1e78a8', z);
  if (!O.tarlaMi(s) && s.tip !== 'panel' && s.tip !== 'depo' && s.tip !== 'batarya')
    etiket(g, cx, by + (s.tip === 'merkez' || s.tip === 'isleme' || s.tip === 'arge' ? 14 : 6), s.tip === 'merkez' ? `Merkez Sv${d.merkezSv}` : T.ad);
  if (secim.yapi === s.id) { g.strokeStyle = '#fff7c2'; g.lineWidth = 3; rrect(g, x + 2, y + 2, w - 4, h - 4, 10); g.stroke(); }
}

// ---------- kilitli bölge ----------
function kilitCiz(g   , d       , z        ) {
  if (d.bolge2) return;
  const sy = BOLGE2_Y * K;
  g.fillStyle = 'rgba(95,70,55,0.45)'; g.fillRect(0, 0, DUNYA.w, sy);
  for (let i = 0; i < 7; i++) {
    g.fillStyle = 'rgba(200,170,150,0.22)';
    g.beginPath(); g.ellipse((i * 190 + z * 12) % (DUNYA.w + 300) - 150, 80 + (i % 4) * 150, 170, 50, 0, 0, 7); g.fill();
  }
  g.strokeStyle = '#d9c7a8'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, sy); g.lineTo(DUNYA.w, sy); g.stroke();
  for (let x = 16; x < DUNYA.w; x += 40) { g.fillStyle = '#9b8566'; g.fillRect(x - 3, sy - 14, 6, 26); }
  // tabela
  const x = DUNYA.w / 2, y = sy - 20;
  g.fillStyle = '#7a5a3a'; g.fillRect(x - 5, y - 60, 10, 66);
  g.fillStyle = '#f2e6cf'; rrect(g, x - 110, y - 128, 220, 70, 10); g.fill(); g.strokeStyle = '#7a5a3a'; g.lineWidth = 4; g.stroke();
  yazi(g, '2. bölge: zehirli toprak', x, y - 108, 17, '#5a3a1e');
  const tf = d.terraform;
  if (d.acilis && !d.acilis.bolge2) yazi(g, 'İleride açılır', x, y - 80, 15, '#7a6a54');
  else if (tf.calisiyor) cubuk(g, x - 80, y - 84, 160, 1 - tf.kalan / TERRAFORM[tf.adim].sure, '#5fbf6a');
  else { yazi(g, `Dünyalaştır ${tf.adim}/${TERRAFORM.length}`, x, y - 80, 16, '#2f7d6d'); rozet(g, x + 108, y - 126, '!', '#2f9d8a', z); }
}

// ---------- hayalet ----------
function hayaletCiz(g   , d       ) {
  const tip = yerTip(d); if (!tip) return;
  const T = YAPILAR[tip], neden = yerNeden(d);
  // ızgara
  g.strokeStyle = 'rgba(255,240,220,0.22)'; g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i <= GENIS; i++) { g.moveTo(i * K, 0); g.lineTo(i * K, DUNYA.h); }
  for (let j = 0; j <= YUKS; j++) { g.moveTo(0, j * K); g.lineTo(DUNYA.w, j * K); }
  g.stroke();
  for (let i = 0; i < T.w; i++) for (let j = 0; j < T.h; j++) {
    const tx = yer.x + i, ty = yer.y + j;
    const kotu = !O.karoAcik(d, tx, ty) || (() => { const s = O.yapiKaroda(d, tx, ty); return !!s && s.id !== yer.tasiId; })() || (O.karoBuz(tx, ty) !== (tip === 'eritici'));
    g.fillStyle = kotu || neden ? 'rgba(230,60,40,0.45)' : 'rgba(80,220,110,0.42)';
    g.fillRect(tx * K + 1, ty * K + 1, K - 2, K - 2);
  }
  g.strokeStyle = neden ? '#ff8a70' : '#b8ffc8'; g.lineWidth = 3; g.strokeRect(yer.x * K, yer.y * K, T.w * K, T.h * K);
  const gs = GORSEL[tip];
  if (gs && hazirResim(gs[0])) { g.globalAlpha = 0.55; sprite(g, gs[0], (yer.x + T.w / 2) * K, (yer.y + T.h) * K + 2, gs[1] * K); g.globalAlpha = 1; }
  else { // kodla çizilenler: sahte yapıyla önizleme
    const sahte = { id: -2, tip, x: yer.x, y: yer.y, insa: 0, durdu: '', urun: null, ilerleme: 0, cam: false, branda: false, harap: 0, oto: 0, otoUrun: null, otoBekle: 0, is: null }        ;
    g.globalAlpha = 0.6; yapiCiz(g, d, sahte, 0); g.globalAlpha = 1;
  }
  if (neden) {
    g.font = 'bold 15px system-ui'; const m = neden.length > 46 ? neden.slice(0, 45) + '…' : neden, tw = g.measureText(m).width + 16;
    const cx = (yer.x + T.w / 2) * K, ty = (yer.y + T.h) * K + 10;
    g.fillStyle = 'rgba(120,20,10,0.88)'; rrect(g, cx - tw / 2, ty, tw, 24, 12); g.fill(); yazi(g, m, cx, ty + 12.5, 15, '#fff');
  }
}
function dugmeCiz(g   , d       ) {
  const tip = yerTip(d); if (!tip) { yer.dugme.ok = { x: -99, y: -99 }; yer.dugme.iptal = { x: -99, y: -99 }; return; }
  const T = YAPILAR[tip];
  const sx = ((yer.x + T.w / 2) * K - kam.x) * kam.olcek, sy = (yer.y * K - kam.y) * kam.olcek - 34;
  const yy = Math.max(40, Math.min(sonH - 40, sy));
  yer.dugme.iptal = { x: Math.max(40, Math.min(sonW - 100, sx - 36)), y: yy };
  yer.dugme.ok = { x: yer.dugme.iptal.x + 72, y: yy };
  const ok = !yerNeden(d);
  for (const [p, m, r] of [[yer.dugme.iptal, '✕', '#c8452f'], [yer.dugme.ok, '✓', ok ? '#3fae5a' : '#7a7a7a']]         ) {
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.arc(p.x + 2, p.y + 3, 26, 0, 7); g.fill();
    g.fillStyle = r; g.beginPath(); g.arc(p.x, p.y, 26, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
    yazi(g, m, p.x, p.y + 1, 26, '#fff');
  }
}

// ---------- ana çizim ----------
export function ciz(g   , d       , W        , H        , dpr        , z        , dt        ) {
  if (!zemin) zeminYap();
  sonW = W; sonH = H;
  const o = kam.olcek * dpr;
  let sx = 0, sy = 0;
  if (sarsinti > 0) { sarsinti -= dt; sx = (Math.random() - 0.5) * 14 * sarsinti; sy = (Math.random() - 0.5) * 14 * sarsinti; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#7a3018'; g.fillRect(0, 0, W * dpr, H * dpr);
  g.setTransform(o, 0, 0, o, (-kam.x + sx) * o, (-kam.y + sy) * o);
  g.drawImage(zemin , 0, 0, DUNYA.w, DUNYA.h);
  kilitCiz(g, d, z);
  merkezRozet.aktif = false;
  // y'ye göre (alt kenar) sıralı yapılar
  [...d.yapilar].sort((a, b) => (a.y + YAPILAR[a.tip].h) - (b.y + YAPILAR[b.tip].h)).forEach(s => yapiCiz(g, d, s, z));
  akislarCiz(g, d, z);
  if (yerAktif()) hayaletCiz(g, d);
  // gemi kalkışı (Merkez'den)
  if (gemi >= 0) {
    gemi += dt; const p = gemi / 2.6;
    g.save(); g.translate(gemiX, gemiY - p * p * 700);
    g.fillStyle = 'rgba(255,170,60,0.9)'; g.beginPath(); g.moveTo(-10, 28); g.lineTo(0, 60 + Math.random() * 25); g.lineTo(10, 28); g.fill();
    g.fillStyle = '#eef3f2'; g.beginPath(); g.moveTo(0, -38); g.quadraticCurveTo(20, -10, 16, 28); g.lineTo(-16, 28); g.quadraticCurveTo(-20, -10, 0, -38); g.fill();
    g.fillStyle = gemiRenk; g.fillRect(-16, 6, 32, 9); g.fillStyle = '#3aa6a0'; g.beginPath(); g.arc(0, -8, 7, 0, 7); g.fill();
    g.restore(); if (gemi > 2.6) gemi = -1;
  }
  for (const y of yuzenler) {
    y.t += dt; const a = Math.max(0, 1 - y.t / 1.6);
    g.globalAlpha = a; g.font = 'bold 22px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeStyle = 'rgba(40,15,5,0.8)'; g.lineWidth = 5; g.strokeText(y.m, y.x, y.y - y.t * 50);
    g.fillStyle = y.renk; g.fillText(y.m, y.x, y.y - y.t * 50); g.globalAlpha = 1;
  }
  for (let i = yuzenler.length - 1; i >= 0; i--) if (yuzenler[i].t > 1.6) yuzenler.splice(i, 1);

  // ekran uzayı: gece, fırtına, yerleştirme düğmeleri
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const gece = (1 - Math.min(1, O.gunIsigi(d) * 2.2)) * 0.42;
  if (gece > 0.01) { g.fillStyle = `rgba(20,25,70,${gece})`; g.fillRect(0, 0, W, H); }
  if (d.firtina.durum === 'aktif') {
    g.fillStyle = 'rgba(200,95,40,0.26)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(250,190,140,0.75)';
    for (const p of toz) {
      p.x += dt * p.h * 0.9; if (p.x > 1.05) { p.x = -0.05; p.y = Math.random(); }
      g.fillRect(p.x * W, p.y * H + Math.sin(z * 3 + p.y * 20) * 6, p.b * 6, p.b);
    }
  } else if (d.firtina.durum === 'uyari') {
    const a = 0.18 + Math.sin(z * 4) * 0.08;
    const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
    gr.addColorStop(0, 'rgba(200,60,20,0)'); gr.addColorStop(1, `rgba(200,60,20,${a * 2})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  dugmeCiz(g, d);
}

// ---------- vuruş testi ----------
                                                                                                                                        
export const karo = (wx        , wy        ) => ({ x: Math.floor(wx / K), y: Math.floor(wy / K) });
export function vurus(d       , wx        , wy        )        {
  if (merkezRozet.aktif && wx >= merkezRozet.x - 14 && wx <= merkezRozet.x + merkezRozet.w + 14 && wy >= merkezRozet.y - 14 && wy <= merkezRozet.y + merkezRozet.h + 14)
    return { tur: 'kontratRozet' };
  const { x, y } = karo(wx, wy);
  if (x < 0 || y < 0 || x >= GENIS || y >= YUKS) return null;
  const s = O.yapiKaroda(d, x, y); if (s) return { tur: 'yapi', s };
  if (!O.karoAcik(d, x, y)) return { tur: 'kilit' };
  return { tur: 'bos', x, y };
}
