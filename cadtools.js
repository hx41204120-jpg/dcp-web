/* ---------- Thanh công cụ vẽ (kiểu IDPRO CAD) – Bản vẽ › Công cụ vẽ ----------
   Thanh nổi trên màn hình đo (kéo được): Đường tâm · Dim ngang/dọc · Dim chéo · Offset · Trim · Xoá chi tiết · Hoàn tác.
   - Đường tâm vẽ thêm (CLN): nét center line đỏ; điểm bắn gần giao 2 đường tâm (hoặc giao với trục bản vẽ) → ΔX, ΔY như giao trục,
     gần 1 đường tâm → lệch vuông góc; lưu trong máy (ts16_cl) + job; in vào báo cáo.
   - Trim: chạm đoạn thừa → cắt tới giao điểm gần nhất (đường tâm vẽ thêm và trục bản vẽ / khung lưới).
   - Xoá chi tiết: chạm 1 chi tiết → chỉ xoá chi tiết đó: 1 đường tâm, 1 kích thước, 1 đoạn ống, 1 cạnh ngang hình thang,
     1 đoạn thẳng của bản vẽ (giữa 2 đầu mút) – không xoá cả khối. Tất cả hoàn tác được bằng ↶. */
const CLN = { list: [] };
try{ const o = JSON.parse(localStorage.getItem("ts16_cl") || "null"); if(o && Array.isArray(o.list)) CLN.list = o.list; }catch(e){}
function clSave(){ try{ localStorage.setItem("ts16_cl", JSON.stringify({list: CLN.list})); }catch(e){} if(typeof DEVVER !== "undefined") DEVVER++; try{ undoMark(); }catch(e){} }
const CT = { tool: null, a: null };

// ---- hình học ----
function clSegX(a, b, c, d){ const r = [b.x - a.x, b.y - a.y], s = [d.x - c.x, d.y - c.y], den = r[0]*s[1] - r[1]*s[0]; if(Math.abs(den) < 1e-12) return null;
  const t = ((c.x - a.x)*s[1] - (c.y - a.y)*s[0])/den, u = ((c.x - a.x)*r[1] - (c.y - a.y)*r[0])/den; if(t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) return null;
  return {x: a.x + r[0]*t, y: a.y + r[1]*t, t, u}; }
function clDwgSegs(){ const S = DWG.loaded ? (DWG.dvSegs || DWG.segs || []) : [], out = []; for(let i = 0; i < S.length && i < 200000; i += 4) out.push([{x: S[i], y: S[i+1]}, {x: S[i+2], y: S[i+3]}]); return out; }
// giao điểm của đường tâm vẽ thêm với nhau và với trục bản vẽ
function clNodes(){ const out = [], L = CLN.list, D = L.length ? clDwgSegs() : [];
  L.forEach((l, i)=>{ out.push({x: l.a.x, y: l.a.y}, {x: l.b.x, y: l.b.y});
    for(let j = i + 1; j < L.length; j++){ const q = clSegX(l.a, l.b, L[j].a, L[j].b); if(q) out.push(q); }
    D.forEach(s=>{ const q = clSegX(l.a, l.b, s[0], s[1]); if(q) out.push(q); }); });
  return out; }
function clSnapPts(){ const o = []; clNodes().forEach(q=>o.push(q.x, q.y)); return o; }
function clDist(l, x, y){ const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, L = Math.hypot(dx, dy) || 1e-9, ux = dx/L, uy = dy/L, vx = x - l.a.x, vy = y - l.a.y, t = vx*ux + vy*uy;
  return {t, L, e: -vx*uy + vy*ux, ux, uy, nx: -uy, ny: ux, d: t >= 0 && t <= L ? Math.abs(-vx*uy + vy*ux) : Infinity}; }

