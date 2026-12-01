"use strict";
/* =====================================================================
   Xem 3D màn hình đo (không thư viện – chiếu song song trên canvas 2D)
   · bản vẽ (DWG.segs) đặt ở cao độ thiết kế chung · điểm đo tại vị trí đo, cột ΔZ dựng đứng (phóng đại ×1/×20/×50)
   · 1 ngón: xoay (ngang = quay quanh trục đứng, dọc = nghiêng) · 2 ngón / lăn chuột: phóng · nút TRÊN / NGHIÊNG / BÊN
   ===================================================================== */
const V3 = { on:false, az: -0.6, el: 0.55, zoom: 1, panX: 0, panY: 0, k: 20 };
try{ Object.assign(V3, JSON.parse(localStorage.getItem("ts16_v3") || "{}"), {on:false}); }catch(e){}
function v3Save(){ try{ localStorage.setItem("ts16_v3", JSON.stringify({az:V3.az, el:V3.el, k:V3.k})); }catch(e){} }

function v3Toggle(on){
  V3.on = on == null ? !V3.on : !!on;
  $("cv3").hidden = !V3.on; $("v3Bar").hidden = !V3.on;
  document.body.classList.toggle("v3on", V3.on);
  const b = $("z3d"); if(b) b.setAttribute("aria-pressed", String(V3.on));
  if(V3.on){ V3.zoom = 1; V3.panX = V3.panY = 0; v3Ui(); v3Draw(); if(!pts.length && !DWG.loaded) toast("Chưa có bản vẽ / điểm đo để xem 3D"); }
}
function v3Ui(){ const B = $("v3Bar"); if(!B) return; B.querySelectorAll("[data-zk]").forEach(b=>b.classList.toggle("on", +b.dataset.zk === V3.k)); }
// dữ liệu 3D: điểm đo (x,y,z), điểm thiết kế, cao độ chuẩn
function v3Data(){
  const P = [];
  pts.forEach(p=>{ const q = disp(p), z = zU(p), d = deviation(p);
    const isK = (CAL.pairs || []).some(k=>k.pid === p.id);
    const zd = d && d.dh != null && z != null ? z - d.dh : z;
    P.push({id:p.id, x: d ? d.cx : q.x, y: d ? d.cy : q.y, z: z == null ? 0 : z, zd: zd == null ? (z == null ? 0 : z) : zd, dh: d ? d.dh : null, ok: d ? d.ok : null, k: isK, hide: !!p.noRep && false}); });
  const zs = P.map(p=>p.zd).filter(v=>isFinite(v)).sort((a, b)=>a - b), z0 = zs.length ? zs[zs.length >> 1] : 0;
  return {P, z0};
}
// cao độ các tầng khung (m)
function v3Levels(zTop){
  const sz = (typeof gridInfo === "function" ? gridInfo().sz : []) || [];
  if(!sz.length || !/^Khung /.test(DWG.name || "")) return [zTop];
  const H = sz.reduce((a, b)=>a + b, 0) / 1000, z0s = String(GRID.z0 == null ? "" : GRID.z0).trim();
  const base = z0s !== "" && isFinite(+z0s) && DEVSET.kmode === "k3d" ? +z0s : zTop - H;
  const L = [base]; sz.forEach(d=>L.push(L[L.length-1] + d/1000)); return L;
}
function v3Draw(){
  if(!V3.on) return;
  const cv = $("cv3"), W0 = $("wrap"); if(!cv || !W0) return;
  const dpr = window.devicePixelRatio || 1, w = W0.clientWidth, h = W0.clientHeight;
  if(cv.width !== Math.round(w*dpr) || cv.height !== Math.round(h*dpr)){ cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr); cv.style.width = w + "px"; cv.style.height = h + "px"; }
  const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const dark = themeNow() === "dark";
  c.fillStyle = dark ? "#11161b" : "#f7f9fb"; c.fillRect(0, 0, w, h);
  const {P, z0} = v3Data(), S = DWG.loaded ? (DWG.segs || []) : [];
  // khung bao để canh giữa
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const ext = (x, y)=>{ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; };
  for(let i = 0; i < S.length && i < 400000; i += 4){ ext(S[i], S[i+1]); ext(S[i+2], S[i+3]); }
  P.forEach(p=>ext(p.x, p.y));
  if(!isFinite(x0)){ x0 = -5; x1 = 5; y0 = -5; y1 = 5; }
  const LV0 = v3Levels(z0), zspan = LV0[LV0.length-1] - LV0[0];
  const cx = (x0 + x1)/2, cy = (y0 + y1)/2, span = Math.max(x1 - x0, y1 - y0, zspan, 1);
  const ca = Math.cos(V3.az), sa = Math.sin(V3.az), se = Math.sin(V3.el), ce = Math.cos(V3.el);
  const sc = Math.min(w, h) * 0.8 / span * V3.zoom, kz = V3.k;
  const pr = (x, y, z)=>{ const X = (x - cx)*ca - (y - cy)*sa, Y = (x - cx)*sa + (y - cy)*ca;
    return [w/2 + V3.panX + X*sc, h/2 + V3.panY - (Y*se + (z - z0)*ce)*sc]; };
  // khung theo chiều cao: "Trục Z: chiều cao tầng" của Khung lưới trục (VD 4000,3500) → vẽ bản vẽ ở mọi cao độ tầng + cột đứng tại giao trục
  //   có Z0 (Khung lưới trục) → tầng dưới cùng = Z0; không có → coi điểm đo nằm ở tầng trên cùng
  const LV = v3Levels(z0);
  LV.forEach((lz, li)=>{ const top = li === LV.length - 1;
    c.lineWidth = top ? 1.2 : 0.8; c.strokeStyle = top ? (dark ? "#6b8fb8" : "#3567a3") : (dark ? "#3d5066" : "#9db3cc"); c.beginPath();
    for(let i = 0; i < S.length && i < 400000; i += 4){ const a = pr(S[i], S[i+1], lz), b = pr(S[i+2], S[i+3], lz); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
    c.stroke(); });
  // giao trục cho cột đứng: tính từ Khung lưới trục (X0/Y0 + khoảng cách trục), không có thì lấy giao đường tâm của bản vẽ
  let I = null;
  if(LV.length > 1){ const gi = gridInfo(); if(gi.sx.length && gi.sy.length){ const xs = [+GRID.x0 || 0], ys = [+GRID.y0 || 0]; gi.sx.forEach(d=>xs.push(xs[xs.length-1] + d/1000)); gi.sy.forEach(d=>ys.push(ys[ys.length-1] + d/1000)); I = []; xs.forEach(x=>ys.forEach(y=>I.push(x, y))); } else I = DWG.dvInts; }
  if(LV.length > 1 && I){ c.lineWidth = 1.6; c.strokeStyle = dark ? "#7f9cc0" : "#2c5a91"; c.beginPath();
    for(let i = 0; i < I.length && i < 20000; i += 2){ const a = pr(I[i], I[i+1], LV[0]), b = pr(I[i], I[i+1], LV[LV.length-1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
    c.stroke();
    c.font = "11px " + css("--sans"); c.fillStyle = dark ? "#9fb0c0" : "#56636f";
    LV.forEach(lz=>{ const q = pr(x0, y0, lz); c.fillText(`Z ${lz.toFixed(3)}`, q[0] - 58, q[1] + 4); }); }
  // trục X Y Z tại góc
  { const o = pr(x0, y0, z0), L = span*0.12, ax = pr(x0 + L, y0, z0), ay = pr(x0, y0 + L, z0), azp = pr(x0, y0, z0 + L/Math.max(1, kz/4));
    c.lineWidth = 2; [[ax, "#d81b1b", "X"], [ay, "#1d7f3f", "Y"], [azp, "#1d6fd1", "Z"]].forEach(([p, col, t])=>{ c.strokeStyle = col; c.beginPath(); c.moveTo(o[0], o[1]); c.lineTo(p[0], p[1]); c.stroke(); c.fillStyle = col; c.font = "bold 12px " + css("--sans"); c.fillText(t, p[0] + 3, p[1] - 3); }); }
  // điểm đo: sắp theo độ sâu (xa vẽ trước)
  const depth = p=>(p.x - cx)*sa + (p.y - cy)*ca;
  P.slice().sort((a, b)=>depth(b) - depth(a)).forEach(p=>{
    const base = pr(p.x, p.y, p.zd), top = pr(p.x, p.y, p.dh != null ? p.zd + p.dh*kz : p.zd);
    const col = p.k ? "#1d7f3f" : p.ok == null ? "#1d6fd1" : p.ok ? "#1d7f3f" : "#c0261e";
    // chân cột (cao độ thiết kế) – nét đứt nối xuống mặt bản vẽ
    const g = pr(p.x, p.y, z0); c.setLineDash([3, 3]); c.strokeStyle = dark ? "#5b6670" : "#9aa5b1"; c.lineWidth = 1; c.beginPath(); c.moveTo(g[0], g[1]); c.lineTo(base[0], base[1]); c.stroke(); c.setLineDash([]);
    if(p.dh != null && Math.abs(p.dh) > 1e-4){ c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(base[0], base[1]); c.lineTo(top[0], top[1]); c.stroke();
      c.fillStyle = col; c.beginPath(); const up = top[1] < base[1]; c.moveTo(top[0], top[1] + (up ? -6 : 6)); c.lineTo(top[0] - 5, top[1] + (up ? 2 : -2)); c.lineTo(top[0] + 5, top[1] + (up ? 2 : -2)); c.fill(); }
    c.fillStyle = col; c.beginPath(); if(p.k){ c.moveTo(top[0], top[1] - 7); c.lineTo(top[0] - 6, top[1] + 5); c.lineTo(top[0] + 6, top[1] + 5); } else c.arc(top[0], top[1], 4.5, 0, Math.PI*2); c.fill();
    c.font = "bold 11px " + css("--sans"); c.fillStyle = dark ? "#e6edf3" : "#1d2125";
    const lab = p.id + (p.dh != null ? `  ΔZ ${p.dh > 0 ? "+" : ""}${Math.round(p.dh*1000)}` : "");
    if(typeof hideNames !== "function" || !hideNames() || p.dh != null) c.fillText(typeof hideNames === "function" && hideNames() ? lab.replace(p.id + "  ", "") : lab, top[0] + 7, top[1] - 6);
  });
  // ghi chú góc dưới
  c.font = "12px " + css("--sans"); c.fillStyle = dark ? "#9fb0c0" : "#56636f";
  c.fillText(`3D · nghiêng ${Math.round(V3.el*180/Math.PI)}° · ΔZ phóng đại ×${kz}`, 10, h - 10);
}
function v3Init(){
  const cv = $("cv3"); if(!cv) return;
  const P = new Map(); let pin = null, last = null;
  cv.addEventListener("pointerdown", e=>{ cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY];
    if(P.size === 2){ const [a, b] = [...P.values()]; pin = {d: Math.hypot(a[0]-b[0], a[1]-b[1]), z: V3.zoom, c: [(a[0]+b[0])/2, (a[1]+b[1])/2], px: V3.panX, py: V3.panY}; } });
  cv.addEventListener("pointermove", e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]);
    if(P.size >= 2 && pin){ const [a, b] = [...P.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]), cc = [(a[0]+b[0])/2, (a[1]+b[1])/2];
      V3.zoom = Math.max(0.2, Math.min(40, pin.z * d / Math.max(1, pin.d))); V3.panX = pin.px + cc[0] - pin.c[0]; V3.panY = pin.py + cc[1] - pin.c[1]; v3Draw(); return; }
    if(!last) return; const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY];
    if(e.shiftKey || e.button === 2 || e.buttons === 4){ V3.panX += dx; V3.panY += dy; }
    else { V3.az += dx * 0.008; V3.el = Math.max(0, Math.min(Math.PI/2, V3.el + dy * 0.008)); }
    v3Draw(); });
  const up = e=>{ P.delete(e.pointerId); if(P.size < 2) pin = null; if(!P.size){ last = null; v3Save(); } else last = [...P.values()][0]; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e=>{ e.preventDefault(); V3.zoom = Math.max(0.2, Math.min(40, V3.zoom * Math.exp(-e.deltaY*0.0015))); v3Draw(); }, {passive:false});
  $("v3Bar").addEventListener("click", e=>{ const b = e.target.closest("button"); if(!b) return;
    if(b.dataset.zk){ V3.k = +b.dataset.zk; v3Ui(); v3Save(); v3Draw(); return; }
    const v = b.dataset.v;
    if(v === "lv"){ if(typeof fpGrid === "function") fpGrid(); return; }
    if(v === "top"){ V3.el = Math.PI/2; V3.az = 0; } else if(v === "iso"){ V3.el = 0.55; V3.az = -0.6; } else if(v === "side"){ V3.el = 0.02; V3.az = 0; } else if(v === "x"){ v3Toggle(false); return; }
    V3.zoom = 1; V3.panX = V3.panY = 0; v3Save(); v3Draw(); });
  $("z3d").onclick = ()=>v3Toggle();
  window.addEventListener("resize", ()=>{ if(V3.on) v3Draw(); });
  // vẽ lại khi màn hình đo vẽ lại (điểm mới, đổi cài đặt…)
  const d0 = window.draw; if(typeof d0 === "function") window.draw = function(){ const r = d0.apply(this, arguments); if(V3.on) v3Draw(); return r; };
}
