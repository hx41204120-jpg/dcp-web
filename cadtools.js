/* ---------- Thanh công cụ vẽ (kiểu IDPRO CAD) – Bản vẽ › Công cụ vẽ ----------
   Thanh nổi trên màn hình đo (kéo được): Đường tâm · Dim ngang/dọc · Dim chéo · Offset · Trim · Xoá chi tiết · Hoàn tác.
   - Đường tâm vẽ thêm (CLN): nét center line đỏ; điểm bắn gần giao 2 đường tâm (hoặc giao với trục bản vẽ) → ΔX, ΔY như giao trục,
     gần 1 đường tâm → lệch vuông góc; lưu trong máy (ts16_cl) + job; in vào báo cáo.
   - Trim: chạm đoạn thừa → cắt tới giao điểm gần nhất (đường tâm vẽ thêm và trục bản vẽ / khung lưới).
   - Xoá chi tiết: chạm 1 chi tiết → chỉ xoá chi tiết đó: 1 đường tâm, 1 kích thước, 1 đoạn ống, 1 cạnh ngang hình thang,
     1 đoạn thẳng của bản vẽ (giữa 2 đầu mút) – không xoá cả khối. Tất cả hoàn tác được bằng ↶. */
const CLN = { list: [], drw: [] };      // drw (1.60.0): nét vẽ thêm – đường thẳng / polyline / chữ nhật / tròn (không dùng để tính độ lệch)
try{ const o = JSON.parse(localStorage.getItem("ts16_cl") || "null"); if(o && Array.isArray(o.list)) CLN.list = o.list; if(o && Array.isArray(o.drw)) CLN.drw = o.drw; }catch(e){}
function clSave(){ try{ localStorage.setItem("ts16_cl", JSON.stringify({list: CLN.list, drw: CLN.drw || []})); }catch(e){} if(typeof DEVVER !== "undefined") DEVVER++; try{ undoMark(); }catch(e){} }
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
  const dh = (()=>{ if(p.H == null) return null; const htk = DEVSET.htk === "" || DEVSET.htk == null ? null : +DEVSET.htk; if(htk != null && isFinite(htk)) return p.H - zBP(p) - htk; return (CAL.T && CAL.T.z0 != null) || p.pZ != null ? p.H - zBP(p) : null; })();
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
// nét vẽ thêm: điểm của 1 nét (để quét chọn / xoá) và vẽ
function drPts(d){ if(d.t === "circ"){ const c = d.p[0], r = d.r || 0; return [{x: c.x - r, y: c.y - r}, {x: c.x + r, y: c.y + r}]; } return d.p; }
function drPath(d, P){ if(d.t === "rect"){ const [a, b] = d.p; return [P(a.x, a.y), P(b.x, a.y), P(b.x, b.y), P(a.x, b.y), P(a.x, a.y)]; } return d.p.map(q=>P(q.x, q.y)).concat(d.closed ? [P(d.p[0].x, d.p[0].y)] : []); }
function drDraw2D(){
  const L = CLN.drw || [], pend = CT.tool && (CT.pts || []).length ? CT.pts : null;
  if(!L.length && !pend && !CT.win) return;
  ctx.save(); ctx.strokeStyle = CLN.col || css("--dwg") || "#1565c0"; ctx.lineWidth = 1.8; ctx.setLineDash([]);
  L.forEach(d=>{ ctx.beginPath();
    if(d.t === "circ"){ const c = toPx(d.p[0].x, d.p[0].y); ctx.arc(c[0], c[1], (d.r || 0)*view.s, 0, Math.PI*2); }
    else drPath(d, toPx).forEach((q, i)=>i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
    ctx.stroke(); });
  if(pend){ ctx.strokeStyle = "#f59e0b"; ctx.fillStyle = "#f59e0b"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath();
    pend.forEach((q, i)=>{ const a = toPx(q.x, q.y); i ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); }); ctx.stroke(); ctx.setLineDash([]);
    pend.forEach(q=>{ const a = toPx(q.x, q.y); ctx.beginPath(); ctx.arc(a[0], a[1], 4, 0, Math.PI*2); ctx.fill(); }); }
  ctx.restore();
}
function clDraw2D(){
  drDraw2D();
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
  (CLN.drw || []).forEach(d=>{ if(d.t === "circ"){ const c = d.p[0], r = d.r || 0, rx = Math.abs(X(c.x + r) - X(c.x)); s += `<circle cx="${X(c.x)}" cy="${Y(c.y)}" r="${rx}" fill="none" stroke="#1565c0" stroke-width="0.3"/>`; return; }
    s += `<path d="${drPath(d, (x, y)=>[X(x), Y(y)]).map((q, i)=>(i ? "L" : "M") + q[0] + " " + q[1]).join("")}" fill="none" stroke="#1565c0" stroke-width="0.3"/>`; });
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
const CTI = b=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const CT_TOOLS = [
  ["line", CTI('<path d="M4 20L20 4"/><circle cx="4" cy="20" r="1.6" fill="currentColor"/><circle cx="20" cy="4" r="1.6" fill="currentColor"/>'), "Đường thẳng"],
  ["pl", CTI('<path d="M3 18l5-9 6 6 7-11"/>'), "Polyline"],
  ["rect", CTI('<rect x="4" y="6" width="16" height="12" rx="1"/>'), "Chữ nhật"],
  ["circ", CTI('<circle cx="12" cy="12" r="8"/><path d="M12 12h8"/>'), "Đường tròn"],
  ["cl", CTI('<path d="M3 12h4M10 12h2M15 12h6" stroke="#d32f2f"/>'), "Đường tâm"],
  ["lin", CTI('<path d="M4 8v8M20 8v8M4 12h16M7 10l-3 2 3 2M17 10l3 2-3 2"/>'), "Dim ngang/dọc"],
  ["ali", CTI('<path d="M5 19L19 5M5 14v5h5M19 10V5h-5"/>'), "Dim chéo"],
  ["off", CTI('<path d="M4 8h16M4 16h16M12 9v6M10 13l2 2 2-2"/>'), "Offset"],
  ["trim", CTI('<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/>'), "Trim"],
  ["del", CTI('<path d="M4 20h7M14 5l5 5-8 8H8l-3-3z"/>'), "Xoá 1 chi tiết"],
  ["win", CTI('<rect x="3" y="5" width="13" height="10" stroke-dasharray="3 2"/><path d="M15 14l6 6M21 14l-6 6" stroke="#e1442f"/>'), "Quét chọn"]];
function ctOpen(){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  let B = $("ctBar");
  if(!B){ B = document.createElement("div"); B.id = "ctBar"; B.className = "ctbar"; B.setAttribute("role", "toolbar"); B.setAttribute("aria-label", "Công cụ vẽ");
    B.innerHTML = `<div class="cthd2"><b>Công cụ vẽ</b><button type="button" class="ctcur" data-cm="more" title="Đổi công cụ" aria-label="Đổi công cụ"></button><button type="button" class="ctkb" data-cm="kb" title="Nhập toạ độ / kích thước" aria-label="Nhập toạ độ, kích thước">123</button><button type="button" data-ct="undo" title="Hoàn tác" aria-label="Hoàn tác">↶</button><button type="button" data-ct="x" title="Đóng" aria-label="Đóng">✕</button></div>`
      + `<div class="ctgrid">` + CT_TOOLS.map(([k, ic, t])=>`<button type="button" data-ct="${k}" title="${t}">${ic}<span>${t}</span></button>`).join("") + `</div>`
      + `<div class="ctfoot" id="ctFoot" hidden><span id="ctHint2"></span><button type="button" data-ct="done" id="ctDone" hidden>✓ Xong</button></div><div class="ctin" id="ctIn" hidden></div><div class="cthint" id="ctHint" hidden></div>`;
    document.body.appendChild(B);
    B.querySelectorAll("[data-cm]").forEach(b=>b.onclick = ()=>{ if(b.dataset.cm === "kb"){ B.classList.toggle("kb"); const i = B.classList.contains("kb") && B.querySelector(".ctin input"); if(i) i.focus(); } else { B.classList.remove("mini", "kb"); ctPlace(); } });
    B.querySelectorAll("[data-ct]").forEach(b=>b.onclick = ()=>{ const k = b.dataset.ct; if(k === "x") return ctClose(); if(k === "undo"){ try{ undo(); }catch(e){} return; }
      if(k === "done"){ ctPlDone(); return; } ctTool(CT.tool === k ? null : k); });
  }
  const z = $("zDraw"), rd = $("railDraw");
  B.classList.remove("mini", "kb"); ctPlace();
  [z, rd].forEach(e=>{ if(e){ e.setAttribute("aria-pressed", "true"); e.classList.toggle("hot", e === rd); } });
  B.hidden = false; ctTool(null);
}
// 1.71.4: điện thoại – chọn xong công cụ thì bảng thu thành thanh nhỏ cạnh nút ✎ để chừa chỗ vẽ; chạm tên công cụ = mở lại bảng, 123 = nhập số
function ctPlace(){
  const B = $("ctBar"), z = $("zDraw"), rd = $("railDraw"), zr = z ? z.getBoundingClientRect() : null; if(!B) return;
  if(B.classList.contains("mini") && zr && zr.width){ let R = innerWidth; document.querySelectorAll("#zoomBar button").forEach(b=>{ const q = b.getBoundingClientRect(); if(q.width && q.top < zr.top + 90) R = Math.min(R, q.left); });
    B.style.left = (zr.right + 6) + "px"; B.style.top = zr.top + "px"; B.style.width = Math.max(200, Math.min(300, R - zr.right - 12)) + "px"; return; }
  B.style.width = "";
  if(zr && zr.width){ B.style.left = Math.max(6, zr.left) + "px"; B.style.top = (zr.bottom + 6) + "px"; }
  else if(rd){ const r = rd.getBoundingClientRect(); B.style.left = (r.right + 8) + "px"; B.style.top = Math.max(6, Math.min(r.top, innerHeight - 260)) + "px"; }   // 1.65.1: máy tính – mở cạnh nút Vẽ ở thanh trái
}
function ctClose(){ ctTool(null); const B = $("ctBar"); if(B) B.hidden = true; [$("zDraw"), $("railDraw")].forEach(e=>{ if(e){ e.setAttribute("aria-pressed", "false"); e.classList.remove("hot"); } }); }
function ctToggle(){ const B = $("ctBar"); if(B && !B.hidden) ctClose(); else ctOpen(); }
function ctHint(t){ const h = $("ctHint2"), F = $("ctFoot"); if(h) h.textContent = t || ""; if(F) F.hidden = !t; const d = $("ctDone"); if(d) d.hidden = !(CT.tool === "pl" && (CT.pts || []).length >= 2); }
function ctTool(k){
  CT.tool = k; CT.a = null; CT.pts = []; CT.win = null;
  const B = $("ctBar"); if(B) B.querySelectorAll("[data-ct]").forEach(b=>b.classList.toggle("on", b.dataset.ct === k));
  if(B && typeof isPhoneUI === "function" && isPhoneUI()){ const t = CT_TOOLS.find(a=>a[0] === k); B.classList.toggle("mini", !!t && k !== "lay"); B.classList.remove("kb"); if(t) B.querySelector(".ctcur").innerHTML = t[1] + `<span>${t[2]}</span><i>▾</i>`; ctPlace(); }
  if(typeof pickCb !== "undefined" && pickCb){ try{ endPick(); }catch(e){} }
  if(!k){ ctHint(""); ctInUi(null, 0); return; }
  ctArm();
}
function ctArm(){
  const k = CT.tool; if(!k) return;
  const n = (CT.pts || []).length, msg = {line: n ? "Đường thẳng: chạm ĐIỂM 2" : "Đường thẳng: KÉO để vẽ, hoặc chạm ĐIỂM 1", pl: n ? `Polyline: điểm ${n + 1} · chạm lại điểm cuối hoặc ✓ Xong` : "Polyline: KÉO đoạn đầu, hoặc chạm ĐIỂM 1",
    rect: n ? "Chữ nhật: chạm GÓC ĐỐI DIỆN" : "Chữ nhật: KÉO để vẽ, hoặc chạm GÓC 1", circ: n ? "Đường tròn: chạm 1 điểm trên đường tròn (bán kính)" : "Đường tròn: KÉO từ tâm, hoặc chạm TÂM",
    win: n ? "Quét chọn: chạm GÓC ĐỐI DIỆN" : "KÉO khung (trái→phải: nằm gọn · phải→trái: chạm tới) hoặc chạm từng nét", cl: CT.a ? "Đường tâm: chạm ĐIỂM 2" : "Đường tâm: KÉO để vẽ, hoặc chạm ĐIỂM 1", lin: "Dim ngang/dọc: chạm 2 điểm", ali: "Dim chéo: chạm 2 điểm",
    off: CT.a ? "Offset: chạm vào PHÍA cần dời tới" : "Offset: chạm vào đường tâm / trục cần offset", trim: "Trim: chạm vào đoạn thừa – cắt tới giao điểm gần nhất", del: "Xoá chi tiết: chạm vào chi tiết cần xoá"}[k];
  ctHint(msg); ctInUi(k, n);
  if(k === "lin" || k === "ali"){ meNew(k, ()=>ctWaitDlg()); return; }
  startPick((x, y)=>{ endPick(); ctAct(x, y); }, msg + ". Esc để thoát.", k === "trim" || k === "del" || k === "win" || (k === "off" && !CT.a));
}
// 1.60.5: nhập kích thước để vẽ (sau khi chạm điểm đầu): đường / polyline = dài + góc, chữ nhật = rộng × cao, tròn = R
CT.inV = CT.inV || {L: 1000, A: 0, W: 1000, H: 500, R: 200};
function ctInUi(k, n){
  const E = $("ctIn"); if(!E) return;
  const F = {line: [["L", "Dài (mm)"], ["A", "Góc (°)"]], pl: [["L", "Dài (mm)"], ["A", "Góc (°)"]], rect: [["W", "Rộng X (mm)"], ["H", "Cao Y (mm)"]], circ: [["R", "Bán kính R (mm)"]]}[k];
  if(!F || !n){ E.hidden = true; E.innerHTML = ""; return; }
  E.innerHTML = F.map(([f, t])=>`<label>${t}<input data-f="${f}" type="number" inputmode="decimal" step="any" value="${CT.inV[f]}"></label>`).join("") + `<button type="button" id="ctInGo">Vẽ</button>`
    + `<div class="ctinh">${k === "rect" ? "Số âm = vẽ về phía trái / xuống" : k === "circ" ? "Tâm = điểm vừa chạm" : "Góc 0° = sang phải (+X), 90° = lên (+Y)"}</div>`;
  E.hidden = false;
  E.querySelectorAll("input").forEach(i=>i.addEventListener("keydown", e=>{ e.stopPropagation(); if(e.key === "Enter"){ e.preventDefault(); ctInGo(); } }));
  $("ctInGo").onclick = ctInGo;
}
function ctInGo(){
  const k = CT.tool, P = CT.pts || [], E = $("ctIn"); if(!P.length || !E) return;
  const v = {}; let bad = false; E.querySelectorAll("input[data-f]").forEach(i=>{ const x = parseFloat(String(i.value).replace(",", ".")); if(!isFinite(x)) bad = true; v[i.dataset.f] = x; });
  if(bad){ toast("Nhập số hợp lệ", 1500); return; }
  const o = P[P.length - 1]; let q;
  if(k === "line" || k === "pl"){ if(!(v.L > 0)){ toast("Chiều dài phải > 0", 1500); return; } const a = v.A * Math.PI / 180; q = {x: o.x + v.L/1000*Math.cos(a), y: o.y + v.L/1000*Math.sin(a)}; }
  else if(k === "rect"){ if(!v.W || !v.H){ toast("Rộng và cao phải khác 0", 1500); return; } q = {x: P[0].x + v.W/1000, y: P[0].y + v.H/1000}; }
  else if(k === "circ"){ if(!(v.R > 0)){ toast("Bán kính phải > 0", 1500); return; } q = {x: P[0].x + v.R/1000, y: P[0].y}; }
  else return;
  Object.assign(CT.inV, v);
  if(typeof pickCb !== "undefined" && pickCb){ try{ endPick(); }catch(e){} }
  ctAct(q.x, q.y);
}
// chờ đóng bảng kết quả đo rồi bật lại công cụ dim
function ctWaitDlg(){ const k = CT.tool; const w = setInterval(()=>{ if(CT.tool !== k){ clearInterval(w); return; } if($("ctrDlg") && $("ctrDlg").hidden){ clearInterval(w); ctArm(); } }, 250); }
function ctAct(x, y){
  const k = CT.tool, raw = (typeof pickRaw !== "undefined" && pickRaw) || toPx(x, y);
  if(k === "line" || k === "rect" || k === "circ" || k === "pl" || k === "win"){ const P = CT.pts = CT.pts || [], q = {x, y};
    if(!P.length){ P.push(q); draw(); ctArm(); return; }
    const last = P[P.length - 1], same = Math.hypot(x - last.x, y - last.y) < 0.003;
    if(k === "pl"){ if(same || (P.length >= 3 && Math.hypot(x - P[0].x, y - P[0].y) < 6/(view.s || 1))){ if(!same) P.closed = true; ctPlDone(); return; } P.push(q); draw(); ctArm(); return; }
    if(same){ toast("2 điểm trùng nhau", 1500); ctArm(); return; }
    if(k === "win"){ ctWin(P[0], q); CT.pts = []; draw(); ctArm(); return; }
    CLN.drw = CLN.drw || [];
    if(k === "circ") CLN.drw.push({t: "circ", p: [P[0]], r: Math.hypot(x - P[0].x, y - P[0].y)});
    else CLN.drw.push({t: k, p: [P[0], q]});
    CT.pts = []; clSave(); draw(); ctArm(); return; }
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
  // 1b) nét vẽ thêm (đường thẳng / polyline / chữ nhật / tròn)
  { let di = -1, dd = lim; (CLN.drw || []).forEach((d, i)=>{ let m = Infinity;
      if(d.t === "circ") m = Math.abs(Math.hypot(x - d.p[0].x, y - d.p[0].y) - (d.r || 0));
      else { const Q = drPath(d, (a, b)=>({x: a, y: b})); for(let j = 1; j < Q.length; j++) m = Math.min(m, clDist({a: Q[j-1], b: Q[j]}, x, y).d); }
      if(m < dd){ dd = m; di = i; } });
    if(di >= 0){ CLN.drw.splice(di, 1); clSave(); draw(); toast("Đã xoá nét vẽ", 1300); return; } }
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
function ctPlDone(){ const P = CT.pts || []; if(P.length >= 2){ CLN.drw = CLN.drw || []; CLN.drw.push({t: "pl", p: P.slice(), closed: !!P.closed}); clSave(); }
  CT.pts = []; draw(); if(CT.tool) ctArm(); }
// quét chọn xoá: mọi chi tiết nằm GỌN trong khung (nét vẽ thêm, đường tâm, kích thước, đoạn bản vẽ) – hỏi lại, Hoàn tác được
// 1.72.0: kéo TRÁI → PHẢI = chọn nét nằm gọn trong khung; PHẢI → TRÁI = chọn mọi nét khung chạm tới (như AutoCAD)
function ctWinHits(a, b){
  const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y), cross = b.x < a.x, In = q=>q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1;
  const cut = (p, q)=>{ let t0 = 0, t1 = 1; const dx = q.x - p.x, dy = q.y - p.y; for(const [d, u, v] of [[dx, x0 - p.x, x1 - p.x], [dy, y0 - p.y, y1 - p.y]]){ if(Math.abs(d) < 1e-12){ if(u > 0 || v < 0) return false; continue; } let s = u/d, e = v/d; if(s > e) [s, e] = [e, s]; t0 = Math.max(t0, s); t1 = Math.min(t1, e); if(t0 > t1) return false; } return true; };
  const seg = (p, q)=>In(p) && In(q) || (cross && cut(p, q));
  const dr = d=>{ if(drPts(d).every(In)) return true; if(!cross) return false; if(d.t === "circ"){ const c = d.p[0], r = d.r || 0, nx = Math.max(x0, Math.min(c.x, x1)), ny = Math.max(y0, Math.min(c.y, y1)), fx = Math.max(Math.abs(x0 - c.x), Math.abs(x1 - c.x)), fy = Math.max(Math.abs(y0 - c.y), Math.abs(y1 - c.y)); return Math.hypot(nx - c.x, ny - c.y) <= r && Math.hypot(fx, fy) >= r; }
    const Q = drPath(d, (x, y)=>({x, y})); return Q.some((q, i)=>i ? cut(Q[i-1], q) : In(q)); };
  const ix = (A, f)=>A.map((o, i)=>f(o) ? i : -1).filter(i=>i >= 0);
  return {cross, dI: ix(CLN.hide && CLN.hide.drw ? [] : CLN.drw || [], dr), cI: ix(CLN.hide && CLN.hide.cl ? [] : CLN.list, l=>seg(l.a, l.b)), mI: ix(typeof MEAS !== "undefined" ? MEAS.list : [], m=>!!(m.a && m.b && seg(m.a, m.b))), S: DWG.loaded ? clDwgSegs().filter(s=>seg(s[0], s[1])) : []}; }
function ctWin(a, b){
  const {cross, dI, cI, mI, S} = ctWinHits(a, b);
  const n = dI.length + cI.length + mI.length + S.length;
  if(!n){ toast(cross ? "Khung không chạm nét nào" : "Không có nét nào nằm gọn trong khung – kéo từ phải sang trái để chọn cả nét chạm khung", 2400); return; }
  const parts = [dI.length && dI.length + " nét vẽ", cI.length && cI.length + " đường tâm", mI.length && mI.length + " kích thước", S.length && S.length + " đoạn bản vẽ"].filter(Boolean).join(" · ");
  mpick({menu: true, title: `Xoá ${n} chi tiết trong khung?`, items: [{val: "y", label: "Xoá – có thể Hoàn tác", sub: parts}], onPick: ()=>{
    CLN.drw = (CLN.drw || []).filter((d, i)=>!dI.includes(i)); CLN.list = CLN.list.filter((l, i)=>!cI.includes(i)); clSave();
    if(mI.length){ MEAS.list = MEAS.list.filter((m, i)=>!mI.includes(i)); meSave(); }
    if(S.length){ DEVSET.trims = DEVSET.trims || {}; DEVSET.trims[DWG.name] = (DEVSET.trims[DWG.name] || []).concat(S.map(s=>({x1: s[0].x, y1: s[0].y, x2: s[1].x, y2: s[1].y}))); devSave(); rebuildDrawing(); DEVVER++; renderTable(); }
    draw(); toast(`Đã xoá ${n} chi tiết`, 1600); }});
}
document.addEventListener("keydown", e=>{ if(e.key === "Escape" && CT.tool) ctTool(null); });