// ---- độ lệch theo đường tâm vẽ thêm ----
function clDev(p, q){
  if(!CLN.list.length) return null;
  const tl = +DEVSET.tol || 0, over = v=>v != null && Math.round(Math.abs(v)*1000) > tl, R = Math.max(0.05, Math.min(0.3, +DEVSET.R || 0.15));
  const dh = (()=>{ if(p.H == null) return null; const htk = DEVSET.htk === "" || DEVSET.htk == null ? null : +DEVSET.htk; if(htk != null && isFinite(htk)) return p.H - zBase() - htk; return CAL.T && CAL.T.z0 != null ? p.H - zBase() : null; })();
  const fin = dev=>{ dev.ox = tolPos() && !/x/.test(dev.na||"") && over(dev.dx); dev.oy = tolPos() && !/y/.test(dev.na||"") && over(dev.dy); dev.oz = tolZ() && over(dev.dh); dev.ok = !dev.ox && !dev.oy && !dev.oz; return dev; };
  let bn = null; clNodes().forEach(n=>{ const d = Math.hypot(q.x - n.x, q.y - n.y); if(d <= R && (!bn || d < bn.d)) bn = {n, d}; });
  if(bn) return fin({type: "giao trục", tx: bn.n.x, ty: bn.n.y, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null, dx: q.x - bn.n.x, dy: q.y - bn.n.y, d: bn.d, dh});
  let best = null; CLN.list.forEach((l, i)=>{ const r = clDist(l, q.x, q.y); if(r.d <= 0.15 && (!best || r.d < best.r.d)) best = {l, r}; });
  if(!best) return null;
  const {l, r} = best, dev = {type: "trục " + (l.name || "tâm"), tx: l.a.x + r.ux*r.t, ty: l.a.y + r.uy*r.t, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null, dx: r.nx*r.e, dy: r.ny*r.e, d: Math.abs(r.e), dh};
  if(Math.abs(r.ux) > 0.985) dev.na = "x"; else if(Math.abs(r.uy) > 0.985) dev.na = "y";
  return fin(dev);
}

// ---- vẽ ----
function clDraw2D(){
  if(!CLN.list.length) return;
  ctx.save(); ctx.strokeStyle = DEVSET.clCol || "#d32f2f"; ctx.lineWidth = 1.6; ctx.setLineDash([16, 4, 3, 4]);
  CLN.list.forEach((l, i)=>{ const a = toPx(l.a.x, l.a.y), b = toPx(l.b.x, l.b.y); ctx.lineWidth = CLN.sel === i ? 4 : 1.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
  ctx.setLineDash([]);
  if(!(typeof plNoNames === "function" && plNoNames())){ ctx.fillStyle = "#d32f2f"; ctx.font = "bold 12px " + css("--sans");
    CLN.list.forEach(l=>{ if(!l.name) return; const a = toPx(l.a.x, l.a.y); ctx.fillText(l.name, a[0] + 6, a[1] - 6); }); }
  ctx.restore();
}
function clDraw3D(c, pr, z0){ if(!CLN.list.length) return; c.strokeStyle = "#d32f2f"; c.lineWidth = 1.4; c.setLineDash([14, 4, 2, 4]); c.beginPath();
  CLN.list.forEach(l=>{ const a = pr(l.a.x, l.a.y, z0), b = pr(l.b.x, l.b.y, z0); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }); c.stroke(); c.setLineDash([]); }
// báo cáo: đường tâm vẽ thêm (đỏ, center) + kích thước đo khoảng cách
function clReportSVG(X, Y){
  let s = "";
  if(CLN.list.length){ let d = ""; CLN.list.forEach(l=>{ d += `M${X(l.a.x)} ${Y(l.a.y)}L${X(l.b.x)} ${Y(l.b.y)}`; }); s += `<path d="${d}" fill="none" stroke="${DEVSET.clColRep && DEVSET.clCol ? DEVSET.clCol : "#d81b1b"}" stroke-width="0.25" stroke-dasharray="3 0.8 0.8 0.8"/>`; }
  if(typeof MEAS !== "undefined") MEAS.list.forEach(m=>{ const x1 = X(m.a.x), y1 = Y(m.a.y), x2 = X(m.b.x), y2 = Y(m.b.y), t = meText(m);
    let p1, p2; if(m.mode === "lin"){ if(m.ax === "x"){ const y = Math.min(y1, y2) - 4; p1 = [x1, y]; p2 = [x2, y]; } else { const x = Math.max(x1, x2) + 4; p1 = [x, y1]; p2 = [x, y2]; } }
    else { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = dy/L*3.5, ny = -dx/L*3.5; p1 = [x1 + nx, y1 + ny]; p2 = [x2 + nx, y2 + ny]; }
    let ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0])*180/Math.PI; if(ang > 90) ang -= 180; if(ang < -90) ang += 180;
    const mx = (p1[0] + p2[0])/2, my = (p1[1] + p2[1])/2;
    s += `<g stroke="#7a3fd1" stroke-width="0.2" fill="none"><path d="M${x1} ${y1}L${p1[0]} ${p1[1]}M${x2} ${y2}L${p2[0]} ${p2[1]}"/><path d="M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}" stroke-width="0.3"/></g>`
      + `<text x="${mx}" y="${my}" transform="rotate(${ang.toFixed(1)} ${mx} ${my}) translate(0 -1)" font-size="2.6" fill="#7a3fd1" text-anchor="middle" font-family="Consolas,monospace">${esc(t)}</text>`; });
  return s;
}

