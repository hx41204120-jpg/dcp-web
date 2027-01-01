"use strict";
/* ============================================================
   cot3d.js (1.81.0) – CỘT HỘP / TRÒN 3D GẮN VÀO KHUNG, bắn ĐÁY và ĐỈNH để kiểm tra
   KC.list = [{id, x, y (hệ bản vẽ, m), z0 (m, cùng hệ cao độ zU), t: "box" | "round", b, h, H (mm) | seg: [[Ø dưới, Ø trên, dài] mm…] từ chân lên}]
   Điểm bắn: p.kc = {n: id cột, e: "b" đáy | "t" đỉnh, s: [E, N trạm] | null, o: bù gương mm} – không tính độ lệch riêng (deviation0 trả null).
   Tâm: cột hộp – mỗi điểm thuộc mặt gần nhất, trừ nửa bề rộng (mặt ⊥X cho ΔX, mặt ⊥Y cho ΔY);
        cột tròn – ≥ 3 điểm trải ≥ 100°: khớp vòng tròn (Ø tự do); 2 điểm / trải ít: khớp với Ø thiết kế; 1 điểm: cộng Ø/2 theo hướng ngắm.
   Hình 3D: cột vẽ THẲNG đúng thiết kế (anh Tuấn 30/12/2026: không vẽ nghiêng minh hoạ), xanh = đạt, đỏ = vượt, xanh nhạt = chưa bắn; lệch thể hiện bằng mũi tên X, Y.
   ============================================================ */
const KC = {list: [], on: false, sel: null, ty: {t: "round", b: 400, h: 400, H: 6000, z0: 0, seg: [[1500, 1500, 2000], [1500, 1200, 1000], [1200, 1200, 2000]]}, off: 0, rate: 1, max: 10, al: 0.26, scr: [], ob: null, ot: null, sec: "a", bx: {}};
// ob / ot = offset cao độ đáy / đỉnh (mm), null = không xét cao độ; sec = mục đang xem a | b | t; bx = cài đặt Quét cột hộp (cotbox.js)
const cotPack = ()=>JSON.stringify({list: KC.list, ty: KC.ty, off: KC.off, rate: KC.rate, max: KC.max, al: KC.al, ob: KC.ob, ot: KC.ot, sec: KC.sec, bx: KC.bx});
function cotUnpack(o){ KC.list = o && Array.isArray(o.list) ? o.list : []; if(o && o.ty) KC.ty = o.ty; if(o) ["off", "rate", "max", "al"].forEach(k=>{ if(isFinite(+o[k])) KC[k] = +o[k]; }); { const q = o || {}, n = v=>v == null || v === "" || !isFinite(+v) ? null : +v; KC.ob = n(q.ob); KC.ot = n(q.ot); KC.sec = ["b", "t"].includes(q.sec) ? q.sec : "a"; KC.bx = q.bx || {}; }
  if(!KC.list.some(c=>c.id === KC.sel)) KC.sel = null; }
try{ cotUnpack(JSON.parse(localStorage.getItem("ts16_cot") || "null")); }catch(e){}
function cotSave(){ try{ localStorage.setItem("ts16_cot", cotPack()); }catch(e){} DEVVER++; undoMark(); }
const cotBy = id=>KC.list.find(c=>c.id === id) || null;
const cotLen = c=>(c.t === "box" ? +c.H || 0 : c.seg.reduce((a, s)=>a + (+s[2] || 0), 0))/1000;
// Ø (m) của cột tròn tại cao độ z
function cotDia(c, z){ let a = c.z0; const S = c.seg; for(let i = 0; i < S.length; i++){ const L = S[i][2]/1000; if(z <= a + L || i === S.length - 1){ const k = L > 0 ? Math.max(0, Math.min(1, (z - a)/L)) : 0; return (S[i][0] + (S[i][1] - S[i][0])*k)/1000; } a += L; } return 0; }
// khoảng cách (có dấu) từ điểm tới mặt cột, đã kể bù gương
function cotSurf(c, x, y, z, off){ const o = (off || 0)/1000; if(c.t !== "box") return Math.hypot(x - c.x, y - c.y) - cotDia(c, z)/2 - o;
  const u = Math.abs(x - c.x) - c.b/2000 - o, v = Math.abs(y - c.y) - c.h/2000 - o; return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v); }
const cotStr = c=>c.t === "box" ? `hộp ${c.b}×${c.h}` : c.seg.every(s=>s[0] === c.seg[0][0] && s[1] === c.seg[0][0]) ? `Ø${c.seg[0][0]}` : `Ø${c.seg[0][0]} → Ø${c.seg[c.seg.length - 1][1]}`;
function cotStn(p){ if(p.pol && p.pol.sd != null && p.pol.hz != null){ const hd = p.pol.sd*Math.sin(p.pol.v != null ? p.pol.v : Math.PI/2); return [p.E - hd*Math.sin(p.pol.hz), p.N - hd*Math.cos(p.pol.hz)]; }
  const s = typeof stnCurrent === "function" ? stnCurrent() : null; return s ? [s.E, s.N] : null; }
// tìm cột + đáy / đỉnh cho 1 điểm (lim = cách mặt cột tối đa, m)
// offset cao độ của 1 điểm (mm) – nhập riêng cho điểm thì theo điểm; null = không xét cao độ
const cotOz = p=>p.kc.oz !== undefined ? p.kc.oz : p.kc.e === "b" ? KC.ob : KC.ot;
// cột hộp mà cả đáy lẫn đỉnh để trống offset: không dùng cao độ để loại điểm
const cotNz = c=>c.t === "box" && KC.ob == null && KC.ot == null;
// mức Z chờ bắn ở đáy, đỉnh (thiết kế − offset)
const cotEz = c=>[c.z0 - (KC.ob || 0)/1000, c.z0 + cotLen(c) - (KC.ot || 0)/1000];
const cotInZ = (c, z)=>{ const E = cotEz(c); return z >= Math.min(c.z0, E[0]) - 0.5 && z <= Math.max(c.z0 + cotLen(c), E[1]) + 0.5; };
const cotSecOf = (c, z)=>{ const E = cotEz(c); return z == null || Math.abs(z - E[0]) <= Math.abs(z - E[1]) ? "b" : "t"; };
function cotFind(p, lim){ const z = zU(p), q = disp(p); let b = null, bd = lim;
  KC.list.forEach(c=>{ if(!cotNz(c) && (z == null || !cotInZ(c, z))) return; const d = Math.abs(cotSurf(c, q.x, q.y, z, KC.off)); if(d <= bd){ bd = d; b = c; } });
  return b ? {n: b.id, e: cotSecOf(b, z)} : null; }
