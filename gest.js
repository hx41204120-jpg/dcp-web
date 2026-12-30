"use strict";
/* =====================================================================
   1.72.0: THAO TÁC MƯỢT KIỂU CAD (vẽ, chọn điểm, dời / phóng)
   - Rê tay: chụp bản vẽ 1 lần, mỗi khung hình chỉ dán lại ảnh + nét xem trước (không vẽ lại hàng chục nghìn nét).
   - Dời / phóng: kéo giãn ảnh chụp theo tay, dừng tay mới vẽ lại nét.
   - Vẽ bằng 1 lần KÉO (đường, đường tâm, chữ nhật, tròn, đoạn đầu polyline); quét chọn bằng 1 lần kéo. Chạm 2 điểm như cũ vẫn dùng được.
   ===================================================================== */
const GES = {bg: null, ok: false, v0: null, raf: 0, mv: null, t: 0, d: null, hold: false, dirty: false};
const G_DRAG = new Set(["line", "cl", "rect", "circ", "pl", "win", "smove", "scopy"]), G_LINE = new Set(["line", "cl", "pl", "smove", "scopy"]);
// các chế độ có hình rê tay riêng (Trim khung, quét tâm…) → vẽ đầy đủ như cũ
const gSlow = ()=>(typeof TR !== "undefined" && TR.on) || (typeof CTR !== "undefined" && !!CTR.box) || (typeof V3 !== "undefined" && V3.on);
function gCap(){ if(!GES.bg) GES.bg = document.createElement("canvas"); const b = GES.bg; if(b.width !== cv.width || b.height !== cv.height){ b.width = cv.width; b.height = cv.height; } const c = b.getContext("2d"); c.clearRect(0, 0, b.width, b.height); c.drawImage(cv, 0, 0); GES.ok = true; }
const gBase = draw;
draw = function(){
  if(GES.hold){ GES.dirty = true; return; }
  GES.v0 = null; clearTimeout(GES.t); if(GES.raf && !GES.mv){ cancelAnimationFrame(GES.raf); GES.raf = 0; }
  if(!pickCb || gSlow()){ GES.ok = false; return gBase.apply(this, arguments); }
  const h = pickHover; pickHover = null; try{ gBase.apply(this, arguments); } finally { pickHover = h; }
  gCap(); gOver(); };
// gom nhiều lệnh draw() liền nhau thành 1
function gHold(f){ if(GES.hold) return f(); GES.hold = true; GES.dirty = false; try{ f(); } finally { GES.hold = false; if(GES.dirty) draw(); } }
function gBlit(x, y, w, h){ ctx.clearRect(0, 0, W(), H()); ctx.drawImage(GES.bg, x, y, w, h); }
function gOver(){ if(!GES.ok) return draw(); gBlit(0, 0, W(), H()); pickDraw(); gGhost(); }

/* ---- điểm bắt ---- */
const gFrom = ()=>{ if(!CT.tool) return null; const P = CT.pts || []; if(CT.tool === "cl" && CT.a) return CT.a; if(P.length) return P[P.length - 1]; return GES.d && GES.d.on ? GES.d.h : null; };
function gHover(px, py, touch){
  const [x, y] = toWorld(px, py); if(CT.tool === "win" || CT.tool === "soff") return {x, y, snap: false};
  let h = snapAt(px, py, touch); if(!CT.tool) return h;
  if(h.snap && touch){ const [a, b] = toPx(h.x, h.y); if(Math.hypot(a - px, b - py) > 32) h = {x, y, snap: false}; }      // khi vẽ: không hút giao trục từ xa
  const o = G_LINE.has(CT.tool) && gFrom(); return o ? gPerp(o, h, px, py, x, y, touch) : h; }
/* 1.72.1: bắt VUÔNG GÓC khi vẽ đường – (1) điểm cuối vuông góc vào một nét có sẵn; (2) vẽ vuông góc / dọc theo nét đi qua điểm đầu;
   (3) ngang / dọc màn hình. Đang khoá hướng mà tới gần nét khác thì dừng đúng tại giao với nét đó. */
function gRef(o){
  const P = CT.pts || [], key = [o.x, o.y, CLN.list.length, (CLN.drw || []).length, P.length, DWG.dvSegs ? DWG.dvSegs.length : 0].join();
  if(GES.ref && GES.ref.key === key && GES.ref.src === (DWG.dvSegs || DWG.segs)) return GES.ref;
  const S = ct2Segs(), feet = [], dirs = []; if(P.length > 1) S.push([P[P.length - 2], P[P.length - 1]]);
  for(const s of S){ const dx = s[1].x - s[0].x, dy = s[1].y - s[0].y, L = Math.hypot(dx, dy); if(!(L > 0.03)) continue;      // bỏ đoạn vụn (< 30 mm) của cung tròn
    const ux = dx/L, uy = dy/L, t = (o.x - s[0].x)*ux + (o.y - s[0].y)*uy; if(t < -0.001 || t > L + 0.001) continue;
    const f = {x: s[0].x + t*ux, y: s[0].y + t*uy, s}; if(Math.hypot(f.x - o.x, f.y - o.y) > 0.001) feet.push(f); else dirs.push({ux: -uy, uy: ux, s, per: 1}, {ux, uy, s}); }
  dirs.push({ux: 1, uy: 0}, {ux: 0, uy: 1});
  return GES.ref = {key, src: DWG.dvSegs || DWG.segs, S, feet, dirs}; }
