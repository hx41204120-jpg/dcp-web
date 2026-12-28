"use strict";
/* ---------- 1.69.0 (mục 5, 6, 7): KÉO THẢ TRÊN MÀN ĐO ----------
   Dùng chung chế độ "Chỉnh sửa trên màn đo" (labEdit): ngoài số độ lệch còn kéo được hàng DIM ngang / dọc, DIM đo thẳng / xiên,
   ghi chú, QLeader (mũi tên, khuỷu, chữ) và nét vẽ thêm. Chạm lại đối tượng đang chọn = mở hộp sửa.
   Chỉ đổi phần thể hiện: điểm đo, điểm thiết kế, đường tâm (ảnh hưởng độ lệch) không kéo được. */
const OED = {sel: null, drag: null, tap: null, ch: []};
const odSeg = (px, py, a, b)=>{ const dx = b[0] - a[0], dy = b[1] - a[1], L = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((px - a[0])*dx + (py - a[1])*dy)/L)); return Math.hypot(px - a[0] - dx*t, py - a[1] - dy*t); };
function chOff(k){ const o = DEVSET.chOff && DEVSET.chOff[k]; return isFinite(o) ? +o*view.s : 0; }      // dời hàng DIM trên màn đo (m), dương = ra xa khung
function objHit(px, py, R){
  let b = null; const put = (o, d)=>{ if(d <= R && (!b || d < b.d - 0.01)) b = Object.assign(o, {d}); };
  (CLN.hide && CLN.hide.drw ? [] : CLN.drw || []).forEach((d, i)=>{ const P = d.p.map(q=>toPx(q.x, q.y));
    if(d.t === "txt" || d.t === "ldr"){ const w = d._w || 40, q = P[P.length - 1], x0 = d._r ? q[0] - w - 4 : q[0], h = d._h || 14; if(px > x0 - 6 && px < x0 + w + 10 && py > q[1] - h - 8 && py < q[1] + 6) put({k: "drw", i, h: P.length - 1}, 0);
      if(d.t === "ldr"){ P.slice(0, -1).forEach((a, j)=>put({k: "drw", i, h: j}, Math.hypot(px - a[0], py - a[1])*0.8)); for(let j = 1; j < P.length; j++) put({k: "drw", i, h: -1}, odSeg(px, py, P[j-1], P[j]) + 3); } return; }
    if(d.t === "circ"){ put({k: "drw", i, h: -1}, Math.abs(Math.hypot(px - P[0][0], py - P[0][1]) - (d.r || 0)*view.s)); put({k: "drw", i, h: 0}, Math.hypot(px - P[0][0], py - P[0][1])); return; }
    P.forEach((a, j)=>put({k: "drw", i, h: j}, Math.hypot(px - a[0], py - a[1])*0.8)); const Q = drPath(d, toPx); for(let j = 1; j < Q.length; j++) put({k: "drw", i, h: -1}, odSeg(px, py, Q[j-1], Q[j]) + 2); });
  const m = meHit(px, py); if(m) put({k: "me", i: m.i}, m.d);
  OED.ch.forEach(c=>{ c.s.forEach(s=>put({k: "ch", key: c.key, dir: c.dir, out: c.out}, odSeg(px, py, [s[0], s[1]], [s[2], s[3]]) + 1)); c.t.forEach(t=>{ if(Math.abs(px - t[0]) < t[2]/2 && Math.abs(py - t[1]) < t[3]/2) put({k: "ch", key: c.key, dir: c.dir, out: c.out}, 1); }); });
  return b; }
