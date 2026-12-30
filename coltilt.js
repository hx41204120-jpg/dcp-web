"use strict";
/* =====================================================================
   1.70.0: ĐỘ NGHIÊNG CỘT – BẮN CHÂN, BẮN ĐIỂM HƯỚNG (REFLINE), BẮN ĐỈNH
   Chân cột = gốc 0 + cao độ 0. Chân → điểm hướng = refline (trục X); Y vuông góc bên trái refline (nhìn từ trên xuống).
   Cột ống: tâm = điểm bắn + (Ø/2 + gương) theo hướng ngắm từ trạm máy (phương ngang). Không cần định vị bản vẽ.
   Điểm ghi trong pts với p.tl = {n: tên cột, r: "base"|"dir"|"body", s: [E, N trạm], d: Ø (mm), off: gương (mm), t: hướng refline dùng lại, tol}
   Kết quả luôn tính lại từ số đo gốc E, N, H; xoá / hoàn tác điểm là kết quả tự đổi theo.
   ===================================================================== */
const TLT = {on: false, name: "C1", d1: 0, d2: 0, off: 0, dk: "axis", rate: 1, max: 10, ref: null, reuse: true};
try{ Object.assign(TLT, JSON.parse(localStorage.getItem("ts16_tilt") || "{}")); }catch(e){}
function tiltSave(){ try{ localStorage.setItem("ts16_tilt", JSON.stringify(TLT)); }catch(e){} }
function tiltPts(x){ const t = typeof TRY !== "undefined" && TRY.p && TRY.p.tl ? [TRY.p] : []; if(x && x.tl && !pts.includes(x) && !t.includes(x)) t.push(x); return pts.filter(p=>p.tl && p.E != null).concat(t); }
function tiltC(p){ const q = p.tl, c = ((+q.d || 0)/2 + (+q.off || 0))/1000; if(!c) return {E: p.E, N: p.N, H: p.H}; const x = p.E - q.s[0], y = p.N - q.s[1], L = Math.hypot(x, y) || 1; return {E: p.E + x/L*c, N: p.N + y/L*c, H: p.H}; }
function tiltGroups(x){                          // x: điểm đo thử đã bỏ qua, chỉ để xem lại
  const G = new Map(); tiltPts(x).forEach(p=>{ if(!G.has(p.tl.n)) G.set(p.tl.n, {n: p.tl.n, base: null, dir: null, body: []}); const g = G.get(p.tl.n); if(p.tl.r === "base") g.base = p; else if(p.tl.r === "dir") g.dir = p; else g.body.push(p); });
  return [...G.values()].map(g=>{ if(!g.base) return Object.assign(g, {rows: []}); const A = g.A = tiltC(g.base), tol = g.tol = g.base.tl.tol || [1, 10]; g.t = null;
    if(g.dir){ const B = tiltC(g.dir), L = Math.hypot(B.E - A.E, B.N - A.N); g.L = L; if(L > 0.05) g.t = [(B.E - A.E)/L, (B.N - A.N)/L]; } else if(g.base.tl.t) g.t = g.base.tl.t;
    g.rows = g.body.map(p=>{ const C = tiltC(p), e = C.E - A.E, n = C.N - A.N, h = C.H == null || A.H == null ? null : C.H - A.H, d = Math.hypot(e, n), al = h > 0 ? Math.min(tol[1], tol[0]*h) : null;
      return {p, C, h, d, dx: g.t ? e*g.t[0] + n*g.t[1] : null, dy: g.t ? -e*g.t[1] + n*g.t[0] : null, al, ok: al == null || h < 0.3 ? null : d*1000 <= al + 1e-6}; }).sort((a, b)=>(b.h || 0) - (a.h || 0));      // đỉnh trước
    return g; }); }
