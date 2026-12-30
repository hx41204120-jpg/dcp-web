"use strict";
/* =====================================================================
   1.73.0: CHỌN TRƯỚC – RA LỆNH SAU (công cụ Quét chọn)
   - Kéo khung nhiều lần = chọn cộng dồn; chạm 1 nét = thêm / bỏ nét đó.
   - Chọn xong: Xoá · Move · Copy · Offset · → Đường tâm · Tim giữa (2 mép dầm).
   - Đoạn của bản vẽ gốc: Move / đổi thành đường tâm = xoá đoạn gốc (danh sách cắt của trim.js) + thêm nét mới; file gốc không đổi.
   CT.sel: Map khoá → {k: "drw" | "cl" | "mea" | "seg", o: đối tượng, s: [a, b]}
   ===================================================================== */
CT.sel = new Map();
const selSegKey = s=>[s[0].x, s[0].y, s[1].x, s[1].y].map(v=>v.toFixed(5)).join();
const selKey = i=>i.k === "seg" ? selSegKey(i.s) : i.o;
function selClean(){ CT.sel.forEach((i, k)=>{ const A = i.k === "drw" ? CLN.drw || [] : i.k === "cl" ? CLN.list : i.k === "mea" ? MEAS.list : null; if(A && !A.includes(i.o)) CT.sel.delete(k); }); }      // hoàn tác thay đối tượng → bỏ chọn
const selItems = ()=>{ selClean(); return [...CT.sel.values()]; };
function selFrom(H){ return [].concat(H.dI.map(i=>({k: "drw", o: CLN.drw[i]})), H.cI.map(i=>({k: "cl", o: CLN.list[i]})), H.mI.map(i=>({k: "mea", o: MEAS.list[i]})), H.S.map(s=>({k: "seg", s}))); }
// các đoạn thẳng (chuỗi điểm) của 1 đối tượng để tô sáng / xem trước
function selPath(i, f){ f = f || (q=>q); if(i.k === "seg") return [i.s.map(f)]; if(i.k === "cl" || i.k === "mea") return [[f(i.o.a), f(i.o.b)]];
  const d = i.o; if(d.t === "circ"){ const c = f(d.p[0]), P = []; for(let j = 0; j <= 48; j++){ const a = j/24*Math.PI; P.push({x: c.x + d.r*Math.cos(a), y: c.y + d.r*Math.sin(a)}); } return [P]; }
  if(d.t === "txt"){ const q = f(d.p[0]), e = 8/view.s; return [[{x: q.x - e, y: q.y}, {x: q.x + e, y: q.y}]]; }
  return [drPath(d, (x, y)=>f({x, y}))]; }
function selStroke(L){ ctx.beginPath(); L.forEach(P=>P.forEach((q, j)=>{ const a = toPx(q.x, q.y); j ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); })); ctx.stroke(); }
const _drDraw2Ds = drDraw2D;
drDraw2D = function(){ _drDraw2Ds(); if(!CT.sel.size) return; const I = selItems(); ctx.save(); ctx.setLineDash([]); ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 4; ctx.globalAlpha = 0.85; I.forEach(i=>selStroke(selPath(i))); ctx.restore(); };

/* ---- quét / chạm ---- */
ctWin = function(a, b){ const H = ctWinHits(a, b), I = selFrom(H); if(!I.length){ toast(H.cross ? "Khung không chạm nét nào" : "Không có nét nào nằm gọn trong khung – kéo từ phải sang trái để chọn cả nét chạm khung", 2400); return; }
  I.forEach(i=>CT.sel.set(selKey(i), i)); };
function selTap(x, y, raw){ const h = typeof meHit === "function" ? meHit(raw[0], raw[1]) : null; if(h) return {k: "mea", o: MEAS.list[h.i]};
  const o = ct2Hit(x, y), l = DWG.loaded ? ctLineAt(x, y) : null; if(o && (!l || l.cl != null || o.d <= l.d + 4/view.s)) return {k: o.k, o: (o.k === "cl" ? CLN.list : CLN.drw)[o.i]};
  return l && l.cl == null ? {k: "seg", s: [l.a, l.b]} : null; }

