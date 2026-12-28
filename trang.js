{
const $ = q => document.querySelector(q), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = u => u * u * (3 - 2 * u), TAU = Math.PI * 2;
const frac = v => v - Math.floor(v);

// ---------- Lịch âm: cùng dữ liệu với app ----------
const months = [], leaps = new Set(THANG.nhuan);
{ let start = THANG.dau, month = 0, year = 1930;
  [...THANG.dai].forEach((c, i) => {
    const leap = leaps.has(i), len = c === '1' ? 30 : 29;
    if (!leap && ++month > 12) { month = 1; year++; }
    months.push({ start, len, month, year, leap }); start += len;
  }); }
const FIRST = months[0].start, LAST = months.at(-1).start + months.at(-1).len - 1;
const lunar = n => {
  n = clamp(n, FIRST, LAST); let a = 0, b = months.length - 1;
  while (a < b) { const c = (a + b + 1) >> 1; if (months[c].start <= n) a = c; else b = c - 1; }
  const m = months[a]; return { ...m, i: a, day: n - m.start + 1 };
};
const NAMES = 'Giêng Hai Ba Tư Năm Sáu Bảy Tám Chín Mười Mười_Một Chạp'.split(' ').map(s => s.replace('_', ' '));
const WEEK = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const STEM = 'Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý'.split(' '), BRANCH = 'Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split(' ');
const ANIMAL = 'chuột trâu hổ mèo rồng rắn ngựa dê khỉ gà chó lợn'.split(' ');
const monthName = l => 'tháng ' + NAMES[l.month - 1] + (l.leap ? ' nhuận' : '');
const nightName = l => l.day === 15 ? 'Rằm' : l.day <= 10 ? 'mùng ' + l.day : '' + l.day;
const yearName = y => STEM[(y - 4) % 10] + ' ' + BRANCH[(y - 4) % 12];
const solar = n => { const d = new Date(n * 864e5); return { d: d.getUTCDate(), m: d.getUTCMonth() + 1, y: d.getUTCFullYear(), w: WEEK[d.getUTCDay()] }; };
const short = n => { const s = solar(n); return `${s.w} ${s.d}/${s.m}`; };
const phase = t => { const l = lunar(Math.round(t)); return clamp((t - l.start + .5) / l.len, .001, .999); };
const light = p => (1 - Math.cos(TAU * p)) / 2;
const today = Math.floor((Date.now() + 7 * 36e5) / 864e5); // theo giờ Việt Nam, như trong app
const soon = k => k === 0 ? 'hôm nay' : k === 1 ? 'ngày mai' : k + ' ngày nữa';
const cap = s => s[0].toUpperCase() + s.slice(1);
const last = l => l.month === 12 && l.day === l.len && months[l.i + 1]?.month === 1;
const FEAST = { '1-1': 'Tết', '15-1': 'Rằm tháng Giêng', '10-3': 'Giỗ Tổ', '5-5': 'Đoan Ngọ', '15-7': 'Vu Lan', '15-8': 'Trung thu', '23-12': 'Ông Táo' };
const feast = l => l.leap ? null : last(l) ? 'Giao thừa' : FEAST[l.day + '-' + l.month] || null;
const dm = n => { const s = solar(n); return s.d + '-' + s.m; };
const LOI = { '24-12': 'Đêm nay Giáng sinh.', '25-12': 'Giáng sinh an lành.', '8-3': 'Mùng 8 tháng 3, ngày của bà, của mẹ.', '2-9': 'Quốc khánh.', '20-10': 'Ngày Phụ nữ Việt Nam.' };
const say = n => {
  const l = lunar(n), f = feast(l);
  if (f === 'Tết') return 'Mùng một Tết.';
  if (f === 'Rằm tháng Giêng') return 'Rằm tháng Giêng, đêm trăng tròn đầu năm.';
  if (f === 'Giao thừa') return 'Tất niên chiều nay, giao thừa lúc 0 giờ.';
  if (f === 'Ông Táo') return 'Tiễn ông Công ông Táo về trời.';
  if (f === 'Trung thu') return 'Trung thu. Đêm nay cả nhà ngắm trăng.';
  if (f === 'Vu Lan') return 'Rằm tháng Bảy, lễ Vu Lan.';
  if (!l.leap && l.month === 1 && l.day > 1 && l.day < 7) return `Mùng ${NAMES[l.day - 1].toLowerCase()} Tết.`;
  if (!l.leap && l.month === 12 && l.day >= 24) return last(lunar(n + 1)) ? 'Mai là tất niên.' : `Còn ${l.len - l.day + 1} ngày nữa là Tết.`;
  if (LOI[dm(n)]) return LOI[dm(n)];
  if (f) return (f === 'Giỗ Tổ' ? 'Giỗ Tổ Hùng Vương' : 'Tết Đoan Ngọ') + '.';
  if (l.day === 1) return 'Mùng một. Trăng bắt đầu lại từ đầu.';
  if (l.day === 15) return 'Đêm nay Rằm, trăng tròn.';
  if (l.day === 14) return 'Mai là Rằm.';
  if (l.day < 14) return `Còn ${15 - l.day} đêm nữa trăng tròn.`;
  return l.day === l.len ? 'Đêm cuối tháng, trời không trăng.' : `Còn ${l.len - l.day + 1} ngày nữa sang tháng mới.`;
};
const nextDay = (from, ok) => { for (let n = from; n < from + 420 && n <= LAST; n++) if (ok(lunar(n))) return n; return from; };

// ---------- Trạng thái ----------
let W = innerWidth, H = innerHeight, dirty = true;
const S = { t: today, goal: today, rise: still ? 1 : 0, born: today, bornGoal: today, read: 0, year: lunar(today).year, px: 0, py: 0 };
let slow = 0; // chuyển động nền (tuyết, cành đưa) chỉ cần 30 khung mỗi giây
const drift = () => { if (!slow) slow = setTimeout(() => { slow = 0; wake(); }, 30); };
const wake = () => { if (!dirty) { dirty = true; requestAnimationFrame(frame); } };

// ---------- Sao ----------
const starry = () => {
  const c = $('#sao'), k = Math.min(devicePixelRatio, 2), h = H * 1.3, g = c.getContext('2d');
  c.width = W * k; c.height = h * k; g.scale(k, k);
  for (let i = 0; i < W * h / 5200; i++) {
    const a = frac(Math.sin(i * 12.9898) * 43758.5453), b = frac(Math.sin(i * 78.233) * 24634.6345), q = frac(Math.sin(i * 39.425) * 9631.17);
    g.globalAlpha = .25 + .7 * q * q; g.fillStyle = q > .8 ? '#fff3dc' : '#dcebff';
    g.beginPath(); g.arc(a * W, b * h, .5 + 1.1 * q * q * q, 0, TAU); g.fill();
  }
};

// ---------- Vầng trăng: cùng công thức ánh sáng với app ----------
// Máy không có WebGL: tính một đĩa trăng nhỏ rồi phóng lên.
const plain = (c, picture) => {
  const n = 420, g = c.getContext('2d'), disk = document.createElement('canvas'), h = disk.getContext('2d'), out = h.createImageData(n, n); let map = null, last = -1;
  disk.width = disk.height = n;
  picture().then(img => { const q = document.createElement('canvas'); q.width = n * 2; q.height = n; const e = q.getContext('2d'); e.translate(n / 2, n / 2);
    const cut = document.createElement('canvas'); cut.width = cut.height = n; // hai nửa ảnh, mỗi nửa xoay nghiêng như trăng trên trời
    for (const i of [0, 1]) { const f = cut.getContext('2d'); f.setTransform(1, 0, 0, 1, n / 2, n / 2); f.clearRect(-n, -n, 2 * n, 2 * n); f.rotate(.38); f.drawImage(img, i * img.width / 2, 0, img.width / 2, img.height, -n / 2, -n / 2, n, n); e.drawImage(cut, i * n - n / 2, -n / 2); }
    map = e.getImageData(0, 0, n * 2, n).data; begin(); wake(); }).catch(() => begin());
  const paint = ph => { const s = Math.sin(TAU * ph), z = -Math.cos(TAU * ph);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4, x = (i + .5) / n * 2 - 1, y = (j + .5) / n * 2 - 1, d = x * x + y * y; if (d > 1) { out.data[o + 3] = 0; continue; }
      const m = Math.max(.55, map[(j * 2 * n + i) * 4] / 255 * 1.2), b = d > .96 ? 0 : (map[(j * 2 * n + n + i) * 4] / 255 - .5) * .9, k = (.9287 * x + .3709 * y - b) * s + Math.sqrt(1 - d) * z, w = ease(clamp(k / .3, 0, 1)), e = w * (.86 + .14 * Math.max(0, k)) * m, dark = m * (1 - w);
      out.data[o] = 255 * Math.min(1, e * 1.03) + 58 * dark; out.data[o + 1] = 249 * Math.min(1, e) + 92 * dark; out.data[o + 2] = 228 * Math.min(1, e * .98) + 118 * dark; out.data[o + 3] = 255 * (.34 + .66 * w); }
    h.putImageData(out, 0, 0); };
  return { size() { c.width = W; c.height = H; }, draw(x, y, r, ph) { if (!map) return; const q = Math.round(ph * 120); if (q !== last) { last = q; paint(ph); } g.clearRect(0, 0, W, H); g.drawImage(disk, x - r, y - r, 2 * r, 2 * r); } };
};
const moon = (() => {
  const c = $('#trang'), o = { alpha: true, premultipliedAlpha: true, antialias: false }, two = c.getContext('webgl2', o), gl = two || c.getContext('webgl', o);
  const picture = async () => { const img = new Image(); img.src = BAN_DO; await img.decode(); return img; };
  if (!gl) return plain(c, picture);
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, `precision highp float;
uniform vec2 c;uniform float r,ph,high,seen,man,vang;uniform sampler2D map;
void main(){
  vec2 d=(vec2(gl_FragCoord.x,high-gl_FragCoord.y)-c)/r;
  float l=length(d),far=max(l-1.,0.),li=(1.-cos(6.283185*ph))*.5;
  // Quầng sáng quanh trăng, đêm càng gần Rằm càng rộng.
  float g=li*(.30*exp(-far*5.)+.17*exp(-far*1.5));
  vec4 o=vec4(vec3(.96,.925,.824)*g,g*.75);
  float cov=clamp((1.-l)*r+.5,0.,1.);
  if(cov>0.){
    vec2 q=vec2(.9287*d.x+.3709*d.y,-.3709*d.x+.9287*d.y),uv=clamp(q*.4985+.5,.001,.999);
    float al=texture2D(map,vec2(uv.x*.5,uv.y)).r*1.2,b=(texture2D(map,vec2(uv.x*.5+.5,uv.y)).r-.5)*.9;
    if(l>.985)b=0.;
    float a=6.283185*ph,nz=sqrt(1.-min(l*l,.999)),k=(q.x-b)*sin(a)-nz*cos(a);
    float s=smoothstep(0.,.3,k),m=max(.55,al),e=s*(.86+.14*max(0.,k))*m,n=m*(1.-s),al2=cov*(.34+.66*s);
    vec3 col=min(vec3(1.),vec3(1.,.976,.894)*min(vec3(1.),e*vec3(1.03,1.,.98))+mix(vec3(.227,.361,.463),vec3(.42,.2,.24),man)*n);
    col*=mix(vec3(1.),vec3(1.,.86,.66),vang);
    o=vec4(col*al2,al2)+o*(1.-cov);
  }
  gl_FragColor=o*seen;
}`));
  gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'v'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'v'), 2, gl.FLOAT, false, 0, 0);
  const at = n => gl.getUniformLocation(p, n), u = { c: at('c'), r: at('r'), ph: at('ph'), high: at('high'), seen: at('seen'), man: at('man'), vang: at('vang') };
  let was = '', ready = false, k = 1, shown = still ? 1 : 0;
  const load = async () => {
    const img = await picture();
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (two) gl.generateMipmap(gl.TEXTURE_2D);
    ready = true; begin(); wake();
  };
  load().catch(() => begin());
  return {
    size() { was = ''; k = Math.min(devicePixelRatio || 1, W < 900 ? 1.75 : 1.5); c.width = W * k; c.height = H * k; gl.viewport(0, 0, c.width, c.height); },
    draw(x, y, r, ph, man = 0, vang = 0) {
      if (!ready) return;
      const key = [x.toFixed(1), y.toFixed(1), r.toFixed(1), ph.toFixed(4), man.toFixed(2), vang.toFixed(2), shown.toFixed(2)].join(); if (key === was) return; was = key; // trăng đứng yên thì không vẽ lại
      if (y + r * 4 < 0 || y - r * 4 > H) { gl.clear(gl.COLOR_BUFFER_BIT); return; }
      gl.uniform1f(u.man, man); gl.uniform1f(u.vang, vang);
      if (shown < 1) { shown = Math.min(1, shown + .04); wake(); }
      gl.uniform2f(u.c, x * k, y * k); gl.uniform1f(u.r, r * k); gl.uniform1f(u.ph, ph); gl.uniform1f(u.high, c.height); gl.uniform1f(u.seen, shown);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
})();