const tiltG = (n, x)=>tiltGroups(x).find(g=>g.n === n);
// bước tiếp theo của cột đang đo
function tiltStep(){ const g = tiltG(TLT.name); return !g || !g.base ? "base" : !g.t ? "dir" : "body"; }
const TLT_NM = {base: "bắn CHÂN cột", dir: "bắn ĐIỂM HƯỚNG", body: "bắn ĐỈNH cột"};
// gắn vai trò cho điểm vừa bắn (gọi trước khi vào danh sách)
function tiltTag(p){
  delete p.tl; if(!TLT.on || CAL.capturing) return false; const r = tiltStep(), s = p.pol && p.pol.sd != null && p.pol.hz != null ? (()=>{ const hd = p.pol.sd*Math.sin(p.pol.v != null ? p.pol.v : Math.PI/2); return [p.E - hd*Math.sin(p.pol.hz), p.N - hd*Math.cos(p.pol.hz)]; })() : [+$("stE").value || 0, +$("stN").value || 0];
  p.tl = {n: TLT.name, r, s, d: r === "base" ? +TLT.d1 : r === "body" ? +TLT.d2 : TLT.dk === "col" ? +TLT.d1 : 0, off: r === "dir" && TLT.dk !== "col" ? 0 : +TLT.off};
  if(r === "base"){ p.tl.tol = [+TLT.rate, +TLT.max]; if(TLT.reuse && TLT.ref) p.tl.t = TLT.ref.t.slice(); } p.mem = null; delete p.sh; return true; }
// sau khi điểm đã ghi chính thức
function tiltCommit(p){ if(!p.tl) return; const g = tiltG(p.tl.n); if(p.tl.r === "dir" && g){ if(g.t){ TLT.ref = {t: g.t.slice(), from: g.n}; tiltSave(); if(g.L < 2) toast(`Điểm hướng chỉ cách chân ${g.L.toFixed(2)} m – hướng X, Y dễ lệch (tổng độ nghiêng vẫn đúng)`, 4500); } else toast("Điểm hướng trùng chân cột – xoá điểm này rồi bắn lại", 4000); }
  if(p.tl.r === "body" && g){ const w = g.rows.find(r=>r.p === p); if(w && w.h != null && w.h < 0.3) toast("Điểm này gần như ngang chân cột – chưa đánh giá Đạt / Vượt", 3500); }
  const c = ((+p.tl.d || 0)/2 + (+p.tl.off || 0))/1000, D = Math.hypot(p.E - p.tl.s[0], p.N - p.tl.s[1]); if(c && (D < 0.5 || D > 1000)) alertBox(`Kiểm tra toạ độ trạm máy (E ${p.tl.s[0].toFixed(3)}, N ${p.tl.s[1].toFixed(3)}): cách cột ${D.toFixed(1)} m, hướng cộng nửa ống có thể sai.`);
  tiltBar(); }