/* ---- thanh lệnh ---- */
function selBar(){ const B = $("ctBar"); if(!B) return; let S = $("ctSel"); if(!S){ S = document.createElement("div"); S.id = "ctSel"; S.className = "ctsel"; B.appendChild(S); }
  const n = CT.tool === "win" ? selItems().length : 0; S.hidden = !n; if(!n){ S.innerHTML = ""; return; } $("ctFoot").hidden = true;
  S.innerHTML = `<b>Đã chọn ${n} nét – quét / chạm thêm, hoặc:</b><div>` + [["del", "Xoá"], ["smove", "Move"], ["scopy", "Copy"], ["soff", "Offset"], ["cl", "→ Đường tâm"], ["mid", "Tim giữa"], ["x", "Bỏ chọn"]].map(([k, t])=>`<button type="button" data-s="${k}"${k === "mid" && n < 2 ? " disabled" : ""}>${t}</button>`).join("") + `</div>`;
  S.querySelectorAll("button").forEach(b=>b.onclick = ()=>selCmd(b.dataset.s)); }
function selGo(t){ if(pickCb){ try{ endPick(); }catch(e){} } CT.tool = t; CT.pts = []; CT.a = null; draw(); ctArm(); }
const _ctToolS = ctTool; ctTool = function(k){ CT.sel.clear(); CT.soff = 0; _ctToolS(k); selBar(); draw(); };
const _ctArmS = ctArm;
ctArm = function(){ const k = CT.tool, n = (CT.pts || []).length;
  if(k !== "smove" && k !== "scopy" && k !== "soff"){ _ctArmS(); selBar(); return; }
  const m = k === "soff" ? `Offset ${Math.round(CT.soff*1000)} mm: chạm vào PHÍA cần dời tới` : (k === "smove" ? "Move: " : "Copy: ") + (n ? "chạm ĐIỂM ĐẾN" : "KÉO từ điểm gốc tới điểm đến, hoặc chạm ĐIỂM GỐC");
  selBar(); ctHint(m); ctInUi(n ? "area" : null, n); startPick((x, y)=>{ endPick(); ctAct(x, y); }, m + ". Esc để thoát.", k === "soff"); };
const _ctActS = ctAct;
ctAct = function(x, y){ const k = CT.tool, P = CT.pts = CT.pts || [];
  if(k === "win" && !P.length){ const i = selTap(x, y, pickRaw || toPx(x, y)); if(i){ const q = selKey(i); CT.sel.has(q) ? CT.sel.delete(q) : CT.sel.set(q, i); draw(); ctArm(); return; } }
  if(k === "soff"){ const N = selItems().map(i=>selOff(i, CT.soff, {x, y})).filter(Boolean); N.forEach(selAdd); if(N.length) clSave(); selGo("win"); toast(N.length ? `Đã offset ${N.length} nét ${Math.round(CT.soff*1000)} mm` : "Không offset được nét đã chọn", 2000); return; }
  if(k === "smove" || k === "scopy"){ if(!P.length){ P.push({x, y}); draw(); ctArm(); return; } selShift(x - P[0].x, y - P[0].y, k === "scopy"); return; }
  _ctActS(x, y); };

/* ---- lệnh ---- */
const selCopy = o=>JSON.parse(JSON.stringify(o));
function selAdd(i){ if(i.k === "cl") CLN.list.push(i.o); else (CLN.drw = CLN.drw || []).push(i.o); }
function selTrim(S){ if(!S.length) return; DEVSET.trims = DEVSET.trims || {}; DEVSET.trims[DWG.name] = (DEVSET.trims[DWG.name] || []).concat(S.map(s=>({x1: s[0].x, y1: s[0].y, x2: s[1].x, y2: s[1].y}))); devSave(); rebuildDrawing(); DEVVER++; renderTable(); }
function selRemove(I){ const D = new Set(I.map(i=>i.o)); CLN.drw = (CLN.drw || []).filter(d=>!D.has(d)); CLN.list = CLN.list.filter(d=>!D.has(d)); if(I.some(i=>i.k === "mea")){ MEAS.list = MEAS.list.filter(m=>!D.has(m)); meSave(); } selTrim(I.filter(i=>i.k === "seg").map(i=>i.s)); }
function selCmd(c){ const I = selItems(); if(c === "x"){ CT.sel.clear(); selGo("win"); return; } if(!I.length) return;
  if(c === "del"){ selRemove(I); CT.sel.clear(); clSave(); selGo("win"); toast(`Đã xoá ${I.length} nét – bấm ↶ để hoàn tác`, 2200); return; }
  if(c === "smove" || c === "scopy" || c === "soff"){ if(!I.some(i=>i.k !== "mea")){ toast("Kích thước chỉ xoá được, không dời / sao chép", 2200); return; }
    if(c !== "soff"){ selGo(c); return; }
    ctrDlg("Offset nét đã chọn", `<div class="plset"><label>Khoảng cách offset (mm)<input id="ctOff" type="number" inputmode="decimal" step="any" value="${CT.lastOff || 1000}"></label><div class="plinf">Bấm Tiếp rồi chạm vào phía cần dời tới.</div></div>`, ()=>{ const d = Math.abs(+$("ctOff").value || 0)/1000; if(!d) return; CT.lastOff = d*1000; CT.soff = d; selGo("soff"); }, "Tiếp"); return; }
  if(c === "cl"){ const U = I.filter(i=>i.k === "seg" || (i.k === "drw" && ["line", "pl", "rect"].includes(i.o.t))); if(!U.length){ toast("Chỉ đổi được đường thẳng, polyline, chữ nhật", 2200); return; }
    const N = []; U.forEach(i=>selPath(i).forEach(P=>{ for(let j = 1; j < P.length; j++) N.push({k: "cl", o: {a: {x: P[j-1].x, y: P[j-1].y}, b: {x: P[j].x, y: P[j].y}, name: ""}}); }));
    selRemove(U); N.forEach(selAdd); CT.sel.clear(); clSave(); selGo("win"); toast(`Đã đổi thành ${N.length} đường tâm`, 1800); return; }
  if(c === "mid"){ const r = selMid(I); if(typeof r === "string"){ toast(r, 3200); return; } CLN.list.push(r.l); CT.sel.clear(); clSave(); selGo("win"); toast(`Đã kẻ đường tâm giữa 2 mép cách nhau ${(r.w*1000).toFixed(1)} mm`, 3000); } }