function gPerp(o, h, px, py, x, y, touch){
  const px2 = q=>{ const [a, b] = toPx(q.x, q.y); return Math.hypot(a - px, b - py); }, vx = x - o.x, vy = y - o.y, V = Math.hypot(vx, vy); if(V*view.s < 12) return h;
  const R = gRef(o), off = (qx, qy)=>Math.abs(Math.atan2(vx*qy - vy*qx, vx*qx + vy*qy))*180/Math.PI;
  // đặt tay đúng ngay điểm bắt (điểm đo: rộng hơn) → giữ điểm đó; còn lại vuông góc được ưu tiên để đường không bị xiên nhẹ vì hút giao trục
  if(h.snap && px2(h) <= (h.kind === "pts" || h.kind === "tk" ? (touch ? 14 : 9) : touch ? 5 : 4)){ const f = R.feet.find(f=>Math.hypot(f.x - h.x, f.y - h.y) < 0.0005); return f ? Object.assign({}, h, {per: 1, ref: f.s}) : h; }
  if(SNAP.on){ let b = touch ? 26 : 14, F = null; for(const f of R.feet){ const d = px2(f); if(d < b && off(f.x - o.x, f.y - o.y) < 6){ b = d; F = f; } } if(F) return {x: F.x, y: F.y, snap: true, kind: "per", per: 1, ref: F.s}; }
  let D = null, m = 4; for(const d of R.dirs){ const a = off(d.ux, d.uy), e = Math.min(a, 180 - a); if(e < m - 1e-6){ m = e; D = d; } }
  if(!D) return h;
  const t = vx*D.ux + vy*D.uy; let q = {x: o.x + t*D.ux, y: o.y + t*D.uy, snap: false, ort: 1, per: D.per, ref: D.s};
  if(SNAP.on){ let b = (touch ? 20 : 12)/view.s; const n = {};
    for(const s of R.S){ const ax = s[0].x - o.x, ay = s[0].y - o.y, bx = s[1].x - o.x, by = s[1].y - o.y, da = ax*D.uy - ay*D.ux, db = bx*D.uy - by*D.ux; if(da*db > 0 || Math.abs(da - db) < 1e-9) continue;
      const k = da/(da - db), w = (ax + k*(bx - ax))*D.ux + (ay + k*(by - ay))*D.uy, e = Math.abs(w - t); if(e < b && Math.abs(w) > 0.001){ b = e; n.w = w; } }
    if(n.w != null) q = {x: o.x + n.w*D.ux, y: o.y + n.w*D.uy, snap: true, kind: "int", ort: 1, per: D.per, ref: D.s}; }
  return q; }
function gStart(px, py, touch){ GES.d = null; const h = gHover(px, py, touch); if(G_DRAG.has(CT.tool) && !(CT.pts || []).length && !CT.a) GES.d = {px, py, h, on: false}; pickHover = h; if(gSlow()) draw(); else gOver(); if(LOUPE.on) loupeDraw(px, py); }
function gDrag(px, py, touch){ GES.mv = [px, py, touch]; if(!GES.raf) GES.raf = requestAnimationFrame(gFlush); }
function gFlush(){ if(GES.raf) cancelAnimationFrame(GES.raf); GES.raf = 0; const m = GES.mv; GES.mv = null; if(!m || !pickCb) return; const [px, py, touch] = m;
  if(GES.d && !GES.d.on && Math.hypot(px - GES.d.px, py - GES.d.py) > 14) GES.d.on = true;
  pickHover = gHover(px, py, touch); if(gSlow()) draw(); else gOver(); if(touch && LOUPE.on) loupeDraw(px, py); }
// thả tay sau khi KÉO: điểm đầu = chỗ đặt tay
function gDragStart(){ const d = GES.d; GES.d = null; if(!d || !d.on || !CT.tool) return; const q = {x: d.h.x, y: d.h.y}; if(CT.tool === "cl") CT.a = q; else CT.pts = [q]; }