// ---------- Mở trang: trăng mọc và tròn dần tới đêm nay ----------
let begun = 0, lead = 0;
const begin = () => {
  if (begun || still) { S.rise = 1; return; }
  begun = performance.now(); const l = lunar(today); lead = l.day > 3 ? l.day - 1 : l.day + 13; S.t = today - lead; wake();
};
if (!still) S.t = today;

// ---------- Màn đầu ----------
let shownDay = null;
const readout = () => {
  const n = Math.round(S.t); if (n === shownDay) return; shownDay = n;
  const l = lunar(n), s = solar(n);
  $('#so').textContent = l.day; $('#thang').textContent = cap(monthName(l)); $('#duong').textContent = `${s.w}, ${s.d}/${s.m}/${s.y}`; $('#cau').textContent = say(n);
  $('#nay').setAttribute('aria-pressed', n === today);
};
const go = n => { begun = -1; S.rise = 1; S.goal = clamp(n, FIRST + 40, LAST - 40); const l = lunar(S.goal); $('#doc').textContent = `${short(S.goal)}, âm lịch ${l.day} ${monthName(l)}. ${say(S.goal)}`; if (still) S.t = S.goal; wake(); };
$('#lui').onclick = () => go(S.goal - 1); $('#toi').onclick = () => go(S.goal + 1); $('#nay').onclick = () => go(today);
{ const hero = $('.hero'); let hold = null;
  hero.addEventListener('pointerdown', e => { if (e.target.closest('a,button') || e.button) return; hold = { x: e.clientX, t: S.t, wide: e.target.closest('.song') ? 13 : 46, id: e.pointerId, on: false, v: 0, was: e.clientX }; });
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const d = e.clientX - hold.x; if (!hold.on && Math.abs(d) < 6) return;
    hold.on = true; begun = -1; S.rise = 1; hold.v = e.clientX - hold.was; hold.was = e.clientX;
    S.t = S.goal = clamp(hold.t - d / hold.wide, FIRST + 40, LAST - 40); wake();
  });
  const drop = () => { if (hold?.on) go(Math.round(S.t - clamp(hold.v, -40, 40) / hold.wide * 3)); hold = null; };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
}
let waved = '';
const wave = (cx) => {
  const c = $('#song'), b = c.getBoundingClientRect(); if (b.bottom < 0 || !b.width) return;
  const key = [S.t.toFixed(3), cx.toFixed(1), b.width, b.height].join(); if (key === waved) return; waved = key;
  const k = Math.min(devicePixelRatio || 1, 2), w = b.width, h = b.height; if (c.width !== Math.round(w * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
  const g = c.getContext('2d'), unit = Math.max(13, w / 74), x0 = cx, high = h * .42, base = h - 14, t = S.t; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
  const y = d => base - high * light(phase(d));
  g.beginPath(); for (let x = 0; x <= w; x += 3) g.lineTo(x, y(t + (x - x0) / unit)); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.stroke();
  g.font = '500 14px "Be Vietnam Pro",sans-serif'; g.textAlign = 'center';
  for (let d = Math.ceil(t - x0 / unit); d <= t + (w - x0) / unit; d++) {
    const f = feast(lunar(d)), x = x0 + (d - t) * unit; g.fillStyle = f ? '#fff' : 'rgba(255,255,255,.8)';
    g.beginPath(); g.arc(x, y(d), f ? 5 : 1.8, 0, TAU); g.fill();
    if (f && Math.abs(x - x0) > 34) g.fillText(f, x, y(d) - 13);
  }
  g.beginPath(); g.arc(x0, y(t), 11, 0, TAU); g.fillStyle = 'rgba(11,26,48,.55)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  g.beginPath(); g.arc(x0, y(t), 5.5, 0, TAU); g.fillStyle = '#fff'; g.fill();
};

// ---------- Đêm ấy ----------
const born = () => {
  const [y, m, d] = $('#sinh').value.split('-').map(Number), n = Math.round(Date.UTC(y, m - 1, d) / 864e5);
  if (!y || !(n >= FIRST + 2 && n <= LAST - 32)) { $('#ay-dem').textContent = 'Chọn một ngày từ 1930 đến 2100'; $('#ay-ta').textContent = $('#ay-toi').textContent = ''; return; }
  const l = lunar(n), k = light(phase(n)), s = solar(n), way = l.day === 15 ? '' : l.day < 15 ? ', đang tròn dần' : ', đang khuyết dần';
  $('#ay-dem').textContent = `Đêm ${nightName(l)} ${monthName(l)}`;
  $('#ay-ta').textContent = `${s.w} ${s.d}/${s.m}/${s.y}, năm ${yearName(l.year)}. Trăng sáng ${Math.round(k * 100)}%${way}.`;
  let next = null;
  for (const x of months) if (!x.leap && x.month === l.month) { const q = x.start + Math.min(l.day, x.len) - 1; if (q >= today && q > n) { next = q; break; } }
  $('#ay-toi').textContent = next ? `Đêm trăng ấy trở lại vào ${short(next)}/${solar(next).y}, ${soon(next - today)}.` : '';
  S.bornGoal = n; if (still || Math.abs(S.born - n) > 45) S.born = still ? n : n - Math.sign(n - S.born) * 11; wake();
};
$('#sinh').addEventListener('input', born);

// ---------- Màn hình app ----------
$('#day').innerHTML = [
  ['chao', 'Lần mở đầu', 'Xoay tới ngày sinh, trăng đổi thành đúng trăng đêm ấy.'],
  ['prepare', 'Chuẩn bị', 'Việc cho ngày giỗ, có gợi ý sẵn, xong thì gạch.'],
  ['day-4', 'Đúng ngày', 'Bài khấn của ngày đó nằm ngay màn đầu, một chạm là đọc.'],
  ['detail', 'Xem kỹ', 'Chạm vào trăng, hoặc một ngày trong tháng, để biết nên làm gì và kiêng gì.'],
].map(([f, a, b]) => `<figure><div class="vo"><img src="man-${f}.webp" alt="Màn ${a} của Vầng Trăng" width="660" height="1431" loading="lazy" draggable="false"></div><figcaption><b>${a}</b>${b}</figcaption></figure>`).join('');
$('#day').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.currentTarget.scrollBy({ left: d * 280, behavior: still ? 'auto' : 'smooth' }); } });

