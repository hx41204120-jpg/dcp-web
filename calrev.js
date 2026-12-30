"use strict";
/* =====================================================================
   1.74.0: K1 / K2 GÁN NGƯỢC (Reference Line)
   2 mốc đối xứng → gán ngược vẫn "định vị được", cạnh K1–K2 vẫn đúng nhưng cả khung xoay 180°, điểm khác lệch hàng trăm mm.
   App thử tính cả hai chiều: nếu đổi K1 ↔ K2 làm ≥ 2 điểm bớt lệch hơn 150 mm (và gần như không điểm nào xấu đi) thì hỏi.
   ===================================================================== */
const REVK = {key: "", t: 0, busy: false};
function calSwapPairs(){ const [a, b] = CAL.pairs; ["E", "N", "H", "pid"].forEach(k=>{ const t = a[k]; if(b[k] === undefined) delete a[k]; else a[k] = b[k]; if(t === undefined) delete b[k]; else b[k] = t; }); }
function calSwap(){ if(+CAL.n !== 2 || CAL.pairs.length !== 2 || CAL.pairs.every(p=>p.E == null)){ calMsg("Chưa có điểm bắn nào gán cho K1, K2.", true); return; }
  calSwapPairs(); if(CAL.pairs.every(p=>p.E != null && p.X != null)) calSolveApply(); else { renderCal(); calSave(); draw(); } toast("Đã đổi K1 ↔ K2", 1800); }
const revReady = ()=>+CAL.n === 2 && CAL.T && CAL.mode !== "mid4" && CAL.pairs.length === 2 && CAL.pairs.every(p=>p.E != null && p.X != null) && dwgOrPl() && devOn();
// so hai chiều: {win: số điểm bớt lệch > 150 mm khi đổi, lose: số điểm xấu đi, a / b: lệch lớn nhất trước / sau}
function calRevScore(){
  const ids = new Set(CAL.pairs.map(p=>p.pid)), Q = pts.filter(p=>!ids.has(p.id)).slice(-300); if(Q.length < 2) return null;
  const val = ()=>{ DEVVER++; return Q.map(p=>{ let d = null; try{ d = deviation(p); }catch(e){} if(!d) return null; const na = d.na || ""; return Math.max(/x/.test(na) ? 0 : Math.abs(d.dx || 0), /y/.test(na) ? 0 : Math.abs(d.dy || 0)); }); };
  const T0 = CAL.T, r0 = CAL.res, A = val(); let B = null; calSwapPairs();
  try{ const r = solveHelmert(CAL.pairs, CAL.keepScale, CAL.anchor !== "mean" ? CAL.pairs[0] : null); if(r){ CAL.T = Object.assign(r.T, {z0: T0.z0, zRef: T0.zRef}); B = val(); } } finally { calSwapPairs(); CAL.T = T0; CAL.res = r0; DEVVER++; }
  if(!B) return null; let win = 0, lose = 0, a = 0, b = 0;
  Q.forEach((p, i)=>{ const u = A[i] == null ? 0.5 : A[i], v = B[i] == null ? 0.5 : B[i]; if(u - v > 0.15) win++; if(v - u > 0.15) lose++; if(A[i] != null) a = Math.max(a, A[i]); if(B[i] != null) b = Math.max(b, B[i]); });
  return {win, lose, a, b}; }
function calRevCheck(){
  if(REVK.busy || !revReady() || pickCb || !$("mpick").hidden) return; const pk = CAL.pairs.map(p=>[p.pid, p.E, p.X, p.Y].join()).join("|"), key = pk + "#" + pts.length; if(REVK.key === key) return; REVK.key = key;
  let no = ""; try{ no = localStorage.getItem("ts16_revno") || ""; }catch(e){} if(no === pk) return;
  REVK.busy = true; let r = null; try{ r = calRevScore(); } finally { REVK.busy = false; } if(!r || r.win < 2 || r.win < 3*r.lose) return;
  mpick({menu: true, title: `⚠ K1 và K2 có thể bị gán ngược: ${r.win} điểm đang lệch nhiều vì khung xoay 180°`, items: [
    {val: "y", label: "Đổi K1 ↔ K2", sub: `lệch lớn nhất ${Math.round(r.a*1000)} → ${Math.round(r.b*1000)} mm`}, {val: "n", label: "Giữ nguyên", sub: "không hỏi lại cho cặp mốc này"}],
    onPick: v=>{ if(v === "y") calSwap(); else try{ localStorage.setItem("ts16_revno", pk); }catch(e){} }}); }
const _rtRev = renderTable; renderTable = function(){ const r = _rtRev.apply(this, arguments); if(!REVK.busy && revReady()){ clearTimeout(REVK.t); REVK.t = setTimeout(calRevCheck, 500); } return r; };
{ const b = $("btnCalSolve"); if(b){ const s = document.createElement("button"); s.id = "btnCalSwap"; s.type = "button"; s.textContent = "Đổi K1 ↔ K2"; s.title = "Khung bị xoay ngược 180° → đổi 2 điểm bắn của K1 và K2 cho nhau"; s.onclick = calSwap; b.after(s);
  const _rc = renderCal; renderCal = function(){ const r = _rc.apply(this, arguments); s.hidden = +CAL.n !== 2; return r; }; } }