const odSame = (a, b)=>!!(a && b && a.k === b.k && a.i === b.i && a.key === b.key);
function odName(o){ if(o.k === "ch") return "hàng DIM " + (o.dir === "h" ? "ngang" : "dọc"); if(o.k === "me") return "DIM " + meText(MEAS.list[o.i]); const d = CLN.drw[o.i] || {}; return d.t === "ldr" ? "QLeader" : d.t === "txt" ? "ghi chú" : "nét vẽ"; }
function odMove(D, dx, dy, snap){ const o = D.o, s = view.s;
  if(o.k === "ch"){ DEVSET.chOff = DEVSET.chOff || {}; DEVSET.chOff[o.key] = +(D.v + (o.dir === "h" ? dy : dx)*o.out/s).toFixed(4); return; }
  if(o.k === "me"){ const m = MEAS.list[o.i]; let v; if(m.mode === "lin") v = m.ax === "x" ? -dy : dx; else { const a = toPx(m.a.x, m.a.y), b = toPx(m.b.x, m.b.y), X = b[0] - a[0], Y = b[1] - a[1], L = Math.hypot(X, Y) || 1; v = dx*Y/L - dy*X/L; } m.off = D.v + v/s; return; }
  const d = CLN.drw[o.i]; d.p = D.v.map((q, j)=>o.h < 0 || o.h === j || (d.t === "circ") || (d.t === "txt") ? {x: q.x + dx/s, y: q.y - dy/s} : q);
  if(snap && o.h >= 0) d.p[o.h] = {x: snap.x, y: snap.y}; }
function odSave(o){ if(o.k === "ch") devSave(); else if(o.k === "me") meSave(); else clSave(); draw(); }
function odEdit(o){
  if(o.k === "me"){ meShow(o.i, false); return; }
  if(o.k === "ch"){ mpick({menu: true, title: odName(o), items: [{val: "r", label: "Về vị trí tự động"}], onPick: ()=>{ if(DEVSET.chOff) delete DEVSET.chOff[o.key]; odSave(o); }}); return; }
  const d = CLN.drw[o.i]; if(!d) return; if(d.t === "txt" || d.t === "ldr"){ qlEdit(d, false, o.i); return; } const nt = d.t === "txt" || d.t === "ldr", del = ()=>{ $("ctrDlg").hidden = true; CLN.drw.splice(o.i, 1); OED.sel = null; clSave(); draw(); toast("Đã xoá – bấm ↶ để khôi phục", 1800); };
  ctrDlg(nt ? (d.t === "ldr" ? "QLeader" : "Ghi chú") : "Nét vẽ", `<div class="plset">${nt ? `<label>Nội dung<input id="oeS" type="text" value="${esc(d.s || "")}"></label><label>Cỡ chữ (mm trên giấy)<input id="oeH" type="number" min="1" max="12" step="0.2" value="${d.h || 2.6}"></label>` : ""}<div class="plbt">${d.t === "ldr" ? `<button type="button" id="oeK">${d.p.length > 2 ? "Bỏ khuỷu" : "Thêm khuỷu"}</button>` : ""}<button type="button" id="oeD" class="bad">Xoá</button></div></div>`,
    ()=>{ if(nt){ const s = $("oeS").value.trim(); if(!s){ toast("Nội dung trống – chưa đổi"); return; } d.s = s; d.h = Math.max(1, Math.min(12, +$("oeH").value || 2.6)); clSave(); draw(); } }, "Lưu");
  $("oeD").onclick = del; if($("oeK")) $("oeK").onclick = ()=>{ $("ctrDlg").hidden = true; if(d.p.length > 2) d.p = [d.p[0], d.p[d.p.length - 1]]; else { const a = d.p[0], b = d.p[1]; d.p = [a, {x: a.x + (b.x - a.x)*0.6, y: b.y}, b]; } clSave(); draw(); };
}
function objDraw(){
  qlDraw();
  if(!LAB.on) return; ctx.save(); ctx.setLineDash([]); const dot = (q, on)=>{ ctx.beginPath(); ctx.rect(q[0] - 5, q[1] - 5, 10, 10); ctx.fillStyle = on ? "#f07d1a" : "#fff"; ctx.strokeStyle = "#1f6fd1"; ctx.lineWidth = 2; ctx.fill(); ctx.stroke(); };
  const o = OED.sel; if(o && o.k === "drw" && CLN.drw[o.i]) CLN.drw[o.i].p.forEach((q, j)=>dot(toPx(q.x, q.y), j === o.h));
  if(o && o.k === "me" && MEAS.list[o.i] && MEAS.list[o.i]._hit) dot(MEAS.list[o.i]._hit.mid, true);
  if(o && o.k === "ch") OED.ch.filter(c=>c.key === o.key).forEach(c=>c.s.forEach(s=>{ dot([s[0], s[1]]); dot([s[2], s[3]]); }));
  ctx.restore(); }