function selShift(dx, dy, copy){ const I = selItems(), U = I.filter(i=>i.k !== "mea"), f = q=>Object.assign({}, q, {x: q.x + dx, y: q.y + dy}); if(Math.hypot(dx, dy) < 0.0005){ toast("2 điểm trùng nhau", 1500); CT.pts = []; ctArm(); return; }
  const N = U.map(i=>i.k === "seg" ? {k: "drw", o: {t: "line", p: i.s.map(f)}} : {k: i.k, o: ct2Map(selCopy(i.o), f)});
  if(!copy){ selRemove(U); CT.sel.clear(); N.forEach(i=>CT.sel.set(selKey(i), i)); }
  N.forEach(selAdd); clSave(); selGo("win"); toast(`${copy ? "Đã sao chép" : "Đã dời"} ${N.length} nét ${Math.round(Math.hypot(dx, dy)*1000)} mm${U.length < I.length ? " (bỏ qua kích thước)" : ""}`, 2200); }
// offset 1 đối tượng về phía điểm q
function selOff(i, d, q){
  const sd = (a, b)=>((q.x - a.x)*-(b.y - a.y) + (q.y - a.y)*(b.x - a.x)) >= 0 ? 1 : -1, sh = (a, b, o)=>{ const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y)/L*o, ny = (b.x - a.x)/L*o; return [{x: a.x + nx, y: a.y + ny}, {x: b.x + nx, y: b.y + ny}]; };
  if(i.k === "mea") return null; if(i.k === "cl"){ const [a, b] = sh(i.o.a, i.o.b, sd(i.o.a, i.o.b)*d); return {k: "cl", o: {a, b, name: ""}}; }
  if(i.k === "seg" || i.o.t === "line"){ const s = i.k === "seg" ? i.s : i.o.p; return {k: "drw", o: {t: "line", p: sh(s[0], s[1], sd(s[0], s[1])*d)}}; }
  const o = i.o; if(o.t === "circ"){ const c = o.p[0], r = o.r + (Math.hypot(q.x - c.x, q.y - c.y) > o.r ? d : -d); return r > 0.0005 ? {k: "drw", o: {t: "circ", p: [{x: c.x, y: c.y}], r}} : null; }
  if(o.t === "rect"){ const x0 = Math.min(o.p[0].x, o.p[1].x), x1 = Math.max(o.p[0].x, o.p[1].x), y0 = Math.min(o.p[0].y, o.p[1].y), y1 = Math.max(o.p[0].y, o.p[1].y), e = q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1 ? -d : d; return x1 - x0 + 2*e > 0.001 && y1 - y0 + 2*e > 0.001 ? {k: "drw", o: {t: "rect", p: [{x: x0 - e, y: y0 - e}, {x: x1 + e, y: y1 + e}]}} : null; }
  if(o.t !== "pl") return null;
  const P = o.p, n = P.length, S = []; for(let j = 0; j < (o.closed ? n : n - 1); j++) S.push([P[j], P[(j + 1) % n]]); let bi = 0, bd = Infinity; S.forEach((s, j)=>{ const r = clDist({a: s[0], b: s[1]}, q.x, q.y).d; if(r < bd){ bd = r; bi = j; } });
  const e = sd(S[bi][0], S[bi][1])*d, T = S.map(s=>sh(s[0], s[1], e)), X = (s, t)=>{ const ax = s[1].x - s[0].x, ay = s[1].y - s[0].y, bx = t[1].x - t[0].x, by = t[1].y - t[0].y, D = ax*by - ay*bx; if(Math.abs(D) < 1e-9*Math.hypot(ax, ay)*Math.hypot(bx, by) + 1e-15) return {x: t[0].x, y: t[0].y}; const k = ((t[0].x - s[0].x)*by - (t[0].y - s[0].y)*bx)/D; return {x: s[0].x + k*ax, y: s[0].y + k*ay}; };
  const R = o.closed ? T.map((t, j)=>X(T[(j + T.length - 1) % T.length], t)) : [T[0][0]].concat(T.slice(1).map((t, j)=>X(T[j], t)), [T[T.length - 1][1]]); return {k: "drw", o: {t: "pl", p: R, closed: !!o.closed}}; }