// gọi trước khi điểm vào danh sách
function cotTag(p){ delete p.kc; if(!KC.on || CAL.capturing) return false; const f = cotFind(p, 0.3); if(!f){ toast(p.H == null ? "Điểm không có cao độ – chưa biết là đáy hay đỉnh cột" : "Điểm này không nằm trên mặt cột nào – ghi như điểm thường", 3500); return false; }
  p.kc = Object.assign(f, {s: cotStn(p), o: KC.off}); p.mem = null; if(cotNz(cotBy(f.n))) cotReSec(cotBy(f.n), pts.concat(p)); return true; }
// không xét cao độ mà mốc cao độ khác hẳn bản vẽ: chia đáy / đỉnh theo chính các điểm của cột (chênh < 1 m = cùng một mục)
function cotReSec(c, PT){ const P = PT.filter(p=>p.kc && p.kc.n === c.id && !p.kc.m), Z = P.map(zU).filter(v=>v != null); if(!Z.length || Z.every(z=>cotInZ(c, z))) return; const a = Math.min(...Z), b = Math.max(...Z); P.forEach(p=>{ const z = zU(p); p.kc.e = b - a < 1 || z == null || z < (a + b)/2 ? "b" : "t"; }); }

/* ---------- tính ---------- */
function cotRound(c, P){
  const A = P.map(p=>{ const q = disp(p), z = zU(p); return {x: q.x, y: q.y, z, r: cotDia(c, z)/2 + (+p.kc.o || 0)/1000, p}; });
  if(A.length === 1){ const a = A[0], s = a.p.kc.s; let ux = c.x - a.x, uy = c.y - a.y, est = true; if(s){ const S = disp({E: s[0], N: s[1], pT: a.p.pT}); if(Math.hypot(a.x - S.x, a.y - S.y) > 0.5){ ux = a.x - S.x; uy = a.y - S.y; est = false; } }
    const L = Math.hypot(ux, uy) || 1; const X = a.x + ux/L*a.r, Y = a.y + uy/L*a.r, side = est ? 0 : Math.abs((X - c.x)*uy/L - (Y - c.y)*ux/L); return {x: X, y: Y, n: 1, est, side: side > 0.03 ? side : 0}; }      // 1 điểm chỉ đúng khi ngắm giữa thân: tia ngắm lệch tâm > 30 mm → nhắc bắn thêm
  const an = A.map(a=>Math.atan2(a.y - c.y, a.x - c.x)).sort((p, q)=>p - q); let gap = 0; an.forEach((v, i)=>{ gap = Math.max(gap, i ? v - an[i - 1] : v + 2*Math.PI - an[an.length - 1]); }); const free = A.length >= 3 && 2*Math.PI - gap >= 100*Math.PI/180;
  let x = c.x, y = c.y, d = 0;       // Gauss–Newton: tâm (x, y) và sai bán kính d
  for(let it = 0; it < 40; it++){ const M = [[0,0,0],[0,0,0],[0,0,0]], g = [0, 0, 0];
    A.forEach(a=>{ const u = a.x - x, v = a.y - y, l = Math.hypot(u, v) || 1e-9, e = l - a.r - d, J = [-u/l, -v/l, free ? -1 : 0]; for(let i = 0; i < 3; i++){ g[i] -= J[i]*e; for(let j = 0; j < 3; j++) M[i][j] += J[i]*J[j]; } });
    if(!free) M[2][2] = 1; const s = ctrSolve3(M, g); if(!s) return {x: null, y: null, n: A.length}; x += s[0]; y += s[1]; d += s[2]; if(Math.abs(s[0]) + Math.abs(s[1]) + Math.abs(s[2]) < 1e-9) break; }
  let ss = 0; A.forEach(a=>{ ss += (Math.hypot(a.x - x, a.y - y) - a.r - d)**2; });
  return {x, y, n: A.length, dr: free ? d : null, rms: Math.sqrt(ss/A.length)}; }
// mặt cột của 1 điểm: chọn tay (kc.f) hoặc mặt gần nhất → "x-" "x+" "y-" "y+"
function cotFace(c, p){ if(p.kc && p.kc.f) return p.kc.f; const q = disp(p), u = q.x - c.x, v = q.y - c.y; return Math.abs(u) - c.b/2000 >= Math.abs(v) - c.h/2000 ? (u < 0 ? "x-" : "x+") : (v < 0 ? "y-" : "y+"); }
// tâm cột hộp: mỗi điểm lùi nửa cạnh + gương; bắn 2 mặt đối diện thì lấy giữa 2 mặt
function cotBox(c, P){ const F = {}; P.forEach(p=>{ const q = disp(p), f = cotFace(c, p), o = (+p.kc.o || 0)/1000, g = f[1] === "-" ? 1 : -1; (F[f] = F[f] || []).push(f[0] === "x" ? q.x + g*(c.b/2000 + o) : q.y + g*(c.h/2000 + o)); });
  const m = L=>L.length ? L.reduce((a, b)=>a + b, 0)/L.length : null, ax = k=>m([k + "-", k + "+"].filter(f=>F[f]).map(f=>m(F[f]))); return {x: ax("x"), y: ax("y"), n: P.length}; }
let KC_C = {v: -1, n: -1, r: null};
// kết quả mọi cột: {id: {c, b, t (dx, dy, z, n, ox, oy) | null, tilt {x, y, d, h, al, ok} | null, st: "" | "ok" | "bad"}}
function cotRes(){ const PT = KC.all || pts, kn = PT.length + ":" + (PT.length ? PT[PT.length - 1].id : ""); if(KC_C.v === DEVVER && KC_C.n === kn && KC_C.r) return KC_C.r; const G = {}, R = {}, T = (+DEVSET.tol || 0), ov = v=>v != null && Math.round(Math.abs(v)*1000) > T;
  PT.forEach(p=>{ if(p.kc && p.E != null && p.kc.u !== false) (G[p.kc.n] = G[p.kc.n] || {b: [], t: []})[p.kc.e].push(p); });
  KC.list.forEach(c=>{ const g = G[c.id] || {b: [], t: []}, o = {c, b: null, t: null, tilt: null, st: ""};
    ["b", "t"].forEach(e=>{ if(!g[e].length) return; const f = c.t === "box" ? cotBox(c, g[e]) : cotRound(c, g[e]), dx = f.x == null ? null : f.x - c.x, dy = f.y == null ? null : f.y - c.y; const zd = e === "b" ? c.z0 : c.z0 + cotLen(c), Z = g[e].map(p=>cotDz(p, zd)).filter(v=>v != null), dz = Z.length ? Z.reduce((a, b)=>a + b, 0)/Z.length : null;
      o[e] = Object.assign(f, {dx, dy, dz, zd, z: g[e].reduce((a, p)=>a + (zU(p) || 0), 0)/g[e].length, ox: ov(dx), oy: ov(dy), oz: tolZ() && ov(dz), P: g[e]}); });
    if(o.b && o.t){ const h = o.t.z - o.b.z, x = o.b.dx != null && o.t.dx != null ? o.t.dx - o.b.dx : null, y = o.b.dy != null && o.t.dy != null ? o.t.dy - o.b.dy : null;
      if(h > 0.3 && (x != null || y != null)){ const d = Math.hypot(x || 0, y || 0), al = Math.min(KC.max, KC.rate*h); o.tilt = {x, y, d, h, al, full: x != null && y != null, ok: d*1000 <= al + 1e-6}; } }
    const S = [o.b, o.t].filter(Boolean); if(S.length) o.st = S.some(s=>s.ox || s.oy || s.oz) || (o.tilt && !o.tilt.ok) ? "bad" : "ok"; R[c.id] = o; });
  KC_C = {v: DEVVER, n: kn, r: R}; return R; }
