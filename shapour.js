/* شاپور — بازی کلمات
 * کل بازی (استایل + ساختار صفحه + منطق) در همین یک فایل جاوا اسکریپت است.
 * استفاده:  <script src="shapour.js"></script>  (داخل <head> یا انتهای <body>)
 */
(function () {
'use strict';

function boot() {

/* ---------- تنظیمات سند ---------- */
const root = document.documentElement;
root.lang = 'fa';
root.dir = 'rtl';
document.title = 'شاپور';

function addMeta(attrs) {
  const m = document.createElement('meta');
  for (const k in attrs) m.setAttribute(k, attrs[k]);
  document.head.appendChild(m);
}
if (!document.querySelector('meta[charset]')) addMeta({ charset: 'utf-8' });
if (!document.querySelector('meta[name=viewport]')) {
  addMeta({ name: 'viewport', content: 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no' });
}
if (!document.querySelector('meta[name=theme-color]')) addMeta({ name: 'theme-color', content: '#4b2c83' });

function addLink(attrs) {
  const l = document.createElement('link');
  for (const k in attrs) l.setAttribute(k, attrs[k]);
  document.head.appendChild(l);
}
addLink({ rel: 'preconnect', href: 'https://fonts.googleapis.com' });
addLink({ rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' });
addLink({ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;800;900&display=swap' });

/* ---------- استایل ---------- */
const CSS = `
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
:root{--accent:#ffd166;--accent2:#ef476f;--ink:#fff;--panel:rgba(255,255,255,.13);--panelB:rgba(255,255,255,.28);--cell:#fffaf0;--cellE:rgba(255,255,255,.16);--cellT:#5a2a4a;--gap:5px;--cs:40px}
html,body{height:100%;overflow:hidden;background:#1a1030;font-family:Vazirmatn,Tahoma,sans-serif;color:var(--ink);user-select:none;-webkit-user-select:none;touch-action:manipulation}
button{font-family:inherit;color:inherit;border:0;background:none;cursor:pointer}
#bg{position:fixed;inset:0;transition:background .8s}
#scene{position:fixed;inset:0;pointer-events:none}
#scene svg{position:absolute;inset:0;width:100%;height:100%}
#pattern{position:fixed;inset:0;opacity:.06;pointer-events:none}
#parts,#fx{position:fixed;inset:0;pointer-events:none;width:100%;height:100%}
#fx{z-index:80}
#app{position:relative;z-index:2;height:100vh;height:100dvh;max-width:520px;margin:0 auto;display:flex;flex-direction:column}
.screen{display:none;flex:1;flex-direction:column;min-height:0;animation:fade .35s}
.screen.on{display:flex}
@keyframes fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.topbar{display:flex;align-items:center;gap:10px;padding:12px 14px;min-height:62px}
.topbar h2{flex:1;font-size:18px;font-weight:800;text-align:center}
.iconbtn{width:42px;height:42px;border-radius:14px;background:var(--panel);border:1px solid var(--panelB);font-size:20px;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);flex:none}
.iconbtn:active,.tool:active,.dock button:active{transform:scale(.92)}
.coins{margin-inline-start:auto;display:flex;align-items:center;gap:6px;background:rgba(0,0,0,.28);border:1px solid var(--panelB);border-radius:999px;padding:4px 6px 4px 12px;font-weight:800;cursor:pointer;flex:none}
.coins i{font-style:normal;width:22px;height:22px;border-radius:50%;background:var(--accent);color:#3a2400;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900}
.coin{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c4,#ffcf3a 45%,#d98e04);box-shadow:inset 0 -2px 0 rgba(0,0,0,.2),0 0 8px rgba(255,200,60,.6);display:inline-block;flex:none;position:relative}
.coin::after{content:"ش";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;color:#9a5c00}
.coinv{min-width:34px;text-align:center}
.bump{animation:bump .5s}
@keyframes bump{40%{transform:scale(1.25)}}
.logo{text-align:center;margin-top:2vh}
.logo svg{width:min(30vw,128px);height:auto;filter:drop-shadow(0 8px 24px rgba(0,0,0,.35));animation:float 4s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-8px) rotate(4deg)}}
.logo h1{font-size:clamp(46px,14vw,66px);font-weight:900;line-height:1.1;background:linear-gradient(180deg,#fff,var(--accent));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 rgba(0,0,0,.25))}
.logo p{opacity:.85;font-weight:600;font-size:14px}
.play{margin:18px auto 10px;width:min(78%,320px);padding:14px;border-radius:24px;background:linear-gradient(180deg,var(--accent),#ff9f1c);color:#3a2000;font-size:24px;font-weight:900;box-shadow:0 7px 0 #b86400,0 14px 30px rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;animation:breathe 2.2s ease-in-out infinite}
.play small{font-size:12px;font-weight:700;opacity:.8}
.play:active{transform:translateY(5px);box-shadow:0 2px 0 #b86400}
@keyframes breathe{50%{transform:scale(1.04)}}
.modes{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:8px 14px;overflow:auto}
.mode{position:relative;border-radius:20px;padding:12px;text-align:right;background:var(--panel);border:1px solid var(--panelB);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);overflow:hidden}
.mode::before{content:"";position:absolute;inset:0;background:linear-gradient(135deg,var(--mc),transparent 70%);opacity:.35}
.mode>*{position:relative}
.mode .mi{font-size:26px}
.mode b{display:block;font-size:18px;font-weight:900}
.mode small{display:block;font-size:11px;opacity:.8;margin-bottom:8px}
.bar{height:7px;border-radius:9px;background:rgba(0,0,0,.25);overflow:hidden}
.bar span{display:block;height:100%;background:var(--mc);border-radius:9px}
.mode em{font-style:normal;font-size:11px;font-weight:700;opacity:.9;display:block;margin-top:4px}
.dock{margin-top:auto;display:flex;justify-content:space-around;padding:10px 10px 16px}
.dock button{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:26px;width:72px;padding:8px 0;border-radius:18px;background:var(--panel);border:1px solid var(--panelB);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);position:relative}
.dock span{font-size:11px;font-weight:700}
.dot{position:absolute;top:4px;left:8px;width:11px;height:11px;border-radius:50%;background:#ff3b5c;box-shadow:0 0 0 2px rgba(255,255,255,.7);animation:bump 1.4s infinite}
.chlist{flex:1;overflow:auto;padding:4px 14px 24px;display:flex;flex-direction:column;gap:10px}
.cont{padding:14px;border-radius:18px;background:linear-gradient(180deg,var(--accent),#ff9f1c);color:#3a2000;font-weight:900;font-size:18px;box-shadow:0 5px 0 #b86400}
.ch{border-radius:18px;background:var(--panel);border:1px solid var(--panelB);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);overflow:hidden}
.ch.lock{opacity:.5}
.chh{display:flex;align-items:center;gap:10px;padding:12px 14px;width:100%;text-align:right}
.chh .n{width:38px;height:38px;border-radius:12px;background:rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font-weight:900;flex:none}
.chh b{display:block;font-size:15px}
.chh small{opacity:.75;font-size:11px}
.chh .st{margin-inline-start:auto;font-size:12px;font-weight:800}
.lv{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:0 14px 14px}
.lv button{aspect-ratio:1;border-radius:14px;background:rgba(255,255,255,.18);font-weight:800;font-size:15px;border:1px solid var(--panelB)}
.lv button.done{background:var(--accent);color:#3a2000}
.lv button.now{background:#fff;color:#3a2000;animation:breathe 1.4s infinite}
.lv button:disabled{opacity:.35}
.lvl{flex:1;text-align:center;line-height:1.3}
.lvl b{display:block;font-size:16px;font-weight:900}
.lvl small{font-size:11px;opacity:.8}
#board{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px}
#grid{display:grid;direction:rtl;gap:var(--gap)}
.cell{width:var(--cs);height:var(--cs);border-radius:calc(var(--cs)*.24);background:var(--cellE);border:1px solid rgba(255,255,255,.28);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:calc(var(--cs)*.56);color:transparent;box-shadow:inset 0 -3px 0 rgba(0,0,0,.1);transition:background .2s}
.cell.on{background:var(--cell);color:var(--cellT);box-shadow:inset 0 -4px 0 rgba(0,0,0,.12),0 3px 10px rgba(0,0,0,.15);animation:pop .4s cubic-bezier(.3,1.6,.5,1)}
.cell.hit{animation:hit .6s}
.pickmode .cell:not(.on){cursor:pointer;animation:glow 1s infinite;border-color:var(--accent)}
@keyframes pop{0%{transform:scale(.3)}100%{transform:scale(1)}}
@keyframes hit{30%{transform:scale(1.18);background:var(--accent)}}
@keyframes glow{50%{box-shadow:0 0 14px var(--accent)}}
#preview{height:50px;display:flex;align-items:center;justify-content:center}
#preview span{padding:4px 18px;border-radius:14px;font-size:28px;font-weight:900;background:var(--accent);color:#3a2000;box-shadow:0 4px 14px rgba(0,0,0,.25);min-width:20px;text-align:center}
#preview span:empty{display:none}
#preview.bad span{background:#ff5a6e;color:#fff;animation:shake .4s}
#preview.dup span{background:#9aa5ff;color:#fff;animation:shake .4s}
#preview.ok span{background:#3ddc84;color:#06381c;animation:hit .5s}
#preview.bonus span{background:#b98cff;color:#fff;animation:hit .5s}
@keyframes shake{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
#wheelWrap{display:flex;align-items:center;justify-content:center;gap:6px;padding:0 8px 18px}
.side{display:flex;flex-direction:column;gap:10px}
.tool{position:relative;width:52px;height:52px;border-radius:18px;background:var(--panel);border:1px solid var(--panelB);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-size:24px;display:flex;align-items:center;justify-content:center}
.tool em{position:absolute;bottom:-7px;left:50%;transform:translateX(-50%);font-style:normal;font-size:10px;font-weight:900;background:var(--accent);color:#3a2000;border-radius:8px;padding:0 6px;white-space:nowrap}
.tool.act{background:var(--accent);animation:breathe 1s infinite}
.jar .fill{position:absolute;inset:auto 0 0 0;background:linear-gradient(0deg,#b98cff,transparent);border-radius:0 0 18px 18px;transition:height .4s}
.jar span{position:relative}
#wheel{position:relative;width:min(64vw,270px,36vh);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.22),rgba(255,255,255,.08) 70%);border:2px solid var(--panelB);box-shadow:0 10px 40px rgba(0,0,0,.25),inset 0 0 30px rgba(255,255,255,.1);touch-action:none;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);flex:none}
#wheel.spin{animation:wspin .5s}
@keyframes wspin{to{transform:rotate(360deg)}}
#wline{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.wl{position:absolute;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;background:#fff;color:var(--cellT);box-shadow:0 4px 0 rgba(0,0,0,.18);transition:transform .15s,background .15s;pointer-events:none}
.wl.sel{background:var(--accent);color:#3a2000;transform:scale(1.12)}
#modal{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;background:rgba(10,5,25,.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);padding:16px}
#modal.on{display:flex}
.sheet{width:min(100%,440px);max-height:88dvh;overflow:auto;border-radius:28px;background:linear-gradient(180deg,rgba(60,40,100,.96),rgba(30,18,55,.97));border:1px solid rgba(255,255,255,.2);box-shadow:0 30px 80px rgba(0,0,0,.5);padding:20px 18px;animation:pop .35s cubic-bezier(.3,1.4,.5,1);position:relative}
.sheet h3{font-size:22px;font-weight:900;text-align:center;margin-bottom:12px}
.x{position:absolute;top:12px;left:12px;width:34px;height:34px;border-radius:12px;background:rgba(255,255,255,.12);font-size:18px}
.packs{display:flex;flex-direction:column;gap:10px}
.pack{display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);position:relative;text-align:right;width:100%}
.pack.hot{border-color:var(--accent);background:linear-gradient(90deg,rgba(255,209,102,.2),rgba(255,255,255,.06))}
.pack .ic{font-size:34px;width:48px;text-align:center}
.pack b{display:block;font-size:16px}
.pack small{font-size:12px;opacity:.85;display:flex;align-items:center;gap:4px}
.pack .pr{margin-inline-start:auto;background:linear-gradient(180deg,#3ddc84,#16a35a);color:#fff;font-weight:900;font-size:13px;padding:8px 10px;border-radius:12px;white-space:nowrap;box-shadow:0 3px 0 #0b6b37}
.pack .tag{position:absolute;top:-8px;left:12px;font-size:10px;font-weight:900;background:var(--accent2);color:#fff;padding:1px 8px;border-radius:8px}
.pack.owned{opacity:.5;pointer-events:none}
.note{font-size:11px;opacity:.7;text-align:center;margin-top:12px;line-height:1.7}
.btn{display:block;width:100%;padding:13px;border-radius:16px;font-weight:900;font-size:17px;margin-top:10px;background:linear-gradient(180deg,var(--accent),#ff9f1c);color:#3a2000;box-shadow:0 4px 0 #b86400}
.btn.ghost{background:rgba(255,255,255,.12);color:#fff;box-shadow:none}
.btn.green{background:linear-gradient(180deg,#3ddc84,#16a35a);color:#fff;box-shadow:0 4px 0 #0b6b37}
.btn:disabled{opacity:.5}
.themes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.th{border-radius:18px;overflow:hidden;border:2px solid transparent;background:rgba(255,255,255,.06);text-align:center}
.th.cur{border-color:var(--accent)}
.th .pv{height:86px;position:relative}
.th .pv i{position:absolute;bottom:8px;right:8px;width:22px;height:22px;border-radius:7px;background:#fff}
.th .pv i+i{right:34px;background:var(--a)}
.th b{display:block;font-size:14px;padding-top:6px}
.th small{display:block;font-size:12px;padding:2px 0 8px;font-weight:700;opacity:.85}
.spinbox{position:relative;width:260px;height:260px;margin:6px auto 4px}
.spinw{width:100%;height:100%;border-radius:50%;border:6px solid #ffd166;box-shadow:0 0 0 4px rgba(0,0,0,.25),0 10px 30px rgba(0,0,0,.4);position:relative;transition:transform 4.2s cubic-bezier(.12,.8,.2,1)}
.spinw span{position:absolute;left:50%;top:50%;width:60px;margin-left:-30px;text-align:center;font-weight:900;font-size:17px;color:#fff;text-shadow:0 2px 3px rgba(0,0,0,.4)}
.spinbox::after{content:"";position:absolute;top:-10px;left:50%;margin-left:-14px;border:14px solid transparent;border-top:24px solid #fff;filter:drop-shadow(0 3px 2px rgba(0,0,0,.4))}
.hub{position:absolute;inset:0;margin:auto;width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c4,#ffcf3a 50%,#d98e04);box-shadow:0 4px 10px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font-weight:900;color:#7a4500}
.help p{line-height:2;font-size:14px;margin-bottom:6px}
.row{display:flex;align-items:center;justify-content:space-between;padding:12px 4px;border-bottom:1px solid rgba(255,255,255,.1);font-weight:700}
.sw{width:52px;height:30px;border-radius:20px;background:rgba(255,255,255,.2);position:relative;transition:.2s}
.sw::after{content:"";position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:.2s}
.sw.on{background:#3ddc84}
.sw.on::after{right:25px}
.win{text-align:center}
.win .big{font-size:56px;animation:float 2s infinite}
.win h3{font-size:30px}
.win .gain{display:inline-flex;align-items:center;gap:8px;font-size:26px;font-weight:900;background:rgba(0,0,0,.25);padding:6px 18px;border-radius:999px;margin:8px 0}
.chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0}
.chips span{background:rgba(255,255,255,.14);border-radius:10px;padding:2px 10px;font-weight:800;font-size:14px}
.chips span.b{background:rgba(185,140,255,.35)}
#toast{position:fixed;top:76px;left:50%;transform:translateX(-50%) translateY(-20px);z-index:90;background:rgba(20,10,40,.92);border:1px solid rgba(255,255,255,.2);padding:10px 18px;border-radius:16px;font-weight:800;font-size:14px;opacity:0;transition:.3s;pointer-events:none;white-space:nowrap}
#toast.on{opacity:1;transform:translateX(-50%) translateY(0)}
#loader{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;background:linear-gradient(180deg,#ff6a88,#4b2c83);transition:opacity .5s}
#loader b{font-size:44px;font-weight:900}
`;
const styleEl = document.createElement('style');
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

/* ---------- ساختار صفحه ---------- */
const HTML = `
<div id="bg"></div><div id="pattern"></div><div id="scene"></div><canvas id="parts"></canvas>

<div id="app">
 <section id="home" class="screen on">
  <div class="topbar">
   <button class="iconbtn" data-open="settings" aria-label="تنظیمات">⚙️</button>
   <div class="coins" data-open="store"><span class="coin"></span><b class="coinv">0</b><i>+</i></div>
  </div>
  <div class="logo">
   <svg viewBox="0 0 120 120" aria-hidden="true">
    <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#d4820a"/></linearGradient></defs>
    <g transform="translate(60 60)">
     <rect x="-40" y="-40" width="80" height="80" rx="8" fill="url(#lg)"/>
     <rect x="-40" y="-40" width="80" height="80" rx="8" fill="url(#lg)" transform="rotate(45)"/>
     <circle r="33" fill="#5b2a86"/><circle r="33" fill="none" stroke="#fff3b0" stroke-width="2" stroke-dasharray="4 4"/>
     <text y="17" text-anchor="middle" font-family="Vazirmatn,Tahoma" font-weight="900" font-size="46" fill="#ffd166">ش</text>
    </g>
   </svg>
   <h1>شاپور</h1>
   <p>بازی کلمات · ۴٬۰۰۰ مرحله · ۴ درجه سختی</p>
  </div>
  <button class="play" id="btnPlay">ادامه بازی<small id="playSub"></small></button>
  <div class="modes" id="modes"></div>
  <div class="dock">
   <button data-open="store">🛒<span>فروشگاه</span></button>
   <button data-open="spin">🎡<span>گردونه</span><i class="dot" id="spinDot"></i></button>
   <button data-open="themes">🎨<span>تم‌ها</span></button>
   <button data-open="help">❓<span>راهنما</span></button>
  </div>
 </section>

 <section id="chapters" class="screen">
  <div class="topbar">
   <button class="iconbtn" data-go="home" aria-label="بازگشت">→</button>
   <h2 id="chTitle"></h2>
   <div class="coins" data-open="store"><span class="coin"></span><b class="coinv">0</b><i>+</i></div>
  </div>
  <div class="chlist" id="chList"></div>
 </section>

 <section id="game" class="screen">
  <div class="topbar">
   <button class="iconbtn" id="gBack" aria-label="بازگشت">→</button>
   <div class="lvl"><b id="gLvl"></b><small id="gCh"></small></div>
   <div class="coins" data-open="store"><span class="coin"></span><b class="coinv">0</b><i>+</i></div>
  </div>
  <div id="board"><div id="grid"></div></div>
  <div id="preview"><span></span></div>
  <div id="wheelWrap">
   <div class="side">
    <button class="tool" id="bShuffle" aria-label="جابجایی">🔀</button>
    <button class="tool jar" id="bJar" aria-label="کلمات اضافه"><div class="fill" id="jarFill"></div><span>📜</span><em id="jarN">۰/۱۰</em></button>
   </div>
   <div id="wheel"><svg id="wline"><polyline id="pl" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
   <div class="side">
    <button class="tool" id="bHint" aria-label="یک حرف">💡<em>۳۰</em></button>
    <button class="tool" id="bPick" aria-label="حرف انتخابی">🔍<em>۵۰</em></button>
    <button class="tool" id="bWord" aria-label="یک کلمه">✨<em>۹۰</em></button>
   </div>
  </div>
 </section>
</div>

<div id="modal"><div class="sheet" id="sheet"></div></div>
<div id="toast"></div>
<canvas id="fx"></canvas>
<div id="loader"><b>شاپور</b><span>در حال آماده‌سازی…</span></div>
`;
document.body.insertAdjacentHTML('afterbegin', HTML);

/* ---------- منطق بازی ---------- */
const RAW=`
دل سر در گل بد بو پا تب تن جو چه خر خط دم دو رگ رو زن سم شب شش شه شک صد غم کج کف کم کو گر لب مو نم نو نه یک یخ ما من او تو که از بر هر ده آب آش آه آن این دد زر سگ شر عم فن قد کت گز مه بز پر رب سد مد حد خو جا تا با پی سی هم نی بت مس مو کی چند چون اگر اما ولی پس نیز باز همه هیچ بسی زود دیر حالا اینجا آنجا آری بله چرا کجا خوش ناز نیاز راز
آب آبی آتش آجر آخر آدم آرد آرام آرزو آسان آسمان آشنا آفتاب آلو آموزش آهن آهو آواز آینه آیین آزاد آزادی آغاز آهنگ آینده آسیاب آشپز آرامش آبشار آهنگر آبرو آبان آذر آسیا آغوش آموزگار آویز آهسته آشتی آرایش آلبالو آناناس آبادی آبگیر آذرخش آرمان آسودگی آسوده آفرین آفریدن آگاه آمد آورد آمدن آهک آبخیز آبراه
ابر ابرو اسب استاد اسم اشک امید امروز انار انگور انگشت اتاق اثر ادب ارزش اردک اره استخر استخوان اسفند اصل افق اکنون الان الماس امشب امن امیر انبار انجیر اندام انسان انگشتر اوج ایران ایمان ایوان ایستگاه ابریشم اختر اخگر ارباب ارغوان استان اسپند افسانه افسر الفبا امسال انجمن اندیشه انگیزه اورنگ ایل ایمن اهل ارم اسیر اشتر اشتها افتاد انداخت انداز ارکان اسکله
باد بادام بار باران باز بازار بازو باغ باغچه بال بالا بام بانو باور بچه بخت بدن برادر برف برگ بره بزرگ بستنی بشقاب بلبل بلند بنا بند بوته بوم بها بهار بهتر بهشت بیابان بید بیدار بیمار بینی بیست برنج برج برق بلور بوسه بازی بالش بادبان بادبادک باغبان بازیگر بنفشه بهانه بیشه باده باریک بازگشت بالن بانگ برادری برنده بستر بستان بلوط بندر بنده بنیاد بوستان بهمن بیمه بیان بیرون بینا بیشتر بادنجان باشگاه بالین بیرق بنگاه برکه بیستون
پا پاک پایان پادشاه پارک پارو پاییز پدر پرده پرنده پرواز پری پسر پشت پشه پل پلنگ پنجره پنج پنیر پول پوست پیاز پیام پیر پیراهن پیروز پیمان پیک پله پرچم پسته پونه پیشانی پسند پناه پند پیروزی پروانه پرستار پارسال پاسخ پاسبان پاکیزه پایتخت پرتو پرده پرگار پرند پشم پلو پنهان پوشاک پیاده پیچک پیشه پیمانه پیوند پاره پشتی پگاه پهلوان پیکان پیرهن پنجه پیاله
تاب تابستان تاج تار تاریک تازه تاس تبر تخت تخم ترس ترش ترک تلخ تمام تند تنها توپ توت تیر تیز تیم تخته ترانه تماشا تنور توان توشه تیغ تشنه تصویر تمرین تاریخ تنهایی تابان تابش تاک تالار تاوان تپه تراز ترازو ترنج تکان تگرگ تلاش تماشاگر تندر تنگ تنه توانا تیرگی تیره تیشه تیمار تیرماه تشت تیرک
ثروت ثانیه ثابت ثمر
جا جاده جام جان جای جشن جغد جنگل جوان جوجه جوراب جوش جوی جهان جیب جادو جاری جزیره جمع جمعه جنس جواب جنوب جوانه جستجو جامه جاوید جدول جرعه جلگه جنبش جوانی جهش جویبار جگر جاروب جارو جانور جهاندار
چاه چای چتر چراغ چرخ چشم چشمه چمن چنار چوب چهار چهره چین چیز چکمه چادر چانه چله چکاوک چلچراغ چرم چرخش چنگ چنگال چوپان چاشنی چمدان چکاد چهل چرند چاپ
حال حرف حس حق حلوا حمام حیوان حیاط حرکت حساب حلقه حنا حوض حریر حکیم حیات
خاک خال خاله خام خان خانه خانم خرس خرما خروس خرید خزان خسته خندان خنده خواب خوب خود خورشید خون خیار خیال خیس خیمه خار خاطره خبر خدا خدمت خرگوش خلیج خمیر خشک خشت خاموش خانواده خوشحال خیابان خاور خاکستر خامه خاتم خرد خردمند خرم خرمن خروش خزر خشم خوراک خوشه خونه خیاط خامش خوان خاکی خرسند خواهر خوشبو
دارو دامن دانا دانش دانه دایی دختر درخت درد درس درست درویش دره دریا دریاچه دست دشت دعا دفتر دود دور دوست دوش دیوار دیروز دیگ دین دیو داستان دهان دهقان دانشجو دانشگاه دبستان دستکش دلتنگ دوستی داور دانسته دامنه داس داغ دیرین دمان دماوند دمیدن دنبال دندان دنیا دوخت دوران دوزخ دیدار دیده دیگر دیهیم دلیر دلبر دلدار دلاور دستان دیبا دروازه درفش دریچه دستار دینار
ذهن ذرت ذره
راه راز راست رنگ رود روز روزه روستا روشن روغن روی ریشه ریگ رسم رفیق رقص رمز رمان روباه روح رهبر ریحان رودخانه روزنامه رستم رامش راستی راهی رخ رخت رده رسا رسته رشته رشد رنج روان روزن روزگار رویا ریز ریسمان رسید رفت رفتن رنگین رهرو رهایی ریسه راهرو روشنی
زاغ زبان زرد زرشک زمین زمستان زنبور زنگ زیبا زیتون زیر زین زخم زور زانو زندگی زنده زربافت زرگر زرین زمرد زنجیر زنهار زیرک زیور زیست زلال زمان زمانه زنان
ژاله ژرف ژیان
ساز ساعت ساق سال سالم سبد سبز سبزی ستاره سحر سخت سرد سرو سرما سفر سفید سقف سنگ سنجاب سوار سود سیب سیر سیاه سیم سینه سکه سلام سایه سپید سپر ساحل ساده سبک سرود سرباز سراب سرزمین سیاره سپاس سپاه سپهر ستایش ستون ستوده سخن سرا سرای سرشت سرمایه سرمه سروش سرور سرخ سرکه سرنا سرچشمه سفال سمند سنبل سنتور سوسن سوزن سیمرغ سیمین سینی سکوت سرگرم سنگر سیل سرسبز ساختن ساخت سامان سوخت ساقه سفره سماور
شاخ شاخه شاد شادی شام شاه شبنم شتر شتاب شکر شمال شمع شمشیر شنا شن شهر شیر شیرین شیشه شاعر شعر شانه شلوار شور شوق شیوه شاگرد شاهین شکوفه شمشاد شهریور شاهد شاهنامه شبان شبرنگ شب‌تاب شتابان شراره شرم شست شکار شکست شکیب شگفت شمار شنبه شناور شنید شهرت شهید شیدا شیرازه شیپور شیار شکوه شهرام شالیزار شکفتن شمیم
صبح صبر صدا صدف صندلی صورت صحرا صلح صاف صندوق صنوبر صخره صفحه
ضرب
طلا طوطی طناب طوفان طعم طرح طبل طبیعت طاووس طاق طلایی طراوت
ظرف ظهر
عسل عشق عقاب عقل عمو عید عینک علم عکس عروس عمر عروسک عطر عنبر عالم
غار غذا غرب غنچه غروب غوغا غزال غزل غنی غریب
فال فانوس فرش فردا فرزند فرشته فصل فکر فیل فنجان فلفل فواره فروردین فرهنگ فراز فرود فروغ فرمان فرهاد فرو فرخنده فیروزه فندق فراوان فرجام فرزانه
قاب قاشق قایق قصه قلب قلم قند قو قوری قهوه قوی قطره قفس قفل قله قرمز قدم قانون قالی قالیچه قلعه قهرمان قایقران قمری قندان قرن قرار
کار کاسه کاغذ کام کبوتر کتاب کتری کدو کره کفش کلاه کلید کمان کنار کوچه کوه کوچک کویر کیف کرم کشتی کلبه کمک کیک کاج کانون کبک کوزه کمر کشور کاروان کتابخانه کشاورز کلاغ کوهستان کاخ کاه کاهو کاشت کشت کاش کتان کتیبه کرانه کمند کندو کوشش کوشا کیهان کارگر کاشی کمانگیر کشمش کندر کوشک کنجد کیمیا کاروانسرا
گاو گام گذر گرد گرم گربه گرگ گردو گلدان گلاب گنج گندم گوش گوشه گوشت گوهر گیاه گیلاس گنبد گردن گهواره گنجشک گلستان گوسفند گذشت گرفت گفت گفتن گلبرگ گلزار گلشن گرما گریه گرامی گشت گشتن گندم‌زار گوزن گوی گیسو گیتی گلابی گردش گردونه گلیم گنجینه گمان گواه
لاله لانه لباس لبخند لوبیا لیمو لیوان لحظه لذت لشکر لعل لگام لوح
ماه مادر ماهی مار مرغ مرد مروارید مزرعه مسیر مشت مهر مهمان موج موش میز میوه میدان میمون مداد مدرسه مسجد مرز مغز مزه ملخ ماست ماشین مسافر مهتاب مهربان میهمان ماندن ماند مانا مایه مرجان مردم مرهم مژده مژگان مست مشعل مشک معلم مکتب منزل منش موبد موسیقی مهتاب مهرگان مهسا میخک مینا میهن مینو مهرو ماهور منبر مخمل مشکی ماهتاب مهارت
نان نام نامه نارنج نارنگی نرم نسیم نشان نفس نقره نقش نگاه نمک نور نوروز نهال نهر نیزه نیمه نیک نیلی نخ نخل نردبان نسترن نقاشی نمایش نویسنده نیلوفر نبات نرگس نسیمی نشاط نشست نوشت نوشتن نغمه نماز نمونه نوا نواز نوید نیایش نیرو نیستان نگار نگین نوازش نوین نامور
وطن ورق وزن وقت ورزش وارسته والا واژه وفا
هدیه هزار هفت هوا هلو هندوانه همسایه هنر هشت هیزم هسته هامون هستی همراه همدم همت هنرمند هنگام هوش هومن همدل هیمه هزاره همایون همسفر
یار یاد یاس یخ یکشنبه یوز یاقوت یادگار یاری یاسمن یاور یگانه یلدا یکتا
خوردن خورد بردن برد کردن کرد زدن زد دادن داد دید دیدن خواند خواندن بست بستن شستن کشت دوید دویدن رسیدن پرید پریدن خریدن شنیدن کشید کشیدن سوختن دوختن آموخت ریخت بافت یافت گرفتن نشستن خفت شد شده بود است هست نیست دارد بیا برو بده بگو بزن بخر بخوان بنشین ترسید خندید پوشید بارید چید پخت ماندن آمدن رفتنی
سرد گرم کند کوتاه دراز پهن گشاد کهنه زشت تمیز کثیف خالی سنگین کور لاغر چاق نادان شلوغ ساکت گرسنه غمگین دلیر ترسو زرنگ تنبل نیکو خوبی بدی پاکی
قرمز نارنجی بنفش صورتی خاکستری ارغوانی سبزه
معلم پزشک دکتر نجار کشاورز راننده نانوا قصاب خیاط نقاش خلبان ملوان پلیس داور آرایشگر
شغال زرافه گورخر الاغ غاز شاهین مارمولک قورباغه نهنگ کوسه دلفین خرچنگ میگو مگس مورچه عنکبوت حلزون
مژه گلو آرنج مچ ناخن شکم پاشنه
تپه رعد سبزه دریچه
پتو لحاف ملافه قابلمه یخچال اجاق کمد قفسه لامپ مبل
دقیقه هفته عصر چهل پنجاه شصت هفتاد هشتاد نود میلیون سه شش
مرگ ننگ تلاش شکست باخت هدف فرهنگ سنت رسوم
دوغ کشک سوپ کباب چلو خورش سالاد مربا ترشی زعفران دارچین زنجبیل نعنا جعفری شوید زردآلو خربزه طالبی پرتقال موز کیوی
نسرین شقایق یاسمین سوسن لادن میخک اطلسی ختمی
سرو بید چنار کاج نارون افرا بلوط شمشاد صنوبر
درنا کلاغ سار هدهد کبک قرقاول طاووس شترمرغ
تار سه نی دف تنبک کمانچه سنتور
کرمان شیراز تبریز اصفهان یزد کاشان گیلان
بام شام دام کام نام رام جام خام وام گام سام
بار دار کار یار زار سار تار نار خار مار غار
بند چند رند قند کند فند سند گند
سود بود زود دود رود کود
شیر سیر دیر تیر زیر پیر میر گیر
مست دست پست شست هست
راه ماه گاه چاه کاه شاه
برگ مرگ ترگ
سرمست سرکش سرنوشت سرانجام سرگذشت سربلند سرافراز
دستان دستبند دستمال
باران بارش بارون
نوشیدن نوشابه
سینما تئاتر موزه کتابفروشي
مهمانی جشنواره
آشیانه آسمانی آفتابی
تابنده تابیدن
پروین ناهید بهرام کیوان
سرشار شاداب شادمان شادمانی
رنگارنگ رنگرز
نامدار نامی نامور
دیدنی شنیدنی
مسیر مسافت
`;

const VALID='اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی';
const LI={};[...VALID].forEach((c,i)=>LI[c]=i);
const norm=w=>w.replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ً-ْـ‌]/g,'').replace(/[أإ]/g,'ا').replace(/[ۀة]/g,'ه');
const DICT=[...new Set(RAW.split(/\s+/).map(norm).filter(w=>w.length>=2&&w.length<=8&&[...w].every(c=>c in LI)))];
const DSET=new Set(DICT);
const DV=DICT.map(w=>{const a=new Uint8Array(VALID.length);for(const c of w)a[LI[c]]++;return a;});
const DP=DV.map(a=>{const p=[];a.forEach((v,i)=>{if(v)p.push(i,v)});return p;});
function fits(j,bc){const p=DP[j];for(let k=0;k<p.length;k+=2)if(p[k+1]>bc[p[k]])return false;return true;}
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function shuf(arr,r){for(let i=arr.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}

const LV=1000;
const MODES=[
 {id:'easy',name:'آسان',icon:'🌱',desc:'کلمات کوتاه، شروع آرام',lens:[3,4],minLen:2,words:[3,5],reward:5,color:'#4ade80'},
 {id:'normal',name:'متوسط',icon:'🔥',desc:'چهار و پنج حرفی‌ها',lens:[4,5],minLen:2,words:[4,7],reward:10,color:'#38bdf8'},
 {id:'hard',name:'سخت',icon:'⚡',desc:'حروف بیشتر، جدول بزرگ‌تر',lens:[5,6],minLen:3,words:[5,8],reward:15,color:'#fb923c'},
 {id:'master',name:'استاد',icon:'👑',desc:'فقط برای حرفه‌ای‌ها',lens:[6,7],minLen:3,words:[6,10],reward:20,color:'#f472b6'}
];
function getPool(mi){const m=MODES[mi];if(m._p)return m._p;
 const seen=new Set();const groups=m.lens.map(()=>[]);
 for(let i=0;i<DICT.length;i++){const w=DICT[i];const gi=m.lens.indexOf(w.length);if(gi<0)continue;
  const key=[...w].sort().join('');if(seen.has(key))continue;
  const bc=DV[i];const sub=[];
  for(let j=0;j<DICT.length;j++){const d=DICT[j];if(d.length<m.minLen||d.length>w.length)continue;if(fits(j,bc))sub.push(d);}
  if(sub.length>=m.words[0]){seen.add(key);groups[gi].push({base:w,sub});}}
 const r=rng32(9173+mi*31);groups.forEach(g=>shuf(g,r));
 const all=groups.flat();m._p=groups.map(g=>g.length>=6?g:all);return m._p;}

const MAXW=8,MAXH=10;
function layout(cands,want,r){
 const grid=new Map();const K=(a,b)=>a+','+b;const placed=[];
 let r0=0,r1=0,c0=0,c1=0;
 function check(w,r,c,v){const dr=v?1:0,dc=v?0:1;
  if(grid.has(K(r-dr,c-dc))||grid.has(K(r+dr*w.length,c+dc*w.length)))return -1;
  let inter=0;
  for(let k=0;k<w.length;k++){const rr=r+dr*k,cc=c+dc*k;const g=grid.get(K(rr,cc));
   if(g){if(g.ch!==w[k])return -1;if(v?g.v:g.h)return -1;inter++;}
   else if(v){if(grid.has(K(rr,cc-1))||grid.has(K(rr,cc+1)))return -1;}
   else{if(grid.has(K(rr-1,cc))||grid.has(K(rr+1,cc)))return -1;}}
  return inter;}
 function put(w,r,c,v){const cells=[];for(let k=0;k<w.length;k++){const rr=r+(v?k:0),cc=c+(v?0:k);const key=K(rr,cc);const g=grid.get(key)||{ch:w[k],h:false,v:false};if(v)g.v=true;else g.h=true;grid.set(key,g);cells.push([rr,cc]);}
  r0=Math.min(r0,r);c0=Math.min(c0,c);r1=Math.max(r1,r+(v?w.length-1:0));c1=Math.max(c1,c+(v?0:w.length-1));placed.push({w,cells,v});}
 put(cands[0],0,0,false);
 for(let i=1;i<cands.length&&placed.length<want;i++){const w=cands[i];let best=null;
  for(const [key,g] of grid){const [gr,gc]=key.split(',').map(Number);
   for(let j=0;j<w.length;j++){if(w[j]!==g.ch)continue;
    for(const v of [false,true]){if(v?g.v:g.h)continue;
     const sr=v?gr-j:gr,sc=v?gc:gc-j;const inter=check(w,sr,sc,v);if(inter<1)continue;
     const nr0=Math.min(r0,sr),nr1=Math.max(r1,sr+(v?w.length-1:0)),nc0=Math.min(c0,sc),nc1=Math.max(c1,sc+(v?0:w.length-1));
     const H=nr1-nr0+1,W=nc1-nc0+1;if(W>MAXW||H>MAXH)continue;
     const s=H*W+Math.abs(W-H*0.9)*2-inter*4+r()*2;
     if(!best||s<best.s)best={s,sr,sc,v};}}}
  if(best)put(w,best.sr,best.sc,best.v);}
 const words=placed.map(p=>({w:p.w,v:p.v,cells:p.cells.map(([a,b])=>[a-r0,b-c0])}));
 const cells={};for(const [key,g] of grid){const [a,b]=key.split(',').map(Number);cells[(a-r0)+','+(b-c0)]=g.ch;}
 return {rows:r1-r0+1,cols:c1-c0+1,words,cells};}

function buildLevel(mi,n){const m=MODES[mi];const groups=getPool(mi);const G=groups.length;
 const p=n/LV;const gi=Math.min(G-1,Math.floor(n*G/LV));const g=groups[gi];
 const gStart=Math.ceil(gi*LV/G);const local=n-gStart;
 const e=g[local%g.length];
 const r=rng32(1000003*(mi+1)+n*7919+13);
 const want=Math.min(e.sub.length,Math.round(m.words[0]+(m.words[1]-m.words[0])*p+r()*0.9));
 const others=e.sub.filter(w=>w!==e.base).map(w=>({w,k:w.length+r()*1.8})).sort((a,b)=>b.k-a.k).map(o=>o.w);
 let lay=null;
 for(let t=0;t<6;t++){const l=layout([e.base,...(t?shuf(others.slice(),r):others)],want,r);if(!lay||l.words.length>lay.words.length)lay=l;if(lay.words.length>=want)break;}
 const letters=shuf([...e.base],r);let guard=0;while(letters.join('')===e.base&&guard++<6)shuf(letters,r);
 lay.words.sort((a,b)=>a.w.length-b.w.length);
 return Object.assign({mi,n,base:e.base,letters},lay);}

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fa=n=>Number(n).toLocaleString('fa-IR');
const KEY='shapour_save_v1';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
let S=Object.assign({coins:200,prog:[0,0,0,0],cur:{},jar:0,theme:'dawn',owned:['dawn','night'],spin:'',sound:true,vib:true,vip:false,bought:[],tut:false,last:0},load());
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

let AC=null;
function tone(f,d=.12,type='sine',vol=.14,delay=0){if(!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime+delay;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.03);}catch(e){}}
const SCALE=[523,587,659,784,880,1047,1175,1319,1568];
const sfx={tick:i=>tone(SCALE[Math.min(i,8)],.12,'triangle',.12),
 ok:()=>[659,784,1047,1319].forEach((f,i)=>tone(f,.18,'triangle',.13,i*.07)),
 bad:()=>{tone(220,.18,'sawtooth',.06);tone(180,.22,'sawtooth',.05,.08)},
 dup:()=>tone(400,.15,'square',.05),
 coin:()=>{tone(1319,.08,'square',.06);tone(1760,.18,'square',.06,.07)},
 bonus:()=>[880,1175,1568].forEach((f,i)=>tone(f,.15,'sine',.12,i*.06)),
 win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.25,'triangle',.13,i*.1)),
 pop:()=>tone(900,.08,'sine',.1)};
function vib(p){if(S.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}

const THEMES=[
 {id:'dawn',name:'سپیده‌دم',price:0,bg:'linear-gradient(180deg,#ff9a8b 0%,#ff6a88 35%,#8e54e9 75%,#4b2c83 100%)',a:'#ffd166',a2:'#ef476f',t:'#5a2a4a',scene:'mount',parts:'spark'},
 {id:'night',name:'شب کویر',price:0,bg:'radial-gradient(ellipse at 70% 10%,#3b4a8a 0%,#1a1f4a 45%,#0b0d24 100%)',a:'#ffd36e',a2:'#7aa2ff',t:'#1d2350',scene:'dunes',parts:'stars'},
 {id:'garden',name:'باغ ایرانی',price:300,bg:'linear-gradient(180deg,#b8f0d8 0%,#3fae8f 45%,#145a4a 100%)',a:'#ffe08a',a2:'#ff8fab',t:'#0f4a3b',scene:'cypress',parts:'petals'},
 {id:'turq',name:'کاشی فیروزه',price:500,bg:'linear-gradient(160deg,#36d1dc 0%,#1a8fb0 50%,#0d4d74 100%)',a:'#ffd166',a2:'#ff7b54',t:'#0d3e5c',scene:'dome',parts:'bubbles'},
 {id:'galaxy',name:'کهکشان',price:800,bg:'radial-gradient(circle at 20% 20%,rgba(255,110,199,.7) 0%,transparent 40%),radial-gradient(circle at 85% 65%,rgba(91,124,250,.7) 0%,transparent 45%),linear-gradient(180deg,#140726,#2b0b4a 60%,#090313)',a:'#ffe66d',a2:'#ff6ec7',t:'#2b0b4a',scene:'planet',parts:'stars'},
 {id:'yalda',name:'شب یلدا',price:1000,bg:'linear-gradient(180deg,#4a0818 0%,#9b1b30 50%,#2a0510 100%)',a:'#ffcf6b',a2:'#ff4d6d',t:'#6a0f24',scene:'arch',parts:'petals'},
 {id:'royal',name:'طلایی شاهانه',price:-1,bg:'radial-gradient(ellipse at 50% 0%,#5a4210 0%,#2a1e06 55%,#0e0a03 100%)',a:'#f7c948',a2:'#fff1b8',t:'#3a2a0a',scene:'arch',parts:'spark'}
];
const SCENES={
 mount:t=>`<defs><radialGradient id="sg"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffd166" stop-opacity=".85"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs><circle cx="200" cy="580" r="170" fill="url(#sg)" opacity=".65"/><circle cx="200" cy="580" r="52" fill="#ffe9a8"/><path d="M0 640L60 585L110 620L170 545L230 612L290 560L350 618L400 578V800H0Z" fill="#7b3f8c" opacity=".55"/><path d="M0 690L50 650L120 700L190 632L260 690L330 642L400 686V800H0Z" fill="#4b2466" opacity=".78"/><path d="M0 742Q100 700 200 736T400 730V800H0Z" fill="#2c1440" opacity=".92"/>`,
 dunes:t=>`<defs><mask id="cm"><rect width="400" height="800" fill="#fff"/><circle cx="328" cy="106" r="34" fill="#000"/></mask></defs><circle cx="310" cy="120" r="38" fill="#fff3c4" mask="url(#cm)" opacity=".95"/><path d="M0 680Q90 620 190 670T400 650V800H0Z" fill="#2a2a62" opacity=".8"/><path d="M0 720Q120 680 230 720T400 705V800H0Z" fill="#1b1a45"/><path d="M0 770Q150 740 400 765V800H0Z" fill="#100f2e"/><path d="M300 690l6-40 6 40M296 670h20" stroke="#100f2e" stroke-width="5" fill="none"/>`,
 cypress:t=>{let s='<rect x="0" y="735" width="400" height="65" fill="#0d4038" opacity=".9"/><rect x="40" y="742" width="320" height="14" rx="7" fill="#9be7f5" opacity=".55"/>';[30,90,150,250,310,370].forEach((x,i)=>{const h=90+(i%3)*25;s+=`<ellipse cx="${x}" cy="${735-h}" rx="${13+(i%2)*3}" ry="${h}" fill="#0c4a3c"/><ellipse cx="${x-4}" cy="${735-h-10}" rx="5" ry="${h*.7}" fill="#1b6b54" opacity=".6"/>`});s+='<path d="M170 735V640Q170 600 200 585Q230 600 230 640V735" fill="#0a3a30" stroke="#ffe08a" stroke-width="2" opacity=".9"/>';return s;},
 dome:t=>`<g fill="#0a3550" opacity=".78"><path d="M110 800V650Q110 560 200 540Q290 560 290 650V800Z"/><rect x="190" y="505" width="20" height="40" rx="6"/><circle cx="200" cy="500" r="9"/><rect x="50" y="560" width="26" height="240" rx="6"/><rect x="324" y="560" width="26" height="240" rx="6"/><path d="M45 565L63 515L81 565Z"/><path d="M319 565L337 515L355 565Z"/></g><path d="M110 660Q110 570 200 552Q290 570 290 660" stroke="#ffd166" stroke-width="3" fill="none" stroke-dasharray="6 6" opacity=".7"/>`,
 planet:t=>`<defs><radialGradient id="pg" cx=".35" cy=".35"><stop offset="0" stop-color="#ffd1f0"/><stop offset=".6" stop-color="#b65cff"/><stop offset="1" stop-color="#4a1580"/></radialGradient></defs><circle cx="90" cy="150" r="48" fill="url(#pg)"/><ellipse cx="90" cy="150" rx="84" ry="16" fill="none" stroke="#ffe66d" stroke-width="3" opacity=".7" transform="rotate(-18 90 150)"/><circle cx="330" cy="260" r="10" fill="#9ad0ff" opacity=".8"/>`,
 arch:t=>{let s='';for(let i=0;i<5;i++){const x=i*84-10;s+=`<path d="M${x} 800V690Q${x} 640 ${x+37} 620Q${x+74} 640 ${x+74} 690V800" fill="rgba(0,0,0,.25)" stroke="${t.a}" stroke-width="2.5" opacity=".75"/>`}return s+`<rect x="0" y="790" width="400" height="10" fill="${t.a}" opacity=".5"/>`;}
};
function applyTheme(){const t=THEMES.find(x=>x.id===S.theme)||THEMES[0];const R=document.documentElement.style;
 R.setProperty('--accent',t.a);R.setProperty('--accent2',t.a2);R.setProperty('--cellT',t.t);
 $('#bg').style.background=t.bg;$('#scene').innerHTML=`<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice">${SCENES[t.scene](t)}</svg>`;
 partMode=t.parts;initParts();const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t.t;}
(function(){const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><g fill='none' stroke='white' stroke-width='1.3'><rect x='20' y='20' width='24' height='24'/><rect x='20' y='20' width='24' height='24' transform='rotate(45 32 32)'/><circle cx='32' cy='32' r='5'/><path d='M0 0L14 14M64 0L50 14M0 64L14 50M64 64L50 50'/></g></svg>`;$('#pattern').style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;})();

const pc=$('#parts'),px=pc.getContext('2d');let partMode='spark',P=[],PW=0,PH=0;
function sizeCanvas(c){const d=Math.min(devicePixelRatio||1,2);c.width=innerWidth*d;c.height=innerHeight*d;c.getContext('2d').setTransform(d,0,0,d,0,0);}
function initParts(){sizeCanvas(pc);PW=innerWidth;PH=innerHeight;P=[];const n=partMode==='stars'?90:partMode==='petals'?26:40;
 for(let i=0;i<n;i++)P.push({x:Math.random()*PW,y:Math.random()*PH,s:Math.random(),p:Math.random()*6.28,v:.2+Math.random()*.6,r:Math.random()*6.28});}
function drawParts(){px.clearRect(0,0,PW,PH);const t=performance.now()/1000;
 for(const q of P){
  if(partMode==='stars'){const a=.3+.7*Math.abs(Math.sin(t*q.v*2+q.p));px.fillStyle=`rgba(255,255,240,${a})`;px.beginPath();px.arc(q.x,q.y*.75,.6+q.s*1.6,0,6.28);px.fill();}
  else if(partMode==='spark'){q.y-=q.v*.5;q.x+=Math.sin(t+q.p)*.2;if(q.y<-10){q.y=PH+10;q.x=Math.random()*PW}const a=.25+.5*Math.abs(Math.sin(t*2+q.p));px.fillStyle=`rgba(255,240,190,${a})`;px.beginPath();px.arc(q.x,q.y,1+q.s*2.2,0,6.28);px.fill();}
  else if(partMode==='petals'){q.y+=q.v*.8;q.x+=Math.sin(t*.8+q.p)*.6;q.r+=.01*q.v;if(q.y>PH+20){q.y=-20;q.x=Math.random()*PW}px.save();px.translate(q.x,q.y);px.rotate(q.r);px.fillStyle=`rgba(255,${150+q.s*60|0},${180+q.s*40|0},.75)`;px.beginPath();px.ellipse(0,0,5+q.s*4,2.5+q.s*2,0,0,6.28);px.fill();px.restore();}
  else if(partMode==='bubbles'){q.y-=q.v*.6;q.x+=Math.sin(t+q.p)*.3;if(q.y<-20){q.y=PH+20;q.x=Math.random()*PW}px.strokeStyle='rgba(255,255,255,.35)';px.lineWidth=1.2;px.beginPath();px.arc(q.x,q.y,3+q.s*8,0,6.28);px.stroke();}
 }
 requestAnimationFrame(drawParts);}

const fx=$('#fx'),fxc=fx.getContext('2d');let C=[],fxOn=false;
function confetti(){sizeCanvas(fx);const cols=['#ffd166','#ef476f','#06d6a0','#118ab2','#ffffff','#b98cff'];for(let i=0;i<160;i++)C.push({x:innerWidth/2,y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-Math.random()*15-4,g:.32,s:4+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length],l:130+Math.random()*60});if(!fxOn){fxOn=true;fxLoop();}}
function fxLoop(){fxc.clearRect(0,0,innerWidth,innerHeight);C=C.filter(p=>p.l-->0);for(const p of C){p.vy+=p.g;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;fxc.save();fxc.translate(p.x,p.y);fxc.rotate(p.r);fxc.fillStyle=p.c;fxc.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);fxc.restore();}if(C.length)requestAnimationFrame(fxLoop);else{fxOn=false;fxc.clearRect(0,0,innerWidth,innerHeight);}}

function show(id){$$('.screen').forEach(s=>s.classList.toggle('on',s.id===id));if(id==='home')renderHome();if(id==='game')requestAnimationFrame(()=>{sizeGrid();renderWheel();});}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),1900);}
function setCoins(d){if(d){S.coins+=d;save();}$$('.coinv').forEach(e=>{e.textContent=fa(S.coins);if(d){e.parentNode.classList.remove('bump');void e.offsetWidth;e.parentNode.classList.add('bump');}});}
function spend(c){if(S.coins<c){toast('سکه کافی نیست 🪙');sfx.bad();setTimeout(()=>openModal('store'),500);return false;}setCoins(-c);return true;}
const today=()=>new Date().toISOString().slice(0,10);

const PLACES=['کوچه‌باغ','تخت جمشید','پاسارگاد','نقش جهان','باغ ارم','دماوند','کویر لوت','دریای خزر','قلعه الموت','کاخ گلستان','چهل‌ستون','سی‌وسه‌پل','بیستون','کندوان','ماسوله','جزیره هرمز','باغ فین','ارگ بم','گنبد کاووس','شوش','آبشار شوی','دشت لار','جنگل ابر','قشم','کلات','سرو ابرکوه','تنگه رغز','دریاچه گهر','باغ شازده','میمند'];
const chName=(mi,c)=>PLACES[(c+mi*7)%PLACES.length]+(c>=PLACES.length?' '+fa(Math.floor(c/PLACES.length)+1):'');

function renderHome(){setCoins();
 $('#modes').innerHTML=MODES.map((m,i)=>{const p=S.prog[i];return `<button class="mode" style="--mc:${m.color}" data-mode="${i}"><div class="mi">${m.icon}</div><b>${m.name}</b><small>${m.desc}</small><div class="bar"><span style="width:${p/LV*100}%"></span></div><em>${fa(p)} از ${fa(LV)}</em></button>`}).join('');
 const mi=S.last;$('#playSub').textContent=`${MODES[mi].name} · مرحله ${fa(Math.min(S.prog[mi]+1,LV))}`;
 $('#spinDot').style.display=S.spin===today()?'none':'block';}
$('#modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b){sfx.pop();openMode(+b.dataset.mode);}});
$('#btnPlay').onclick=()=>{sfx.pop();play(S.last,Math.min(S.prog[S.last],LV-1));};

let chMode=0,openCh=-1;
function openMode(mi){chMode=mi;S.last=mi;save();openCh=Math.floor(Math.min(S.prog[mi],LV-1)/20);renderCh();show('chapters');
 setTimeout(()=>{const el=$('#ch'+openCh);if(el)el.scrollIntoView({block:'center',behavior:'smooth'});},60);}
function renderCh(){const m=MODES[chMode],p=S.prog[chMode];$('#chTitle').textContent=`${m.icon} ${m.name}`;
 let h=`<button class="cont" data-lv="${Math.min(p,LV-1)}">${p>=LV?'🏆 همه مراحل تمام شد!':'▶ ادامه از مرحله '+fa(p+1)}</button>`;
 for(let c=0;c<LV/20;c++){const s=c*20,lock=s>p,done=Math.max(0,Math.min(20,p-s));
  h+=`<div class="ch ${lock?'lock':''}" id="ch${c}"><button class="chh" data-ch="${c}" ${lock?'disabled':''}><span class="n">${fa(c+1)}</span><span><b>${chName(chMode,c)}</b><small>مراحل ${fa(s+1)} تا ${fa(s+20)}</small></span><span class="st">${lock?'🔒':done===20?'✅':fa(done)+'/۲۰'}</span></button>`;
  if(c===openCh&&!lock){h+='<div class="lv">';for(let i=s;i<s+20;i++)h+=`<button data-lv="${i}" class="${i<p?'done':i===p?'now':''}" ${i>p?'disabled':''}>${fa(i+1)}</button>`;h+='</div>';}
  h+='</div>';}
 $('#chList').innerHTML=h;}
$('#chList').addEventListener('click',e=>{const l=e.target.closest('[data-lv]');if(l){sfx.pop();play(chMode,+l.dataset.lv);return;}
 const c=e.target.closest('[data-ch]');if(c){sfx.pop();openCh=openCh===+c.dataset.ch?-1:+c.dataset.ch;renderCh();}});

let L=null,G=null,sel=[],drag=false,ptr=null,WC=[],WD=0,pick=false;
function play(mi,n){if(n>S.prog[mi])return;closeModal();L=buildLevel(mi,n);const c=S.cur[mi];const same=c&&c.n===n;
 G={rev:new Set(same?c.rev:[]),bonus:same?c.bonus.slice():[]};S.last=mi;save();setPick(false);
 $('#gLvl').textContent=`مرحله ${fa(n+1)}`;$('#gCh').textContent=`${MODES[mi].icon} ${MODES[mi].name} · ${chName(mi,Math.floor(n/20))}`;
 renderGrid();show('game');updJar();if(!S.tut){S.tut=true;save();setTimeout(()=>openModal('help'),400);}}
function persist(){S.cur[L.mi]={n:L.n,rev:[...G.rev],bonus:G.bonus};save();}
function renderGrid(){const g=$('#grid');g.style.gridTemplateColumns=`repeat(${L.cols},var(--cs))`;g.style.gridTemplateRows=`repeat(${L.rows},var(--cs))`;
 g.innerHTML=Object.keys(L.cells).map(k=>{const [r,c]=k.split(',').map(Number);return `<div class="cell ${G.rev.has(k)?'on':''}" data-k="${k}" style="grid-row:${r+1};grid-column:${c+1}">${L.cells[k]}</div>`}).join('');}
function sizeGrid(){if(!L)return;const b=$('#board');const W=b.clientWidth-12,H=b.clientHeight-12;const raw=Math.min(W/L.cols,H/L.rows);const gap=Math.max(3,Math.round(raw*.09));
 const cs=Math.max(18,Math.floor(Math.min((W-gap*(L.cols-1))/L.cols,(H-gap*(L.rows-1))/L.rows,60)));const g=$('#grid');g.style.setProperty('--cs',cs+'px');g.style.setProperty('--gap',gap+'px');}
function renderWheel(){if(!L)return;const w=$('#wheel');w.querySelectorAll('.wl').forEach(e=>e.remove());const size=w.clientWidth;const n=L.letters.length;
 WD=size*(n<=3?.3:n<=4?.27:n<=5?.25:n<=6?.23:.21);const R=size/2-WD/2-size*.06;WC=[];
 L.letters.forEach((ch,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;const x=size/2+R*Math.cos(a),y=size/2+R*Math.sin(a);WC.push([x,y]);
  const d=document.createElement('div');d.className='wl';d.textContent=ch;Object.assign(d.style,{width:WD+'px',height:WD+'px',left:(x-WD/2)+'px',top:(y-WD/2)+'px',fontSize:(WD*.55)+'px'});w.appendChild(d);});
 const pl=$('#pl');pl.setAttribute('stroke-width',Math.max(6,WD*.16));pl.setAttribute('stroke',getComputedStyle(document.documentElement).getPropertyValue('--accent'));pl.setAttribute('opacity','.9');}
function local(e){const r=$('#wheel').getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
function hitIdx(p){for(let i=0;i<WC.length;i++){const dx=p[0]-WC[i][0],dy=p[1]-WC[i][1];if(dx*dx+dy*dy<(WD*.58)**2)return i;}return -1;}
function upd(){const ls=$$('.wl');ls.forEach((e,i)=>e.classList.toggle('sel',sel.includes(i)));
 const pts=sel.map(i=>WC[i]);if(drag&&ptr&&pts.length)pts.push(ptr);$('#pl').setAttribute('points',pts.map(p=>p.join(',')).join(' '));
 const pv=$('#preview');pv.className='';pv.firstElementChild.textContent=sel.map(i=>L.letters[i]).join('');}
const wheel=$('#wheel');
wheel.addEventListener('pointerdown',e=>{if(!L)return;const p=local(e);const i=hitIdx(p);if(i<0)return;e.preventDefault();drag=true;sel=[i];ptr=p;try{wheel.setPointerCapture(e.pointerId)}catch(_){}sfx.tick(0);vib(8);upd();});
wheel.addEventListener('pointermove',e=>{if(!drag)return;ptr=local(e);const i=hitIdx(ptr);
 if(i>=0){if(!sel.includes(i)){sel.push(i);sfx.tick(sel.length-1);vib(8);}else if(sel.length>1&&sel[sel.length-2]===i){sel.pop();sfx.tick(sel.length-1);}}upd();});
const endDrag=()=>{if(!drag)return;drag=false;submit();};
wheel.addEventListener('pointerup',endDrag);wheel.addEventListener('pointercancel',endDrag);
function flash(cls,txt){const pv=$('#preview');if(txt!=null)pv.firstElementChild.textContent=txt;pv.className='';void pv.offsetWidth;pv.className=cls;clearTimeout(flash.t);flash.t=setTimeout(()=>{pv.className='';pv.firstElementChild.textContent='';},750);}
const wordDone=w=>w.cells.every(([r,c])=>G.rev.has(r+','+c));
function submit(){const w=sel.map(i=>L.letters[i]).join('');sel=[];ptr=null;upd();$('#preview').firstElementChild.textContent=w;
 if(w.length<2){flash('',w);return;}
 const tw=L.words.find(x=>x.w===w);
 if(tw){if(wordDone(tw)){flash('dup');sfx.dup();toast('این کلمه را قبلاً پیدا کردی');}else{flash('ok');sfx.ok();vib(30);revealCells(tw.cells,true);}return;}
 if(DSET.has(w)&&w.length>=MODES[L.mi].minLen){if(G.bonus.includes(w)){flash('dup');sfx.dup();toast('کلمه اضافه تکراری');return;}
  G.bonus.push(w);flash('bonus');sfx.bonus();S.jar++;let msg=`کلمه اضافه! ${fa(S.jar)}/۱۰`;
  if(S.jar>=10){S.jar=0;setCoins(30);msg='صندوقچه پر شد! +۳۰ سکه 🎉';sfx.coin();}
  toast(msg);updJar();persist();return;}
 flash('bad');sfx.bad();vib([20,40,20]);}
function revealCells(cells,anim){let d=0;cells.forEach(([r,c])=>{const k=r+','+c;const el=$(`.cell[data-k="${k}"]`);if(!G.rev.has(k)){G.rev.add(k);setTimeout(()=>{el.classList.add('on');},d);d+=anim?70:0;}else if(anim&&el){setTimeout(()=>{el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')},d);d+=70;}});
 persist();if(Object.keys(L.cells).every(k=>G.rev.has(k)))setTimeout(win,d+450);}
function updJar(){$('#jarN').textContent=`${fa(S.jar)}/۱۰`;$('#jarFill').style.height=(S.jar*10)+'%';}
$('#bShuffle').onclick=()=>{if(!L)return;sfx.pop();const r=Math.random;let tries=0;const old=L.letters.join('');do{shuf(L.letters,r)}while(L.letters.join('')===old&&tries++<8);wheel.classList.remove('spin');void wheel.offsetWidth;wheel.classList.add('spin');setTimeout(renderWheel,250);};
$('#bJar').onclick=()=>{openModal('bonus')};
$('#bHint').onclick=()=>{if(!L||pick)return;const todo=L.words.filter(w=>!wordDone(w));if(!todo.length)return;if(!spend(30))return;sfx.coin();
 const w=todo[0];const c=w.cells.find(([r,c])=>!G.rev.has(r+','+c));revealCells([c],true);};
$('#bWord').onclick=()=>{if(!L||pick)return;const todo=L.words.filter(w=>!wordDone(w));if(!todo.length)return;if(!spend(90))return;sfx.ok();
 revealCells(todo[Math.floor(Math.random()*todo.length)].cells,true);};
$('#bPick').onclick=()=>{if(!L)return;if(pick){setPick(false);return;}if(S.coins<50){spend(50);return;}setPick(true);toast('روی یک خانه خالی بزن');};
function setPick(on){pick=on;$('#board').classList.toggle('pickmode',on);$('#bPick').classList.toggle('act',on);}
$('#grid').addEventListener('click',e=>{if(!pick)return;const c=e.target.closest('.cell');if(!c||c.classList.contains('on'))return;if(!spend(50))return;setPick(false);sfx.coin();const [r,cc]=c.dataset.k.split(',').map(Number);revealCells([[r,cc]],true);});
$('#gBack').onclick=()=>{sfx.pop();setPick(false);openMode(L?L.mi:S.last);};

function win(){if(!$('#game').classList.contains('on'))return;const m=MODES[L.mi];const first=L.n===S.prog[L.mi];let gain=0,chBonus=0;
 if(first){S.prog[L.mi]=L.n+1;gain=m.reward*(S.vip?2:1);if((L.n+1)%20===0){chBonus=50;}}
 delete S.cur[L.mi];save();sfx.win();vib([40,60,40]);confetti();
 openModal('win',{gain,chBonus,first});if(gain+chBonus)setTimeout(()=>{setCoins(gain+chBonus);sfx.coin();},600);}

const PACKS=[
 {id:'starter',sku:'coin_1500',name:'بسته شروع',coins:1500,price:49000,icon:'🎁',tag:'فقط یک‌بار · ۵۰٪ تخفیف',once:true,hot:true},
 {id:'c300',sku:'coin_300',name:'مشت سکه',coins:300,price:29000,icon:'🪙'},
 {id:'c900',sku:'coin_900',name:'کیسه سکه',coins:900,price:69000,icon:'💰',tag:'+۱۰٪ هدیه'},
 {id:'c2400',sku:'coin_2400',name:'صندوقچه',coins:2400,price:149000,icon:'🧰',tag:'پرفروش',hot:true},
 {id:'c6500',sku:'coin_6500',name:'گنجینه شاپور',coins:6500,price:299000,icon:'💎',tag:'بهترین ارزش'},
 {id:'c16000',sku:'coin_16000',name:'خزانه شاهی',coins:16000,price:599000,icon:'👑',tag:'+۳۳٪ هدیه'},
 {id:'vip',sku:'Premium',name:'اشتراک طلایی',coins:1000,price:199000,icon:'⭐',tag:'سکه مراحل ×۲ + تم طلایی',once:true,vip:true}
];

/* پل ارتباطی خرید با کد اندروید مایکت (MyketBridge) */
const IAP={
 purchase(sku){
  return new Promise(res=>{
   if(!window.MyketBridge || typeof window.MyketBridge.buySku !== 'function'){
    res({ok:false,msg:'پرداخت مایکت فقط در اپلیکیشن اندروید فعال است.'});
    return;
   }
   window._onMyketPurchaseDone = function(ok, msg){
    delete window._onMyketPurchaseDone;
    res({ok:Boolean(ok), sku, msg:msg||''});
   };
   window.MyketBridge.buySku(sku);
  });
 }
};
function grant(p){setCoins(p.coins);if(p.once&&!S.bought.includes(p.id))S.bought.push(p.id);if(p.vip){S.vip=true;if(!S.owned.includes('royal'))S.owned.push('royal');}save();sfx.coin();confetti();}

const PRIZES=[20,50,30,100,25,200,40,75];
const SEGC=['#ef476f','#ffd166','#06d6a0','#118ab2','#8e54e9','#ff9f1c','#2ec4b6','#ff6b9d'];
function openModal(name,data={}){const sh=$('#sheet');let h='';const x='<button class="x" data-close>✕</button>';
 if(name==='store'){h=x+'<h3>🛒 فروشگاه سکه</h3><div class="packs">'+PACKS.map(p=>{const own=p.once&&S.bought.includes(p.id);return `<button class="pack ${p.hot?'hot':''} ${own?'owned':''}" data-buy="${p.id}">${p.tag?`<span class="tag">${p.tag}</span>`:''}<span class="ic">${p.icon}</span><span><b>${p.name}</b><small><span class="coin" style="width:16px;height:16px"></span>${fa(p.coins)} سکه</small></span><span class="pr">${own?'خریداری شد':fa(p.price)+' تومان'}</span></button>`}).join('')+'</div><p class="note">قیمت‌ها به تومان است.<br>پرداخت از طریق سرویس درون‌برنامه‌ای مایکت انجام می‌شود.</p>';}
 else if(name==='buy'){const p=PACKS.find(q=>q.id===data.id);h=`<h3>${p.icon} ${p.name}</h3><p style="text-align:center;line-height:2">${fa(p.coins)} سکه${p.vip?' + سکه دو برابر در هر مرحله + تم طلایی شاهانه':''}<br><b style="font-size:22px">${fa(p.price)} تومان</b></p><button class="btn green" id="doBuy">پرداخت با مایکت</button><button class="btn ghost" data-open="store">انصراف</button>`; }
 else if(name==='spin'){const can=S.spin!==today();const cg=PRIZES.map((_,i)=>`${SEGC[i]} ${i*45}deg ${(i+1)*45}deg`).join(',');
  h=x+`<h3>🎡 گردونه شانس روزانه</h3><div class="spinbox"><div class="spinw" id="spw" style="background:conic-gradient(${cg})">${PRIZES.map((p,i)=>`<span style="transform:rotate(${i*45+22.5}deg) translateY(-95px)">${fa(p)}</span>`).join('')}</div><div class="hub">ش</div></div><button class="btn" id="doSpin" ${can?'':'disabled'}>${can?'بچرخون!':'فردا دوباره بیا ⏳'}</button>`;}
 else if(name==='themes'){h=x+'<h3>🎨 تم‌ها و پس‌زمینه‌ها</h3><div class="themes">'+THEMES.map(t=>{const own=S.owned.includes(t.id);const lbl=S.theme===t.id?'✔ فعال':own?'انتخاب':t.price<0?'⭐ ویژه اشتراک طلایی':`🪙 ${fa(t.price)}`;return `<button class="th ${S.theme===t.id?'cur':''}" data-theme="${t.id}" style="--a:${t.a}"><div class="pv" style="background:${t.bg}"><i></i><i></i></div><b>${t.name}</b><small>${lbl}</small></button>`}).join('')+'</div>';}
 else if(name==='help'){h=x+`<h3>❓ چطور بازی کنم؟</h3><div class="help"><p>👆 انگشتت را روی حروف دایره بکش تا کلمه بسازی؛ کلمه‌های درست داخل جدول می‌نشینند.</p><p>📜 کلمه‌های درستی که در جدول نیستند «کلمه اضافه»اند؛ هر ۱۰ تا = ۳۰ سکه.</p><p>💡 یک حرف (۳۰) · 🔍 حرف دلخواه (۵۰) · ✨ یک کلمه کامل (۹۰) · 🔀 جابجایی حروف (رایگان)</p><p>🏅 چهار درجه سختی، هر کدام ۱۰۰۰ مرحله؛ پایان هر فصل ۲۰ مرحله‌ای = ۵۰ سکه جایزه.</p><p>🎡 هر روز گردونه شانس را بچرخان!</p></div><button class="btn" data-close>بزن بریم!</button>`;}
 else if(name==='settings'){h=x+`<h3>⚙️ تنظیمات</h3><div class="row">صدا<button class="sw ${S.sound?'on':''}" data-tg="sound"></button></div><div class="row">لرزش<button class="sw ${S.vib?'on':''}" data-tg="vib"></button></div><div class="row">مراحل حل‌شده<span>${fa(S.prog.reduce((a,b)=>a+b,0))} از ${fa(LV*4)}</span></div><button class="btn ghost" id="reset">شروع دوباره بازی</button><p class="note">شاپور · نسخه ۱٫۰</p>`;}
 else if(name==='bonus'){h=x+`<h3>📜 کلمات اضافه این مرحله</h3><div class="chips">${G&&G.bonus.length?G.bonus.map(w=>`<span class="b">${w}</span>`).join(''):'<span>هنوز کلمه اضافه‌ای پیدا نکردی</span>'}</div><p class="note">هر ۱۰ کلمه اضافه = ۳۰ سکه · پیشرفت: ${fa(S.jar)}/۱۰</p>`;}
 else if(name==='win'){const nx=L.n+1<LV;h=`<div class="win"><div class="big">🏆</div><h3>${['آفرین!','عالی بود!','فوق‌العاده!','باریکلا!','محشری!'][L.n%5]}</h3><div class="chips">${L.words.map(w=>`<span>${w.w}</span>`).join('')}${G.bonus.map(w=>`<span class="b">${w}</span>`).join('')}</div>${data.gain?`<div class="gain"><span class="coin"></span>+${fa(data.gain)}</div>`:'<p class="note">این مرحله را قبلاً حل کرده بودی</p>'}${data.chBonus?`<p>🎉 فصل «${chName(L.mi,Math.floor(L.n/20))}» تمام شد! +${fa(data.chBonus)} سکه</p>`:''}${nx?'<button class="btn" id="next">مرحله بعد ←</button>':'<p>🏆 تمام ۱۰۰۰ مرحله این درجه را تمام کردی!</p>'}<button class="btn ghost" data-go="home">خانه</button></div>`;}
 sh.innerHTML=h;$('#modal').classList.add('on');$('#modal').dataset.name=name;}
function closeModal(){$('#modal').classList.remove('on');}
$('#modal').addEventListener('click',e=>{
 if(e.target.id==='modal'&&$('#modal').dataset.name!=='win'){closeModal();return;}
 if(e.target.closest('[data-close]')){closeModal();return;}
 const b=e.target.closest('[data-buy]');if(b){sfx.pop();openModal('buy',{id:b.dataset.buy});return;}
 if(e.target.id==='doBuy'){
  const pack=$('#modal').dataset.name==='buy'&&PACKS.find(p=>$('#sheet h3').textContent.includes(p.name));
  if(!pack)return;
  const btn=e.target;btn.disabled=true;btn.textContent='در حال اتصال به مایکت…';
  IAP.purchase(pack.sku).then(r=>{
   btn.disabled=false;btn.textContent='پرداخت با مایکت';
   if(r.ok){
    grant(pack);
    toast(`+${fa(pack.coins)} سکه اضافه شد 🎉`);
    closeModal();
    if($('#home').classList.contains('on'))renderHome();
   }else{
    toast(r.msg||'پرداخت لغو شد یا انجام نشد.');
   }
  });
  return;
 }
 if(e.target.id==='doSpin'){doSpin(e.target);return;}
 const t=e.target.closest('[data-theme]');if(t){const th=THEMES.find(q=>q.id===t.dataset.theme);
  if(S.owned.includes(th.id)){S.theme=th.id;save();applyTheme();sfx.pop();openModal('themes');if(L)renderWheel();}
  else if(th.price<0){toast('با اشتراک طلایی باز می‌شود ⭐');openModal('store');}
  else if(spend(th.price)){S.owned.push(th.id);S.theme=th.id;save();applyTheme();sfx.coin();confetti();openModal('themes');if(L)renderWheel();}
  return;}
 const tg=e.target.closest('[data-tg]');if(tg){S[tg.dataset.tg]=!S[tg.dataset.tg];save();tg.classList.toggle('on');sfx.pop();return;}
 if(e.target.id==='reset'){if(e.target.dataset.sure){localStorage.removeItem(KEY);S=Object.assign({},S,{coins:200,prog:[0,0,0,0],cur:{},jar:0,bought:S.bought,vip:S.vip});save();closeModal();show('home');toast('بازی از اول شروع شد');}else{e.target.dataset.sure=1;e.target.textContent='مطمئنی؟ دوباره بزن';}return;}
 if(e.target.id==='next'){sfx.pop();play(L.mi,L.n+1);return;}
});
function doSpin(btn){if(S.spin===today())return;btn.disabled=true;const k=Math.floor(Math.random()*PRIZES.length);const deg=360*6-(k*45+22.5)+(Math.random()*20-10);
 $('#spw').style.transform=`rotate(${deg}deg)`;let tk=0;const iv=setInterval(()=>{sfx.tick(tk++%5)},140);
 setTimeout(()=>{clearInterval(iv);S.spin=today();save();setCoins(PRIZES[k]);sfx.win();confetti();btn.textContent=`+${fa(PRIZES[k])} سکه بردی! 🎉`;renderHome();},4300);}
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o&&!e.target.closest('#modal .pack')){if(!o.closest('#modal'))sfx.pop();openModal(o.dataset.open);return;}
 const g=e.target.closest('[data-go]');if(g){closeModal();setPick(false);show(g.dataset.go);}});

addEventListener('resize',()=>{initParts();if($('#game').classList.contains('on')){sizeGrid();renderWheel();}});

applyTheme();setCoins();renderHome();requestAnimationFrame(drawParts);
setTimeout(()=>{const l=$('#loader');l.style.opacity=0;setTimeout(()=>l.remove(),500);},700);

} // end boot

if (document.body) boot();
else document.addEventListener('DOMContentLoaded', boot);
})();