// ---------- Trời ngày lễ ----------
const kind = n => { // ngày này trời đổi theo lễ nào
  const s = dm(n), l = lunar(n);
  if (s === '24-12' || s === '25-12') return 'noel'; if (s === '31-12' || s === '1-1') return 'moi'; if (s === '30-4' || s === '2-9') return 'co';
  if (!l.leap) { if (last(l)) return 'tet'; if (l.month === 1 && l.day < 7 || l.month === 12 && l.day > 23) return 'tet';
    const k = { '8-14': 'thu', '8-15': 'thu', '7-14': 'vulan', '7-15': 'vulan', '4-15': 'phat', '12-23': 'tao' }[l.month + '-' + l.day]; if (k) return k; }
  return s === '8-3' ? 'ba' : s === '20-10' ? 'muoi' : null;
};
const upcoming = ok => { for (let n = today; n < today + 420; n++) if (ok(n)) return n; return today; };
const DIP = [
  ['noel', 'thong', 'Giáng sinh', 'Cành thông, quả châu và tuyết rơi trước mặt trăng.', n => kind(n) === 'noel'],
  ['moi', 'phao', 'Năm mới', 'Pháo hoa nở sau lưng trăng, từ tối 31 sang ngày đầu năm.', n => kind(n) === 'moi'],
  ['tao', 'ca', 'Ông Táo', 'Ba con cá chép cho ba vị Táo quân, bay nối nhau về trời.', n => kind(n) === 'tao'],
  ['ba', 'tulip', '8/3', 'Hoa hồng và mimosa, cho bà và cho mẹ.', n => dm(n) === '8-3'],
  ['co', 'cau', '30/4', 'Cờ treo trước cửa nhà, pháo hoa ở phía xa.', n => dm(n) === '30-4'],
  ['phat', 'sen', 'Phật đản', 'Bảy đóa sen của bảy bước đầu tiên, sáng dần quanh trăng.', n => kind(n) === 'phat'],
  ['vulan', 'hong', 'Vu Lan', 'Hoa hồng đỏ cho người còn mẹ, hoa trắng để nhớ mẹ đã khuất.', n => { const l = lunar(n); return !l.leap && l.month === 7 && l.day === 15; }],
  ['co', 'co', 'Quốc khánh', 'Cờ đỏ sao vàng, trời ấm lên theo màu cờ.', n => dm(n) === '2-9'],
  ['thu', 'sao', 'Trung thu', 'Đèn ông sao trước hiên, đèn trời bay xa, trăng ngả vàng.', n => feast(lunar(n)) === 'Trung thu'],
  ['muoi', 'non', '20/10', 'Nón lá cài hoa hồng, ngày Phụ nữ Việt Nam.', n => dm(n) === '20-10'],
].map(([k, hinh, ten, chuyen, ok]) => ({ k, hinh, ten, chuyen, n: upcoming(ok) })).sort((a, b) => a.n - b.n);
S.le = S.leGoal = DIP[0].n - today < 2 ? 1 : 0; // ngày lễ đang ở màn đầu rồi thì mở bằng ngày kế tiếp
$('#hang').innerHTML = DIP.map((d, i) => { const s = solar(d.n), day = s.d + '/' + s.m; return `<button type="button" data-i="${i}"><img src="hinh/${d.hinh}.svg" alt="" width="40" height="40" draggable="false">${d.ten}</button>`; }).join('');
let leShown = -1;
const leRead = () => {
  const i = clamp(Math.round(S.le), 0, DIP.length - 1); if (i === leShown) return; leShown = i; const d = DIP[i], l = lunar(d.n), s = solar(d.n);
  $('#le-ten').textContent = d.ten; $('#le-ngay').textContent = `${s.w} ${s.d}/${s.m}/${s.y}, ${nightName(l)} ${monthName(l)}`; $('#le-chuyen').textContent = d.chuyen;
  const row = $('#hang'); [...row.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const b = row.children[i]; row.scrollTo({ left: b.offsetLeft - row.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
};
const leGo = i => { S.leGoal = clamp(Math.round(i), 0, DIP.length - 1); if (still) S.le = S.leGoal; wake(); };
$('#hang').onclick = e => { const b = e.target.closest('button'); if (b) leGo(+b.dataset.i); };

// ---------- Mùa Tết: 24 tháng Chạp tới mùng 6 ----------
const tetDay = months.find(m => m.month === 1 && !m.leap && m.start + 5 >= today).start, tetFrom = months[lunar(tetDay - 1).i].start + 23, tetTo = tetDay + 5;
const season = n => n <= tetDay ? (n - tetFrom) / (tetDay - tetFrom) : 1 + (n - tetDay) / 5;
{ const k = tetDay - today, s = solar(tetDay); $('#tet-con').textContent = k > 0 ? `Còn ${k} ngày nữa là Tết ${yearName(lunar(tetDay).year)}, ${s.d}/${s.m}/${s.y}.` : ''; }
S.tet = S.tetGoal = still ? tetDay : tetFrom; let tetPlay = still ? -1 : 0, tetShown = null;
const keo = $('#tet-keo'); keo.min = tetFrom; keo.max = tetTo; $('#tet-giua').style.left = (tetDay - tetFrom) / (tetTo - tetFrom) * 100 + '%';
const tetRead = () => {
  if (document.activeElement !== keo || Math.abs(keo.value - S.tet) > .02) keo.value = S.tet;
  const n = Math.round(S.tet); if (n === tetShown) return; tetShown = n; const l = lunar(n), s = solar(n);
  $('#tet-so').textContent = l.day; $('#tet-thang').textContent = cap(monthName(l)); $('#tet-duong').textContent = `${s.w}, ${s.d}/${s.m}/${s.y}`; $('#tet-cau').textContent = say(n);
  keo.setAttribute('aria-valuetext', `${nightName(l)} ${monthName(l)}. ${say(n)}`);
};
const tetGo = n => { tetPlay = -1; S.tetGoal = clamp(n, tetFrom, tetTo); if (still) S.tet = S.tetGoal; wake(); };
keo.addEventListener('input', () => { tetPlay = -1; S.tet = S.tetGoal = +keo.value; wake(); });
keo.addEventListener('change', () => tetGo(Math.round(+keo.value)));
keo.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); tetGo(Math.round(S.tetGoal) + d); } });
// Vuốt ngang ở bất cứ đâu trong phần: đi theo ngón tay, thả ra thì về ngày gần nhất.
const pull = (el, wide, get, set, go) => { let hold = null;
  el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,input,#hang')) return; hold = { x: e.clientX, t: get(), id: e.pointerId, on: false, v: 0, was: e.clientX }; });
  addEventListener('pointermove', e => { if (!hold || e.pointerId !== hold.id) return; const d = e.clientX - hold.x; if (!hold.on && Math.abs(d) < 6) return;
    hold.on = true; hold.v = e.clientX - hold.was; hold.was = e.clientX; set(hold.t - d / wide()); wake(); });
  const drop = () => { if (hold?.on) go(get() - clamp(hold.v, -40, 40) / wide() * 5); hold = null; };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop); };
