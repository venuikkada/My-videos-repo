// Renders original UI mockups (HTML) into PNG textures used on 3D device screens.
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import * as mdi from "@mdi/js";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const font = (f) => `file://${root}/public/fonts/${f}`;
const ic = (name, size = 40, color = "currentColor") =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="display:inline-block;vertical-align:middle"><path fill="${color}" d="${mdi[name]}"/></svg>`;

const base = `
<style>
@font-face{font-family:P;src:url(${font("poppins-latin-500-normal.woff2")});font-weight:500}
@font-face{font-family:P;src:url(${font("poppins-latin-600-normal.woff2")});font-weight:600}
@font-face{font-family:P;src:url(${font("poppins-latin-700-normal.woff2")});font-weight:700}
@font-face{font-family:P;src:url(${font("poppins-latin-800-normal.woff2")});font-weight:800}
@font-face{font-family:M;src:url(${font("montserrat-latin-900-normal.woff2")});font-weight:900}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:P,sans-serif;font-weight:500;overflow:hidden}
.row{display:flex;align-items:center}
.status{height:70px;display:flex;justify-content:space-between;align-items:center;padding:0 48px;font-weight:600;font-size:30px}
</style>`;

const phoneStatus = (color = "#111") => `<div class="status" style="color:${color}"><span>9:41</span><span>${ic("mdiSignalCellular3", 30, color)} ${ic("mdiWifi", 30, color)} ${ic("mdiBattery80", 34, color)}</span></div>`;

const pages = {
  search: { w: 900, h: 1950, html: `
  <body style="background:#f4f5f8;width:900px;height:1950px">
  ${phoneStatus()}
  <div style="padding:30px 40px">
    <div class="row" style="background:#fff;border-radius:60px;height:120px;padding:0 40px;box-shadow:0 8px 30px rgba(0,0,0,.08);gap:24px;font-size:38px;color:#222">
      ${ic("mdiMagnify", 52, "#888")}<span>saree shop near me</span><span style="width:4px;height:52px;background:#ff5a1f;margin-left:-14px"></span>
    </div>
    <div class="row" style="gap:20px;margin:40px 0 30px;font-size:30px;font-weight:600">
      <span style="background:#1d1d27;color:#fff;padding:14px 34px;border-radius:40px">All</span>
      <span style="background:#fff;padding:14px 34px;border-radius:40px;color:#555">Maps</span>
      <span style="background:#fff;padding:14px 34px;border-radius:40px;color:#555">Shopping</span>
      <span style="background:#fff;padding:14px 34px;border-radius:40px;color:#555">Reviews</span>
    </div>
    <div style="font-size:30px;color:#777;margin:10px 6px 26px">Top results near you</div>
    ${[["Silk House", "4.8", "1.2 km", "#ffd8c2", "mdiStorefront"], ["Saree Point", "4.6", "2.0 km", "#d9e8ff", "mdiHanger"], ["Handloom Hub", "4.5", "2.7 km", "#dff5e3", "mdiTshirtCrew"]].map(([n, r, d, c, i]) => `
    <div class="row" style="background:#fff;border-radius:36px;padding:30px;gap:30px;margin-bottom:28px;box-shadow:0 6px 24px rgba(0,0,0,.06)">
      <div style="width:150px;height:150px;border-radius:28px;background:${c};display:flex;align-items:center;justify-content:center">${ic(i, 80, "#333")}</div>
      <div style="flex:1">
        <div style="font-size:40px;font-weight:700;color:#1a1a1a">${n}</div>
        <div style="font-size:30px;color:#e8a100;margin:6px 0">${"★".repeat(5)} <span style="color:#666">${r}</span></div>
        <div style="font-size:28px;color:#2a9d4b">Open now <span style="color:#888">· ${d}</span></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <span style="border:3px solid #ddd;border-radius:30px;padding:10px 26px;font-size:26px;color:#333">${ic("mdiWeb", 28, "#333")} Site</span>
        <span style="border:3px solid #ddd;border-radius:30px;padding:10px 26px;font-size:26px;color:#333">${ic("mdiPhone", 28, "#333")} Call</span>
      </div>
    </div>`).join("")}
    <div style="border:6px dashed #ff3b30;border-radius:36px;padding:40px;text-align:center;margin-top:10px;background:#fff5f4">
      <div style="font-size:44px;font-weight:800;color:#ff3b30">YOUR SHOP?</div>
      <div style="font-size:32px;color:#a33;margin-top:10px">Not found online</div>
    </div>
  </div></body>` },

  app: { w: 900, h: 1950, html: `
  <body style="background:#f6f3ef;width:900px;height:1950px">
  <div style="background:linear-gradient(160deg,#ff7a18,#ff3d00);height:640px;border-radius:0 0 70px 70px;color:#fff">
    ${phoneStatus("#fff")}
    <div style="padding:40px 56px">
      <div class="row" style="justify-content:space-between">
        <div><div style="font-size:34px;opacity:.85">Welcome back</div><div style="font-size:58px;font-weight:800">Your Business</div></div>
        <div style="width:110px;height:110px;border-radius:55px;background:rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center">${ic("mdiBellRing", 56, "#fff")}</div>
      </div>
      <div style="margin-top:50px;background:rgba(255,255,255,.18);border-radius:40px;padding:36px 44px">
        <div style="font-size:30px;opacity:.9">Today's revenue</div>
        <div class="row" style="justify-content:space-between"><div style="font-size:84px;font-weight:800">₹48,250</div><div style="background:#fff;color:#1f9d55;border-radius:30px;padding:8px 24px;font-size:30px;font-weight:700">▲ 24%</div></div>
      </div>
    </div>
  </div>
  <div style="padding:50px 56px;display:grid;grid-template-columns:1fr 1fr;gap:34px">
    ${[["mdiCartOutline", "Orders", "128", "#fff0e6", "#ff5a1f"], ["mdiCalendarCheck", "Bookings", "36", "#eaf2ff", "#2f6bff"], ["mdiAccountGroup", "Customers", "1,280", "#e8f8ee", "#1f9d55"], ["mdiStar", "Reviews", "4.9", "#fff7dc", "#e8a100"]].map(([i, l, v, bg, c]) => `
      <div style="background:#fff;border-radius:40px;padding:40px;box-shadow:0 10px 30px rgba(0,0,0,.05)">
        <div style="width:100px;height:100px;border-radius:30px;background:${bg};display:flex;align-items:center;justify-content:center">${ic(i, 58, c)}</div>
        <div style="font-size:32px;color:#777;margin-top:26px">${l}</div><div style="font-size:66px;font-weight:800;color:#1a1a1a">${v}</div>
      </div>`).join("")}
  </div>
  <div style="margin:0 56px;background:#1d1d27;border-radius:40px;padding:40px 44px;color:#fff" class="row">
    <div style="flex:1"><div style="font-size:40px;font-weight:700">New order received</div><div style="font-size:30px;opacity:.7">Home delivery · ₹1,450</div></div>
    <div style="background:#ff5a1f;border-radius:30px;padding:18px 34px;font-size:32px;font-weight:700">Accept</div>
  </div>
  <div class="row" style="position:absolute;bottom:0;left:0;right:0;height:170px;background:#fff;justify-content:space-around;border-radius:60px 60px 0 0">
    ${ic("mdiHome", 64, "#ff5a1f")}${ic("mdiChartBar", 64, "#aaa")}${ic("mdiPlusCircle", 84, "#ff5a1f")}${ic("mdiMessageText", 64, "#aaa")}${ic("mdiAccount", 64, "#aaa")}
  </div></body>` },

  shop: { w: 900, h: 1950, html: `
  <body style="background:#fff;width:900px;height:1950px">
  ${phoneStatus()}
  <div class="row" style="justify-content:space-between;padding:20px 50px">
    ${ic("mdiMenu", 60, "#222")}<div style="font-family:M;font-size:50px;letter-spacing:2px;color:#7a1238">STYLE<span style="color:#ff5a1f">BAZAAR</span></div>
    <div style="position:relative">${ic("mdiShoppingOutline", 62, "#222")}<span style="position:absolute;top:-8px;right:-10px;background:#ff3d00;color:#fff;font-size:24px;font-weight:700;border-radius:20px;padding:2px 12px">3</span></div>
  </div>
  <div style="margin:20px 50px;height:380px;border-radius:44px;background:linear-gradient(120deg,#7a1238,#d6336c 60%,#ff8a3d);color:#fff;padding:50px;position:relative;overflow:hidden">
    <div style="font-size:34px;opacity:.9">Festive Collection</div><div style="font-size:82px;font-weight:800;line-height:1.05">Up to<br>40% OFF</div>
    <div style="position:absolute;right:-60px;top:-40px;width:420px;height:420px;border-radius:50%;background:rgba(255,255,255,.12)"></div>
    <div style="position:absolute;right:60px;bottom:50px;background:#fff;color:#7a1238;border-radius:30px;padding:14px 36px;font-size:30px;font-weight:700">Shop now</div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:30px;padding:30px 50px">
    ${[["Silk Saree", "₹2,499", "mdiHanger", "#ffe1ea", "#b0174f"], ["Smart Watch", "₹1,999", "mdiWatch", "#e3ecff", "#2f5bd3"], ["Headphones", "₹899", "mdiHeadphones", "#e7f7ee", "#1b8a4c"], ["Kurta Set", "₹749", "mdiTshirtCrew", "#fff2dc", "#c77700"]].map(([n, p, i, bg, c]) => `
    <div style="border-radius:40px;background:#f7f7f9;padding:26px">
      <div style="height:330px;border-radius:30px;background:${bg};display:flex;align-items:center;justify-content:center">${ic(i, 170, c)}</div>
      <div style="font-size:36px;font-weight:700;margin-top:22px;color:#1a1a1a">${n}</div>
      <div class="row" style="justify-content:space-between;margin-top:10px"><span style="font-size:40px;font-weight:800;color:#ff3d00">${p}</span><span style="background:#1d1d27;color:#fff;border-radius:24px;padding:10px 24px;font-size:28px;font-weight:600">+ Add</span></div>
    </div>`).join("")}
  </div>
  <div style="position:absolute;bottom:50px;left:50px;right:50px;height:140px;border-radius:70px;background:#ff5a1f;color:#fff;font-size:42px;font-weight:700" class="row"><span style="margin:0 auto">${ic("mdiCart", 52, "#fff")} Checkout · ₹5,146</span></div>
  </body>` },

  site: { w: 1600, h: 1000, html: `
  <body style="background:#0d0f16;width:1600px;height:1000px;color:#fff;position:relative">
  <div class="row" style="justify-content:space-between;padding:40px 80px">
    <div style="font-family:M;font-size:40px">YOUR<span style="color:#ff6a1f">BRAND</span></div>
    <div class="row" style="gap:50px;font-size:24px;color:#bbb"><span style="color:#fff">Home</span><span>Services</span><span>Gallery</span><span>Reviews</span><span>Contact</span>
    <span style="background:#ff5a1f;color:#fff;border-radius:30px;padding:12px 30px;font-weight:700">Call now</span></div>
  </div>
  <div class="row" style="padding:40px 80px;gap:40px">
    <div style="flex:1.1">
      <div style="display:inline-block;background:rgba(255,106,31,.15);color:#ff8a4a;border-radius:30px;padding:10px 26px;font-size:22px;font-weight:600">★ 4.9 rated by 2,000+ customers</div>
      <div style="font-size:92px;font-weight:800;line-height:1.02;margin-top:30px">Grow your<br>business <span style="color:#ff6a1f">online.</span></div>
      <div style="font-size:28px;color:#aab;margin-top:28px;line-height:1.5">Fast, beautiful and built to bring<br>you more enquiries every day.</div>
      <div class="row" style="gap:24px;margin-top:44px">
        <span style="background:linear-gradient(90deg,#ff7a18,#ff3d00);border-radius:40px;padding:22px 46px;font-size:28px;font-weight:700">Get started →</span>
        <span style="border:3px solid #444;border-radius:40px;padding:19px 40px;font-size:28px;font-weight:600">${ic("mdiPhone", 30, "#fff")} Enquire</span>
      </div>
    </div>
    <div style="flex:1;height:620px;position:relative">
      <div style="position:absolute;inset:40px 20px 20px 60px;border-radius:50px;background:linear-gradient(150deg,#ff8a3d,#ff3d00 55%,#8a1c00);box-shadow:0 40px 100px rgba(255,80,20,.35)"></div>
      <div style="position:absolute;left:0;top:140px;background:#fff;color:#111;border-radius:30px;padding:26px 34px;box-shadow:0 20px 50px rgba(0,0,0,.4)"><div style="font-size:22px;color:#777">New enquiries</div><div style="font-size:54px;font-weight:800">+312%</div></div>
      <div style="position:absolute;right:40px;bottom:70px;background:#161a24;border-radius:30px;padding:24px 30px;font-size:24px" class="row">${ic("mdiCheckCircle", 40, "#3ddc84")}&nbsp; Order confirmed</div>
      <div style="position:absolute;right:90px;top:120px">${ic("mdiStorefrontOutline", 220, "rgba(255,255,255,.9)")}</div>
    </div>
  </div></body>` },

  dash: { w: 1600, h: 900, html: `
  <body style="background:#0b0d14;width:1600px;height:900px;color:#fff" class="row">
  <div style="width:300px;height:900px;background:#11141d;padding:40px 30px">
    <div style="font-family:M;font-size:34px;margin-bottom:50px">BILL<span style="color:#ff6a1f">EASY</span></div>
    ${[["mdiViewDashboard", "Dashboard", 1], ["mdiReceiptText", "Billing", 0], ["mdiAccountGroup", "Customers", 0], ["mdiPackageVariant", "Stock", 0], ["mdiChartLine", "Reports", 0], ["mdiCog", "Settings", 0]].map(([i, l, a]) => `
      <div class="row" style="gap:18px;padding:18px 20px;border-radius:18px;font-size:24px;margin-bottom:8px;${a ? "background:#ff5a1f;color:#fff" : "color:#8a90a2"}">${ic(i, 30, a ? "#fff" : "#8a90a2")}${l}</div>`).join("")}
  </div>
  <div style="flex:1;height:900px;padding:40px 50px">
    <div class="row" style="justify-content:space-between"><div style="font-size:40px;font-weight:700">Good morning 👋</div><div style="background:#ff5a1f;border-radius:20px;padding:14px 28px;font-size:22px;font-weight:700">+ New Invoice</div></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:24px;margin-top:34px">
      ${[["Today's sales", "₹1,24,500", "#ff6a1f"], ["Invoices", "342", "#4d8dff"], ["Customers", "1,280", "#3ddc84"], ["Low stock", "6 items", "#ffc21a"]].map(([l, v, c]) => `
      <div style="background:#141824;border-radius:24px;padding:26px"><div style="font-size:20px;color:#8a90a2">${l}</div><div style="font-size:40px;font-weight:800;color:${c};margin-top:6px">${v}</div></div>`).join("")}
    </div>
    <div class="row" style="gap:24px;margin-top:26px;align-items:stretch">
      <div style="flex:1.6;background:#141824;border-radius:24px;padding:26px">
        <div style="font-size:24px;font-weight:600">Sales this week</div>
        <svg width="100%" height="300" viewBox="0 0 700 300" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff6a1f" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a1f" stop-opacity="0"/></linearGradient></defs>
        <path d="M0 250 C80 230 120 180 200 190 S320 120 400 140 S540 60 700 30 L700 300 L0 300 Z" fill="url(#g)"/><path d="M0 250 C80 230 120 180 200 190 S320 120 400 140 S540 60 700 30" fill="none" stroke="#ff6a1f" stroke-width="6"/></svg>
      </div>
      <div style="flex:1;background:#141824;border-radius:24px;padding:26px;font-size:21px">
        <div style="font-size:24px;font-weight:600;margin-bottom:16px">Recent invoices</div>
        ${[["INV-1042", "₹3,450", "Paid", "#3ddc84"], ["INV-1041", "₹12,800", "Paid", "#3ddc84"], ["INV-1040", "₹980", "Due", "#ffc21a"], ["INV-1039", "₹5,200", "Paid", "#3ddc84"], ["INV-1038", "₹2,150", "Paid", "#3ddc84"]].map(([a, b, c, d]) => `<div class="row" style="justify-content:space-between;padding:12px 0;border-bottom:1px solid #222838"><span style="color:#aab">${a}</span><span style="font-weight:700">${b}</span><span style="color:${d}">${c}</span></div>`).join("")}
      </div>
    </div>
  </div></body>` },

  post: { w: 1080, h: 1080, html: `
  <body style="width:1080px;height:1080px;background:radial-gradient(circle at 30% 20%,#ffcf3a,#ff7a18 45%,#e8340b 80%);color:#fff;position:relative;overflow:hidden">
    <div style="position:absolute;width:900px;height:900px;border-radius:50%;border:60px solid rgba(255,255,255,.12);right:-380px;bottom:-380px"></div>
    <div style="position:absolute;width:300px;height:300px;border-radius:50%;background:rgba(255,255,255,.15);left:-80px;top:-80px"></div>
    <div style="padding:110px 90px;position:relative">
      <div style="display:inline-block;background:#1d1d27;padding:16px 36px;border-radius:40px;font-size:38px;font-weight:700">LIMITED TIME</div>
      <div style="font-family:M;font-size:190px;line-height:.92;margin-top:40px;text-shadow:0 12px 0 rgba(0,0,0,.15)">MEGA<br>SALE</div>
      <div style="font-size:84px;font-weight:800;margin-top:30px">FLAT <span style="background:#fff;color:#e8340b;padding:0 24px;border-radius:24px">50% OFF</span></div>
      <div style="font-size:40px;margin-top:50px;font-weight:600">${ic("mdiMapMarker", 44, "#fff")} Visit us today · Order on WhatsApp</div>
    </div></body>` },

  ai: { w: 900, h: 1950, html: `
  <body style="background:#eef1f6;width:900px;height:1950px">
  <div style="background:#141824;color:#fff;padding-bottom:30px">
    ${phoneStatus("#fff")}
    <div class="row" style="gap:28px;padding:20px 46px">
      <div style="width:120px;height:120px;border-radius:60px;background:linear-gradient(135deg,#ff7a18,#ff3d00);display:flex;align-items:center;justify-content:center">${ic("mdiRobotHappy", 70, "#fff")}</div>
      <div><div style="font-size:44px;font-weight:700">AI Assistant</div><div style="font-size:30px;color:#3ddc84">● online · replies instantly</div></div>
    </div>
  </div>
  <div style="padding:50px 46px;display:flex;flex-direction:column;gap:34px;font-size:36px;line-height:1.4">
    <div style="align-self:flex-end;max-width:640px;background:#ff5a1f;color:#fff;padding:30px 40px;border-radius:44px 44px 10px 44px">Hi! Is the store open today?</div>
    <div style="align-self:flex-start;max-width:700px;background:#fff;color:#1a1a1a;padding:30px 40px;border-radius:44px 44px 44px 10px;box-shadow:0 6px 20px rgba(0,0,0,.05)">Yes! We're open 9 AM – 9 PM. Shall I book a home delivery for you?</div>
    <div style="align-self:flex-end;max-width:640px;background:#ff5a1f;color:#fff;padding:30px 40px;border-radius:44px 44px 10px 44px">Yes please</div>
    <div style="align-self:flex-start;max-width:700px;background:#fff;color:#1a1a1a;padding:30px 40px;border-radius:44px 44px 44px 10px;box-shadow:0 6px 20px rgba(0,0,0,.05)">${ic("mdiCheckCircle", 44, "#1f9d55")} Done! Order <b>#2041</b> confirmed. Delivery by 6 PM.</div>
    <div style="align-self:flex-start;background:#fff;padding:26px 40px;border-radius:44px;display:flex;gap:14px">${[1, 0.6, 0.3].map((o) => `<span style="width:22px;height:22px;border-radius:11px;background:#999;opacity:${o}"></span>`).join("")}</div>
  </div>
  <div style="position:absolute;left:46px;right:46px;bottom:60px;height:130px;background:#fff;border-radius:65px;padding:0 50px;font-size:34px;color:#999;justify-content:space-between" class="row">Type a message…${ic("mdiSend", 56, "#ff5a1f")}</div>
  </body>` },

  video: { w: 1600, h: 900, html: `
  <body style="background:#0b0d14;width:1600px;height:900px;color:#fff;padding:30px">
  <div class="row" style="gap:24px;height:560px">
    <div style="width:330px;height:560px;background:#141824;border-radius:20px;padding:20px;display:grid;grid-template-columns:1fr 1fr;gap:14px;align-content:start">
      ${["#ff7a18", "#4d8dff", "#3ddc84", "#ffc21a", "#d6336c", "#8a5cff"].map((c) => `<div style="height:110px;border-radius:14px;background:linear-gradient(135deg,${c},#1d1d27)"></div>`).join("")}
    </div>
    <div style="flex:1;height:560px;border-radius:20px;background:radial-gradient(circle at 50% 40%,#ff8a3d,#c42a00 60%,#3a0c00);position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column">
      <div style="font-family:M;font-size:110px;letter-spacing:4px">GRAND</div><div style="font-family:M;font-size:110px;letter-spacing:4px;color:#ffd84d">OPENING</div>
      <div style="position:absolute;bottom:20px;left:30px;right:30px;height:8px;background:rgba(255,255,255,.25);border-radius:4px"><div style="width:62%;height:8px;background:#fff;border-radius:4px"></div></div>
    </div>
  </div>
  <div style="margin-top:24px;background:#141824;border-radius:20px;padding:20px;height:256px;position:relative">
    ${[["#ff7a18", 0, 420, 0], ["#4d8dff", 300, 520, 1], ["#3ddc84", 120, 300, 2], ["#ffc21a", 560, 380, 2], ["#d6336c", 860, 520, 0], ["#8a5cff", 900, 300, 1]].map(([c, x, w, r]) => `<div style="position:absolute;left:${40 + x}px;top:${30 + r * 70}px;width:${w}px;height:54px;border-radius:12px;background:${c};opacity:.9"></div>`).join("")}
    <div style="position:absolute;left:900px;top:10px;bottom:10px;width:5px;background:#fff"></div>
  </div></body>` },
};

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, p] of Object.entries(pages)) {
  await page.setViewportSize({ width: p.w, height: p.h });
  const file = path.join(root, "out", `tex-${name}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8">${base}</head>${p.html}</html>`);
  await page.goto(`file://${file}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(root, "public/tex", `${name}.png`) });
  console.log("wrote", name);
}
await browser.close();