// ΔZ của 1 điểm (m) = Z bắn + offset − Z thiết kế; null = không xét
function cotDz(p, zd){ const o = cotOz(p), z = zU(p); return o == null || z == null ? null : z + o/1000 - zd; }
// mục đang xem (Đáy / Đỉnh / Cả hai) và màu theo mục đó: ok | bad | part (thiếu mặt) | ""
const cotSh = e=>KC.sec === "a" || KC.sec === e;
function cotSt(r){ const S = ["b", "t"].filter(e=>cotSh(e) && r[e]).map(e=>r[e]); if(!S.length) return ""; if(S.some(s=>s.ox || s.oy || s.oz) || (KC.sec === "a" && r.tilt && !r.tilt.ok)) return "bad"; return r.c.t === "box" && S.some(s=>s.dx == null || s.dy == null) ? "part" : "ok"; }
const cMm = v=>{ if(v == null) return "—"; const r = Math.round(v*1000); return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r); };
const cotT1 = v=>v.toFixed(1).replace(".", ",");

/* ---------- vẽ ---------- */
const cotCol = st=>st === "bad" ? [205, 60, 45] : st === "ok" ? [46, 155, 82] : st === "part" ? [217, 138, 0] : [120, 165, 205];
const cotRgb = (r, k, a)=>`rgba(${r.map(v=>Math.max(0, Math.min(255, Math.round(v*k)))).join(",")},${a == null ? 1 : a})`;
// 2 mũi tên X, Y + số mm tại 1 vị trí; ux, uy = hướng trục trên màn hình; r = bắt đầu ngoài mép cột
function cotArr(c, P, ux, uy, s, r, lab, dark){ const fs = Math.round(14*(typeof LOOK !== "undefined" ? LOOK.fs : 1)*(typeof UIK !== "undefined" && c === ctx ? 1 : 1)); c.save(); c.setLineDash([]); c.textAlign = "center"; c.textBaseline = "middle";
  const tx = (t, x, y, col, f)=>{ c.font = f; c.lineJoin = "round"; c.lineWidth = 3.5; c.strokeStyle = dark ? "#11161b" : "#fff"; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  [[ux, s.dx, s.ox], [uy, s.dy, s.oy]].forEach(([u, v, over])=>{ if(!u || v == null) return; const m = Math.round(v*1000), g = m < 0 ? -1 : 1, d = [u[0]*g, u[1]*g], col = over ? "#d0261b" : dark ? "#3fcf6e" : "#1a8a3a", A = [P[0], P[1]], L = r + 30, B = [P[0] + d[0]*L, P[1] + d[1]*L], a = Math.atan2(d[1], d[0]);
    [["#fff", 6], [col, 3]].forEach(([k, w])=>{ if(k === "#fff" && dark) k = "#11161b"; c.strokeStyle = c.fillStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0] - d[0]*6, B[1] - d[1]*6); c.stroke(); });
    c.fillStyle = col; c.beginPath(); c.moveTo(B[0] + d[0]*3, B[1] + d[1]*3); c.lineTo(B[0] - 12*Math.cos(a - 0.42), B[1] - 12*Math.sin(a - 0.42)); c.lineTo(B[0] - 12*Math.cos(a + 0.42), B[1] - 12*Math.sin(a + 0.42)); c.fill();
    tx(String(Math.abs(m)), B[0] + d[0]*15, B[1] + d[1]*12, col, `bold ${fs + 2}px ` + css("--sans")); });
  if(s.dx != null || s.dy != null){ c.beginPath(); c.arc(P[0], P[1], 3.4, 0, Math.PI*2); c.fillStyle = dark ? "#e6edf3" : "#1d2125"; c.fill(); }
  if(lab) tx(lab[0], lab[1], lab[2], dark ? "#e6edf3" : "#1d2125", `bold ${fs - 1}px ` + css("--sans")); c.restore(); }