pull($('#ngay-le'), () => Math.min(300, W * .55), () => S.le, v => { S.le = S.leGoal = clamp(v, 0, DIP.length - 1); }, leGo);
pull($('#mua-tet'), () => Math.min(80, W * .13), () => S.tet, v => { tetPlay = -1; S.tet = S.tetGoal = clamp(v, tetFrom, tetTo); }, v => tetGo(Math.round(v)));

// Mỗi chỗ trăng đậu có trời riêng: trả về phần đậm của từng lễ và độ nở của cành đào.
const near2 = (t, of) => { const a = Math.floor(t), f = t - a, p = of(a), q = f ? of(a + 1) : null, out = {}; if (p) out[p] = p === q ? 1 : ease(1 - f); if (q && q !== p) out[q] = ease(f); return out; };
const bloomAt = t => { const a = Math.floor(t), at = n => { const l = lunar(n); if (kind(n) !== 'tet') return null; return l.month === 1 ? 1 + (l.day - 1) / 5 : (l.day - 24) / (l.len - 23); }, p = at(a), q = at(a + 1); return p === null && q === null ? null : { a: p ?? q, b: q ?? p, f: t - a }; };
const festal = s => {
  if (s.name === 'hero') return { w: Object.fromEntries(Object.entries(near2(S.t, kind)).map(([k, v]) => [k, v * S.rise])), bloom: bloomAt(S.t) };
  if (s.name === 'le') return { w: near2(S.le, i => DIP[i]?.k) };
  if (s.name === 'tet') return { w: { tet: 1 }, bloom: bloomAt(S.tet) };
  return { w: {} };
};

