"use strict";
/* =====================================================================
   Bản quyền / kích hoạt (giống ý tưởng DIMKEY của DIM TOOLS)
   · ID thiết bị 15 ký tự XXXXX-XXXXX-XXXXX = băm thông tin máy (Windows: MachineGuid + ổ đĩa hệ thống; Android: ANDROID_ID + hãng + kiểu máy)
   · Key DCP-XXXXX-XXXXX-XXXXX-XXXXX (20 ký tự = 100 bit): 16 bit hạn dùng + 84 bit chữ ký HMAC-SHA256(ID | hạn)
     hạn dùng = số ngày tính từ 01/01/2026 (0 = vĩnh viễn). Kiểm tra không cần mạng.
   · 1.62.2: KHÔNG còn dùng thử – chưa có key hợp lệ (chưa kích hoạt / sai / hết hạn) thì KHOÁ APP: chỉ hiện màn hình kích hoạt.
   · Công cụ tạo key: dcp-keygen.html (giữ riêng, KHÔNG đưa lên repo).
   ===================================================================== */
const LIC_TRIAL = 15;
const LIC_EPOCH = Date.UTC(2026, 0, 1);
const LIC_B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";          // Crockford: bỏ I L O U cho dễ đọc
const LIC_K = ["8a736045ce6fac68", "adb3856cbcc51efa", "3deabcdfed7d1a7d", "2db153fd6ca7ea08"];
const LIC = { id: "", info: null, st: null, ready: null };

