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
})();