// vòng ΔZ (mm)
function cotZc(c, x, y, s, dark){ if(!s || s.dz == null) return; const m = Math.round(s.dz*1000), t = (m > 0 ? "+" : m < 0 ? "−" : "") + Math.abs(m), fs = Math.round(13*(typeof LOOK !== "undefined" ? LOOK.fs : 1)), col = s.oz ? "#d0261b" : dark ? "#3fcf6e" : "#1a8a3a"; c.save(); c.setLineDash([]); c.font = `bold ${fs}px ` + css("--sans"); c.textAlign = "center"; c.textBaseline = "middle"; const r = Math.max(14, c.measureText(t).width/2 + 5); c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.fillStyle = dark ? "#11161b" : "#fff"; c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); c.fillStyle = col; c.fillText(t, x, y + 0.5); c.restore(); }
// khoảng cách nhỏ nhất giữa 2 cột (m); đủ to trên màn hình thì mới ghi số lệch cạnh cột
function cotGap(){ let sp = Infinity; for(let i = 0; i < KC.list.length && i < 300; i++) for(let j = i + 1; j < KC.list.length && j < 300; j++){ const d = Math.hypot(KC.list[i].x - KC.list[j].x, KC.list[i].y - KC.list[j].y); if(d > 0.3 && d < sp) sp = d; } return sp; }
// tâm cột đã xuất: khi số lệch của cột đang hiện thì không vẽ thêm lần nữa ở điểm tâm
const cotDup = p=>!!(p.ctr && p.ctr.box && cotSh(p.ctr.e) && cotBy(p.ctr.n)) && cotGap()*view.s > 120;
function cotDraw2D(){ if(KC.pk && !pickCb) cotBar(); if(!KC.list.length) return; const R = cotRes(), dark = themeNow() === "dark"; const sp = cotGap(), big = sp*view.s > 120;
  ctx.save(); ctx.setLineDash([]); KC.list.forEach(c=>{ const o = R[c.id], [x, y] = toPx(c.x, c.y), k = cotCol(cotSt(o)), sec = z=>{ ctx.beginPath(); if(c.t === "box") ctx.rect(x - c.b/2000*view.s, y - c.h/2000*view.s, c.b/1000*view.s, c.h/1000*view.s); else ctx.arc(x, y, Math.max(3, cotDia(c, z)/2*view.s), 0, Math.PI*2); };
    ctx.strokeStyle = cotRgb(k, 0.8); ctx.lineWidth = KC.sel === c.id ? 3 : 1.8; sec(c.z0); ctx.fillStyle = cotRgb(k, 1, 0.16); ctx.fill(); ctx.stroke(); if(c.t !== "box" && cotDia(c, c.z0 + cotLen(c)) !== cotDia(c, c.z0)){ sec(c.z0 + cotLen(c)); ctx.stroke(); }
    if(!big) return; const r = (c.t === "box" ? Math.max(c.b, c.h)/2000 : cotDia(c, c.z0)/2)*view.s, q = Math.min(sp*view.s*0.3, r*0.72 + 26);
    [["t", 1, -1, "Đỉnh"], ["b", -1, 1, "Đáy"]].forEach(([e, a, b, t])=>{ if(!o[e] || !cotSh(e)) return; const P = [x + a*q, y + b*q]; ctx.fillStyle = dark ? "#e6edf3" : "#1d2125"; ctx.beginPath(); ctx.arc(P[0], P[1], 3, 0, Math.PI*2); ctx.fill(); const sx = (o[e].dx || 0) < -0.0005 ? -1 : 1, sy = (o[e].dy || 0) < -0.0005 ? -1 : 1; cotArr(ctx, P, [1, 0], [0, -1], o[e], 3, [t, P[0] - sx*20, P[1] + sy*13], dark); cotZc(ctx, P[0] - sx*30, P[1] + (e === "t" ? (sy < 0 ? -40 : -26) : sy > 0 ? 40 : 26), o[e], dark); }); });
  ctx.restore(); }
function cotZ(LV){ if(!KC.list.length) return LV; if(LV.length > 1) return LV; return [Math.min(...KC.list.map(c=>c.z0))]; }        // khung 1 tầng: đặt mặt khung ở chân cột
// khung bao cho 3D: [zmin, zmax]
function cotZr(LV){ let a = LV[0], b = LV[LV.length - 1]; KC.list.forEach(c=>{ a = Math.min(a, c.z0); b = Math.max(b, c.z0 + cotLen(c)); }); return [a, b]; }
const COT_AL = [[0.26, "Mờ"], [0.55, "Vừa"], [0.95, "Đậm"]]; let KC_L = null;
const COT_MANY = 30;      // trang PDF: quá số cột này thì hình chỉ ghi số ở mục vượt dung sai (KC.rep = đang vẽ cho PDF)
// viền ngoài của cột nhiều đoạn: nét của từng đoạn, bỏ phần nằm trong các đoạn khác → đúng hình ống – côn – ống
function cotEdge(c, HS, col, lw){ const add = (p, h)=>{ h.forEach((q, n)=>n ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); }; c.strokeStyle = col; c.lineWidth = lw;
  HS.forEach((h, i)=>{ c.save(); HS.forEach((g, j)=>{ if(j === i) return; const p = new Path2D(); p.rect(-1e5, -1e5, 2e5, 2e5); add(p, g); c.clip(p, "evenodd"); }); const p = new Path2D(); add(p, h); c.stroke(p); c.restore(); }); }
// cột đang chọn: ghi cỡ ống / côn từng đoạn bên phải cột
function cotSegLab(c, o, pr, dark){ if(o.t === "box") return; const fs = Math.round(12*(typeof LOOK !== "undefined" ? LOOK.fs : 1)), ca = Math.cos(V3.az), sa = Math.sin(V3.az), R0 = Math.max(...o.seg.map(s=>Math.max(s[0], s[1])))/2000, side = z=>pr(o.x + ca*R0, o.y - sa*R0, z), P0 = side(o.z0), P1 = side(o.z0 + cotLen(o)); if(Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) < o.seg.length*(fs + 4)) return;
  const col = dark ? "#e6edf3" : "#1d2125", bg = dark ? "#11161b" : "#fff"; let z = o.z0; c.save(); c.setLineDash([]); c.font = `bold ${fs}px ` + css("--sans"); c.textAlign = "left"; c.textBaseline = "middle"; c.lineJoin = "round";
  o.seg.forEach(s=>{ const ze = z + s[2]/1000, A = side(z), B = side(ze), x = A[0] + 9, y = (A[1] + B[1])/2, t = (+s[0] === +s[1] ? `Ø${s[0]}` : `Côn Ø${s[0]} → Ø${s[1]}`) + ` · dài ${s[2]}`; c.strokeStyle = col; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, A[1]); c.lineTo(x, B[1]); [A[1], B[1]].forEach(v=>{ c.moveTo(x - 4, v); c.lineTo(x + 4, v); }); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = bg; c.strokeText(t, x + 8, y); c.fillStyle = col; c.fillText(t, x + 8, y); z = ze; }); c.restore(); }