/* ---- SHA-256 + HMAC (tự viết, không cần thư viện / crypto.subtle) ---- */
function licSha256(bytes){
  const K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  const H = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const n = bytes.length, L = ((n + 9 + 63) >> 6) << 6, m = new Uint8Array(L); m.set(bytes); m[n] = 0x80;
  const bits = n * 8; for(let i = 0; i < 8; i++) m[L - 1 - i] = Math.floor(bits / Math.pow(2, 8*i)) & 255;
  const W = new Uint32Array(64), r = (x, k)=>(x >>> k) | (x << (32 - k));
  for(let o = 0; o < L; o += 64){
    for(let i = 0; i < 16; i++) W[i] = (m[o+4*i] << 24) | (m[o+4*i+1] << 16) | (m[o+4*i+2] << 8) | m[o+4*i+3];
    for(let i = 16; i < 64; i++){ const s0 = r(W[i-15],7) ^ r(W[i-15],18) ^ (W[i-15] >>> 3), s1 = r(W[i-2],17) ^ r(W[i-2],19) ^ (W[i-2] >>> 10); W[i] = (W[i-16] + s0 + W[i-7] + s1) | 0; }
    let [a,b,c,d,e,f,g,h] = H;
    for(let i = 0; i < 64; i++){ const t1 = (h + (r(e,6) ^ r(e,11) ^ r(e,25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0, t2 = ((r(a,2) ^ r(a,13) ^ r(a,22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0; }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  const out = new Uint8Array(32); for(let i = 0; i < 8; i++){ out[4*i] = H[i] >>> 24; out[4*i+1] = (H[i] >>> 16) & 255; out[4*i+2] = (H[i] >>> 8) & 255; out[4*i+3] = H[i] & 255; }
  return out;
}
function licHmac(keyBytes, msgBytes){
  let k = keyBytes.length > 64 ? licSha256(keyBytes) : keyBytes; const K0 = new Uint8Array(64); K0.set(k);
  const ip = new Uint8Array(64 + msgBytes.length), op = new Uint8Array(64 + 32);
  for(let i = 0; i < 64; i++){ ip[i] = K0[i] ^ 0x36; op[i] = K0[i] ^ 0x5c; }
  ip.set(msgBytes, 64); op.set(licSha256(ip), 64); return licSha256(op);
}
const licU8 = s=>new TextEncoder().encode(s);
function licHex(h){ const u = new Uint8Array(h.length/2); for(let i = 0; i < u.length; i++) u[i] = parseInt(h.substr(2*i, 2), 16); return u; }
// lấy nbits đầu của mảng byte → chuỗi base32
function licB32(bytes, nchar){ let s = "", acc = 0, nb = 0, i = 0; while(s.length < nchar){ if(nb < 5){ acc = (acc << 8) | (i < bytes.length ? bytes[i++] : 0); nb += 8; } nb -= 5; s += LIC_B32[(acc >>> nb) & 31]; acc &= (1 << nb) - 1; } return s; }
function licFromB32(str){ const out = []; let acc = 0, nb = 0; for(const ch of str){ const v = LIC_B32.indexOf(ch); if(v < 0) return null; acc = (acc << 5) | v; nb += 5; if(nb >= 8){ nb -= 8; out.push((acc >>> nb) & 255); acc &= (1 << nb) - 1; } } return {bytes: out, rest: acc, nb}; }
function licNorm(s){ return String(s || "").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1").replace(/U/g, "V"); }
function licGroup(s, n){ return s.match(new RegExp(".{1," + n + "}", "g")).join("-"); }

/* ---- ID thiết bị ---- */
function licDeviceId(raw){ return licGroup(licB32(licSha256(licU8("DCP-DEV|" + raw)), 15), 5); }
/* ---- tạo / kiểm tra key (dùng chung với công cụ tạo key) ---- */
function licSig(id, days){ return licHmac(licHex(LIC_K.join("")), licU8(licNorm(id) + "|" + days)); }
function licMake(id, days){   // days: số ngày từ 01/01/2026, 0 = vĩnh viễn
  const sig = licSig(id, days), b = new Uint8Array(13);
  b[0] = (days >>> 8) & 255; b[1] = days & 255; b.set(sig.subarray(0, 11), 2);
  return "DCP-" + licGroup(licB32(b, 20), 5);
}
// 1.62.12: MẬT KHẨU dùng tạm – nhập mật khẩu (thay cho key) → tự tạo key thật cho máy này, hạn 3 ngày tính từ hôm nay; nhập lại lúc nào cũng được thêm 3 ngày.
//   Chỉ lưu dấu băm SHA-256 của mật khẩu (không có chữ gốc trong mã). Đổi mật khẩu: thay LIC_PASS = sha256("DCP-PASS|" + MẬT KHẨU IN HOA).
const LIC_PASS = "cd47c3d41558af3d9d9aadca508de7be0feb2659d3b6d639d9a89f3408063358", LIC_PASS_DAYS = 3;
function licPassOk(input){ const t = String(input || "").toUpperCase().replace(/[^0-9A-Z]/g, ""); if(!t || t.length > 40 || /^DCP[0-9A-Z]{20}$/.test(t)) return false;
  return [...licSha256(licU8("DCP-PASS|" + t))].map(x=>x.toString(16).padStart(2, "0")).join("") === LIC_PASS; }
function licPassKey(id, input){
  return licPassOk(input) ? licMake(id, Math.floor((Date.now() - LIC_EPOCH)/86400000) + LIC_PASS_DAYS) : null;
}
function licCheck(id, key){
  key = licPassKey(id, key) || key;
  const k = licNorm(key).replace(/^DCP/, ""); if(k.length !== 20) return {ok:false, why:"Key phải có 20 ký tự (sau chữ DCP)"};
  const d = licFromB32(k); if(!d || d.bytes.length < 12) return {ok:false, why:"Key có ký tự không hợp lệ"};
  const days = (d.bytes[0] << 8) | d.bytes[1];
  if(licMake(id, days).replace(/-/g, "") !== "DCP" + k) return {ok:false, why:"Key không đúng với ID thiết bị này"};
  const exp = days ? LIC_EPOCH + days*86400000 : 0;
  if(exp && Date.now() > exp + 86400000) return {ok:false, why:"Key đã hết hạn ngày " + new Date(exp).toLocaleDateString("vi-VN"), exp};
  return {ok:true, days, exp};
}

/* ---- trạng thái ---- */
async function licInit(){
  let info = null;
  try{ if(bridge && bridge.deviceInfo) info = await bridge.deviceInfo(); }catch(e){}
  if(!info || !info.raw){ let r = ""; try{ r = localStorage.getItem("ts16_devraw") || ""; if(!r){ r = "web-" + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("ts16_devraw", r); } }catch(e){ r = "web"; }
    info = Object.assign({platform:"web", model:navigator.platform || "Trình duyệt", os:""}, info || {}, {raw: r}); }
  LIC.info = info; LIC.id = licDeviceId(info.raw);
  // 1.62.11: đọc kho của máy lỗi (bản web: trình duyệt đóng IndexedDB) → dùng bản trong localStorage; KHÔNG ghi đè bằng bản trống (trước đây làm mất key)
  let raw = ""; try{ if(bridge && bridge.licLoad) raw = (await bridge.licLoad()) || ""; }catch(e){ raw = ""; }
  const pj = t=>{ try{ const o = JSON.parse(t || "null"); return o && typeof o === "object" ? o : null; }catch(e){ return null; } };
  let ls = ""; try{ ls = localStorage.getItem("ts16_lic") || ""; }catch(e){}
  const a1 = pj(raw), a2 = pj(ls);
  let st = (a1 && a1.key) ? a1 : (a2 && a2.key) ? a2 : (a1 || a2 || {});
  if(st.key && !(a1 && a1.key)) licStore(st);                       // kho máy mất key nhưng localStorage còn → ghi lại cho đủ 2 nơi
  if(!st.first){ let f = 0; try{ f = +localStorage.getItem("ts16_first") || 0; }catch(e){} st.first = f || Date.now(); licStore(st); }
  try{ localStorage.setItem("ts16_first", String(st.first)); }catch(e){}
  LIC.st = st;
  return licState();
}
function licStore(st){ const j = JSON.stringify(st); try{ localStorage.setItem("ts16_lic", j); }catch(e){} try{ if(bridge && bridge.licSave){ const r = bridge.licSave(j); if(r && r.catch) r.catch(()=>{}); } }catch(e){} }
function licState(){
  const st = LIC.st || {}, now = Date.now();
  if(st.key){ const c = licCheck(LIC.id, st.key); if(c.ok) return {on:true, key:st.key, exp:c.exp, txt: c.exp ? "Đã kích hoạt · hết hạn " + new Date(c.exp).toLocaleDateString("vi-VN") : "Đã kích hoạt · vĩnh viễn"};
    return {on:false, trial:false, left:0, txt:c.why, bad:true}; }
  return {on:false, trial:false, left:0, txt:"Chưa kích hoạt – cần key để dùng app", bad:true};
}
function licActivate(key){
  key = licPassKey(LIC.id, key) || key;
  const c = licCheck(LIC.id, key); if(!c.ok) return c;
  LIC.st = Object.assign({}, LIC.st, {key: "DCP-" + licGroup(licNorm(key).replace(/^DCP/, ""), 5), at: Date.now()}); licStore(LIC.st);
  return c;
}
function licAllowed(){ const s = licState(); return s.on; }
// chặn lưu file khi hết hạn dùng thử
function licGate(what){
  if(!LIC.st || licAllowed()) return true;
  toast(`Chưa kích hoạt – cần key để ${what}`, 3500);
  if(typeof aboutOpen === "function") aboutOpen(true);
  return false;
}
function licWrapExports(){
  const wrap = (name, what)=>{ const f = window[name]; if(typeof f !== "function" || f._lic) return; const g = function(){ if(!licGate(what)) return; return f.apply(this, arguments); }; g._lic = true; window[name] = g; };
  wrap("exportPDF", "lưu báo cáo PDF"); wrap("exportDXF", "xuất DXF"); wrap("exportGSI", "xuất GSI"); wrap("exportXlsx", "xuất Excel");
  const csv = $("btnCsv"); if(csv) csv.addEventListener("click", e=>{ if(!licGate("xuất CSV")){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
// exportXlsx nằm ở jobs.js (nạp sau) → bọc lại khi trang tải xong
window.addEventListener("load", ()=>{ try{ licWrapExports(); }catch(e){} });

/* ---------- 1.62.2: màn hình KHOÁ – chưa có key hợp lệ thì không dùng được app ---------- */
function licLockShow(){
  let L = document.getElementById("licLock"); const st = licState();
  if(st.on){ if(L) L.remove(); document.body.classList.remove("lic-locked"); return; }
  document.body.classList.add("lic-locked");
  if(!L){ L = document.createElement("div"); L.id = "licLock"; L.setAttribute("role", "dialog"); L.setAttribute("aria-modal", "true"); L.setAttribute("aria-label", "Kích hoạt DIMENSIONAL CONTROL PRO"); document.body.appendChild(L); }
  const inf = LIC.info || {}, ver = ((document.querySelector(".brand small") || {}).textContent || "").trim();
  L.innerHTML = `<div class="llbox"><div class="llhd"><div class="lllogo">DCP</div><div><b>DIMENSIONAL CONTROL PRO</b><span>${esc(ver)}</span></div></div>
    <div class="llst">${esc(st.txt)}</div>
    <p>Gửi <b>ID thiết bị</b> dưới đây cho người cấp bản quyền để nhận key, rồi nhập key vào ô bên dưới.</p>
    <div class="llid"><div class="llidr"><div><span>ID thiết bị</span><b id="llId">${esc(LIC.id || "…")}</b><small>${esc([inf.model, inf.os].filter(Boolean).join(" · "))}</small></div>
        ${LIC.id && typeof qrSvg === "function" ? `<div class="llqr" title="Quét mã này bằng công cụ cấp key">${qrSvg("DCP-ID:" + LIC.id, 128)}</div>` : ""}</div>
      <div class="llbtn"><button type="button" id="llCopy">Chép ID</button><button type="button" id="llShare">Gửi ID…</button></div></div>
    <label class="llkey"><span>Key kích hoạt (hoặc mật khẩu dùng tạm)</span><input id="llIn" placeholder="DCP-XXXXX-XXXXX-XXXXX-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
    <div class="llmsg" id="llMsg"></div>
    <div class="llbtn2">${typeof qrCanScan === "function" && qrCanScan() ? `<button type="button" id="llScan">📷 Quét QR key</button>` : ""}<button type="button" class="llgo" id="llGo">Kích hoạt</button></div>
    <p class="llnote">Tác giả: P.Q. Tuan · Hotline <a href="tel:0898679769">0898 679 769</a></p>
    ${inf.platform === "web" || !inf.platform ? `<p class="llnote">Bản web: ID gắn với trình duyệt này – trình duyệt xoá dữ liệu (tab tạm từ Zalo, tab riêng tư…) sẽ ra ID mới. Đã kích hoạt rồi thì mở bằng <b>link kích hoạt</b> đã lưu (Về &amp; kích hoạt → Link kích hoạt) để khỏi nhập lại.</p>` : ""}</div>`;
  const go = ()=>{ const v = $("llIn").value.trim(); if(!v){ $("llMsg").textContent = "Nhập key trước"; return; }
    const c = licActivate(v); if(!c.ok){ $("llMsg").textContent = c.why; $("llIn").focus(); return; }
    licLockShow(); toast(c.exp ? "Đã kích hoạt · hết hạn " + new Date(c.exp).toLocaleDateString("vi-VN") : "Đã kích hoạt vĩnh viễn ✓", 3000);
    if((LIC.info || {}).platform === "web") setTimeout(()=>mpick({menu: true, title: "Lưu link kích hoạt để lần sau khỏi nhập key?", items: [{val: "y", label: "Gửi / chép link kích hoạt", sub: "lưu vào Zalo Cloud của tôi hoặc dấu trang – mở bằng link này là tự kích hoạt"}, {val: "", label: "Để sau", sub: "Về & kích hoạt → Link kích hoạt"}], onPick: v=>{ if(v === "y") licWebLinkShare(); }}), 600); };
  $("llGo").onclick = go;
  if($("llScan")) $("llScan").onclick = ()=>qrScan("Quét QR key kích hoạt", t=>{ const k = licQrKey(t); if(!k){ $("llMsg").textContent = /DCP-ID/i.test(t) ? "Đây là mã ID thiết bị, không phải key" : "Mã QR không chứa key DCP"; return; } $("llIn").value = k; go(); });
  $("llIn").addEventListener("keydown", e=>{ e.stopPropagation(); if(e.key === "Enter") go(); });
  $("llIn").addEventListener("input", ()=>{ $("llMsg").textContent = ""; });
  $("llCopy").onclick = async ()=>{ try{ await navigator.clipboard.writeText(LIC.id); toast("Đã chép ID thiết bị", 1500); }catch(e){ const r = document.createRange(); r.selectNodeContents($("llId")); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); toast("Đã bôi đen ID – bấm Sao chép", 2000); } };
  $("llShare").onclick = async ()=>{ const t = `ID thiết bị DIMENSIONAL CONTROL PRO: ${LIC.id}${inf.model ? " (" + inf.model + ")" : ""}`; try{ if(navigator.share){ await navigator.share({title: "ID thiết bị DCP", text: t}); return; } }catch(e){ if(e && e.name === "AbortError") return; } $("llCopy").click(); };
}
// kiểm tra lại khi quay lại app (key có hạn có thể hết hạn trong lúc đang mở)
document.addEventListener("visibilitychange", ()=>{ if(!document.hidden && LIC.st) try{ licLockShow(); }catch(e){} });
setInterval(()=>{ if(LIC.st) try{ if(!licState().on) licLockShow(); }catch(e){} }, 10*60000);

// lấy key từ nội dung QR (công cụ cấp key mã hoá "DCP-XXXXX-XXXXX-XXXXX-XXXXX")
function licQrKey(t){ const m = String(t || "").toUpperCase().match(/DCP[-\s]?[0-9A-Z]{5}[-\s]?[0-9A-Z]{5}[-\s]?[0-9A-Z]{5}[-\s]?[0-9A-Z]{5}(?![0-9A-Z])/); return m && !/DCP-ID/.test(String(t).toUpperCase()) ? m[0] : null; }

/* ---------- 1.62.5: LINK KÍCH HOẠT cho bản web (trình duyệt xoá dữ liệu khi đóng → ID đổi → phải nhập key lại) ----------
   https://…/dcp-web/#dcp=<ID gốc>.<key>: web-bridge dùng lại ID gốc, ở đây tự kích hoạt bằng key trong link rồi xoá phần # khỏi thanh địa chỉ. */
function licHashApply(){
  const m = /[#&]dcp=(web-[0-9a-f]{8,64})\.([0-9A-Za-z-]{20,40})/.exec(location.hash || ""); if(!m) return;
  try{ history.replaceState(null, "", location.pathname + location.search); }catch(e){}
  if(licState().on) return;
  const r = licActivate(m[2]); if(r.ok) toast("Đã kích hoạt từ link kích hoạt ✓", 2200); else toast("Link kích hoạt không khớp máy này: " + r.why, 3500);
}
function licWebLink(){
  const raw = (()=>{ try{ return localStorage.getItem("ts16_devraw") || ""; }catch(e){ return ""; } })();
  if(!/^web-/.test(raw) || !LIC.st || !LIC.st.key || !licState().on) return "";
  return location.origin + location.pathname + "#dcp=" + raw + "." + LIC.st.key;
}
async function licWebLinkShare(){
  const u = licWebLink(); if(!u){ toast("Chỉ có ở bản web đã kích hoạt", 2000); return; }
  const t = "Link mở DIMENSIONAL CONTROL PRO (bản web) – đã kèm kích hoạt, chỉ dùng cho bạn: " + u;
  try{ if(navigator.share){ await navigator.share({title: "Link kích hoạt DCP (web)", text: t}); return; } }catch(e){ if(e && e.name === "AbortError") return; }
  try{ await navigator.clipboard.writeText(u); toast("Đã chép link kích hoạt – lưu vào Zalo Cloud / dấu trang", 3000); }catch(e){ alertBox(u); }
}