// ---- thanh công cụ ----
const CT_TOOLS = [["cl", "┄", "Đường tâm"], ["lin", "↔", "Dim ngang/dọc"], ["ali", "⤢", "Dim chéo"], ["off", "⇉", "Offset"], ["trim", "✂", "Trim"], ["del", "⌫", "Xoá chi tiết"]];
function ctOpen(){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  let B = $("ctBar");
  if(!B){ B = document.createElement("div"); B.id = "ctBar"; B.className = "ctbar"; B.setAttribute("role", "toolbar"); B.setAttribute("aria-label", "Công cụ vẽ");
    B.innerHTML = `<span class="cthd" title="Kéo để dời thanh công cụ">⋮⋮</span>` + CT_TOOLS.map(([k, ic, t])=>`<button type="button" data-ct="${k}" title="${t}"><b>${ic}</b><span>${t}</span></button>`).join("")
      + `<button type="button" data-ct="undo" title="Hoàn tác"><b>↶</b><span>Hoàn tác</span></button><button type="button" data-ct="x" title="Đóng" aria-label="Đóng"><b>✕</b></button><div class="cthint" id="ctHint"></div>`;
    document.body.appendChild(B);
    B.querySelectorAll("[data-ct]").forEach(b=>b.onclick = ()=>{ const k = b.dataset.ct; if(k === "x") return ctClose(); if(k === "undo"){ try{ undo(); }catch(e){} return; } ctTool(CT.tool === k ? null : k); });
    // kéo dời
    const hd = B.querySelector(".cthd"); let d0 = null;
    hd.onpointerdown = e=>{ const r = B.getBoundingClientRect(); d0 = [e.clientX - r.left, e.clientY - r.top]; hd.setPointerCapture(e.pointerId); };
    hd.onpointermove = e=>{ if(!d0) return; B.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - d0[0])) + "px"; B.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - d0[1])) + "px"; B.style.right = "auto"; };
    hd.onpointerup = ()=>{ d0 = null; };
  }
  B.hidden = false; ctTool(null);
}
function ctClose(){ ctTool(null); const B = $("ctBar"); if(B) B.hidden = true; }
function ctHint(t){ const h = $("ctHint"); if(h){ h.textContent = t || ""; h.hidden = !t; } }
function ctTool(k){
  CT.tool = k; CT.a = null;
  const B = $("ctBar"); if(B) B.querySelectorAll("[data-ct]").forEach(b=>b.classList.toggle("on", b.dataset.ct === k));
  if(typeof pickCb !== "undefined" && pickCb){ try{ endPick(); }catch(e){} }
  if(!k){ ctHint(""); return; }
  ctArm();
}
function ctArm(){
  const k = CT.tool; if(!k) return;
  const msg = {cl: CT.a ? "Đường tâm: chạm ĐIỂM 2" : "Đường tâm: chạm ĐIỂM 1 (bắt giao trục, điểm đo, node)", lin: "Dim ngang/dọc: chạm 2 điểm", ali: "Dim chéo: chạm 2 điểm",
    off: CT.a ? "Offset: chạm vào PHÍA cần dời tới" : "Offset: chạm vào đường tâm / trục cần offset", trim: "Trim: chạm vào đoạn thừa – cắt tới giao điểm gần nhất", del: "Xoá chi tiết: chạm vào chi tiết cần xoá"}[k];
  ctHint(msg);
  if(k === "lin" || k === "ali"){ meNew(k, ()=>ctWaitDlg()); return; }
  startPick((x, y)=>{ endPick(); ctAct(x, y); }, msg + ". Esc để thoát.", k === "trim" || k === "del" || (k === "off" && !CT.a));
}
// chờ đóng bảng kết quả đo rồi bật lại công cụ dim
function ctWaitDlg(){ const k = CT.tool; const w = setInterval(()=>{ if(CT.tool !== k){ clearInterval(w); return; } if($("ctrDlg") && $("ctrDlg").hidden){ clearInterval(w); ctArm(); } }, 250); }
function ctAct(x, y){
  const k = CT.tool, raw = (typeof pickRaw !== "undefined" && pickRaw) || toPx(x, y);
  if(k === "cl"){
    if(!CT.a){ CT.a = {x, y}; ctArm(); return; }
    if(Math.hypot(x - CT.a.x, y - CT.a.y) < 0.01){ toast("2 điểm trùng nhau", 1500); ctArm(); return; }
    CLN.list.push({a: CT.a, b: {x, y}, name: ""}); clSave(); draw(); CT.a = null; ctArm(); return;
  }
  if(k === "off"){
    if(!CT.a){ const ln = ctLineAt(x, y); if(!ln){ toast("Chạm đúng vào đường tâm / trục", 1800); ctArm(); return; } CT.a = ln; ctArm(); return; }
    const ln = CT.a, dx = ln.b.x - ln.a.x, dy = ln.b.y - ln.a.y, L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L, side = ((x - ln.a.x)*nx + (y - ln.a.y)*ny) >= 0 ? 1 : -1;
    ctrDlg("Offset đường tâm", `<div class="plset"><label>Khoảng cách offset (mm)<input id="ctOff" type="number" inputmode="decimal" step="1" value="${CT.lastOff || 1000}"></label><div class="plinf">Dời về phía vừa chạm; đường mới là đường tâm (nét center đỏ).</div></div>`,
      ()=>{ const d = (+$("ctOff").value || 0)/1000; if(!d) return; CT.lastOff = Math.round(d*1000); const o = side*d;
        CLN.list.push({a: {x: ln.a.x + nx*o, y: ln.a.y + ny*o}, b: {x: ln.b.x + nx*o, y: ln.b.y + ny*o}, name: ""}); clSave(); draw(); }, "Tạo");
    CT.a = null; ctWaitDlg(); return;
  }
  if(k === "trim"){ ctTrim(x, y); ctArm(); return; }
  if(k === "del"){ ctDel(x, y, raw); ctArm(); return; }
}
// đường gần chỗ chạm: đường tâm vẽ thêm, hoặc đoạn trục bản vẽ (cả đoạn)
function ctLineAt(x, y){ const lim = 22/(view.s || 1); let best = null;
  CLN.list.forEach((l, i)=>{ const r = clDist(l, x, y); if(r.d < lim && (!best || r.d < best.d)) best = {a: l.a, b: l.b, d: r.d, cl: i}; });
  clDwgSegs().forEach(s=>{ const r = clDist({a: s[0], b: s[1]}, x, y); if(r.d < lim && (!best || r.d < best.d)) best = {a: s[0], b: s[1], d: r.d}; });
  return best; }