function cotDraw3D(c0, pr, dark, sc){ KC.scr = []; if(!KC.list.length) return; const R = cotRes(), ca = Math.cos(V3.az), sa = Math.sin(V3.az), dep = q=>q.x*sa + q.y*ca, few = KC.list.length <= 40, hush = KC.rep && KC.list.length > COT_MANY;
  // cột vẽ đặc vào 1 lớp riêng rồi phủ lên màn hình với độ mờ KC.al → mũi tên, số lệch, đường trục nổi rõ
  KC_L = KC_L || document.createElement("canvas"); if(KC_L.width !== c0.canvas.width || KC_L.height !== c0.canvas.height){ KC_L.width = c0.canvas.width; KC_L.height = c0.canvas.height; } let c = KC_L.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, KC_L.width, KC_L.height); c.setTransform(c0.getTransform());
  const L = KC.list.slice().sort((a, b)=>dep(b) - dep(a)), SEL = []; c.setLineDash([]); c.lineJoin = "round";
  L.forEach(o=>{ const st = cotSt(R[o.id]), K = cotCol(st), al = st ? 1 : 0.5, z1 = o.z0 + cotLen(o), H = [], HS = [], N = o.t === "box" ? 4 : 32;
    const ring = (d, z)=>Array.from({length: N}, (_, i)=>{ const a = (i + 0.5)*2*Math.PI/N; return o.t === "box" ? [o.x + (i === 0 || i === 3 ? 1 : -1)*o.b/2000, o.y + (i < 2 ? 1 : -1)*o.h/2000, z] : [o.x + d/2*Math.cos(a), o.y + d/2*Math.sin(a), z]; });
    let z = o.z0; (o.t === "box" ? [[0, 0, o.H]] : o.seg).forEach(s=>{ const ze = z + s[2]/1000, A = ring(s[0]/1000, z), B = ring(s[1]/1000, ze);
      for(let i = 0; i < N; i++){ const j = (i + 1) % N, mx = (A[i][0] + A[j][0])/2 - o.x, my = (A[i][1] + A[j][1])/2 - o.y, l = Math.hypot(mx, my) || 1; if((mx*sa + my*ca) >= 0) continue;        // mặt sau không vẽ
        const nx = (mx*ca - my*sa)/l, k = 0.74 + 0.34*Math.max(0, 0.75 - 0.75*(nx + 0.35)*(nx + 0.35)), Q = [A[i], A[j], B[j], B[i]].map(q=>pr(...q)); c.beginPath(); Q.forEach((q, n)=>n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = cotRgb(K, k, al); c.fill(); if(o.t === "box"){ c.strokeStyle = cotRgb(K, 0.5, Math.max(al, 0.7)); c.lineWidth = 1; c.stroke(); } else if(st){ c.strokeStyle = cotRgb(K, k); c.lineWidth = 0.8; c.stroke(); } }
      { const h = A.concat(B).map(v=>pr(...v)); H.push(...h); HS.push(v3Hull(h)); }
      if(o.t !== "box"){ c.strokeStyle = cotRgb(K, 0.5, 0.75); c.lineWidth = 1; [A, B].forEach(q=>{ c.beginPath(); let on = false; for(let i = 0; i <= N; i++){ const v = q[i % N], vis = (v[0] - o.x)*sa + (v[1] - o.y)*ca < 1e-9; if(vis){ const w = pr(...v); on ? c.lineTo(w[0], w[1]) : c.moveTo(w[0], w[1]); } on = vis; } c.stroke(); }); }
      z = ze; });
    { const T = ring(o.t === "box" ? 0 : o.seg[o.seg.length - 1][1]/1000, z1).map(q=>pr(...q)); c.beginPath(); T.forEach((q, n)=>n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = cotRgb(K, 1.25, al); c.fill(); c.strokeStyle = cotRgb(K, 0.5, 0.8); c.lineWidth = 1; c.stroke(); }
    const hull = v3Hull(H); KC.scr.push({id: o.id, h: hull, hs: HS}); if(KC.sel === o.id) SEL.push(HS); });
  c = c0; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = KC.al; c.drawImage(KC_L, 0, 0); c.restore(); c.save(); c.setLineDash([]); c.lineJoin = "round";
  // viền cột + đường tim
  L.forEach(o=>{ const h = KC.scr.find(q=>q.id === o.id).hs, K = cotCol(cotSt(R[o.id])), a = pr(o.x, o.y, o.z0), b = pr(o.x, o.y, o.z0 + cotLen(o)); cotEdge(c, h, cotRgb(K, 0.8, 0.9), 1.3); c.strokeStyle = cotRgb(K, 0.7, 0.7); c.lineWidth = 1.1; c.setLineDash([9, 3, 2, 3]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]); });
  SEL.forEach(h=>cotEdge(c, h, "#f07d1a", 2.5));
  // điểm bắn
  pts.forEach(p=>{ if(!p.kc || !cotBy(p.kc.n) || p.kc.u === false || !cotSh(p.kc.e)) return; const q = disp(p), s = pr(q.x, q.y, zU(p)); c.beginPath(); c.arc(s[0], s[1], 3.6, 0, Math.PI*2); c.fillStyle = "#ffcb1f"; c.fill(); c.strokeStyle = "#1d2125"; c.lineWidth = 1.2; c.stroke(); });
  // mũi tên + tên cột: vẽ sau cùng để không bị cột che
  L.forEach(o=>{ const r = R[o.id], z1 = o.z0 + cotLen(o); [["b", o.z0], ["t", z1]].forEach(([e, z])=>{ const S = cotSh(e) && !(hush && !(r[e] && (r[e].ox || r[e].oy || r[e].oz))) ? r[e] : null, P = pr(o.x, o.y, z), un = (x, y)=>{ const q = pr(o.x + x, o.y + y, z), l = Math.hypot(q[0] - P[0], q[1] - P[1]); return l < 1e-6 ? null : [(q[0] - P[0])/l, (q[1] - P[1])/l, l]; }, ux = un(1, 0), uy = un(0, 1), w = (o.t === "box" ? Math.max(o.b, o.h)/2000 : cotDia(o, z)/2), rr = Math.max(4, w*Math.max(ux ? ux[2] : 0, uy ? uy[2] : 0));
      const top = Math.min(...(KC.scr.find(q=>q.id === o.id) || {h: [P]}).h.map(q=>q[1])), lab = e === "t" && (hush ? cotSt(r) === "bad" : few || KC.sel === o.id) ? [o.id, P[0], top - 12] : null; if(S || lab) cotArr(c, P, ux, uy, S || {}, rr, lab, dark); if(S) cotZc(c, P[0], e === "b" ? P[1] + rr*0.6 + 38 : top - 38, S, dark); }); if(KC.sel === o.id && !KC.rep) cotSegLab(c, o, pr, dark); });
  c.restore(); }
function cotTap3D(px, py){ const S = KC.scr.slice().reverse().find(s=>{ let ins = false; const h = s.h; for(let i = 0, j = h.length - 1; i < h.length; j = i++) if((h[i][1] > py) !== (h[j][1] > py) && px < (h[j][0] - h[i][0])*(py - h[i][1])/(h[j][1] - h[i][1]) + h[i][0]) ins = !ins; return ins; }); if(!S) return false; KC.sel = S.id; cotOpen("r"); return true; }