function objInit(){
  const at = e=>{ const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e=>{ if(!LAB.on || pickCb || LAB.drag || LAB.tap) return; const [px, py] = at(e), mouse = e.pointerType === "mouse", o = objHit(px, py, mouse ? 9 : 20);
    if(!o){ OED.tap = null; if(OED.sel && mouse){ OED.sel = null; draw(); } return; }
    if(!mouse && !odSame(OED.sel, o)){ OED.tap = {o, px, py, id: e.pointerId}; return; }
    e.stopImmediatePropagation(); e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
    const v = o.k === "ch" ? +((DEVSET.chOff || {})[o.key]) || 0 : o.k === "me" ? +MEAS.list[o.i].off || 0 : CLN.drw[o.i].p.map(q=>({x: q.x, y: q.y}));
    OED.drag = {o, px, py, v, was: odSame(OED.sel, o), mv: false, th: mouse ? 4 : 9}; OED.sel = o; }, true);
  cv.addEventListener("pointermove", e=>{ if(OED.tap && OED.tap.id === e.pointerId){ const q = at(e); if(Math.hypot(q[0] - OED.tap.px, q[1] - OED.tap.py) > 10) OED.tap = null; }
    const D = OED.drag; if(!D) return; e.stopImmediatePropagation(); const [px, py] = at(e), dx = px - D.px, dy = py - D.py; if(!D.mv && Math.hypot(dx, dy) < D.th) return; D.mv = true;
    let sn = null; const d = D.o.k === "drw" && CLN.drw[D.o.i]; if(d && D.o.h >= 0 && d.t !== "txt" && !(d.t === "ldr" && D.o.h > 0)){ const h = snapAt(px, py, e.pointerType !== "mouse"); if(h && h.snap) sn = h; }
    odMove(D, dx, dy, sn); draw(); }, true);
  const end = (e, c)=>{ if(OED.tap && OED.tap.id === e.pointerId){ const t = OED.tap; OED.tap = null; if(!c){ OED.sel = t.o; draw(); toast(`Đã chọn ${odName(t.o)} – kéo để dời, chạm lại để sửa`, 1800); } return; }
    const D = OED.drag; if(!D) return; e.stopImmediatePropagation(); OED.drag = null; if(D.mv){ if(c) odMove(D, 0, 0); odSave(D.o); } else if(!c){ draw(); if(D.was) odEdit(D.o); else toast(`Đã chọn ${odName(D.o)} – kéo để dời, bấm lại để sửa`, 1800); } };
  cv.addEventListener("pointerup", e=>end(e, false), true); cv.addEventListener("pointercancel", e=>end(e, true), true);
}
window.addEventListener("load", objInit);

/* ---------- 1.70.0: QLeader trên màn đo – chạm điểm mũi tên, kéo ra, thả, gõ chữ tại chỗ (chạm từng điểm như cũ vẫn được) ---------- */
const QLD = {d: null, box: null};
function qlEdit(d, fresh, i){                       // ô gõ ngay cạnh chữ
  qlDone(); const q = toPx(d.p[d.p.length - 1].x, d.p[d.p.length - 1].y), r = cv.getBoundingClientRect(), left = d.t === "ldr" && q[0] < toPx(d.p[0].x, d.p[0].y)[0], B = document.createElement("div"); B.className = "qlbox";
  B.innerHTML = `<input type="text" maxlength="120" placeholder="Gõ chữ" autocomplete="off"><div><button type="button" data-a="-">A−</button><button type="button" data-a="+">A+</button>${!fresh && d.t === "ldr" ? `<button type="button" data-a="k">${d.p.length > 2 ? "Bỏ gãy" : "Gãy"}</button>` : ""}<button type="button" data-a="d" class="bad">✕</button><button type="button" data-a="ok" class="primary">Xong</button></div>`; document.body.appendChild(B); const I = B.querySelector("input"); I.value = d.s || ""; let h = d.h || CT.lastH || 2.6; const w = B.offsetWidth;
  B.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + q[0] - (left ? w : 0))) + "px"; B.style.top = Math.max(6, Math.min(innerHeight - 110, r.top + q[1] - 26)) + "px"; const fz = ()=>{ I.style.fontSize = Math.max(16, 5*h) + "px"; }; fz();
  QLD.box = {B, save(){ const s = I.value.trim(); if(s){ CT.lastH = d.h = h; d.s = s; CLN.drw = CLN.drw || []; if(fresh) CLN.drw.push(d); clSave(); } else if(!fresh) toast("Chữ trống – giữ chữ cũ", 1500); }};
  I.onkeydown = e=>{ e.stopPropagation(); if(e.key === "Enter") qlDone(); else if(e.key === "Escape") qlDone(true); }; B.onclick = e=>{ const a = e.target.dataset.a; if(a === "-" || a === "+"){ h = +Math.max(1, Math.min(12, h + (a === "+" ? 0.4 : -0.4))).toFixed(1); fz(); I.focus(); } else if(a === "ok") qlDone(); else if(a === "k"){ if(d.p.length > 2) d.p = [d.p[0], d.p[d.p.length - 1]]; else d.p = qlGeo(d.p[0], ...toPx(d.p[1].x, d.p[1].y)); clSave(); qlDone(); } else if(a === "d"){ if(!fresh){ CLN.drw.splice(i, 1); OED.sel = null; clSave(); toast("Đã xoá – bấm ↶ để khôi phục", 1800); } qlDone(true); } };
  setTimeout(()=>I.focus(), 30); }
