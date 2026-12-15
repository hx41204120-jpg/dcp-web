"use strict";
/* =====================================================================
   1.62.3: MÃ QR – tạo (tự viết, không thư viện) + quét bằng camera (BarcodeDetector)
   · qrSvg(text, px): SVG mã QR – chế độ byte (UTF-8), mức sửa lỗi M, phiên bản 1–6 (đến ~100 byte)
     đủ cho ID thiết bị, key kích hoạt, mã thiết lập ngắn.
   · qrScan(title, onText): mở camera sau, đọc QR liên tục; có khi trình duyệt có BarcodeDetector
     (Android: app + Chrome; macOS). Windows / iPad không có → qrCanScan() = false, giao diện ẩn nút quét.
   ===================================================================== */
const QR_ECC_M = [0, 10, 16, 26, 18, 24, 16];          // số byte sửa lỗi mỗi khối – mức M, phiên bản 1..6
const QR_BLK_M = [0, 1, 1, 1, 2, 2, 4];                // số khối
function qrRawCw(v){ let r = (16*v + 128)*v + 64; if(v >= 2){ const n = Math.floor(v/7) + 2; r -= (25*n - 10)*n - 55; if(v >= 7) r -= 36; } return Math.floor(r/8); }
function qrMul(x, y){ let z = 0; for(let i = 7; i >= 0; i--){ z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; }
function qrRsDiv(deg){ const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1;
  for(let i = 0; i < deg; i++){ for(let j = 0; j < deg; j++){ r[j] = qrMul(r[j], root); if(j + 1 < deg) r[j] ^= r[j + 1]; } root = qrMul(root, 2); } return r; }
function qrRsRem(data, div){ const r = new Array(div.length).fill(0); for(const b of data){ const f = b ^ r.shift(); r.push(0); div.forEach((c, i)=>r[i] ^= qrMul(c, f)); } return r; }
function qrMatrix(text){
  const bytes = Array.from(new TextEncoder().encode(String(text)));
  let v = 1; for(; v <= 6; v++){ if(4 + 8 + 8*bytes.length <= (qrRawCw(v) - QR_ECC_M[v]*QR_BLK_M[v]) * 8) break; }
  if(v > 6) throw new Error("Chuỗi quá dài cho mã QR");
  const cap = qrRawCw(v) - QR_ECC_M[v]*QR_BLK_M[v], bits = [];
  const put = (val, n)=>{ for(let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach(b=>put(b, 8));
  put(0, Math.min(4, cap*8 - bits.length)); while(bits.length % 8) bits.push(0);
  for(let p = 0xEC; bits.length < cap*8; p ^= 0xEC ^ 0x11) put(p, 8);
  const dat = []; for(let i = 0; i < bits.length; i += 8){ let b = 0; for(let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; dat.push(b); }
  // chia khối + mã sửa lỗi Reed–Solomon, xen kẽ
  const nb = QR_BLK_M[v], el = QR_ECC_M[v], raw = qrRawCw(v), nShort = nb - raw % nb, shortLen = Math.floor(raw/nb), div = qrRsDiv(el), blocks = [];
  for(let i = 0, k = 0; i < nb; i++){ const dl = shortLen - el + (i < nShort ? 0 : 1), d = dat.slice(k, k + dl); k += dl; const e = qrRsRem(d, div); if(i < nShort) d.push(0); blocks.push(d.concat(e)); }
  const cw = []; for(let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j)=>{ if(i !== shortLen - el || j >= nShort) cw.push(b[i]); });
  // ma trận
  const n = v*4 + 17, M = [], F = []; for(let y = 0; y < n; y++){ M.push(new Array(n).fill(false)); F.push(new Array(n).fill(false)); }
  const set = (x, y, d)=>{ M[y][x] = d; F[y][x] = true; };
  for(let i = 0; i < n; i++){ set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (cx, cy)=>{ for(let dy = -4; dy <= 4; dy++) for(let dx = -4; dx <= 4; dx++){ const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if(x >= 0 && x < n && y >= 0 && y < n) set(x, y, d !== 2 && d !== 4); } };
  finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
  if(v >= 2){ const p = 4*v + 10; for(let dy = -2; dy <= 2; dy++) for(let dx = -2; dx <= 2; dx++) set(p + dx, p + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
  const fmt = mask=>{ const d = (0 << 3) | mask; let r = d; for(let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, g = i=>((b >>> i) & 1) === 1;
    for(let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for(let i = 9; i < 15; i++) set(14 - i, 8, g(i));
    for(let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for(let i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, true); };
  fmt(0);
  for(let i = 0, right = n - 1; right >= 1; right -= 2){ if(right === 6) right = 5;
    for(let vert = 0; vert < n; vert++) for(let j = 0; j < 2; j++){ const x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - vert : vert;
      if(!F[y][x] && i < cw.length*8){ M[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
  const maskF = [(x,y)=>(x+y)%2===0, (x,y)=>y%2===0, (x,y)=>x%3===0, (x,y)=>(x+y)%3===0, (x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0, (x,y)=>x*y%2+x*y%3===0, (x,y)=>(x*y%2+x*y%3)%2===0, (x,y)=>((x+y)%2+x*y%3)%2===0];
  const apply = m=>{ for(let y = 0; y < n; y++) for(let x = 0; x < n; x++) if(!F[y][x] && maskF[m](x, y)) M[y][x] = !M[y][x]; };
  const penalty = ()=>{ let p = 0, dark = 0;
    for(let a = 0; a < 2; a++) for(let i = 0; i < n; i++){ let run = 1; for(let j = 1; j < n; j++){ const c = a ? M[j][i] : M[i][j], q = a ? M[j - 1][i] : M[i][j - 1]; if(c === q){ run++; if(run === 5) p += 3; else if(run > 5) p++; } else run = 1; } }
    for(let y = 0; y < n - 1; y++) for(let x = 0; x < n - 1; x++){ const c = M[y][x]; if(c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
    M.forEach(r=>r.forEach(c=>{ if(c) dark++; })); p += Math.floor(Math.abs(dark*20 - n*n*10) / (n*n)) * 10; return p; };
  let best = 0, bp = Infinity; for(let m = 0; m < 8; m++){ apply(m); fmt(m); const p = penalty(); if(p < bp){ bp = p; best = m; } apply(m); }
  apply(best); fmt(best);
  return M;
}
// SVG mã QR (nền trắng, viền 4 ô)
function qrSvg(text, px){
  const M = qrMatrix(text), n = M.length, q = 4, s = n + 2*q; let d = "";
  M.forEach((r, y)=>r.forEach((c, x)=>{ if(c) d += `M${x + q} ${y + q}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${px || 180}" height="${px || 180}" shape-rendering="crispEdges" role="img" aria-label="Mã QR"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
/* ---- quét QR bằng camera ---- */
function qrCanScan(){ return "BarcodeDetector" in window && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
async function qrScan(title, onText){
  if(!qrCanScan()){ toast("Thiết bị này chưa đọc được mã QR bằng camera – nhập tay", 3000); return; }
  let det; try{ const f = await BarcodeDetector.getSupportedFormats(); if(!f.includes("qr_code")) throw 0; det = new BarcodeDetector({formats: ["qr_code"]}); }
  catch(e){ toast("Thiết bị này chưa đọc được mã QR bằng camera – nhập tay", 3000); return; }
  const W = document.createElement("div"); W.className = "qrscan"; W.setAttribute("role", "dialog"); W.setAttribute("aria-label", title);
  W.innerHTML = `<div class="qrsh"><b>${esc(title)}</b><button type="button" aria-label="Đóng">✕</button></div><div class="qrsv"><video playsinline muted></video><i></i></div><p>Đưa mã QR vào giữa khung</p>`;
  document.body.appendChild(W);
  const vid = W.querySelector("video"); let stream = null, alive = true;
  const stop = ()=>{ alive = false; try{ stream && stream.getTracks().forEach(t=>t.stop()); }catch(e){} W.remove(); };
  W.querySelector("button").onclick = stop;
  try{ stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: "environment"}, audio: false}); vid.srcObject = stream; await vid.play(); }
  catch(e){ stop(); toast("Không mở được camera: " + ((e && e.message) || e) + " – cho phép quyền Camera rồi thử lại", 4000); return; }
  const tick = async ()=>{ if(!alive) return;
    try{ if(vid.readyState >= 2){ const r = await det.detect(vid); if(r && r.length && r[0].rawValue){ const t = r[0].rawValue; stop(); try{ navigator.vibrate && navigator.vibrate(60); }catch(e){} onText(t); return; } } }catch(e){}
    setTimeout(tick, 250); };
  tick();
}