/* ---------- gắn cột ---------- */
const cotMake = ()=>{ const t = KC.ty, o = {t: t.t, z0: (+t.z0 || 0)/1000}; if(t.t === "box") Object.assign(o, {b: +t.b, h: +t.h, H: +t.H}); else o.seg = t.seg.map(s=>s.map(Number)); return o; };
function cotBad(){ const t = KC.ty; if(t.t === "box") return +t.b > 0 && +t.h > 0 && +t.H > 0 ? "" : "Nhập đủ B, H và chiều cao cột"; return t.seg.length && t.seg.every(s=>+s[0] > 0 && +s[1] > 0 && +s[2] > 0) ? "" : "Nhập đủ Ø và chiều dài từng đoạn"; }
function cotName(x, y){ if(typeof gridIsMade === "function" && gridIsMade()){ const gi = gridInfo(), at = (o, S, v)=>{ let a = +o || 0, i = 0; if(Math.abs(a - v) < 0.3) return 0; for(const d of S){ a += d/1000; i++; if(Math.abs(a - v) < 0.3) return i; } return -1; }, i = at(GRID.x0, gi.sx, x), j = at(GRID.y0, gi.sy, y); if(i >= 0 && j >= 0) return gridAx("x", i) + "-" + gridAx("y", j); }
  let n = 1; while(cotBy("C" + n)) n++; return "C" + n; }
const cotDims = c=>JSON.stringify([c.t, c.z0, c.b, c.h, c.H, c.seg]);
function cotDel(id){ KC.list = KC.list.filter(c=>c.id !== id); pts.forEach(p=>{ if(p.kc && p.kc.n === id) delete p.kc; }); if(KC.sel === id) KC.sel = null; }
function cotPut(x, y){ const o = cotMake(), c = KC.list.find(k=>Math.hypot(k.x - x, k.y - y) < 0.3); if(c){ if(cotDims(c) === cotDims(o)) return "same"; ["b", "h", "H", "seg"].forEach(k=>delete c[k]); Object.assign(c, o); return "upd"; } let id = cotName(x, y); if(cotBy(id)){ let n = 2; while(cotBy(id + "." + n)) n++; id += "." + n; } KC.list.push(Object.assign({id, x, y}, o)); return "new"; }
const cotDone = ()=>{ save(); cotSave(); renderTable(); draw(); if(V3.on) v3Draw(); };
function cotPick(){ const e = cotBad(); if(e){ toast(e, 2500); return; } cotHide(); startPick((x, y)=>{ const r = cotPut(x, y); if(r === "same"){ const c = KC.list.find(k=>Math.hypot(k.x - x, k.y - y) < 0.3); if(pts.some(p=>p.kc && p.kc.n === c.id)) toast(`Cột ${c.id} đã có điểm bắn – muốn bỏ thì xoá trong bảng Kết quả`, 3000); else { cotDel(c.id); toast("Đã bỏ cột " + c.id, 1500); } } cotDone(); cotBar(); }, "Chạm giao trục để gắn cột. Chạm lại cột vừa gắn để bỏ."); KC.pk = true; cotBar(); }
function cotAll(){ const e = cotBad(); if(e){ toast(e, 2500); return; } const I = v3Ints(), n = I.length/2; if(!n){ toast("Chưa có giao trục – mở bản vẽ hoặc tạo Khung lưới trục trước", 3500); return; } if(n > 400){ toast(`Bản vẽ có ${n} giao điểm – nhiều quá, hãy dùng Chạm giao trục`, 3500); return; }
  const go = ()=>{ for(let i = 0; i < I.length; i += 2) cotPut(I[i], I[i + 1]); cotDone(); toast(`Đã gắn cột vào ${n} giao trục`, 2000); cotOpen("r"); }; if(n > 30) mpick({menu: true, title: `Gắn cột vào ${n} giao trục?`, items: [{val: "y", label: "Gắn tất cả", sub: "chỗ không có cột thì xoá sau"}], onPick: go}); else go(); }
// điểm đã bắn từ trước nằm trên mặt cột → gán
function cotScan(){ let n = 0; pts.forEach(p=>{ if(p.kc || p.ctr || p.tl || p.col || p.E == null || (CAL.pairs || []).some(k=>k.pid === p.id)) return; const f = cotFind(p, 0.06); if(f){ p.kc = Object.assign(f, {s: cotStn(p), o: KC.off}); n++; } }); if(n) cotDone(); toast(n ? `Đã gán ${n} điểm vào cột` : "Không có điểm nào nằm trên mặt cột (cách ≤ 60 mm)", 3000); cotPaint(); }
function cotShoot(on){ KC.on = on; if(on){ try{ if(TLT.on) tiltStop(); if(COLV.on) colStop(); if(TWO.on) twoSet(false); if(CTR.on) ctrStop(); if(typeof PP !== "undefined" && PP.on) ppStop(); }catch(e){} cotHide(); try{ lpClose(); }catch(e){} if(typeof goMeas === "function") try{ goMeas(); }catch(e){} toast("Bắn đáy và đỉnh cột – app tự nhận cột nào, đáy hay đỉnh", 3500); } cotBar(); }
function cotBar(){ let B = $("cotBar"); if(!B){ B = document.createElement("div"); B.id = "cotBar"; B.className = "flbar ctrbar ppbar"; document.body.appendChild(B); B.onclick = e=>{ const a = e.target.dataset.a; if(a === "x"){ if(KC.pk){ KC.pk = false; endPick(); cotBar(); cotOpen("r"); } else cotShoot(false); } else if(a === "r") cotOpen("r"); }; }
  if(KC.pk && !pickCb) KC.pk = false; B.hidden = !KC.on && !KC.pk; if(B.hidden) return; B.innerHTML = KC.pk ? `<b>Gắn cột</b><span>đã có ${KC.list.length}</span><button type="button" data-a="x" class="pri">Xong</button>` : `<b>Bắn cột</b><span>đáy · đỉnh</span><button type="button" data-a="r">Kết quả</button><button type="button" data-a="x">Dừng</button>`; }

// đổi kiểu cột (thêm đoạn, sửa Ø…) → cột đã gắn còn kích thước cũ: nút cập nhật, giữ nguyên điểm bắn
// chỉ đụng tới cột CÙNG KIỂU với cột đang chọn (chưa chọn: chỉ khi mọi cột cùng 1 kiểu) → job có nhiều kiểu cột không bị ghi đè
const cotOld = ()=>{ if(cotBad() || !KC.list.length) return []; const d = cotDims(cotMake()), a = cotBy(KC.sel), k = cotDims(a || KC.list[0]); if(k === d || (!a && KC.list.some(c=>cotDims(c) !== k))) return []; return KC.list.filter(c=>cotDims(c) === k); };
function cotUpd(one){ const L = cotOld().filter(c=>!one || c.id === KC.sel); L.forEach(c=>{ ["b", "h", "H", "seg"].forEach(k=>delete c[k]); Object.assign(c, cotMake()); }); cotDone(); cotPaint(); toast(`Đã cập nhật ${L.length} cột theo kiểu mới`, 2000); }