// Trim: đường tâm vẽ thêm → tách bỏ đoạn giữa 2 giao điểm gần nhất; trục bản vẽ → dùng lệnh Trim sẵn có (trim.js)
function ctTrim(x, y){
  const lim = 22/(view.s || 1); let bi = -1, bd = lim, br = null;
  CLN.list.forEach((l, i)=>{ const r = clDist(l, x, y); if(r.d < bd){ bd = r.d; bi = i; br = r; } });
  if(bi < 0){ if(DWG.loaded && typeof trimAt === "function"){ trimAt(x, y, true); } else toast("Không có đường nào gần chỗ chạm", 1600); return; }
  const l = CLN.list[bi], ts = [];
  CLN.list.forEach((m, j)=>{ if(j === bi) return; const q = clSegX(l.a, l.b, m.a, m.b); if(q) ts.push(q.t); });
  clDwgSegs().forEach(s=>{ const q = clSegX(l.a, l.b, s[0], s[1]); if(q) ts.push(q.t); });
  const t0 = br.t/br.L; let ta = 0, tb = 1; ts.forEach(t=>{ if(t < t0 - 1e-6 && t > ta) ta = t; if(t > t0 + 1e-6 && t < tb) tb = t; });
  const P = t=>({x: l.a.x + (l.b.x - l.a.x)*t, y: l.a.y + (l.b.y - l.a.y)*t}), keep = [];
  if(ta > 1e-6) keep.push({a: l.a, b: P(ta), name: l.name}); if(tb < 1 - 1e-6) keep.push({a: P(tb), b: l.b, name: ""});
  CLN.list.splice(bi, 1, ...keep); clSave(); draw(); toast(`✂ Đã cắt ${Math.round((tb - ta)*br.L*1000)} mm`, 1500);
}
// Xoá chi tiết: chỉ xoá đúng chi tiết chạm vào
function ctDel(x, y, raw){
  const lim = 22/(view.s || 1);
  // 1) kích thước
  const mh = typeof meHit === "function" ? meHit(raw[0], raw[1]) : null;
  if(mh){ MEAS.list.splice(mh.i, 1); meSave(); draw(); toast("Đã xoá kích thước", 1300); return; }
  // 2) đường tâm vẽ thêm
  let bi = -1, bd = lim; CLN.list.forEach((l, i)=>{ const r = clDist(l, x, y); if(r.d < bd){ bd = r.d; bi = i; } });
  if(bi >= 0){ CLN.list.splice(bi, 1); clSave(); draw(); toast("Đã xoá đường tâm", 1300); return; }
  // 3) ống: 1 đoạn · hình thang: 1 cạnh ngang
  if(typeof PLN !== "undefined") for(let li = 0; li < PLN.list.length; li++){ const l = PLN.list[li];
    if(l.kind === "pipe"){ const g = plGeom(l), vx = x - l.a.x, vy = y - l.a.y, ch = vx*g.ux + vy*g.uy, e = Math.abs(-vx*g.uy + vy*g.ux), S = plSegs(l);
      const k = S.findIndex(s=>ch >= s.c0 - 1e-6 && ch <= s.c1 + 1e-6 && e <= s.d/2000 + lim);
      if(k >= 0){ if(S.length <= 1){ toast("Ống chỉ còn 1 đoạn – dùng Chọn đối tượng để xoá cả ống", 2200); return; } l.segs.splice(k, 1); plSave(); draw(); toast(`Đã xoá đoạn ${k + 1} của ${l.name}`, 1600); return; } }
    if(l.kind === "trap"){ const S = trSegs(l).filter(s=>s.k === "ngang" && s.i > 0); let hit = null; S.forEach(s=>{ const r = trDist(s, x, y); if(r.d < lim && (!hit || r.d < hit.d)) hit = {s, d: r.d}; });
      if(hit){ if((l.rows || []).length <= 1){ toast("Hình thang cần ít nhất 1 cạnh ngang", 1800); return; }
        const i = hit.s.i - 1, r = l.rows.splice(i, 1)[0]; if(l.rows[i]) l.rows[i].h = (+l.rows[i].h || 0) + (+r.h || 0); plSave(); draw(); toast(`Đã xoá cạnh ${hit.s.name}`, 1500); return; } }
  }
  // 4) 1 đoạn thẳng của bản vẽ (cả đoạn, giữa 2 đầu mút) – ghi vào danh sách cắt của trim.js
  if(DWG.loaded && typeof trimCandidate === "function"){ const c = ctLineAt(x, y);
    if(c && c.cl == null){ DEVSET.trims = DEVSET.trims || {}; DEVSET.trims[DWG.name] = (DEVSET.trims[DWG.name] || []).concat([{x1: c.a.x, y1: c.a.y, x2: c.b.x, y2: c.b.y}]); devSave();
      rebuildDrawing(); DEVVER++; renderTable(); draw(); toast(`Đã xoá đoạn bản vẽ dài ${Math.hypot(c.b.x - c.a.x, c.b.y - c.a.y).toFixed(3)} m`, 1800); return; } }
  toast("Không có chi tiết nào ở chỗ chạm", 1500);
}
document.addEventListener("keydown", e=>{ if(e.key === "Escape" && CT.tool) ctTool(null); });
