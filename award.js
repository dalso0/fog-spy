/* 특별요원 시상 안내 (작전 종료 뒤, 2026-12)
   - AWARD.burst(x, y)  : 화면의 한 점에서 종이 조각 폭죽을 터뜨린다(주홍·먹·크림·황토)
   - AWARD.ball()       : 통통 튀는 구겨진 종이(?) 단추 HTML. 게임 첫 화면에 쓴다
   - AWARD.open()       : 지령지가 펴지며 폭죽 + 「특별」 도장이 찍히는 안내 창
   문구는 아래 TEXT 한 곳에서 고친다. */
(function(){
const TEXT = {
  from : '본부 → 요원 · 1급 기밀',
  title: '특별요원 시상',
  lines: ['회색 안개 작전을 끝까지 해낸 요원에게', '상을 드립니다.', '12월 14일 월요일,', '3층 Wee클래스로 받으러 오세요.'],
  /* 3D 종이에 적히는 줄(한 줄 13자 안팎, 빈 줄은 "") */
  paper: ['회색 안개 작전을', '끝까지 해낸 요원에게', '상을 드립니다.', '', '12월 14일 월요일,', '3층 Wee클래스로', '받으러 오세요.'],
  seal : '특별'
};
const COLS = ['#d9512c', '#1f1b18', '#fff8e8', '#c9993f'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const css = `
.awq,.ov button.awq{position:relative;flex:none;width:64px;height:64px;padding:0;border:0;background:none;box-shadow:none;border-radius:0;cursor:pointer;touch-action:manipulation;
  animation:awHop 1.6s infinite;-webkit-tap-highlight-color:transparent}
.awq svg{width:100%;height:100%;display:block;filter:drop-shadow(0 5px 3px rgba(0,0,0,.45))}
.awq i{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-6deg);font:400 24px/1 "Do Hyeon",sans-serif;font-style:normal;
  background:#1f1b18;color:#fff8e8;border:2px solid #fff8e8;border-radius:5px;padding:3px 9px 2px}
.ov button.awq:active{transform:none;box-shadow:none}
.awq:focus-visible{outline:3px solid #d9512c;outline-offset:3px}
@keyframes awHop{0%{transform:translateY(0) rotate(-4deg)}8%{transform:translateY(3px) scale(1.08,.9) rotate(-4deg)}30%{transform:translateY(-22px) rotate(8deg)}
  48%{transform:translateY(0) rotate(-2deg)}56%{transform:translateY(-8px) rotate(3deg)}64%{transform:translateY(0)}70%{transform:translateY(-3px)}76%,100%{transform:translateY(0) rotate(-4deg)}}
#awfx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}
#awbox{position:fixed;inset:0;z-index:50;background:rgba(20,17,14,.82);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .25s}
#awbox.on{opacity:1}
.awsh{position:relative;width:min(340px,100%);max-height:100%;background:#f3e6c8;border-radius:4px;box-shadow:0 12px 24px rgba(0,0,0,.45);
  padding:30px 34px 30px;text-align:center;transform:scale(.15) rotate(-16deg);transition:transform .55s cubic-bezier(.2,1.5,.4,1);font-family:"Gothic A1",sans-serif;color:#1f1b18}
#awbox.on .awsh{transform:none}
.awsh::before{content:"";position:absolute;inset:10px;border:2px dashed #c9993f;border-radius:2px;pointer-events:none}
.awsh small{color:#a03a1c;font:400 14px "Do Hyeon",sans-serif;letter-spacing:.04em}
.awsh b{display:block;font:400 36px/1.1 "Do Hyeon",sans-serif;font-weight:400;margin:6px 0 12px}
.awsh p{margin:0;font-size:16px;line-height:1.6;font-weight:700;word-break:keep-all}
.awseal{position:absolute;right:-12px;top:-18px;width:76px;height:76px;border-radius:50%;border:4px solid #d9512c;color:#d9512c;
  font:400 22px/1 "Do Hyeon",sans-serif;display:grid;place-items:center;background:rgba(243,230,200,.6);
  transform:rotate(-14deg) scale(2.6);opacity:0;transition:transform .22s cubic-bezier(.6,0,1,.6),opacity .08s}
#awbox.stamp .awseal{transform:rotate(-14deg) scale(1);opacity:.92}
#awbox.stamp .awsh{animation:awThud .25s .2s}
@keyframes awThud{40%{transform:translateY(4px) scale(.985)}}
.awx{position:absolute;left:50%;bottom:-62px;transform:translateX(-50%);font:400 17px "Do Hyeon",sans-serif;background:#14110e;color:#e7dcc4;
  border:2px solid #e7dcc4;border-radius:999px;padding:8px 20px;cursor:pointer;min-height:40px}
@media (prefers-reduced-motion:reduce){.awq{animation:none}.awsh,.awseal,#awbox{transition:none}}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* ----- 종이 조각 폭죽 ----- */
let fx, g, ps = [], run = false;
function ensure(){
  if (fx) return; fx = document.createElement('canvas'); fx.id = 'awfx'; document.body.appendChild(fx); g = fx.getContext('2d');
}
function tick(){
  const w = innerWidth, h = innerHeight; g.clearRect(0, 0, w, h);
  ps = ps.filter(p => p.life > 0 && p.y < h + 40);
  for (const p of ps){
    p.life--; p.vy += p.gr; p.vx *= .975; p.vy *= .975; p.x += p.vx; p.y += p.vy; p.a += p.va;
    g.globalAlpha = Math.min(1, p.life / 25); g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.a);
    g.fillRect(-p.s, -p.s / 4, p.s * 2, p.s / 2 * Math.abs(Math.cos(p.a * 3)) + 1); g.restore();
  }
  g.globalAlpha = 1;
  if (ps.length) requestAnimationFrame(tick); else { run = false; g.clearRect(0, 0, w, h); }
}
function burst(x, y, n){
  if (reduce) return; ensure();
  const d = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0);
  const R = Math.random, sp = Math.min(innerWidth, 600) / 50;
  for (let i = 0; i < (n || 90); i++){
    const a = R() * Math.PI * 2, v = sp * (.4 + R() * .9);
    ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .35, gr: .2, a: R() * 6, va: (R() - .5) * .35, s: 4 + R() * 5, life: 90 + R() * 50 | 0, c: COLS[R() * COLS.length | 0] });
  }
  if (!run){ run = true; requestAnimationFrame(tick); }
}

/* ----- 구겨진 종이 그림(작은 단추용, 늘 같은 모양) ----- */
function paperSvg(){
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, pts = [], ln = [];
  for (let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2, d = 40 + r() * 9; pts.push((50 + Math.cos(a) * d).toFixed(1) + ',' + (50 + Math.sin(a) * d * 1.05).toFixed(1)); }
  for (let i = 0; i < 12; i++) ln.push(`<path d="M${20 + r() * 60} ${20 + r() * 60}L${20 + r() * 60} ${20 + r() * 60}" stroke="${r() < .5 ? 'rgba(120,90,40,.4)' : 'rgba(255,255,255,.7)'}" stroke-width="1"/>`);
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts.join(' ')}" fill="#efe0bd" stroke="#a5895c" stroke-width="1.2"/>${ln.join('')}</svg>`;
}
function ball(id){ return `<button type="button" class="awq" id="${id || 'awq'}" aria-label="구겨진 쪽지 펴기">${paperSvg()}<i>?</i></button>`; }

/* ----- 안내 창 ----- */
function open(from){
  if (document.getElementById('awbox')) return;
  const box = document.createElement('div'); box.id = 'awbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TEXT.title);
  box.innerHTML = `<div class="awsh"><small>${TEXT.from}</small><b>${TEXT.title}</b>${TEXT.lines.map(l => `<p>${l}</p>`).join('')}<div class="awseal">${TEXT.seal}</div><button type="button" class="awx">닫기</button></div>`;
  document.body.appendChild(box);
  const close = () => { box.classList.remove('on'); setTimeout(() => box.remove(), 250); };
  box.onclick = e => { if (e.target === box) close(); };
  box.querySelector('.awx').onclick = close;
  requestAnimationFrame(() => { box.classList.add('on');
    setTimeout(() => { burst(innerWidth / 2, innerHeight / 2, 110); }, 160);
    setTimeout(() => { box.classList.add('stamp'); }, 500); });
  setTimeout(() => { try { box.querySelector('.awx').focus({ preventScroll: true }); } catch (e) {} }, 600);
}

window.AWARD = { TEXT, burst, ball, open };

/* =====================================================================
   3D 판(Three.js): 구겨진 종이가 말하듯 꿈틀대다, 누르면 움츠렸다 팍 펴지며 안에서 폭죽이 터진다.
   AWARD.attach(el) : el(쪽지 단추) 자리에 3D 종이 뭉치를 그리고, 누르면 3D 연출을 튼다.
                      three.js를 못 받거나 「동작 줄이기」가 켜진 폰이면 false → 원래 2D 판을 쓴다.
   three.js는 vendor/three.min.js 를 그때 받아 온다(약 670KB, 한 번 받으면 폰에 남는다).
   ===================================================================== */
const PW = 300, PH = 400, RB = 78;          // 종이 크기(종이 단위), 구겨진 뭉치 반지름
let T = null, three3 = null, el3 = null, st3 = 'idle', tSt = 0, booted = false, waiters = [];
function loadThree(cb){
  if (window.THREE) return cb(true);
  waiters.push(cb); if (waiters.length > 1) return;
  const sc = document.createElement('script'); sc.src = window.AWARD_THREE || 'vendor/three.min.js';
  const fin = ok => { const w = waiters; waiters = []; w.forEach(f => f(ok && !!window.THREE)); };
  sc.onload = () => fin(true); sc.onerror = () => fin(false); document.head.appendChild(sc);
}
function rngS(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* 펴진 종이 그림(키링 페이지의 지령지와 같은 모양) */
function paperTex(){
  const S = 3, cv = document.createElement('canvas'); cv.width = PW * S; cv.height = PH * S;
  const g = cv.getContext('2d'); g.scale(S, S);
  g.fillStyle = '#f3e6c8'; g.fillRect(0, 0, PW, PH);
  const r = rngS(99); g.globalAlpha = .05;
  for (let i = 0; i < 900; i++){ g.fillStyle = r() < .5 ? '#7a5a2a' : '#ffffff'; g.fillRect(r() * PW, r() * PH, 1.2, 1.2); }
  g.globalAlpha = 1;
  g.setLineDash([6, 5]); g.strokeStyle = '#c9993f'; g.lineWidth = 2; g.strokeRect(14, 14, PW - 28, PH - 28); g.setLineDash([]);
  g.fillStyle = '#a03a1c'; g.font = '16px "Do Hyeon", sans-serif'; g.fillText(TEXT.from, 34, 60);
  g.fillStyle = '#1f1b18'; g.font = '44px "Do Hyeon", sans-serif'; g.fillText(TEXT.title, 34, 110);
  g.fillRect(34, 127, PW - 68, 3);
  g.fillStyle = '#3a332c'; g.font = '700 18px "Gothic A1", sans-serif';
  let y = 168; for (const ln of TEXT.paper){ g.fillText(ln, 34, y); y += 30; }
  return cv;
}
function qTex(){
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 128; const g = cv.getContext('2d');
  g.translate(80, 64); g.rotate(-.1);
  g.fillStyle = '#fff8e8'; g.beginPath(); g.roundRect ? g.roundRect(-58, -44, 116, 88, 16) : g.rect(-58, -44, 116, 88); g.fill();
  g.fillStyle = '#1f1b18'; g.beginPath(); g.roundRect ? g.roundRect(-51, -37, 102, 74, 11) : g.rect(-51, -37, 102, 74); g.fill();
  g.fillStyle = '#fff8e8'; g.font = '70px "Do Hyeon", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 6);
  return cv;
}
function dotTex(){
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.85)'); gr.addColorStop(.6, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return cv;
}

const css3 = `
#aw3d{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40}
#aw3veil{position:fixed;inset:0;z-index:39;background:rgba(14,11,9,.9);opacity:0;pointer-events:none;transition:opacity .3s}
#aw3veil.on{opacity:1;pointer-events:auto}
#aw3flash{position:fixed;inset:0;z-index:41;background:radial-gradient(circle at var(--fx,50%) var(--fy,50%),#fff 0,#ffe9b0 30%,rgba(255,220,150,0) 70%);opacity:0;pointer-events:none}
#aw3ui{position:fixed;left:0;right:0;z-index:42;text-align:center;opacity:0;pointer-events:none;transition:opacity .3s}
#aw3ui.on{opacity:1}
#aw3ui p{margin:0 0 10px;color:#fff8e8;font:400 17px "Do Hyeon",sans-serif}
#aw3ui button{pointer-events:none;font:400 17px "Do Hyeon",sans-serif;background:#14110e;color:#e7dcc4;border:2px solid #e7dcc4;border-radius:999px;padding:8px 20px;min-height:40px;cursor:pointer;box-shadow:none;flex:none}
#aw3ui.on button{pointer-events:auto}
#aw3ui.low p{display:none}
#aw3seal{position:fixed;z-index:42;border-radius:50%;border:4px solid #d9512c;color:#d9512c;font-family:"Do Hyeon",sans-serif;display:none;place-items:center;
  background:rgba(243,230,200,.55);transform:rotate(-14deg) scale(2.8);opacity:0;transition:transform .2s cubic-bezier(.6,0,1,.6),opacity .08s;pointer-events:none}
#aw3seal.on{display:grid}
#aw3seal.hit{transform:rotate(-14deg) scale(1);opacity:.92}
.aw3host>*{opacity:0!important}
.aw3host{animation:none!important}
`;

function boot(){
  if (booted) return; booted = true;
  const THREE = T = window.THREE;
  const stl = document.createElement('style'); stl.textContent = css3; document.head.appendChild(stl);
  const mk = (tag, id, html) => { const e = document.createElement(tag); e.id = id; if (html) e.innerHTML = html; document.body.appendChild(e); return e; };
  const veil = mk('div', 'aw3veil'), cv = mk('canvas', 'aw3d'), flash = mk('div', 'aw3flash');
  const ui = mk('div', 'aw3ui', '<p>종이를 누르면 한 번 더 터진다</p><button type="button">다시 구기기</button>');
  const seal = mk('div', 'aw3seal', TEXT.seal); seal.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), FOV = 30, cam = new THREE.PerspectiveCamera(FOV, 1, 10, 6000);
  scene.add(new THREE.AmbientLight(0xfff4e0, 2.05));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(-.5, .8, 1); scene.add(sun);
  let vw = 0, vh = 0;
  function resize(){ vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(vw, vh, false);
    cam.aspect = vw / vh; cam.position.set(0, 0, (vh / 2) / Math.tan(FOV * Math.PI / 360)); cam.updateProjectionMatrix(); }
  resize(); addEventListener('resize', resize);
  const wx = x => x - vw / 2, wy = y => vh / 2 - y;        // 화면 좌표(px) → 3D 좌표. z=0 평면에서 1단위 = 1px

  /* ----- 종이: 펴진 자리 F와 구겨진 자리 C를 꼭짓점마다 정해 두고 그 사이를 오간다 ----- */
  const SX = 16, SY = 22, geo = new THREE.PlaneGeometry(PW, PH, SX, SY), pos = geo.attributes.position, N = pos.count;
  const F = new Float32Array(N * 3), C = new Float32Array(N * 3), ph = new Float32Array(N), dl = new Float32Array(N), rr = rngS(41);
  for (let i = 0; i < N; i++){
    const x = pos.getX(i), y = pos.getY(i), u = x / (PW / 2), v = y / (PH / 2);
    F[i * 3] = x; F[i * 3 + 1] = y; F[i * 3 + 2] = 0;
    const n1 = Math.sin(u * 5.1 + v * 3.3 + 1.7) * .5 + (rr() - .5) * .9, n2 = Math.sin(v * 4.7 - u * 2.9 + .4) * .5 + (rr() - .5) * .9;
    const th = u * 2.3 + n1 * .8, fi = v * 1.35 + n2 * .7, rad = RB * (.58 + .42 * rr());
    C[i * 3] = Math.sin(th) * Math.cos(fi) * rad; C[i * 3 + 1] = Math.sin(fi) * rad * 1.02; C[i * 3 + 2] = Math.cos(th) * Math.cos(fi) * rad;
    ph[i] = rr() * 6.283; dl[i] = Math.min(1, Math.hypot(u, v) / 1.414);
  }
  const tex = new THREE.CanvasTexture(paperTex()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, flatShading: true });
  const paper = new THREE.Mesh(geo, mat), grp = new THREE.Group(); grp.add(paper); scene.add(grp);
  const qt = new THREE.CanvasTexture(qTex()); qt.colorSpace = THREE.SRGBColorSpace;
  const qm = new THREE.Mesh(new THREE.PlaneGeometry(100, 80), new THREE.MeshBasicMaterial({ map: qt, transparent: true, depthTest: false })); qm.position.z = RB + 6; qm.renderOrder = 5; grp.add(qm);
  const dt = new THREE.CanvasTexture(dotTex());
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dt, color: 0xffb648, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .5 })); glow.position.z = -RB; glow.scale.set(RB * 4.6, RB * 4.6, 1); grp.add(glow);
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('44px "Do Hyeon"', TEXT.title + TEXT.from + '?'), document.fonts.load('700 18px "Gothic A1"', TEXT.paper.join(''))]).then(() => { tex.image = paperTex(); tex.needsUpdate = true; qt.image = qTex(); qt.needsUpdate = true; }, () => {});

  const back = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }, cl = x => x < 0 ? 0 : x > 1 ? 1 : x, cub = x => 1 - Math.pow(1 - x, 3);
  /* k: 0 = 뭉치, 1 = 다 펴짐. wig: 꿈틀 세기, t: 시간 */
  function shape(k, wig, t){
    for (let i = 0; i < N; i++){
      const e = k <= 0 ? 0 : k >= 1 ? 1 : back(cl(k * 1.4 - dl[i] * .4)), j = i * 3;
      const w = 1 + wig * (.16 * Math.sin(t * 11 + ph[i]) + .08 * Math.sin(t * 23 + ph[i] * 2.1));
      const cx = C[j] * w, cy = C[j + 1] * w, cz = C[j + 2] * w;
      pos.setXYZ(i, cx + (F[j] - cx) * e, cy + (F[j + 1] - cy) * e, cz * (1 - e) + C[j + 2] * .028 * Math.min(1, e));   // 다 펴져도 구김 자국은 조금 남긴다
    }
    pos.needsUpdate = true;
  }

  /* ----- 불꽃: 머리 + 꼬리 두 점. 더해지는 빛이라 어두운 바탕에서 번쩍인다 ----- */
  const MAXP = 2600, sp = { n: 0, p: new Float32Array(MAXP * 3), v: new Float32Array(MAXP * 3), c: new Float32Array(MAXP * 3), life: new Float32Array(MAXP), max: new Float32Array(MAXP), g: new Float32Array(MAXP), dr: new Float32Array(MAXP) };
  const sg = new THREE.BufferGeometry(), sP = new Float32Array(MAXP * 9), sC = new Float32Array(MAXP * 9);
  sg.setAttribute('position', new THREE.BufferAttribute(sP, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sC, 3));
  const pts = new THREE.Points(sg, new THREE.PointsMaterial({ size: 12, map: dt, vertexColors: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, sizeAttenuation: false }));
  pts.frustumCulled = false; pts.renderOrder = 9; scene.add(pts);
  const PAL = { gold: [[1, .82, .42], [1, .95, .8], [1, .6, .2]], red: [[1, .36, .18], [1, .7, .5], [1, .9, .8]], sky: [[.43, .78, .9], [.85, .97, 1], [1, 1, 1]], green: [[.56, .85, .42], [.9, 1, .8], [1, .95, .7]] };
  function spark(x, y, z, vx, vy, vz, col, life, grav, drag){
    if (sp.n >= MAXP) return; const i = sp.n++, j = i * 3;
    sp.p[j] = x; sp.p[j + 1] = y; sp.p[j + 2] = z; sp.v[j] = vx; sp.v[j + 1] = vy; sp.v[j + 2] = vz; sp.c[j] = col[0]; sp.c[j + 1] = col[1]; sp.c[j + 2] = col[2];
    sp.life[i] = sp.max[i] = life; sp.g[i] = grav; sp.dr[i] = drag;
    for (let k = 0; k < 9; k++) sP[i * 9 + k] = sp.p[j + k % 3];
  }
  function boom(x, y, n, speed, pal, life){
    const R = Math.random, P = PAL[pal];
    for (let i = 0; i < n; i++){
      const a = R() * 6.283, b = Math.acos(2 * R() - 1), s = speed * (.35 + .65 * Math.pow(R(), .6));
      spark(x, y, 0, Math.sin(b) * Math.cos(a) * s, Math.sin(b) * Math.sin(a) * s, Math.cos(b) * s * .5, P[R() * P.length | 0], life * (.6 + .6 * R()), 260, 2.2);
    }
  }
  function stepSparks(d){
    let i = 0;
    while (i < sp.n){
      sp.life[i] -= d;
      if (sp.life[i] <= 0){ const l = --sp.n;       // 꺼진 불꽃 자리에 맨 끝 불꽃을 옮겨 채운다
        if (l !== i){ for (let k = 0; k < 3; k++){ sp.p[i * 3 + k] = sp.p[l * 3 + k]; sp.v[i * 3 + k] = sp.v[l * 3 + k]; sp.c[i * 3 + k] = sp.c[l * 3 + k]; }
          sp.life[i] = sp.life[l]; sp.max[i] = sp.max[l]; sp.g[i] = sp.g[l]; sp.dr[i] = sp.dr[l]; for (let k = 0; k < 9; k++) sP[i * 9 + k] = sP[l * 9 + k]; }
        continue; }
      const j = i * 3, q = i * 9, f = Math.exp(-sp.dr[i] * d);
      for (let k = 0; k < 3; k++){ sP[q + 6 + k] = sP[q + 3 + k] + (sP[q + 6 + k] - sP[q + 3 + k]) * .55; sP[q + 3 + k] = sP[q + k] + (sP[q + 3 + k] - sP[q + k]) * .35; }
      sp.v[j] *= f; sp.v[j + 1] = sp.v[j + 1] * f - sp.g[i] * d; sp.v[j + 2] *= f;
      sp.p[j] += sp.v[j] * d; sp.p[j + 1] += sp.v[j + 1] * d; sp.p[j + 2] += sp.v[j + 2] * d;
      sP[q] = sp.p[j]; sP[q + 1] = sp.p[j + 1]; sP[q + 2] = sp.p[j + 2];
      const r = sp.life[i] / sp.max[i]; let a = r < .25 ? r * 4 : 1; if (r < .5 && Math.random() < .3) a *= .25;     // 꺼지기 전에 반짝반짝
      for (let k = 0; k < 3; k++){ const c = sp.c[j + k] * a; sC[q + k] = c; sC[q + 3 + k] = c * .5; sC[q + 6 + k] = c * .22; }
      i++;
    }
    sg.setDrawRange(0, sp.n * 3); sg.attributes.position.needsUpdate = true; sg.attributes.color.needsUpdate = true;
  }

  /* ----- 종이 조각: 3D로 빙글빙글 돌며 흩날린다 ----- */
  const NC = 150, cmesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(13, 6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC), conf = [], dummy = new THREE.Object3D(), tc = new THREE.Color();
  cmesh.frustumCulled = false; cmesh.renderOrder = 8; scene.add(cmesh);
  for (let i = 0; i < NC; i++){ conf.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), w: new THREE.Vector3(), s: 1 }); dummy.scale.setScalar(0); dummy.updateMatrix(); cmesh.setMatrixAt(i, dummy.matrix); cmesh.setColorAt(i, tc.set('#d9512c')); }
  function confetti(x, y, n, speed){
    const R = Math.random; let made = 0;
    for (let i = 0; i < NC && made < n; i++){ const c = conf[i]; if (c.on) continue; made++;
      const a = R() * 6.283, s = speed * (.3 + .7 * R());
      c.on = true; c.p.set(x, y, 20); c.v.set(Math.cos(a) * s, Math.sin(a) * s + speed * .45, (R() - .3) * s * .8); c.r.set(R() * 6, R() * 6, R() * 6); c.w.set((R() - .5) * 14, (R() - .5) * 14, (R() - .5) * 8); c.s = .7 + R() * .9;
      cmesh.setColorAt(i, tc.set(COLS[R() * COLS.length | 0])); }
    cmesh.instanceColor.needsUpdate = true;
  }
  function stepConf(d){
    let any = false;
    for (let i = 0; i < NC; i++){ const c = conf[i]; if (!c.on) continue; any = true;
      const f = Math.exp(-1.6 * d); c.v.x *= f; c.v.z *= f; c.v.y = c.v.y * f - 330 * d; c.p.addScaledVector(c.v, d); c.p.x += Math.sin(c.r.x) * 26 * d; c.r.addScaledVector(c.w, d);
      if (c.p.y < -vh / 2 - 60){ c.on = false; dummy.scale.setScalar(0); } else { dummy.position.copy(c.p); dummy.rotation.set(c.r.x, c.r.y, c.r.z); dummy.scale.setScalar(c.s); }
      dummy.updateMatrix(); cmesh.setMatrixAt(i, dummy.matrix); }
    if (any) cmesh.instanceMatrix.needsUpdate = true; return any;
  }
  /* 번쩍 퍼지는 고리 */
  const ring = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false })); ring.renderOrder = 7; scene.add(ring);
  let ringT = -1, shake = 0, later = [];
  const after = (ms, fn) => later.push({ t: now + ms / 1000, fn });

  /* ----- 자리 계산 ----- */
  function ballAt(){ if (!el3 || !el3.isConnected) return null; const r = el3.getBoundingClientRect(); if (!r.width) return null; return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(r.width, r.height) }; }
  function flatAt(){ const low = vh < 480, w = Math.min(vw - 40, (vh - (low ? 76 : 150)) * PW / PH, 400), h = w * PH / PW;   // 가로로 든 폰(키 낮은 화면)에서는 종이를 화면 높이에 거의 꽉 채운다
    ui.classList.toggle('low', low); return { x: vw / 2, y: low ? 10 + h / 2 : Math.max(20 + h / 2, vh / 2 - 26), w, h }; }
  function covered(b){ const e = document.elementFromPoint(b.x, b.y); return !(e && (e === el3 || el3.contains(e))); }   // 다른 창이 쪽지를 덮고 있으면 그리지 않는다
  function placeUI(){ const f = flatAt(), k = f.w / PW, d = 84 * k;
    ui.style.top = (f.y + f.h / 2 + 12) + 'px';
    seal.style.width = seal.style.height = d + 'px'; seal.style.fontSize = (26 * k) + 'px';
    seal.style.left = (f.x + f.w / 2 - d - 22 * k) + 'px'; seal.style.top = (f.y + f.h / 2 - d - 26 * k) + 'px'; }

  let now = 0, last = 0, from = null, running = false, wasVisible = false;
  function set(s){ st3 = s; tSt = now; }
  function fireworks(f){
    boom(wx(f.x), wy(f.y), 340, 820, 'gold', 1.3); confetti(wx(f.x), wy(f.y), 120, 620);
    ringT = now; ring.position.set(wx(f.x), wy(f.y), 5); shake = 1;
    flash.style.setProperty('--fx', f.x + 'px'); flash.style.setProperty('--fy', f.y + 'px');
    flash.animate([{ opacity: .85 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    const R = Math.random, spots = [[.2, .24, 'red'], [.8, .2, 'sky'], [.5, .12, 'gold'], [.24, .62, 'green'], [.78, .58, 'red']];
    spots.forEach((s, i) => after(260 + i * 190 + R() * 60, () => boom(wx(vw * s[0]), wy(vh * s[1]), 210, 430, s[2], 1.25)));
  }
  function openIt(){
    if (st3 !== 'idle') return; const b = ballAt(); if (!b) return;
    from = b; set('wind'); veil.classList.add('on'); el3.setAttribute('aria-expanded', 'true');
  }
  function closeIt(){ if (st3 !== 'open') return; set('close'); veil.classList.remove('on'); ui.classList.remove('on'); seal.classList.remove('on', 'hit'); if (el3) el3.setAttribute('aria-expanded', 'false'); }
  veil.onclick = e => { if (st3 !== 'open') return; const f = flatAt();
    if (Math.abs(e.clientX - f.x) < f.w / 2 && Math.abs(e.clientY - f.y) < f.h / 2){ boom(wx(e.clientX), wy(e.clientY), 300, 560, ['gold', 'red', 'sky', 'green'][Math.random() * 4 | 0], 1.3); confetti(wx(e.clientX), wy(e.clientY), 40, 480); shake = .5; }
    else closeIt(); };
  ui.querySelector('button').onclick = closeIt;
  addEventListener('keydown', e => { if (e.key === 'Escape' && st3 === 'open') closeIt(); });

  function frame(ms){
    now = ms / 1000; const d = Math.min(.05, now - last || .016); last = now;
    while (later.length && later[0].t <= now) later.shift().fn();
    const b = ballAt(), t = now - tSt; let visible = true, k = 0, wig = 0;
    if (st3 === 'idle'){
      if (!b || covered(b)){ visible = false; }
      else {
        // 말하듯 꿈틀: 2초마다 「으읍, 읍!」 하고 몸을 떨다가 잠깐 쉰다
        const cyc = (now % 2.2) / 2.2, env = cyc < .62 ? Math.pow(Math.sin(cyc / .62 * Math.PI), .7) : 0, talk = env * (.55 + .45 * Math.sin(now * 17));
        wig = .25 + talk * .9; const sc = b.s * .86 / (RB * 2);
        grp.position.set(wx(b.x), wy(b.y) + Math.abs(Math.sin(now * 8.5)) * env * b.s * .12, 0);
        grp.scale.set(sc * (1 + talk * .1), sc * (1 - talk * .12 + env * .05), sc);
        grp.rotation.set(Math.sin(now * 1.7) * .12, Math.sin(now * 1.3) * .32, Math.sin(now * 6.3) * .1 * env - .06);
        qm.material.opacity = 1; qm.scale.setScalar(1 + talk * .08); qm.rotation.z = Math.sin(now * 12.5) * .09 * env; glow.material.opacity = .28 + env * .4;
        if (env > .3 && Math.random() < d * 7){ const a = Math.random() * 6.283; spark(wx(b.x) + Math.cos(a) * b.s * .3, wy(b.y) + Math.sin(a) * b.s * .3, 0, Math.cos(a) * 90, Math.sin(a) * 90 + 60, 0, PAL.gold[Math.random() * 3 | 0], .55, 200, 2); }
      }
    } else if (st3 === 'wind'){
      // 예비 동작: 꽉 움츠리며 부들부들 떨고, 안쪽 빛이 세진다
      const p = cl(t / .42), sc = from.s * .86 / (RB * 2) * (1 - .24 * cub(p));
      wig = .4 + p * 1.5; grp.position.set(wx(from.x) + (Math.random() - .5) * 7 * p, wy(from.y) + (Math.random() - .5) * 7 * p, 0);
      grp.scale.setScalar(sc); grp.rotation.z = Math.sin(now * 55) * .12 * p; qm.material.opacity = 1; glow.material.opacity = .5 + p * .5;
      if (p >= 1){ set('pop'); fireworks(from); }
    } else if (st3 === 'pop' || st3 === 'close'){
      const f = flatAt(), dur = st3 === 'pop' ? .75 : .5; let p = cl(t / dur); const bb = st3 === 'pop' ? from : (b || from);
      if (st3 === 'close') p = 1 - cub(p);
      k = p; const m = st3 === 'pop' ? cub(p) : p, s0 = bb.s * .86 / (RB * 2), s1 = f.w / PW, sc = s0 + (s1 - s0) * (st3 === 'pop' ? back(p) : p);
      grp.position.set(wx(bb.x) + (wx(f.x) - wx(bb.x)) * m, wy(bb.y) + (wy(f.y) - wy(bb.y)) * m + Math.sin(p * Math.PI) * 30, Math.sin(p * Math.PI) * 220);
      grp.scale.setScalar(sc); grp.rotation.set(Math.sin(p * Math.PI) * -.5, Math.sin(p * Math.PI) * .35, (1 - p) * -.3);
      qm.material.opacity = cl(1 - p * 5); qm.scale.setScalar(1 + p * 3); glow.material.opacity = (1 - p) * .9;
      if (t >= dur){
        if (st3 === 'pop'){ set('open'); placeUI(); ui.classList.add('on'); seal.classList.remove('hit'); seal.classList.add('on');
          after(240, () => { if (st3 === 'open'){ seal.classList.add('hit'); after(180, () => { shake = .45; }); } }); try { ui.querySelector('button').focus({ preventScroll: true }); } catch (e) {} }
        else { set('idle'); try { el3 && el3.focus({ preventScroll: true }); } catch (e) {} }
      }
    } else if (st3 === 'open'){
      const f = flatAt(); k = 1; grp.position.set(wx(f.x), wy(f.y) + Math.sin(now * 1.4) * 3, 0); grp.scale.setScalar(f.w / PW);
      grp.rotation.set(Math.sin(now * .9) * .035, Math.sin(now * .7) * .06, Math.sin(now * 1.1) * .008); qm.material.opacity = 0; glow.material.opacity = 0;
    }
    qm.visible = qm.material.opacity > .01; grp.visible = visible; if (visible) shape(k, wig, now);
    stepSparks(d); const anyC = stepConf(d);
    if (ringT >= 0){ const p = (now - ringT) / .55; if (p >= 1){ ringT = -1; ring.material.opacity = 0; } else { const s = 40 + cub(p) * Math.max(vw, vh) * .75; ring.scale.set(s, s, 1); ring.material.opacity = (1 - p) * .8; } }
    shake *= Math.exp(-7 * d); cam.position.x = (Math.random() - .5) * 22 * shake; cam.position.y = (Math.random() - .5) * 22 * shake;
    const busy = visible || sp.n > 0 || anyC || ringT >= 0;
    if (busy || wasVisible) renderer.render(scene, cam);      // 아무것도 없을 땐 한 번만 지우고 쉰다
    wasVisible = busy;
    if (el3 && !el3.isConnected && st3 === 'idle' && !busy){ running = false; el3 = null; return; }
    requestAnimationFrame(frame);
  }
  three3 = { openIt, start(){ if (!running){ running = true; last = 0; requestAnimationFrame(frame); } } };
}

function attach(el, opt){
  if (reduce || !el) return false;
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return false; } catch (e) { return false; }
  loadThree(function go(ok){
    if (!ok || !el.isConnected) return;
    if (opt && opt.busy && opt.busy()) return void setTimeout(() => go(true), 400);   // 2D 판이 펴져 있는 동안엔 기다린다
    try { boot(); } catch (e) { booted = false; return; }
    if (st3 !== 'idle') return;
    el3 = el; el.classList.add('aw3host'); el.setAttribute('aria-expanded', 'false');
    el.onclick = e => { e.stopPropagation(); if (opt && opt.onTap) opt.onTap(); three3.openIt(); };
    three3.start();
  });
  return true;
}
AWARD.attach = attach;

})();