// ---------- Bốn màn ----------
const buoc = $('#buoc'), bon = $('#bon-man'), cuon = $('#cuon');
buoc.innerHTML = [['Nhà', 'Mỗi người trong nhà là một vầng trăng, của đêm chào đời hoặc đêm đi xa.'], ['Ngày', 'Trăng đêm nay, câu của ngày, và dòng sông mang hình từng việc sắp tới.'], ['Tháng', 'Lịch dương và ngày âm trên cùng một lưới.'], ['Năm', 'Cả năm âm nằm trên viền con giáp, việc nhà có tên ngay ở đêm của nó.']]
  .map(([a, b], i) => `<button type="button" data-i="${i}"><b>${a}</b><span>${b}</span></button>`).join('');
buoc.onclick = e => { const b = e.target.closest('button'); if (b) scrollTo({ top: bon.offsetTop + (bon.offsetHeight - H) * (+b.dataset.i + .5) / 4, behavior: still ? 'auto' : 'smooth' }); };
let step = -1;
const screens = () => {
  const b = bon.getBoundingClientRect(); if (b.top > H || b.bottom < 0) return;
  const q = clamp(-b.top / (b.height - H) * 4 - .5, 0, 3), i = Math.floor(q), v = i + ease(clamp((q - i - .28) / .44, 0, 1)); cuon.style.transform = `translate3d(0,${-v * 100}%,0)`;
  const n = Math.round(v); if (n !== step) { step = n; [...buoc.children].forEach((c, k) => { c.setAttribute('aria-pressed', k === n); }); }
};

// ---------- Văn khấn ----------
{ const n = nextDay(today, l => l.day === 1 || l.day === 14 || l.day === 15 || l.day === l.len), l = lunar(n), full = l.day === 14 || l.day === 15, to = l.day === l.len ? lunar(n + 1) : l;
  const day = `ngày ${nightName(l)} ${monthName(l)} năm ${yearName(l.year)}`;
  const text = ['Nam mô A Di Đà Phật. (3 lần)', 'Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.',
    'Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần. Con kính lạy ngài Đông Trù Tư mệnh Táo phủ Thần quân.',
    'Con kính lạy các cụ Tổ tiên, Hiển khảo, Hiển tỷ, chư vị Hương linh nội ngoại |ho|.', 'Tín chủ con là |ten|, ngụ tại |nha|.',
    `Hôm nay là |${day}|, tín chủ con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, đốt nén tâm hương dâng lên trước án.`,
    'Cúi xin phù hộ cho gia chung chúng con vạn sự tốt lành, già trẻ bình an, gia đạo hòa thuận, công việc hanh thông.', 'Nam mô A Di Đà Phật. (3 lần)'];
  const h = document.createElement('h3'); h.textContent = `Văn khấn ${full ? 'Rằm' : 'mùng một'} ${monthName(to)}`; $('#bai').append(h);
  for (const s of text) { const p = document.createElement('p'); s.split('|').forEach((x, i) => { if (i % 2) { const m = document.createElement('mark'); m.dataset.o = x; m.textContent = x; p.append(m); } else p.append(x); }); $('#bai').append(p); }
  const note = document.createElement('p'); note.className = 'nho'; note.textContent = 'Trích bài Rằm, mùng một trong app.'; $('#bai').append(note);
  const fill = () => { const a = $('#ho-ten').value.trim(), b = $('#dia-chi').value.trim(), v = { ho: a ? 'họ ' + a.split(/\s+/)[0] : '(họ gia đình)', ten: a || '(họ tên)', nha: b || '(địa chỉ)' };
    document.querySelectorAll('#bai mark').forEach(m => { if (v[m.dataset.o]) m.textContent = v[m.dataset.o]; }); };
  $('#ho-ten').addEventListener('input', fill); $('#dia-chi').addEventListener('input', fill); fill();
  const list = [['Rằm, mùng một', l => l.day === 1 || l.day === 14 || l.day === 15 || l.day === l.len], ['Ông Công ông Táo', l => feast(l) === 'Ông Táo'], ['Tất niên', last], ['Giao thừa ngoài trời', last], ['Giao thừa trong nhà', last],
    ['Mùng một Tết', l => feast(l) === 'Tết'], ['Hóa vàng', l => !l.leap && l.month === 1 && l.day === 3], ['Vu Lan', l => !l.leap && l.month === 7 && (l.day === 14 || l.day === 15)]]
    .map(([a, ok]) => [a, nextDay(today, ok)]).sort((a, b) => a[1] - b[1]);
  $('#le').innerHTML = list.map(([a, n]) => `<li><b>${a}</b><span>${short(n)}, ${soon(n - today)}</span></li>`).join('') + '<li><b>Ngày giỗ</b><span>Theo sổ nhà bạn</span></li><li><b>Cáo giỗ hôm trước</b><span>Theo sổ nhà bạn</span></li>';
}