/* ---------- bảng ---------- */
const cotHide = ()=>{ const P = $("cotP"); if(P) P.hidden = true; };
function cotOpen(tab){ try{ lpClose(); }catch(e){} try{ homeClose(); }catch(e){} let P = $("cotP");
  if(!P){ P = document.createElement("div"); P.id = "cotP"; P.setAttribute("role", "dialog"); P.setAttribute("aria-label", "Cột 3D"); P.innerHTML = '<div class="fhd"><span class="grip" aria-hidden="true">⋮⋮</span><b>Cột 3D</b><div class="lks" id="cotTb"><button type="button" data-tb="k">Kiểu cột</button><button type="button" data-tb="q">Quét hộp</button><button type="button" data-tb="r">Kết quả</button></div><button type="button" class="fx" aria-label="Đóng">×</button></div><div id="cotB"></div>'; document.body.appendChild(P); floatify(P, "cot");
    $("cotTb").onclick = e=>{ const t = e.target.dataset.tb; if(t){ KC.tab = t; cotPaint(); } }; $("cotB").onclick = cotClick; $("cotB").onchange = cotChange; $("cotB").addEventListener("keydown", e=>e.stopPropagation()); }
  KC.tab = tab || (KC.list.length ? "r" : "k"); P.hidden = false; cotPaint(); P._place(); }
function cotPaint(){ const E = $("cotB"); if(!E || $("cotP").hidden) return; $("cotTb").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.tb === KC.tab))); const t = KC.ty, inp = (k, v, l)=>`<label>${l}<input data-f="${k}" type="number" step="any" inputmode="decimal" value="${v}"></label>`;
  if(KC.tab === "q"){ bxPaint(E); return; }
  if(KC.tab === "k"){ let z = +t.z0 || 0;
    E.innerHTML = `<div class="lks"><button type="button" data-t="round" aria-pressed="${t.t !== "box"}">Cột tròn</button><button type="button" data-t="box" aria-pressed="${t.t === "box"}">Cột hộp</button></div>`
      + (t.t === "box" ? `<div class="ctg">${inp("b", t.b, "B theo X (mm)")}${inp("h", t.h, "H theo Y (mm)")}${inp("H", t.H, "Cao (mm)")}</div>`
        : `<div class="ctscr"><table class="ctt"><thead><tr><th>Đoạn</th><th>Ø dưới</th><th>Ø trên</th><th>Dài</th><th>Z đến</th><th></th></tr></thead><tbody>${t.seg.map((s, i)=>{ z += +s[2] || 0; return `<tr><td>${i + 1}${+s[0] !== +s[1] ? " côn" : ""}</td>${[0, 1, 2].map(j=>`<td><input data-s="${i}" data-j="${j}" type="number" step="any" inputmode="decimal" value="${s[j]}"></td>`).join("")}<td>${z}</td><td>${t.seg.length > 1 ? `<button type="button" data-ds="${i}" aria-label="Xoá đoạn ${i + 1}">✕</button>` : ""}</td></tr>`; }).join("")}</tbody></table></div><button type="button" id="ctAdd">＋ Thêm đoạn (từ chân lên)</button>`)
      + `<div class="ctg">${inp("z0", t.z0, "Chân Z (mm)")}${inp("off", KC.off, "Bù gương (mm)")}${inp("rate", KC.rate, "Nghiêng mm/m")}${inp("max", KC.max, "Tối đa (mm)")}</div>${(()=>{ const O = cotOld(), one = O.find(c=>c.id === KC.sel); return O.length ? `<div class="ctf">${one && O.length > 1 ? `<button type="button" id="ctU1">Cập nhật cột ${esc(one.id)}</button>` : ""}<button type="button" id="ctUa">Cập nhật ${O.length > 1 ? one ? `${O.length} cột cùng kiểu` : `cả ${O.length} cột đã gắn` : `cột ${esc(O[0].id)}`}</button></div>` : ""; })()}
      <div class="ctf"><button type="button" id="ctPick" class="primary">Chạm giao trục để gắn</button><button type="button" id="ctAll">Gắn mọi giao trục</button></div>`; return; }
  const R = cotRes(), n = {b: 0, t: 0, x: 0}; KC.list.forEach(c=>{ const r = R[c.id]; if(r.b) n.b++; if(r.t) n.t++; if(r.st === "bad") n.x++; }); const td = (s, k)=>!s ? "<td>·</td>" : `<td class="${s["o" + k] ? "bad" : "ok"}">${cMm(s["d" + k])}</td>`;
  const c = KC.sel && cotBy(KC.sel), r = c && R[c.id];
  E.innerHTML = KC.list.length ? `<div class="ctn">${KC.list.length} cột · đã bắn đáy ${n.b}, đỉnh ${n.t}${n.x ? ` · <b class="bad">${n.x} vượt</b>` : ""}</div>
    <div class="ctscr"><table class="ctt ctr"><thead><tr><th rowspan="2">Cột</th><th colspan="2">Đáy (mm)</th><th colspan="2">Đỉnh (mm)</th><th rowspan="2">Nghiêng</th></tr><tr><th>ΔX</th><th>ΔY</th><th>ΔX</th><th>ΔY</th></tr></thead><tbody>${KC.list.map(o=>{ const q = R[o.id]; return `<tr data-c="${esc(o.id)}" class="${o.id === KC.sel ? "on" : ""}"><td>${esc(o.id)}</td>${td(q.b, "x")}${td(q.b, "y")}${td(q.t, "x")}${td(q.t, "y")}<td class="${q.tilt ? (q.tilt.ok ? "ok" : "bad") : ""}">${q.tilt ? cotT1(q.tilt.d*1000) + (q.tilt.full ? "" : "*") : "·"}</td></tr>`; }).join("")}</tbody></table></div>
    ${c ? `<div class="ctc"><b>${esc(c.id)}</b> · ${cotStr(c)} · cao ${Math.round(cotLen(c)*1000)}<br>${["b", "t"].map(e=>{ const s = r[e], nm = e === "b" ? "Đáy" : "Đỉnh"; return s ? `${nm}: ${s.n} điểm${s.dz != null ? `, ΔZ ${cMm(s.dz)}` : ""}${s.dr != null ? `, Ø đo ${Math.abs(s.dr*2000) < 0.05 ? "" : s.dr > 0 ? "+" : "−"}${cotT1(Math.abs(s.dr*2000))} mm` : ""}${s.est ? " (chưa rõ trạm máy – chỉ gần đúng)" : s.side ? ` <b class="bad">(ngắm lệch giữa cột ${Math.round(s.side*1000)} mm, nên bắn 3 điểm)</b>` : ""}` : `${nm}: chưa bắn`; }).join(" · ")}${r.tilt ? `<br>Nghiêng X ${cMm(r.tilt.x)} · Y ${cMm(r.tilt.y)} trên ${r.tilt.h.toFixed(2).replace(".", ",")} m, cho phép ${cotT1(r.tilt.al)} mm${r.tilt.full ? "" : " · * mới có 1 phương"}` : ""}<div class="ctf"><button type="button" id="ctClr">Xoá điểm bắn khỏi cột</button><button type="button" id="ctDel" class="bad">Xoá cột</button></div></div>` : ""}
    <div class="lkr"><span>Hiện mục</span><div class="lks">${[["b", "Đáy"], ["t", "Đỉnh"], ["a", "Cả hai"]].map(([k, l])=>`<button type="button" data-sec="${k}" aria-pressed="${KC.sec === k}">${l}</button>`).join("")}</div></div>
    <div class="lkr"><span>Cột trong 3D</span><div class="lks">${COT_AL.map(([v, l])=>`<button type="button" data-al="${v}" aria-pressed="${KC.al === v}">${l}</button>`).join("")}</div></div>
    <div class="ctf"><button type="button" id="ctOn" class="primary">${KC.on ? "Dừng bắn cột" : "Bắn đáy / đỉnh"}</button><button type="button" id="ctScan">Gán điểm đã bắn</button><button type="button" id="ct3">${V3.on ? "Xem 2D" : "Xem 3D"}</button></div>` : `<p class="ctn">Chưa có cột. Vào Kiểu cột, nhập kích thước rồi gắn vào giao trục.</p>`; }