const tMm = v=>v == null ? "—" : (v*1000 >= 0.5 ? "+" : v*1000 <= -0.5 ? "−" : "") + Math.abs(v*1000).toFixed(0);
function tAng(d, h){ if(!(h > 0)) return "—"; let s = Math.round(Math.atan2(d, h)*180/Math.PI*3600); const D = Math.floor(s/3600); s -= D*3600; const M = Math.floor(s/60); return `${D}°${String(M).padStart(2, "0")}′${String(s - M*60).padStart(2, "0")}″`; }
const tSize = g=>{ const a = +g.base.tl.d || 0, b = g.rows.length ? +g.rows[0].p.tl.d || 0 : a, o = +g.base.tl.off || 0; return (a || b ? (a === b ? `Ø${a}` : `Ø${a} / Ø${b}`) : "bắn cùng mặt") + (o ? ` · gương ${o}` : ""); };
// bảng Điểm mới nhất
function tiltCard(p){
  const g = tiltG(p.tl.n, p); if(!g || !g.base) return `<div class="lh"><span class="pid">${esc(p.id)}</span><span class="where">cột ${esc(p.tl.n)} · chưa có chân cột</span></div>`; const w = g.rows.find(r=>r.p === p);
  const hd = (t, b)=>`<div class="lh"><span class="pid">${esc(g.n)}</span><span class="where">${t}</span>${b || ""}</div>`, raw = `<div class="coords"><span>E ${p.E.toFixed(3)}</span><span>N ${p.N.toFixed(3)}</span><span>H ${p.H == null ? "—" : p.H.toFixed(3)}</span></div>`;
  if(!w){ const nx = p.tl.r === "base" ? (g.t ? "Bắn tiếp <b>đỉnh cột</b>." : "Bắn tiếp <b>điểm hướng</b> (chân cột khác hoặc điểm trên trục).") : g.t ? `Refline dài ${g.L.toFixed(3)} m. Bắn tiếp <b>đỉnh cột</b>.` : "Điểm hướng trùng chân cột.";
    return hd(p.tl.r === "base" ? `chân cột · gốc 0 · ${tSize(g)}` : "điểm hướng") + `<div class="twoinfo">${nx}</div>` + raw; }
  return hd(`độ nghiêng · ${tSize(g)}`, w.ok == null ? "" : `<span class="badge ${w.ok ? "ok" : "bad"}">${w.ok ? "Đạt" : "Vượt dung sai"}</span>`)
    + `<div class="dtiles"><div class="dt"><i>Nghiêng X mm</i><b>${tMm(w.dx)}</b></div><div class="dt"><i>Nghiêng Y mm</i><b>${tMm(w.dy)}</b></div><div class="dt${w.ok === false ? " over" : ""}"><i>Tổng mm</i><b>${(w.d*1000).toFixed(1)}</b></div></div>`
    + `<div class="tot"><span>Cao <b>${w.h == null ? "—" : w.h.toFixed(3) + " m"}</b></span><span>cho phép ${w.al == null ? "—" : w.al.toFixed(1) + " mm"}</span></div><div class="tot"><span><b>${w.h > 0 ? (w.d*1000/w.h).toFixed(2) : "—"} mm/m</b> · góc ${tAng(w.d, w.h)}</span><span>${esc(p.id)}</span></div>` + raw; }
/* ---- thanh chế độ, hộp nhập ---- */
function tiltBar(){ let B = $("tiltBar"); if(!TLT.on){ if(B) B.hidden = true; try{ mfldRender(); }catch(e){} return; }
  if(!B){ B = document.createElement("div"); B.id = "tiltBar"; B.className = "flbar ctrbar ppbar"; document.body.appendChild(B); }
  const st = tiltStep(), g = tiltG(TLT.name); B.innerHTML = `<b>Cột ${esc(TLT.name)}</b><span><i class="pw">${st === "body" && g.rows.length ? "đã có đỉnh" : TLT_NM[st]}</i></span><button type="button" id="tlNew">${st === "body" && g.rows.length ? "Cột tiếp" : "Sửa…"}</button><button type="button" id="tlEnd">Dừng</button>`; B.hidden = false;
  $("tlNew").onclick = tiltStart; $("tlEnd").onclick = tiltStop; try{ mfldRender(); }catch(e){} }