/* ---- nét xem trước ---- */
function gGhost(){
  const k = CT.tool, o = gFrom(), h = pickHover; if(!k || !o || !h || !pickCb) return; const a = toPx(o.x, o.y), b = toPx(h.x, h.y), dx = h.x - o.x, dy = h.y - o.y; let t = "";
  ctx.save(); ctx.lineWidth = 2.2; ctx.strokeStyle = "#f59e0b"; ctx.fillStyle = "#f59e0b"; ctx.setLineDash([]);
  if(k === "win"){ const cr = h.x < o.x, col = cr ? "#16a34a" : "#2563eb", x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]), w = Math.abs(a[0] - b[0]), g = Math.abs(a[1] - b[1]);
    const H0 = ctWinHits(o, h); ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3.5; ctx.beginPath();
    const L = P=>P.forEach((q, i)=>i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])), pq = (p, q)=>L([toPx(p.x, p.y), toPx(q.x, q.y)]);
    H0.S.forEach(s=>pq(s[0], s[1])); H0.cI.forEach(i=>pq(CLN.list[i].a, CLN.list[i].b)); H0.mI.forEach(i=>pq(MEAS.list[i].a, MEAS.list[i].b));
    H0.dI.forEach(i=>{ const d = CLN.drw[i]; if(d.t === "circ"){ const c = toPx(d.p[0].x, d.p[0].y), r = (d.r || 0)*view.s; ctx.moveTo(c[0] + r, c[1]); ctx.arc(c[0], c[1], r, 0, Math.PI*2); } else L(drPath(d, toPx)); }); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.setLineDash(cr ? [7, 5] : []); ctx.globalAlpha = 0.12; ctx.fillStyle = col; ctx.fillRect(x, y, w, g); ctx.globalAlpha = 1; ctx.strokeRect(x, y, w, g); t = (cr ? "Chạm tới: " : "Nằm gọn: ") + (H0.S.length + H0.cI.length + H0.mI.length + H0.dI.length); }
  else if(k === "rect"){ ctx.strokeRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); t = `${Math.round(Math.abs(dx)*1000)} × ${Math.round(Math.abs(dy)*1000)}`; }
  else if(k === "circ"){ const r = Math.hypot(dx, dy); ctx.beginPath(); ctx.arc(a[0], a[1], r*view.s, 0, Math.PI*2); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); t = "R " + Math.round(r*1000); }
  else { if(h.ref){ const p = toPx(h.ref[0].x, h.ref[0].y), q = toPx(h.ref[1].x, h.ref[1].y); ctx.save(); ctx.strokeStyle = "#0d9488"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore(); }
    if(k === "cl") ctx.setLineDash([16, 4, 3, 4]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); let g = Math.atan2(dy, dx)*180/Math.PI; if(g < 0) g += 360; t = `${Math.round(Math.hypot(dx, dy)*1000)} mm  ${g.toFixed(1)}°` + (h.per ? "  ⊥" : ""); }
  ctx.setLineDash([]); if(k !== "win"){ ctx.beginPath(); ctx.arc(a[0], a[1], 4, 0, Math.PI*2); ctx.fill(); }
  // nhãn: phía trên ngón tay, không tràn mép
  ctx.font = "bold 14px " + css("--sans"); const w = ctx.measureText(t).width + 14, lp = $("loupe"), lx = lp && !lp.hidden && lp.classList.contains("mini") && !lp.classList.contains("rt") && b[1] - 62 < lp.offsetTop + lp.offsetHeight ? 126 : 4, x = Math.max(lx, Math.min(W() - w - 4, b[0] - w/2)), y = b[1] - 62 > 4 ? b[1] - 62 : b[1] + 40;
  ctx.fillStyle = "rgba(20,24,28,.88)"; ctx.fillRect(x, y, w, 24); ctx.fillStyle = "#fff"; ctx.textBaseline = "middle"; ctx.fillText(t, x + 7, y + 12); ctx.restore(); }

/* ---- dời / phóng ---- */
function gPinch(){ GES.d = null; GES.mv = null; if(GES.raf){ cancelAnimationFrame(GES.raf); GES.raf = 0; } if(pickCb && GES.ok && !gSlow()) gBlit(0, 0, W(), H()); }
function gView(){
  if(gSlow()) return draw();
  if(!GES.v0) return gView0();
  if(!GES.raf) GES.raf = requestAnimationFrame(()=>{ GES.raf = 0; const v = GES.v0; if(!v) return; const k = view.s/v.s, w = W(), h = H(); gBlit(w/2 + (v.cx - view.cx)*view.s - k*w/2, h/2 - (v.cy - view.cy)*view.s - k*h/2, w*k, h*k); });
  clearTimeout(GES.t); GES.t = setTimeout(draw, 160); }
// lần dời đầu tiên: ảnh trên màn là của khung nhìn đã vẽ gần nhất (GES.last)
function gView0(){ if(!GES.last) return draw(); gCap(); GES.ok = false; GES.v0 = GES.last; gView(); }
function gViewEnd(){ if(GES.v0){ clearTimeout(GES.t); draw(); } }
{ const d1 = draw; draw = function(){ const r = d1.apply(this, arguments); if(!GES.hold) GES.last = {cx: view.cx, cy: view.cy, s: view.s}; return r; }; }
