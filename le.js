// Trời ngày lễ: màu trời, và vật treo quanh vầng trăng. Mọi số đo theo khung gốc rộng 390, trăng bán kính 166 ở (195, 242);
// ngang tính từ mép phải màn hình, dọc tính theo trăng, nên cành và cờ luôn mọc ra từ mép.
const LE = (() => {
  const c = document.getElementById('vat'), g = c.getContext('2d'), sac = document.getElementById('sac'), TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = x => { const v = clamp(x, 0, 1); return v * v * (3 - 2 * v); }, frac = v => v - Math.floor(v), rnd = (i, k) => frac(Math.sin(i * k) * 43758.5453);
  // Trời trên cao, giữa, chân trời, rồi quầng sáng.
  const TROI = {
    noel: [[4, 13, 24], [10, 36, 51], [23, 73, 75], [120, 214, 186]], moi: [[5, 8, 26], [16, 22, 58], [47, 49, 96], [255, 190, 120]], tet: [[13, 5, 8], [47, 12, 20], [107, 33, 31], [255, 176, 84]],
    thu: [[6, 10, 28], [26, 26, 56], [74, 50, 64], [255, 170, 88]], vulan: [[7, 12, 28], [27, 29, 66], [74, 53, 99], [255, 156, 192]], phat: [[8, 10, 30], [31, 25, 66], [75, 48, 88], [255, 194, 122]],
    ba: [[20, 6, 15], [58, 18, 48], [110, 47, 80], [255, 176, 168]], muoi: [[10, 8, 24], [37, 21, 58], [85, 47, 74], [255, 184, 120]], tao: [[5, 14, 28], [18, 38, 60], [87, 52, 38], [255, 154, 78]], co: [[16, 4, 6], [67, 9, 15], [132, 32, 25], [255, 195, 94]],
  };
  const pics = {}; let W = 0, H = 0, k = 1, clean = true, tone = '';
  const pic = n => { const p = pics[n]; if (p) return p.ok ? p.img : null; const img = new Image(), q = pics[n] = { img, ok: false }; img.src = `le/${n}.webp`; img.decode().then(() => createImageBitmap(img)).then(b => { q.img = b; q.ok = true; api.ready?.(); }).catch(() => {}); return null; };
  // Hoa đào: x, y, góc, kiểu bông, cỡ, lúc nở, lúc rụng.
  const HOA = [[374,73,2,0,.86,0,1.55],[331,66,-144,1,.74,.3,2.6],[289,45,7,1,.8,.12,1.8],[260,40,-162,0,.9,-.12,2.7],[225,37,-35,0,.7,.36,2.5],[196,33,-130,1,.76,.2,1.45],[170,22,-23,0,.66,.46,2.7],[147,28,-169,1,.56,.6,2.8],[132,30,-105,1,.5,.95,3],[321,93,-103,1,.72,.24,1.65],[330,124,110,0,.86,.04,2.6],[318,149,-82,0,.6,.5,2.6],[313,161,-155,1,.5,.88,3],[273,19,66,0,.62,.42,1.9],[278,0,22,1,.52,.8,3],[235,56,162,1,.66,.34,2.6],[216,71,-48,0,.82,.1,1.7],[201,90,144,1,.62,.52,2.8],[191,105,-140,0,.5,.92,3],[373,106,-92,0,.84,.06,2.7],[378,138,83,1,.7,.38,1.6],[377,175,-94,1,.64,.48,2.7],[372,198,-156,0,.52,.84,3],[171,52,185,0,.66,.28,1.75],[148,56,-99,1,.54,.66,2.9],[296,128,-74,1,.66,.44,2.6],[283,151,-157,0,.56,.7,2.9],[357,165,171,0,.7,.26,1.85],[343,187,-155,1,.52,.76,3]];
  const LA = [[356,70,-141,.62,1.2],[308,56,-1,.7,1.35],[245,38,-29,.6,1.1],[208,36,-10,.55,1.4],[181,26,-138,.5,1.3],[138,29,-41,.5,1.15],[326,80,137,.6,1.25],[324,107,-133,.62,1.1],[316,157,145,.55,1.3],[274,11,-41,.5,1.2],[226,66,164,.55,1.3],[195,98,-90,.5,1.1],[372,124,-126,.6,1.2],[382,157,115,.56,1.4],[373,191,136,.5,1.15],[157,55,-37,.5,1.2],[289,142,146,.5,1.25],[347,179,-92,.5,1.1]];
  const CUONG = [32.5, 31.8, 30.5, 28.1, 24, 24, 31.9, 31.6, 31.1, 30.4, 29.6, 29.6], LON = [.2, .3, .35, .25, .15];
  const PHAO = { moi: [['phao_vang', 314, 92, 330, 1.7], ['phao_xanh', 40, 60, 250, 5.6], ['phao_cam', 366, 418, 190, 3.6]], tet: [['phao_vang', 24, 330, 250, 1.7], ['phao_cam', 350, 400, 200, 4.6]], co: [['phao_vang', 24, 330, 230, 1.7], ['phao_cam', 350, 400, 210, 3.6]] };
  const mask = document.createElement('canvas'); mask.width = mask.height = 300; const mg = mask.getContext('2d');

  // Bông tuyết gần mắt, nhòe: vẽ sẵn một lần.
  const bong = document.createElement('canvas'); bong.width = bong.height = 48;
  { const b = bong.getContext('2d'), h = b.createRadialGradient(24, 24, 0, 24, 24, 24); h.addColorStop(0, '#fff'); h.addColorStop(.45, 'rgba(255,255,255,.7)'); h.addColorStop(1, 'rgba(255,255,255,0)'); b.fillStyle = h; b.fillRect(0, 0, 48, 48); }

  const paint = (w, sum) => { // trộn màu các lễ đang hiện
    const key = Object.entries(w).map(([n, v]) => n + v.toFixed(2)).join(); if (key === tone) return; tone = key;
    if (!sum) { sac.style.opacity = 0; return; }
    const m = i => TROI.noel[i].map((_, j) => Math.round(Object.entries(w).reduce((a, [n, v]) => a + TROI[n][i][j] * v, 0) / sum)).join();
    sac.style.background = `radial-gradient(90% 38% at 50% 96%,rgba(${m(3)},.2),rgba(${m(3)},0)),linear-gradient(rgb(${m(0)}),rgb(${m(1)}) 45%,rgb(${m(2)}))`; sac.style.opacity = Math.min(1, sum);
  };

  const api = {
    ready: null,
    size(w, h) { W = w; H = h; k = Math.min(devicePixelRatio || 1, 1.5); c.width = W * k; c.height = H * k; clean = true; },
    draw({ x: cx, y: cy, r, w, bloom, time }) {
      const sum = Object.values(w).reduce((a, b) => a + b, 0); paint(w, sum);
      if (!sum) { if (!clean) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); clean = true; } return false; }
      clean = false; const now = time ?? 0, s = r / 166, X = x => W - (390 - x) * s, Y = y => cy + (y - 242) * s, beat = (long, shift = 0) => (1 - Math.cos(TAU * (now / long + shift))) / 2, sway = long => -1.6 * Math.cos(TAU * now / long), breeze = .1 - .6 * Math.cos(TAU * now / 10);
      g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
      const put = (n, x, y, a, b) => { const i = pic(n); if (i) g.drawImage(i, x, y, a * s, b * s); };
      const turn = (x, y, deg) => { g.translate(x, y); g.rotate(deg * Math.PI / 180); g.translate(-x, -y); };
      const hung = (v, body) => { if (!(v > .004)) return; g.save(); g.globalAlpha = Math.min(1, v); g.translate(50 * (1 - v) * s, -60 * (1 - v) * s); body(); g.restore(); };
      const disc = (x, y, q) => { g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); };
     

      // Những thứ ở xa, nằm sau trăng.
      g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(cx, cy, Math.max(0, r - .5), 0, TAU); g.clip('evenodd');
      const lights = v => { for (const [n, long, sh] of [['dom_a', 5, 0], ['dom_b', 6.4, .47]]) { g.globalAlpha = v * (.55 + .45 * beat(long, sh)); put(n, X(0), Y(0), 390, 420); } };
      const snow = (a, b, r0, r1, v0, v1, al) => { const tall = H + 40; for (let i = a; i < b; i++) { const q = (r0 + (r1 - r0) * rnd(i, 37.7)), y = (rnd(i, 78.2) * tall + (v0 + (v1 - v0) * rnd(i, 9.1)) * now) % tall - 20, x = rnd(i, 12.9) * W + 12 * Math.sin(TAU * (now / 13 + rnd(i, 51.3))), o = al * (y < H * .55 ? 1 : Math.max(.25, 1 - (y - H * .55) / (H * .3)));
        if (q < 3) { g.globalAlpha = o; g.fillStyle = '#fff'; disc(x, y, q); } else { g.globalAlpha = o; g.drawImage(bong, x - q, y - q, 2 * q, 2 * q); } } };
      const many = clamp(W / 390, 1, 2.6);
      const fire = (all, v) => { for (const [n, x, y, wide, ahead] of all) {
        const u = time === null ? .3 : frac((now + ahead) / 7), i = pic(n); if (u > .74 || !i || v < .01) continue; // nở nhanh, tàn từ tâm ra, rồi nghỉ
        const out = (a, b) => 1 - (1 - clamp((u - a) / (b - a), 0, 1)) ** 3, edge = out(0, .24) + .1 * out(.24, .38), hole = -.3 + .22 * out(.24, .38) + 1.34 * out(.38, .74), q = wide * s * (.86 + .14 * out(0, .24));
        mg.globalCompositeOperation = 'copy'; mg.drawImage(i, 0, 0, 300, 300); mg.globalCompositeOperation = 'destination-in';
        const h = mg.createRadialGradient(150, 150, 0, 150, 150, 150); for (let j = 0; j <= 16; j++) { const p = j / 16; h.addColorStop(p, `rgba(0,0,0,${clamp((p - hole + .26) / .26, 0, 1) * clamp((edge - p) / .09, 0, 1)})`); } mg.fillStyle = h; mg.fillRect(0, 0, 300, 300);
        g.globalAlpha = Math.min(1, v) * Math.min(1, u / .03); g.drawImage(mask, X(x) - q / 2, Y(y + 9 * out(.24, .74)) - q / 2, q, q); } };
      if (w.noel) { lights(w.noel); snow(1, 34 * many, .6, 1.2, 24, 36, .8 * w.noel); }
      if (w.moi) fire(PHAO.moi, w.moi);
      if (w.co) fire(PHAO.co, w.co);
      const u = bloom ? bloom.a + (bloom.b - bloom.a) * bloom.f : 0, eve = bloom && w.tet ? clamp(1 - Math.abs(u - .86) / .13, 0, 1) : 0;
      if (eve) fire(PHAO.tet, eve * w.tet);
      if (w.thu) { g.globalAlpha = w.thu; put('den_troi', X(0) + 6 * beat(40) * s, Y(-10) - 10 * beat(30) * s, 390, 720); }
      if (w.tao) { g.globalAlpha = w.tao; put('may', X(-16) - 16 * beat(40, .25) * s, Y(250), 420, 146); }
      const glow = Math.max(w.vulan || 0, w.muoi || 0, w.phat || 0, w.tao || 0) * .6; if (glow) lights(glow);
      g.restore();

      // Cánh hoa rơi trước trăng.
      const petals = (v, share) => { const i = pic('canh'); if (!i) return; const tall = H + 60, all = Math.round(15 * many); for (let j = 1; j <= all; j++) { const much = clamp(share * all - j + 1, 0, 1); if (!much) break;
        const q = [9, 10, 12, 13, 15, 20][Math.floor(rnd(j, 5.7) * 6)] * Math.max(1, s), sp = (36 + 21 * rnd(j, 9.1)) * Math.sqrt(q / 12), y = (rnd(j, 78.2) * tall + sp * now) % tall - 30, spin = TAU * (now * sp / 860 + rnd(j, 3.3)), x = rnd(j, 12.9) * (W + 150) - y * .18 + 10 * Math.sin(spin);
        g.save(); g.globalAlpha = v * much * (y < H * .5 ? .95 : Math.max(.12, .95 - (y - H * .5) / (H * .3))); g.translate(x, y); g.rotate(spin); g.scale(1, .45 + .55 * Math.abs(Math.cos(spin * 1.3))); g.drawImage(i, -q / 2, -q / 2, q, q); g.restore(); } };
      if (w.noel) {
        snow(101, 101 + 18 * many, .9, 1.7, 42, 62, .9 * w.noel); snow(201, 201 + 6 * many, 6, 11, 66, 92, .4 * w.noel);
        hung(w.noel, () => { turn(X(390), Y(0), breeze); put('thong', X(92), Y(-14), 300, 230); turn(X(284), Y(48), sway(7)); put('chau', X(248), Y(28), 72, 135); });
      }
      if (w.tet && bloom) {
        petals(w.tet, ease((u - .7) / 1.3));
        hung(w.tet, () => {
          turn(X(390), Y(60), breeze); const sheet = pic('no'), all = g.globalAlpha;
          const cell = (i, up, x, y, a, size, o) => { if (o < .005 || !sheet) return; g.save(); g.globalAlpha = all * o; g.translate(X(x), Y(y - 4)); g.rotate(a * Math.PI / 180); g.scale(size * s, size * s); g.drawImage(sheet, i % 7 * 144, Math.floor(i / 7) * 144, 144, 144, -24, -up, 48, 48); g.restore(); };
          for (const [x, y, a, size, opens] of LA) { const o = ease((u - opens) / .6); cell(13, 46, x, y, a, size * (.25 + .75 * o), Math.min(1, o * 4)); }
          put('canh_dao', X(132), Y(-4), 258, 198);
          for (const [x, y, a, row, size, opens, falls] of HOA) { // ngày nào dừng lại thì mỗi bông đứng ở một độ nở trọn vẹn
            const mid = f => f(bloom.a) + (f(bloom.b) - f(bloom.a)) * bloom.f, open = mid(q => Math.round(ease((q - opens) / .46) * 5)), shed = mid(q => q >= falls ? 1 : 0), i = Math.min(4, Math.floor(open)), m = open - i;
            const stage = (j, z, o) => cell(row * 7 + j, CUONG[row * 6 + j], x, y, a, size * z, o);
            if (shed) cell(6, 31, x, y, a, size, Math.min(1, shed * 3));
            stage(i, 1 + m * LON[i], (1 - shed) * (1 - clamp((m - .6) / .4, 0, 1))); if (m) stage(i + 1, 1 - (1 - m) * LON[i] * .6, (1 - shed) * Math.min(1, m / .6));
          }
        });
      }
      if (w.vulan) hung(w.vulan, () => { turn(X(390), Y(60), breeze); put('vulan', X(242), Y(-10), 148, 222); });
      if (w.ba) { petals(w.ba, 1); hung(w.ba, () => { turn(X(390), Y(60), breeze); put('tam3', X(200), Y(-10), 190, 224); }); }
      if (w.muoi) hung(w.muoi, () => { turn(X(324), Y(20), .6 * sway(8)); put('non', X(258), Y(26), 132, 182); });
      if (w.tao) for (const [n, x, y, a, b, sh] of [['chep_c', 274, 268, 62, 103, .62], ['chep_b', 140, 10, 115, 134, .33], ['chep_a', 254, 66, 122, 190, 0]]) hung(w.tao, () => { const p = beat(6.5, sh); g.translate(Math.min(0, cx + 215 * s - W) - 3 * p * s, (5 - 10 * p) * s); turn(X(x + a / 2), Y(y + b / 2), 1.6 * Math.cos(TAU * (now / 6.5 + sh + .2))); put(n, X(x), Y(y), a, b); });
      if (w.co) hung(w.co, () => { turn(X(368), Y(26), -11 + .7 * sway(5)); put('co', X(207), Y(22), 166, 242); });
      if (w.phat) { const i = pic('sen'); if (i) hung(w.phat, () => { for (let j = 0; j < 7; j++) { const a = (58 - 24.5 * j) * Math.PI / 180, q = (30 + 6.2 * j) * s, x = cx + (r + 2 * s) * Math.cos(a), y = cy + (r + 2 * s) * Math.sin(a) + (2 - 4 * beat(7, j * .13)) * s, lit = .55 + .45 * beat(9, -j / 9), h = g.createRadialGradient(x, y, 0, x, y, q * .95); h.addColorStop(0, `rgba(255,194,122,${.5 * lit})`); h.addColorStop(1, 'rgba(255,194,122,0)'); g.fillStyle = h; disc(x, y, q * .95); g.drawImage(i, x - q / 2, y - q * .345, q, q * .69); } }); }
      if (w.thu) hung(w.thu, () => { put('den_gan', X(-14) + 7 * beat(26, .15) * s, Y(330) - 26 * beat(26, .15) * s, 78, 87); turn(X(311), Y(-14), sway(8)); put('sao', X(243), Y(-32), 136, 190); });
      return true;
    },
  };
  return api;
})();