function tiltStop(){ TLT.on = false; tiltSave(); tiltBar(); draw(); }
function tiltStart(){
  const used = tiltGroups().map(g=>g.n), cur = TLT.on && tiltG(TLT.name), done = !cur || cur.rows.length > 0; let k = used.length + 1; while(used.includes("C" + k)) k++; const nm = TLT.on && !done ? TLT.name : "C" + k, R = TLT.ref;
  ctrDlg("Độ nghiêng cột", `<div class="plset"><div class="plrow"><label>Tên cột<input id="tlN" type="text" maxlength="16" value="${esc(nm)}"></label><label>Cho phép (mm/m)<input id="tlR" type="number" inputmode="decimal" step="0.1" min="0" value="${TLT.rate}"></label><label>Tối đa (mm)<input id="tlM" type="number" inputmode="decimal" step="0.5" min="0" value="${TLT.max}"></label></div>
    <div class="plrow"><label>Ø chân (mm)<input id="tlA" type="number" inputmode="decimal" step="1" min="0" value="${TLT.d1 || ""}" placeholder="0"></label><label>Ø đỉnh (mm)<input id="tlB" type="number" inputmode="decimal" step="1" min="0" value="${TLT.d2 || ""}" placeholder="= Ø chân"></label><label>Gương (mm)<input id="tlO" type="number" inputmode="decimal" step="1" min="0" value="${TLT.off || ""}" placeholder="0"></label></div>
    <label>Điểm hướng là<select id="tlK"><option value="axis"${TLT.dk !== "col" ? " selected" : ""}>Điểm trên trục (không cộng ống)</option><option value="col"${TLT.dk === "col" ? " selected" : ""}>Chân cột khác cùng cỡ (cộng Ø chân)</option></select></label>
    ${R ? `<label class="chk"><input type="checkbox" id="tlU"${TLT.reuse ? " checked" : ""}> Dùng lại hướng refline của cột ${esc(R.from)} (bỏ tick khi đã dời máy)</label>` : ""}
    <div class="plinf">1. Bắn <b>chân cột</b> = gốc 0. ${R ? "" : "2. Bắn <b>điểm hướng</b> → refline. "}${R ? "2" : "3"}. Bắn <b>đỉnh cột</b>.<br>Cột ống: ngắm vào giữa ống theo phương ngang, app cộng nửa ống + gương theo hướng ngắm. Cột hộp / H hoặc gương áp cùng một mặt: để Ø = 0, bắn chân và đỉnh cùng mặt.<br>Trạm máy app đang dùng: E ${(+$("stE").value || 0).toFixed(3)} · N ${(+$("stN").value || 0).toFixed(3)}</div></div>`, ()=>{
      const n = v=>Math.max(0, +$(v).value || 0), name = $("tlN").value.trim() || nm, old = tiltG(name); Object.assign(TLT, {name, rate: n("tlR") || 1, max: n("tlM") || 10, d1: n("tlA"), d2: $("tlB").value === "" ? n("tlA") : n("tlB"), off: n("tlO"), dk: $("tlK").value, reuse: $("tlU") ? $("tlU").checked : true, on: true});
      if(old && old.rows.length) toast(`Cột ${name} đã đo – điểm bắn tiếp được thêm vào cột này`, 3500);
      try{ if(COLV.on) colStop(); if(TWO.on) twoSet(false); if(CTR.on) ctrStop(); if(typeof PP !== "undefined" && PP.on) ppStop(); }catch(e){} tiltSave(); try{ homeClose(); }catch(e){} try{ lpClose(); }catch(e){} if(typeof goMeas === "function") try{ goMeas(); }catch(e){} tiltBar(); draw(); toast(`Cột ${name}: ${TLT_NM[tiltStep()]}`, 3000); }, "Ra màn hình đo"); }