function cotChange(e){ if(KC.tab === "q"){ bxChange(e); return; }  const i = e.target, v = i.value === "" ? 0 : +i.value; if(i.dataset.s != null){ const s = KC.ty.seg[+i.dataset.s], j = +i.dataset.j, was = s[0] === s[1]; s[j] = Math.max(0, v); if(j === 0 && was) s[1] = s[0]; }
  else { const k = i.dataset.f; if(["off", "rate", "max"].includes(k)) KC[k] = k === "off" ? v : Math.max(0, v); else KC.ty[k] = k === "z0" ? v : Math.max(0, v); } cotSave(); setTimeout(()=>{ const a = document.activeElement, q = a && a.dataset && $("cotB").contains(a) ? (a.dataset.s != null ? `[data-s="${a.dataset.s}"][data-j="${a.dataset.j}"]` : a.dataset.f ? `[data-f="${a.dataset.f}"]` : "") : ""; cotPaint(); const b = q && $("cotB").querySelector(q); if(b){ b.focus(); b.select(); } draw(); if(V3.on) v3Draw(); }, 0); }
function cotClick(e){ if(KC.tab === "q"){ bxClick(e); return; }  const b = e.target.closest("button"), tr = e.target.closest("tr[data-c]"); if(tr){ KC.sel = KC.sel === tr.dataset.c ? null : tr.dataset.c; cotPaint(); draw(); if(V3.on) v3Draw(); return; } if(!b) return;
  if(b.dataset.sec){ KC.sec = b.dataset.sec; cotSave(); cotPaint(); draw(); if(V3.on) v3Draw(); } else if(b.dataset.al){ KC.al = +b.dataset.al; cotSave(); cotPaint(); if(V3.on) v3Draw(); } else if(b.dataset.t){ KC.ty.t = b.dataset.t; cotSave(); cotPaint(); } else if(b.dataset.ds != null){ KC.ty.seg.splice(+b.dataset.ds, 1); cotSave(); cotPaint(); }
  else if(b.id === "ctAdd"){ const l = KC.ty.seg[KC.ty.seg.length - 1]; KC.ty.seg.push([l[1], l[1], 1000]); cotSave(); cotPaint(); } else if(b.id === "ctU1" || b.id === "ctUa") cotUpd(b.id === "ctU1"); else if(b.id === "ctPick") cotPick(); else if(b.id === "ctAll") cotAll(); else if(b.id === "ctOn") cotShoot(!KC.on), cotPaint(); else if(b.id === "ctScan") cotScan(); else if(b.id === "ct3"){ v3Toggle(!V3.on); cotPaint(); }
  else if(b.id === "ctClr"){ let n = 0; pts.forEach(p=>{ if(p.kc && p.kc.n === KC.sel){ delete p.kc; n++; } }); cotDone(); cotPaint(); toast(`Đã gỡ ${n} điểm khỏi cột (điểm vẫn còn trong danh sách)`, 2500); } else if(b.id === "ctDel"){ cotDel(KC.sel); cotDone(); cotPaint(); } }
// bảng Điểm mới nhất
function cotCard(p){ const c = cotBy(p.kc.n), r = c && cotRes()[c.id], s = r && r[p.kc.e], raw = `<div class="coords"><span>E ${p.E.toFixed(3)}</span><span>N ${p.N.toFixed(3)}</span><span>H ${p.H == null ? "—" : p.H.toFixed(3)}</span></div>`; if(!s) return `<div class="lh"><span class="pid">${esc(p.id)}</span><span class="where">cột ${esc(p.kc.n)}</span></div>` + raw;
  const al = s.ox || s.oy || s.oz, nx = s.side ? `⚠ Tia ngắm lệch giữa cột ${Math.round(s.side*1000)} mm. Bắn thêm 2 điểm hai bên để ra tâm đúng.` : c.t === "box" && (s.dx == null || s.dy == null) ? `Bắn thêm mặt ${s.dx == null ? "vuông góc trục X" : "vuông góc trục Y"} để có Δ${s.dx == null ? "X" : "Y"}.` : !r.t ? "Bắn tiếp <b>đỉnh cột</b>." : !r.b ? "Bắn tiếp <b>đáy cột</b>." : "";
  return `<div class="lh"><span class="pid">${esc(c.id)}</span><span class="where">${p.kc.e === "b" ? "đáy" : "đỉnh"} · ${cotStr(c)} · ${s.n} điểm</span><span class="badge ${al ? "bad" : "ok"}">${al ? "Vượt dung sai" : "Đạt"}</span></div><div class="dtiles"><div class="dt${s.ox ? " over" : ""}"><i>ΔX mm</i><b>${cMm(s.dx)}</b></div><div class="dt${s.oy ? " over" : ""}"><i>ΔY mm</i><b>${cMm(s.dy)}</b></div><div class="dt${r.tilt && !r.tilt.ok ? " over" : ""}"><i>Nghiêng mm</i><b>${r.tilt ? cotT1(r.tilt.d*1000) : "—"}</b></div>${s.dz != null ? `<div class="dt${s.oz ? " over" : ""}"><i>ΔZ mm</i><b>${cMm(s.dz)}</b></div>` : ""}</div>${nx ? `<div class="twoinfo">${nx}</div>` : ""}` + raw; }