// ---------- Con giáp bằng sao ----------
const made = {};
const figure = y => made[y] ||= (() => {
  const art = GIAP[(y - 4) % 12], o = art.outline, first = months.findIndex(m => m.year === y), nights = [];
  let p = []; for (let i = 0; i < o.length - 1; i += 2) p.push([o[i], o[i + 1]]);
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), z = Math.min(318 / (x1 - x0), 338 / (y1 - y0));
  const at = (x, y) => [(x - (x0 + x1) / 2) * z, (y - (y0 + y1) / 2) * z]; p = p.map(q => at(...q));
  let area = 0; p.forEach((q, i) => { const a = p.at(i - 1); area += a[0] * q[1] - q[0] * a[1]; }); if (area < 0) p.reverse();
  const top = p.reduce((b, q, i) => q[1] < p[b][1] ? i : b, 0); p = [...p.slice(top), ...p.slice(0, top + 1)];
  const run = [0]; for (let i = 1; i < p.length; i++) run.push(run[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const list = months.slice(first).filter(m => m.year === y), count = list.reduce((a, m) => a + m.len, 0); let k = 0, i = 0;
  for (const m of list) for (let d = 1; d <= m.len; d++, i++) {
    const s = (i + .5) / count * run.at(-1); while (k + 2 < run.length && run[k + 1] <= s) k++;
    const h = Math.max(.01, run[k + 1] - run[k]), f = (s - run[k]) / h, a = p[k], b = p[k + 1], n = m.start + d - 1;
    nights.push({ n, x: mix(a[0], b[0], f), y: mix(a[1], b[1], f), out: Math.atan2(a[0] - b[0], b[1] - a[1]), li: light((d - .5) / m.len), full: d === 15 ? m.month + (m.leap ? 'n' : '') : null, tag: feast(lunar(n)) });
  }
  const body = new Path2D(); p.forEach((q, i) => i ? body.lineTo(...q) : body.moveTo(...q)); body.closePath();
  const lines = d => { const s = new Path2D(); let i = 0; while (i < d.length) { const c = d[i]; if (c === 2) { s.quadraticCurveTo(...at(d[i + 1], d[i + 2]), ...at(d[i + 3], d[i + 4])); i += 5; } else if (c === 3) { s.closePath(); i++; } else { const q = at(d[i + 1], d[i + 2]); c ? s.lineTo(...q) : s.moveTo(...q); i += 3; } } return s; };
  return { y, nights, start: nights[0].n, body, inner: lines(art.detail), lick: art.bright ? lines(art.bright) : null };
})();
const spot = (f, u) => { const x = clamp(u, 0, 1) * (f.nights.length - 1), i = Math.floor(x), a = f.nights[i], b = f.nights[Math.min(i + 1, f.nights.length - 1)]; return [mix(a.x, b.x, x - i), mix(a.y, b.y, x - i)]; };
const tags = (f, g) => f.tags ||= (() => { // chữ đặt ra ngoài con vật, tránh đè lên nhau và lên các đêm Rằm
  const put = f.nights.filter(n => n.full).map(n => [n.x - 11, n.y - 11, n.x + 11, n.y + 11]), out = [];
  for (const n of f.nights) if (n.tag && n.tag !== 'Rằm tháng Giêng') {
    const w = g.measureText(n.tag).width; let best = null, cost = 1e9;
    for (const more of [0, 8, 18]) for (const turn of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3, 3.1]) {
      const a = n.out + turn, x = n.x + Math.cos(a) * ((n.full ? 15 : 10) + more + w / 2), y = n.y + Math.sin(a) * ((n.full ? 15 : 10) + more + 6), b = [x - w / 2 - 2, y - 8, x + w / 2 + 2, y + 8];
      if (Math.abs(x) + w / 2 > 194 || Math.abs(y) > 192 || put.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue;
      const v = more * .25 + Math.abs(turn) * 1.5 + 2 * f.nights.filter(q => q.x > b[0] && q.x < b[2] && q.y > b[1] && q.y < b[3]).length; if (v < cost) { cost = v; best = [x, y, b]; }
    }
    if (best) { put.push(best[2]); out.push({ text: n.tag, x: best[0], y: best[1] }); }
  }
  return out;
})();
const fly = { from: null, u: still ? 1 : 0, on: false };
const hinh = $('#hinh'), pale = a => `rgba(245,236,210,${a})`;
const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const fullMoon = (g, n, x, y, o) => { g.globalAlpha = o; const h = g.createRadialGradient(x, y, 6, x, y, 24); h.addColorStop(0, pale(.5)); h.addColorStop(1, pale(0)); g.fillStyle = h; disc(g, x, y, 24); g.fillStyle = '#f3e9cd'; disc(g, x, y, 9.5); g.fillStyle = 'rgba(150,140,115,.28)'; disc(g, x - 3, y - 3, 3); disc(g, x + 3.6, y - 1, 2.4); g.fillStyle = '#1b2433'; g.font = '700 12px Phudu,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n.full, x, y + .6); g.globalAlpha = 1; };
const still1 = (g, f, o) => {
  if (o <= .01) return; g.globalAlpha = o;
  const s = g.createLinearGradient(0, -182, 0, 183); s.addColorStop(0, 'rgb(128,166,181)'); s.addColorStop(1, 'rgb(46,99,128)'); g.fillStyle = s; g.fill(f.body);
  g.fillStyle = 'rgba(16,42,64,.62)'; g.fill(f.inner, 'evenodd'); g.strokeStyle = 'rgba(16,42,64,.9)'; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke(f.body);
  if (f.lick) { g.fillStyle = pale(1); g.fill(f.lick, 'evenodd'); }
  for (const n of f.nights) if (!n.full) { g.fillStyle = n.tag ? '#fff' : pale(.4 + .6 * n.li); disc(g, n.x, n.y, n.tag ? 3.4 : .9 + 1.3 * n.li); }
  g.globalAlpha = 1; for (const n of f.nights) if (n.full) fullMoon(g, n, n.x, n.y, o);
  g.font = `500 ${Math.max(12, 13 / f.k)}px "Be Vietnam Pro",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = o; g.shadowColor = 'rgba(16,34,58,.9)'; g.shadowBlur = 5; g.fillStyle = '#fff';
  for (const t of tags(f, g)) g.fillText(t.text, t.x, t.y); g.shadowBlur = 0; g.globalAlpha = 1;
};
const drawYear = now => {
  const b = hinh.getBoundingClientRect(); if (b.bottom < -80 || b.top > H + 80 || !b.width) return false;
  const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(b.width * k); if (hinh.width !== w) { hinh.width = w; hinh.height = Math.round(b.height * k); for (const y in made) made[y].tags = null; }
  const g = hinh.getContext('2d'), z = b.width / 400; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, hinh.height); g.setTransform(k * z, 0, 0, k * z, w / 2, hinh.height / 2);
  const f = figure(S.year), a = fly.from, u = fly.u; f.k = z; if (a) a.k = z;
  const glow = g.createRadialGradient(0, 0, 30, 0, 0, 200); glow.addColorStop(0, pale(.15)); glow.addColorStop(1, pale(0)); g.fillStyle = glow; disc(g, 0, 0, 200);
  if (u >= 1) still1(g, f, 1); else {
    if (a) still1(g, a, 1 - u * 2.6); still1(g, f, u * 2.6 - 1.6);
    const e = ease(u), loose = Math.sin(Math.PI * (a ? u : .5 + u / 2)), seen = Math.min(1, u * 7, (1 - u) * 7);
    for (let i = 0; i < 354; i++) { // con vật cũ tan thành sao, từng ngôi bay về chỗ của nó trên con vật mới
      const q = frac(Math.sin(i * 12.9898) * 43758.5453), v = frac(Math.sin(i * 78.233) * 24634.6345), li = light((i % 30 + .5) / 30), t = (i + .5) / 354, to = spot(f, t), from = a ? spot(a, t) : [(q - .5) * 460, (v - .5) * 440], turn = q * TAU + u * 2.2, d = loose * (8 + 62 * q * q);
      g.fillStyle = pale((.45 + .55 * li) * seen); disc(g, mix(from[0], to[0], e) + Math.cos(turn) * d, mix(from[1], to[1], e) + Math.sin(turn) * d * .8, .9 + 1.3 * li + .5 * loose * q);
    }
    f.nights.filter(n => n.full).forEach(n => { const t = (n.n - f.start) / f.nights.length, from = a ? spot(a, t) : [n.x * .2, n.y * .2]; fullMoon(g, n, mix(from[0], n.x, e), mix(from[1], n.y, e), seen); });
  }
  if (u >= 1 && !still) for (let i = 0; i < 26; i++) { const p = spot(f, frac(now / 9000 - i * .0032)); g.fillStyle = `rgba(255,255,255,${.55 * (1 - i / 26)})`; disc(g, p[0], p[1], 2.6 * (1 - i / 34)); }
  const me = home(f); // chừa chỗ cho vầng trăng thật đậu ở đêm nay
  if (u >= 1 && me) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; disc(g, me[0], me[1], 13.5); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(me[0], me[1], 15.5, 0, TAU); g.stroke(); }
  return true;
};
const home = f => { const n = f.nights.find(q => q.n === today); return n ? [n.x, n.y] : null; };
const setYear = y => {
  if (y < 1931 || y > 2099 || y === S.year) return; fly.from = figure(S.year); S.year = y; fly.u = still ? 1 : 0; fly.on = true; named(); lantern(); wake();
};
const named = () => {
  const i = (S.year - 4) % 12, now = lunar(today).year; $('#nam').textContent = yearName(S.year);
  const tet = months.find(m => m.month === 1 && !m.leap && m.start > today).start;
  $('#nam-phu').textContent = `${S.year}, năm con ${ANIMAL[i]}` + (S.year === now ? `. Còn ${tet - today} ngày tới Tết.` : ''); hinh.setAttribute('aria-label', `Con ${ANIMAL[i]} vẽ bằng ${figure(S.year).nights.length} ngôi sao, mỗi đêm một ngôi`);
  document.querySelectorAll('#giap button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
};
$('#giap').innerHTML = ANIMAL.map((a, i) => `<button type="button" data-i="${i}">${cap(a)}</button>`).join('');
$('#giap').onclick = e => { const b = e.target.closest('button'); if (!b) return; const base = lunar(today).year, d = (+b.dataset.i - (base - 4) % 12 + 12) % 12; setYear(base + d); };
$('#den-lui').onclick = () => setYear(S.year - 1); $('#den-toi').onclick = () => setYear(S.year + 1);

// ---------- Đèn giấy ----------
const PAPER = [['#0c1a33', '#143056', '#1f4c78', '#36749a', '#6fa7b5', '#bcd0b8'], ['#0b2420', '#12403a', '#1f625a', '#3f8a78', '#86b594', '#d3d9a8'], ['#3a0d14', '#6b1720', '#a5282b', '#d6493a', '#ef8354', '#f8c27d'], ['#1a1438', '#2d2158', '#4a347c', '#7a559c', '#b98bb0', '#efc6b0']];
const TINT = [0, 3, 1, 2, 1, 2, 0, 3, 1, 2, 0, 1], san = $('.san'), giay = $('#giay'), lua = $('.lua');
{ const edge = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'mep'); s.setAttribute('viewBox', '0 0 1200 34'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true');
    let p = ''; for (let x = 0; x <= 1200; x += 12) p += `${x ? 'L' : 'M'}${x} ${(17 + 6 * Math.sin(x / 97) + 4 * Math.sin(x / 41 + 1) + 2 * Math.sin(x / 19)).toFixed(1)}`; const path = document.createElementNS(s.namespaceURI, 'path'); path.setAttribute('d', p + (d ? 'L1200 0L0 0Z' : 'L1200 34L0 34Z')); s.append(path); s.style[d ? 'bottom' : 'top'] = '-33px'; return s; };
  $('.den').append(edge(false), edge(true)); }
let sheets = [];
const cut = (g, x, y, rx, ry, seed) => { // mép giấy gợn như cắt tay, cùng công thức với widget
  const f = [0, 1, 2].map(i => frac(Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) * TAU);
  for (let i = 0; i <= 180; i++) { const a = TAU * i / 180, k = 1 + .065 * (.5 * Math.sin(3 * a + f[0]) + .35 * Math.sin(5 * a + f[1]) + .25 * Math.sin(8 * a + f[2])); g[i ? 'lineTo' : 'moveTo'](x + rx * k * Math.cos(a), y + ry * k * Math.sin(a)); } g.closePath();
};
const lantern = () => {
  const i = (S.year - 4) % 12, paper = PAPER[TINT[i]], b = san.getBoundingClientRect(), m = san.querySelector('.trang').getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5);
  const cx = m.left - b.left + m.width / 2, cy = m.top - b.top + m.height / 2, r = m.width / 2, wide = W > 900, dx = r * (wide ? .46 : .3), dy = r * (wide ? .32 : .3), rx = r * 1.42, ry = r * 1.32;
  document.documentElement.style.setProperty('--giay0', paper[0]); giay.textContent = ''; sheets = [];
  const canvas = (x, y, w, h) => { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, -x * k, -y * k); giay.append(c); return [c, g]; };
  const L = rx + 5 * dx + 44, T = ry + 5 * dy + 44;
  for (let q = 0; q < 6; q++) { // từ lớp sáng nhất bên trong ra lớp tối nhất phủ cả màn
    const n = 5 - q, all = n === 0, [c, g] = all ? canvas(0, 0, b.width, b.height) : canvas(cx - L, cy - T, 2 * L, 2 * T);
    g.beginPath(); if (all) g.rect(-60, -60, b.width + 120, b.height + 120); else g.ellipse(cx, cy, L - 3, T - 3, 0, 0, TAU); cut(g, cx, cy, rx + q * dx, ry + q * dy, n * 7 + 9);
    g.shadowColor = 'rgba(2,8,20,.62)'; g.shadowBlur = r * .16 * k; g.shadowOffsetY = r * .06 * k; g.fillStyle = paper[n]; g.fill('evenodd'); sheets.push([c, n / 5]);
  }
  { const s = r * 2.15, f = figure(S.year), [c, g] = canvas(cx - s / 2, cy - s / 2, s, s); g.translate(cx, cy + r * .04); g.scale(s / 420, s / 420); g.shadowColor = 'rgba(2,8,20,.62)'; g.shadowBlur = 12 * k; g.shadowOffsetY = 6 * k; g.fillStyle = paper[0]; g.fill(f.body); g.shadowColor = 'transparent'; g.fillStyle = paper[3]; g.fill(f.inner, 'evenodd'); if (f.lick) { g.fillStyle = '#d6493a'; g.fill(f.lick, 'evenodd'); } sheets.push([c, .55]); }
  lua.style.cssText = `left:${cx - rx * 1.25}px;top:${cy - ry * 1.25}px;width:${rx * 2.5}px;height:${ry * 2.5}px`;
};

// ---------- Vầng trăng đi từ phần này sang phần khác ----------
const slots = [...document.querySelectorAll('[data-trang]')].map(el => ({ name: el.dataset.trang, el, part: el.closest('section') }));
slots.splice(slots.findIndex(s => s.name === 'den'), 0, { name: 'nam', el: hinh, part: $('#con-giap') });
const place = s => {
  const b = s.el.getBoundingClientRect(); let x = b.left + b.width / 2, y = b.top + b.height / 2, r = b.width / 2, ph = phase(today);
  if (s.name === 'hero') { ph = phase(S.t); y += (1 - S.rise) * H * .55; }
  else if (s.name === 'sinh') ph = phase(S.born);
  else if (s.name === 'le') { const i = Math.floor(S.le), a = phase(DIP[i].n); ph = mix(a, phase(DIP[Math.min(i + 1, DIP.length - 1)].n), S.le - i); }
  else if (s.name === 'tet') ph = phase(S.tet);
  else if (s.name === 'khan') ph = mix(.03, .5, S.read);
  else if (s.name === 'cuoi') ph = .5;
  else if (s.name === 'nam') { const p = home(figure(S.year)), z = b.width / 400; if (p && fly.u > .6) { x += p[0] * z; y += p[1] * z; r = 12 * z; } else r = 12 * z, y = b.top - 20; }
  else if (s.name === 'den') { x += S.px * 20; y += S.py * 14; }
  return { x, y, r, ph };
};
let before = 0, lit = -1;
const frame = now => {
  dirty = false; let busy = false, soft = false; const dt = clamp((now - before) / 16.7, .5, 3); before = now;
  if (begun > 0) { const u = clamp((now - begun) / 2600, 0, 1), e = 1 - (1 - u) ** 3; S.rise = e; S.t = today - lead * (1 - e); if (u >= 1) { begun = -1; S.t = S.goal = today; } busy = true; }
  else if (Math.abs(S.t - S.goal) > .002) { S.t += (S.goal - S.t) * (1 - .84 ** dt); busy = true; } else S.t = S.goal;
  if (Math.abs(S.born - S.bornGoal) > .01) { S.born += (S.bornGoal - S.born) * (1 - .93 ** dt); busy = true; } else S.born = S.bornGoal;
  if (Math.abs(S.le - S.leGoal) > .002) { S.le += (S.leGoal - S.le) * (1 - .88 ** dt); busy = true; } else S.le = S.leGoal;
  if (tetPlay > 0) { const u = clamp((now - tetPlay) / 3800, 0, 1); S.tet = S.tetGoal = mix(tetFrom, tetDay, ease(u)); if (u >= 1) tetPlay = -1; busy = true; }
  else if (Math.abs(S.tet - S.tetGoal) > .002) { S.tet += (S.tetGoal - S.tet) * (1 - .86 ** dt); busy = true; } else S.tet = S.tetGoal;
  if (tetPlay === 0 && $('#mua-tet').getBoundingClientRect().top < H * .35) { tetPlay = now; busy = true; }
  leRead(); tetRead(); screens();
  const bai = $('#bai').getBoundingClientRect(); S.read = clamp((H * .62 - bai.top) / (bai.height - H * .3), 0, 1);
  if (bai.top < H && bai.bottom > 0) for (const p of $('#bai').querySelectorAll('p:not(.nho)')) { const b = p.getBoundingClientRect(); p.classList.toggle('dang', b.top < H * .6); }
  if (fly.on) { fly.u = Math.min(1, fly.u + .0115 * dt); if (fly.u >= 1) { fly.on = false; fly.from = null; } busy = true; }
  const tops = slots.map(s => s.part.getBoundingClientRect().top); let i = 0, k = 0;
  for (let j = 1; j < slots.length; j++) { const t = clamp((H * .92 - tops[j]) / (H * .66), 0, 1); if (t > 0) { i = j - 1; k = t; } }
  if (k >= 1) { i = Math.min(i + 1, slots.length - 1); k = 0; }
  // Phần cuối: trăng cũ đã khuất ở trên thì trăng Rằm mọc thẳng từ dưới lên, không bay ngang qua chữ.
  if (k && slots[i + 1].name === 'cuoi') { i++; k = 0; }
  const a = place(slots[i]), b = k ? place(slots[i + 1]) : a, e = ease(k), v = { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), r: a.r * (b.r / a.r) ** e, ph: mix(a.ph, b.ph, e) };
  const fa = festal(slots[i]), fb = k ? festal(slots[i + 1]) : fa, w = {}; for (const [f, q] of [[fa, 1 - e], [fb, e]]) for (const n in f.w) if (q * f.w[n] > .002) w[n] = (w[n] || 0) + q * f.w[n];
  const bloom = k > .5 ? fb.bloom || fa.bloom : fa.bloom || fb.bloom, warm = Math.max(w.tet || 0, w.co || 0);
  moon.draw(v.x, v.y, v.r, v.ph, Math.min(1, warm), Math.min(1, w.thu || 0));
  if (LE.draw({ W, H, x: v.x, y: v.y, r: v.r, w, bloom, time: still ? null : now / 1000 }) && !still) soft = true;
  const li = light(v.ph), end = Math.max(1, document.documentElement.scrollHeight - H); if (Math.abs(li - lit) > .002) { lit = li; $('#troi i').style.opacity = li; $('#sao').style.opacity = 1 - li * .72; } $('#sao').style.transform = `translate3d(0,${-H * .3 * clamp(scrollY / end, 0, 1)}px,0)`;
  if (scrollY < H * 1.2) { readout(); const h = $('.hero .trang').getBoundingClientRect(); wave(h.left + h.width / 2); }
  if (drawYear(now)) { if (!fly.on && fly.u < 1 && tops[slots.findIndex(s => s.name === 'nam')] < H * .55) fly.on = true; if (!still) soft = true; }
  const d = san.getBoundingClientRect(); if (d.top < H && d.bottom > 0) { for (const [c, z] of sheets) c.style.transform = `translate3d(${S.px * 18 * z}px,${S.py * 12 * z}px,0)`; }
  if (busy) wake(); else if (soft) drift();
};

LE.ready = () => wake();
const size = () => { W = document.documentElement.clientWidth; H = innerHeight; moon.size(); LE.size(W, H); starry(); lantern(); dirty = false; wake(); };
let wasW = 0; addEventListener('resize', () => { if (W !== document.documentElement.clientWidth || Math.abs(H - innerHeight) > 120) size(); });
addEventListener('scroll', wake, { passive: true });
if (!still && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { S.px = e.clientX / W - .5; S.py = e.clientY / H - .5; const d = san.getBoundingClientRect(); if (d.top < H && d.bottom > 0) wake(); }, { passive: true });
{ const n = nextDay(today, l => l.day === 15); $('#ram').textContent = n === today ? 'Chính là đêm nay.' : `${short(n)}, ${soon(n - today)}.`; }
named(); born(); S.born = S.bornGoal; readout(); size();
document.fonts?.ready.then(() => { waved = ''; for (const y in made) made[y].tags = null; wake(); });

// Trang được cập nhật thì giữ lại những gì người xem đã nhập.
const hot = window.claude?.hot, fields = ['sinh', 'ho-ten', 'dia-chi'];
hot?.snapshot?.(() => ({ v: fields.map(i => document.getElementById(i).value), y: S.year }));
hot?.ready?.(d => { if (!d?.v) return; fields.forEach((i, k) => { const e = document.getElementById(i); e.value = d.v[k]; e.dispatchEvent(new Event('input')); }); if (d.y) setYear(d.y); });
}