// menu Độ thẳng cột: kiểu mới hoặc kiểu cũ
function colPick(){ mpick({menu: true, title: "Độ thẳng cột", items: [{val: "t", label: "Bắn chân, bắn đỉnh (refline)", sub: "ra nghiêng X, Y, tổng, góc từ 1 trạm máy"}, {val: "c", label: "Nhiều điểm theo hướng máy", sub: "kiểu cũ: lệch trái / phải so với chân cột"}], onPick: v=>setTimeout(v === "t" ? tiltStart : ()=>{ if(TLT.on) tiltStop(); colStart(); }, 0)}); }
/* ---- vẽ trên màn đo ---- */
function tiltDraw2D(){ const G = tiltGroups(); if(!G.length) return; const D = c=>{ const q = disp({E: c.E, N: c.N}); return toPx(q.x, q.y); }; ctx.save(); ctx.font = "bold 13px " + css("--sans"); ctx.lineWidth = 2;
  G.forEach(g=>{ if(!g.base) return; const a = D(g.A); if(g.t){ const L = g.L || 1, b = D({E: g.A.E + g.t[0]*L, N: g.A.N + g.t[1]*L}); ctx.strokeStyle = "#7e22ce"; ctx.setLineDash([12, 4, 3, 4]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = "#c2570c"; ctx.beginPath(); ctx.moveTo(a[0] - 9, a[1]); ctx.lineTo(a[0] + 9, a[1]); ctx.moveTo(a[0], a[1] - 9); ctx.lineTo(a[0], a[1] + 9); ctx.stroke(); const w = g.rows[0]; let lb = g.n;
    if(w){ const c = D(w.C), an = Math.atan2(c[1] - a[1], c[0] - a[0]), q = w.d*1000 >= 0.5 ? 34 : 0, x = a[0] + q*Math.cos(an), y = a[1] + q*Math.sin(an), col = w.ok === false ? "#d32f2f" : "#1d7f3f"; ctx.strokeStyle = ctx.fillStyle = col;
      if(q){ ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 11*Math.cos(an - 0.35), y - 11*Math.sin(an - 0.35)); ctx.lineTo(x - 11*Math.cos(an + 0.35), y - 11*Math.sin(an + 0.35)); ctx.fill(); } lb += ` nghiêng ${(w.d*1000).toFixed(1)} mm`; } else ctx.fillStyle = "#c2570c";
    ctx.textAlign = "left"; ctx.strokeStyle = css("--panel") || "#fff"; ctx.lineWidth = 3; ctx.strokeText(lb, a[0] + 12, a[1] + 26); ctx.fillText(lb, a[0] + 12, a[1] + 26); ctx.lineWidth = 2; }); ctx.restore(); }
/* ---- báo cáo ---- */
function tiltSVG(g){ const w = g.rows[0], W = 62, H = 56, cx = 31, cy = 30, k = 17/Math.max(5, w.d*1000), ar = (x1, y1, x2, y2, c, sw)=>{ const L = Math.hypot(x2 - x1, y2 - y1); if(L < 0.6) return ""; const a = Math.atan2(y2 - y1, x2 - x1), q = Math.min(2.6, L*0.6), f = v=>v.toFixed(2); return `<path d="M${f(x1)} ${f(y1)}L${f(x2 - q*0.7*Math.cos(a))} ${f(y2 - q*0.7*Math.sin(a))}" stroke="${c}" stroke-width="${sw}"/><path d="M${f(x2)} ${f(y2)}L${f(x2 - q*Math.cos(a - 0.3))} ${f(y2 - q*Math.sin(a - 0.3))}L${f(x2 - q*Math.cos(a + 0.3))} ${f(y2 - q*Math.sin(a + 0.3))}Z" fill="${c}"/>`; };
  const T = (x, y, t, c, a)=>`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="3.1" font-weight="bold" fill="${c}" text-anchor="${a || "start"}" stroke="#fff" stroke-width="0.7" paint-order="stroke">${t}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm" font-family="Arial"><path d="M5 ${cy}H57M${cx} 7V53" stroke="#7e22ce" stroke-width="0.25" stroke-dasharray="4 1 1 1"/>${T(57, cy - 1.4, "X", "#7e22ce", "end")}${T(cx + 1.4, 9, "Y", "#7e22ce")}<path d="M${cx - 2} ${cy}h4M${cx} ${cy - 2}v4" stroke="#c2570c" stroke-width="0.7"/>`;
  if(w.dx != null){ const x = cx + w.dx*1000*k, y = cy - w.dy*1000*k; s += ar(cx, cy, x, cy, "#1d7f3f", 0.45) + ar(x, cy, x, y, "#1d7f3f", 0.45) + ar(cx, cy, x, y, w.ok === false ? "#c0392b" : "#1f5fbf", 0.6) + T((cx + x)/2, cy + (w.dy > 0 ? 4 : -1.5), `X ${tMm(w.dx)}`, "#1d7f3f", "middle") + T(x + (w.dx >= 0 ? 1.4 : -1.4), (cy + y)/2 + 1, `Y ${tMm(w.dy)}`, "#1d7f3f", w.dx >= 0 ? "start" : "end"); }
  return s + `</svg>`; }
function tiltPages(){ const G = tiltGroups().filter(g=>g.base && g.rows.length && pts.includes(g.base)), P = []; let c = [], n = 0; G.forEach(g=>{ if(c.length && (c.length >= 4 || n + g.rows.length > 12)){ P.push(c); c = []; n = 0; } c.push(g); n += g.rows.length; }); if(c.length) P.push(c); return P; }
const _colPgN = colReportPageCount; colReportPageCount = function(){ return _colPgN() + tiltPages().length; };
const _colPg = colReportPages; colReportPages = function(head, start, total){
  let html = _colPg(head, start, total), pg = start + _colPgN(); const raw = REP.showRaw !== false, f = v=>v.toFixed(3);
  tiltPages().forEach(L=>{ html += `<section class="page">${head(pg++, total)}<h2>Độ nghiêng cột theo refline</h2><div style="font-size:9pt;margin:0 0 2mm">Chân cột = gốc 0. X dọc refline (chân → điểm hướng), Y vuông góc bên trái refline. Cột ống tính về tâm: nửa ống + gương theo hướng ngắm.</div>
    <div style="display:flex;flex-wrap:wrap;gap:4mm;margin-bottom:3mm">${L.map(g=>`<div style="text-align:center"><b style="font-size:10pt">Cột ${esc(g.n)}</b><br>${tiltSVG(g)}</div>`).join("")}</div>
    <table><thead><tr><th>Cột</th><th>Điểm</th>${raw ? "<th>E máy (m)</th><th>N máy (m)</th><th>H máy (m)</th>" : ""}<th>Ø (mm)</th><th>Cao (m)</th><th>Nghiêng X (mm)</th><th>Nghiêng Y (mm)</th><th>Tổng (mm)</th><th>mm/m</th><th>Góc</th><th>Cho phép (mm)</th><th>KQ</th></tr></thead><tbody>${L.map(g=>{ const r0 = (p, nm)=>`<tr><td class="l"><b>${esc(g.n)}</b></td><td class="l">${esc(p.id)} (${nm})</td>${raw ? `<td>${f(p.E)}</td><td>${f(p.N)}</td><td>${p.H == null ? "—" : f(p.H)}</td>` : ""}<td>${p.tl.d || "—"}</td>`, z = `<td></td>`.repeat(6);
      return r0(g.base, "chân") + `<td>0.000</td>${z}<td>Mốc</td></tr>` + (g.dir ? r0(g.dir, "hướng") + `<td></td>${z}<td>refline</td></tr>` : "") + g.rows.slice().reverse().map((w, i, A)=>r0(w.p, i === A.length - 1 ? "đỉnh" : "thân").replace("<tr>", w.ok === false ? '<tr class="bad">' : "<tr>") + `<td>${w.h == null ? "—" : f(w.h)}</td><td>${tMm(w.dx)}</td><td>${tMm(w.dy)}</td><td><b>${(w.d*1000).toFixed(1)}</b></td><td>${w.h > 0 ? (w.d*1000/w.h).toFixed(2) : "—"}</td><td>${tAng(w.d, w.h)}</td><td>${w.al == null ? "—" : w.al.toFixed(1)}</td><td class="${w.ok === false ? "bad" : "ok"}">${w.ok == null ? "—" : w.ok ? "Đạt" : "Vượt"}</td></tr>`).join(""); }).join("")}</tbody></table></section>`; });
  return html; };
window.addEventListener("load", ()=>setTimeout(tiltBar, 700));