// đường tâm giữa 2 mép: nhiều nét song song (mép, cánh, bụng dầm) → lấy 2 nét NGOÀI CÙNG
function selMid(I){
  const L = I.map(i=>i.k === "seg" ? i.s : i.k === "cl" ? [i.o.a, i.o.b] : i.k === "drw" && i.o.t === "line" ? i.o.p : null).filter(s=>s && Math.hypot(s[1].x - s[0].x, s[1].y - s[0].y) > 0.001); if(L.length < 2) return "Chọn 2 mép dầm (đường thẳng) rồi bấm Tim giữa";
  const len = s=>Math.hypot(s[1].x - s[0].x, s[1].y - s[0].y), m = L.reduce((a, b)=>len(b) > len(a) ? b : a), l = len(m), ux = (m[1].x - m[0].x)/l, uy = (m[1].y - m[0].y)/l;
  if(L.some(s=>Math.abs((s[1].x - s[0].x)*uy - (s[1].y - s[0].y)*ux)/len(s) > Math.sin(2*Math.PI/180))) return "Các nét đã chọn không song song – chạm bỏ bớt, chỉ để lại 2 mép dầm";
  const N = s=>-(s[0].x + s[1].x)/2*uy + (s[0].y + s[1].y)/2*ux; L.sort((a, b)=>N(a) - N(b)); const A = L[0], B = L[L.length - 1], w = N(B) - N(A); if(w < 0.001) return "2 nét nằm trùng nhau – chọn 2 mép khác nhau";
  const T = q=>q.x*ux + q.y*uy, at = (s, t)=>{ const a = T(s[0]), b = T(s[1]), k = (t - a)/(b - a); return {x: s[0].x + k*(s[1].x - s[0].x), y: s[0].y + k*(s[1].y - s[0].y)}; }, E = [A[0], A[1], B[0], B[1]].map(T), mid = t=>{ const p = at(A, t), q = at(B, t); return {x: (p.x + q.x)/2, y: (p.y + q.y)/2}; };
  return {w, l: {a: mid(Math.min(...E)), b: mid(Math.max(...E)), name: ""}}; }

/* ---- xem trước Move / Copy / Offset ---- */
const _gGhostS = gGhost;
gGhost = function(){ const k = CT.tool, h = pickHover, o = k === "soff" ? null : gFrom(); if(h && pickCb && (k === "soff" || ((k === "smove" || k === "scopy") && o))){ ctx.save(); ctx.strokeStyle = "#0d9488"; ctx.lineWidth = 2.4; ctx.setLineDash([]);
    selItems().forEach(i=>{ if(i.k === "mea") return; if(k === "soff"){ const n = selOff(i, CT.soff, h); if(n) selStroke(selPath(n)); } else selStroke(selPath(i, q=>({x: q.x + h.x - o.x, y: q.y + h.y - o.y}))); }); ctx.restore(); }
  _gGhostS(); };
document.addEventListener("keydown", e=>{ if(e.key === "Delete" && CT.tool === "win" && CT.sel.size && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){ e.preventDefault(); e.stopImmediatePropagation(); selCmd("del"); } }, true);