function qlDone(cancel){ const b = QLD.box; if(!b) return; QLD.box = null; b.B.remove(); QLD.d = null; if(!cancel) b.save(); draw(); if(CT.tool === "ldr" || CT.tool === "txt") ctArm(); }
document.addEventListener("pointerdown", e=>{ if(QLD.box && !QLD.box.B.contains(e.target)){ e.stopPropagation(); e.preventDefault(); qlDone(); } }, true);
function qlGeo(a, x, y){ const e = toPx(a.x, a.y), sg = x < e[0] ? -1 : 1, W = q=>{ const w = toWorld(q[0], q[1]); return {x: w[0], y: w[1]}; }; return [{x: a.x, y: a.y}, W([x - sg*14, y]), W([x, y])]; }
function qlDraw(){ const D = QLD.d; if(!D || !D.P) return; const P = D.P.map(q=>toPx(q.x, q.y)), a = P[0], an = Math.atan2(P[1][1] - a[1], P[1][0] - a[0]); ctx.save(); ctx.strokeStyle = ctx.fillStyle = drCol(); ctx.lineWidth = 1.8; ctx.setLineDash([]); ctx.beginPath(); P.forEach((q, j)=>j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + 11*Math.cos(an - 0.3), a[1] + 11*Math.sin(an - 0.3)); ctx.lineTo(a[0] + 11*Math.cos(an + 0.3), a[1] + 11*Math.sin(an + 0.3)); ctx.fill(); ctx.restore(); }
window.addEventListener("load", ()=>{
  const at = e=>{ const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e=>{ if(QLD.d){ QLD.d = null; draw(); return; } if(CT.tool !== "ldr" || !pickCb || (CT.pts || []).length || !e.isPrimary || e.button > 0) return; const [x, y] = at(e), h = snapAt(x, y, e.pointerType !== "mouse"), w = toWorld(x, y); QLD.d = {id: e.pointerId, x, y, a: h && h.snap ? {x: h.x, y: h.y} : {x: w[0], y: w[1]}, P: null}; }, true);
  cv.addEventListener("pointermove", e=>{ const D = QLD.d; if(!D || QLD.box || e.pointerId !== D.id) return; const [x, y] = at(e); if(!D.P && Math.hypot(x - D.x, y - D.y) < 14) return; if(!D.P){ touchPick = false; LOUPE.on = false; loupeDraw(); drag = null; downAt = null; pickHover = null; } e.stopImmediatePropagation(); D.P = qlGeo(D.a, x, y); draw(); }, true);
  cv.addEventListener("pointerup", e=>{ const D = QLD.d; if(!D || QLD.box || e.pointerId !== D.id) return; if(!D.P){ QLD.d = null; return; } e.stopImmediatePropagation(); TP.delete(e.pointerId); endPick(); qlEdit({t: "ldr", p: D.P, s: ""}, true); }, true);
  cv.addEventListener("pointercancel", ()=>{ if(!QLD.box){ QLD.d = null; } }, true); });
