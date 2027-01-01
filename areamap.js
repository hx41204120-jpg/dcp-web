"use strict";
/* =====================================================================
   1.69.0: ĐO DIỆN TÍCH (mục 2) – màn hình riêng, lưu riêng (ts16_area) · BẢN ĐỒ VỆ TINH (mục 3)
   ===================================================================== */
const AREA = {list: [], cur: null, vb: null};
try{ const o = JSON.parse(localStorage.getItem("ts16_area") || "null"); if(o && Array.isArray(o.list)) AREA.list = o.list; }catch(e){}
function areaSave(){ try{ localStorage.setItem("ts16_area", JSON.stringify({list: AREA.list})); }catch(e){} }
// đỉnh theo tên điểm → luôn lấy toạ độ hiện tại của điểm (đã offset); điểm đã xoá → giữ toạ độ lúc chọn
function areaPt(v){ const p = v.pid != null && pts.slice().reverse().find(q=>q.id === v.pid); if(!p) return {x: v.x, y: v.y, lost: v.pid != null}; const q = ofsPos(p); return {x: q.x, y: q.y}; }
function areaCalc(a){ const P = a.v.map(areaPt), n = P.length; let A = 0, L = 0; for(let i = 0; i < n; i++){ const p = P[i], q = P[(i + 1) % n]; A += (p.x - P[0].x)*(q.y - P[0].y) - (q.x - P[0].x)*(p.y - P[0].y); if(n > 1 && (n > 2 || i === 0)) L += Math.hypot(q.x - p.x, q.y - p.y); }
  let cross = false; for(let i = 0; i < n && !cross; i++) for(let j = i + 2; j < n; j++){ if(i === 0 && j === n - 1) continue; const X = clSegX(P[i], P[(i+1)%n], P[j], P[(j+1)%n]); if(X){ cross = true; break; } }
  return {P, A: n > 2 ? Math.abs(A)/2 : 0, L, cross, lost: P.some(p=>p.lost)}; }
function viewArea(B, T){
  if(!AREA.cur) AREA.cur = {name: "Vùng " + (AREA.list.length + 1), v: []};
  T.innerHTML = `<button class="seg1" id="arNew">＋ Vùng mới</button><button class="seg1" id="arCsv"${AREA.list.length ? "" : " disabled"}>Xuất CSV</button>`;
  const c = AREA.cur, saved = AREA.list.includes(c);
  B.innerHTML = `<div class="arwrap"><div class="arsvg"><svg id="arS" role="img" aria-label="Chọn đỉnh vùng"></svg><div class="arzm"><button id="arP">+</button><button id="arM">−</button><button id="arF" aria-label="Vừa khung">⛶</button></div></div>
    <div class="arside"><div class="card"><label>Tên vùng <input id="arN" value="${esc(c.name)}"></label><div id="arR"></div>
      <div class="gsiact"><button id="arU">Bỏ đỉnh cuối</button><button id="arO">Sắp thứ tự</button></div><div class="gsiact"><button id="arX">${saved ? "Xoá vùng" : "Xoá chọn"}</button><button id="arSv" class="primary">${saved ? "Lưu tên" : "Lưu vùng"}</button></div></div>
      <h3 class="fh3">Vùng đã lưu</h3><div class="fscroll s1"><table class="big"><thead><tr><th>Tên</th><th>Đỉnh</th><th>m²</th></tr></thead><tbody>${AREA.list.map((a, i)=>{ const r = areaCalc(a); return `<tr data-ar="${i}" style="cursor:pointer"${a === c ? ' class="on"' : ""}><td><b>${esc(a.name)}</b></td><td>${a.v.length}</td><td style="text-align:right">${r.A.toFixed(3)}</td></tr>`; }).join("") || `<tr><td colspan="3">Chưa có vùng nào.</td></tr>`}</tbody>${AREA.list.length > 1 ? `<tfoot><tr><td><b>Tổng</b></td><td></td><td style="text-align:right"><b>${AREA.list.reduce((s, a)=>s + areaCalc(a).A, 0).toFixed(3)}</b></td></tr></tfoot>` : ""}</table></div></div></div>`;
  const S = $("arS"), all = pts.map(p=>({p, q: ofsPos(p)})), re = ()=>viewArea(B, T);
  const fitV = ()=>{ const X = all.map(a=>a.q.x).concat(c.v.map(v=>areaPt(v).x)), Y = all.map(a=>a.q.y).concat(c.v.map(v=>areaPt(v).y)); if(!X.length){ AREA.vb = {cx: 0, cy: 0, w: 10}; return; } const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), r = (S.clientWidth || 600)/(S.clientHeight || 400); AREA.vb = {cx: (x0+x1)/2, cy: (y0+y1)/2, w: Math.max(x1 - x0, (y1 - y0)*r, 0.5)*1.25}; };
  const rend = ()=>{ const w = S.clientWidth || 600, h = S.clientHeight || 400; if(!AREA.vb) fitV(); const V = AREA.vb, k = w/V.w, X = x=>((x - V.cx)*k + w/2).toFixed(1), Y = y=>(h/2 - (y - V.cy)*k).toFixed(1);
    S.setAttribute("viewBox", `0 0 ${w} ${h}`); const r = areaCalc(c); let s = "";
    if(DWG.loaded){ let d = ""; clDwgSegs().slice(0, 8000).forEach(g=>{ d += `M${X(g[0].x)} ${Y(g[0].y)}L${X(g[1].x)} ${Y(g[1].y)}`; }); s += `<path d="${d}" stroke="#c9ced4" fill="none"/>`; }
    AREA.list.forEach(a=>{ if(a === c) return; const q = areaCalc(a).P; if(q.length > 2) s += `<path d="M${q.map(p=>X(p.x) + " " + Y(p.y)).join("L")}Z" fill="#0e7490" fill-opacity=".10" stroke="#0e7490" stroke-dasharray="5 4"/>`; });
    if(r.P.length) s += `<path d="M${r.P.map(p=>X(p.x) + " " + Y(p.y)).join("L")}${r.P.length > 2 ? "Z" : ""}" fill="#f07d1a" fill-opacity=".22" stroke="#d4570f" stroke-width="2.5"/>`;
    all.forEach(a=>{ s += `<circle cx="${X(a.q.x)}" cy="${Y(a.q.y)}" r="5" fill="#1f5fbf"/><text x="${+X(a.q.x) + 8}" y="${+Y(a.q.y) - 7}" font-size="13" fill="#1d2125">${esc(a.p.id)}</text>`; });
    r.P.forEach((p, i)=>{ s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="11" fill="#d4570f"/><text x="${X(p.x)}" y="${+Y(p.y) + 4}" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">${i + 1}</text>`; });
    S.innerHTML = s;
    $("arR").innerHTML = `<div class="arA">${r.A.toFixed(3)} <small>m²</small></div><div>Chu vi <b>${r.L.toFixed(3)} m</b> · ${c.v.length} đỉnh</div>${c.v.length < 3 ? `<div class="fhint">Chạm lần lượt các điểm đo theo đường biên (ít nhất 3 điểm). Chạm lại để bỏ.</div>` : ""}${r.cross ? `<div class="bad"><b>Đường biên tự cắt nhau</b> – diện tích không đúng. Bấm Sắp thứ tự hoặc chọn lại.</div>` : ""}${r.lost ? `<div class="bad">Có đỉnh đã bị xoá khỏi danh sách điểm – đang dùng toạ độ cũ.</div>` : ""}${CAL.T ? "" : `<div class="fhint">Tính theo toạ độ mặt bằng của máy.</div>`}`; };
  rend();
  const P = new Map(); let mv = false, pd = 0; const zoom = f=>{ AREA.vb.w = Math.max(0.05, Math.min(1e6, AREA.vb.w*f)); rend(); };
  S.onpointerdown = e=>{ S.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if(P.size === 1) mv = false; if(P.size === 2){ const [a, b] = [...P.values()]; pd = Math.hypot(a[0]-b[0], a[1]-b[1]); mv = true; } S._d = [e.clientX, e.clientY]; };
  S.onpointermove = e=>{ const o = P.get(e.pointerId); if(!o) return; P.set(e.pointerId, [e.clientX, e.clientY]);
    if(P.size === 2){ const [a, b] = [...P.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]); zoom(pd/Math.max(1, d)); pd = d; return; }
    if(!mv && Math.hypot(e.clientX - S._d[0], e.clientY - S._d[1]) < 8) return; mv = true; const k = S.clientWidth/AREA.vb.w; AREA.vb.cx -= (e.clientX - o[0])/k; AREA.vb.cy += (e.clientY - o[1])/k; rend(); };
  S.onpointerup = e=>{ P.delete(e.pointerId); if(mv || P.size) return; const R = S.getBoundingClientRect(), V = AREA.vb, k = R.width/V.w, x = V.cx + (e.clientX - R.left - R.width/2)/k, y = V.cy - (e.clientY - R.top - R.height/2)/k; let b = null;
    all.forEach(a=>{ const d = Math.hypot(a.q.x - x, a.q.y - y)*k; if(d < 24 && (!b || d <= b.d)) b = {a, d}; }); if(!b) return;
    const j = c.v.findIndex(v=>v.pid === b.a.p.id); if(j >= 0) c.v.splice(j, 1); else c.v.push({pid: b.a.p.id, x: b.a.q.x, y: b.a.q.y}); if(saved) areaSave(); re(); };
  S.onpointercancel = e=>P.delete(e.pointerId); S.onwheel = e=>{ e.preventDefault(); zoom(e.deltaY < 0 ? 1/1.2 : 1.2); };
  $("arP").onclick = ()=>zoom(1/1.4); $("arM").onclick = ()=>zoom(1.4); $("arF").onclick = ()=>{ fitV(); rend(); };
  $("arN").onkeydown = e=>e.stopPropagation(); $("arN").oninput = ()=>{ c.name = $("arN").value; if(saved) areaSave(); };
  $("arU").onclick = ()=>{ c.v.pop(); if(saved) areaSave(); re(); };
  $("arO").onclick = ()=>{ const Q = c.v.map(v=>({v, p: areaPt(v)})); if(Q.length < 3) return; const cx = Q.reduce((s, q)=>s + q.p.x, 0)/Q.length, cy = Q.reduce((s, q)=>s + q.p.y, 0)/Q.length; Q.sort((a, b)=>Math.atan2(a.p.y - cy, a.p.x - cx) - Math.atan2(b.p.y - cy, b.p.x - cx)); c.v = Q.map(q=>q.v); if(saved) areaSave(); re(); toast("Đã sắp quanh tâm – kiểm tra lại nếu vùng có góc lõm", 2600); };
  $("arX").onclick = ()=>{ if(!saved){ c.v = []; re(); return; } mpick({menu: true, title: `Xoá ${c.name}?`, items: [{val: "y", label: "Xoá vùng"}], onPick: ()=>{ AREA.list = AREA.list.filter(a=>a !== c); AREA.cur = null; areaSave(); re(); }}); };
  $("arSv").onclick = ()=>{ if(c.v.length < 3){ toast("Cần ít nhất 3 đỉnh"); return; } c.name = $("arN").value.trim() || "Vùng"; c.t = c.t || Date.now(); if(!saved) AREA.list.push(c); areaSave(); toast("Đã lưu " + c.name, 1500); re(); };
  $("arNew").onclick = ()=>{ AREA.cur = null; re(); };
  $("arCsv").onclick = ()=>{ const q = s=>`"${String(s).replace(/"/g, '""')}"`, t = "Vung,SoDinh,DienTich_m2,ChuVi_m,Dinh\n" + AREA.list.map(a=>{ const r = areaCalc(a); return [q(safeFileName(a.name)), a.v.length, r.A.toFixed(3), r.L.toFixed(3), q(a.v.map(v=>v.pid).join(" "))].join(","); }).join("\n"); if(bridge && bridge.saveFile) bridge.saveFile(t, baseName() + "_DienTich.csv", [{name: "CSV", extensions: ["csv"]}]); };
  B.querySelectorAll("[data-ar]").forEach(r=>r.onclick = ()=>{ AREA.cur = AREA.list[+r.dataset.ar]; AREA.vb = null; re(); });
}

/* ---------- Bản đồ vệ tinh ----------
   Gắn toạ độ máy (E, N) với vị trí địa lý bằng: (a) VN-2000: kinh tuyến trục + múi → WGS84 (7 tham số EPSG:6960);
   (b) 2 điểm khống chế trở lên biết vĩ độ / kinh độ (hoặc chạm vị trí trên ảnh): xoay + dời, giữ tỉ lệ 1:1.
   Ảnh: Esri World Imagery, cần mạng. Chỉ để xem vị trí – ảnh có thể lệch vài mét. */
const GM = {mode: "ctl", cm: 107.75, k0: 0.9999, ctl: [], cen: null, z: 17, pick: null, frm: true};
try{ const o = JSON.parse(localStorage.getItem("ts16_map") || "null"); if(o) Object.assign(GM, o); }catch(e){}
function gmSave(){ try{ localStorage.setItem("ts16_map", JSON.stringify({mode: GM.mode, cm: GM.cm, k0: GM.k0, ctl: GM.ctl, frm: GM.frm})); }catch(e){} }
const G_A = 6378137, G_F = 1/298.257223563, G_E2 = G_F*(2 - G_F), RAD = Math.PI/180;
function tmInv(E, N, cm, k0){ const e2 = G_E2, ep = e2/(1 - e2), M = N/k0, mu = M/(G_A*(1 - e2/4 - 3*e2*e2/64 - 5*e2**3/256)), e1 = (1 - Math.sqrt(1 - e2))/(1 + Math.sqrt(1 - e2));
  const f = mu + (3*e1/2 - 27*e1**3/32)*Math.sin(2*mu) + (21*e1*e1/16 - 55*e1**4/32)*Math.sin(4*mu) + (151*e1**3/96)*Math.sin(6*mu) + (1097*e1**4/512)*Math.sin(8*mu);
  const s = Math.sin(f), c = Math.cos(f), t = Math.tan(f), C = ep*c*c, T = t*t, n = G_A/Math.sqrt(1 - e2*s*s), R = G_A*(1 - e2)/Math.pow(1 - e2*s*s, 1.5), D = (E - 500000)/(n*k0);
  const la = f - (n*t/R)*(D*D/2 - (5 + 3*T + 10*C - 4*C*C - 9*ep)*D**4/24 + (61 + 90*T + 298*C + 45*T*T - 252*ep - 3*C*C)*D**6/720);
  const lo = (D - (1 + 2*T + C)*D**3/6 + (5 - 2*C + 28*T - 3*C*C + 8*ep + 24*T*T)*D**5/120)/c; return [la/RAD, cm + lo/RAD]; }
function vn2wgs(la, lo){ const f = la*RAD, l = lo*RAD, n = G_A/Math.sqrt(1 - G_E2*Math.sin(f)**2), X = n*Math.cos(f)*Math.cos(l), Y = n*Math.cos(f)*Math.sin(l), Z = n*(1 - G_E2)*Math.sin(f);
  const as = RAD/3600, rx = -0.00928836*as, ry = 0.01975479*as, rz = -0.00427372*as, m = 1 + 0.252906278e-6;
  const x = -191.90441429 + m*(X + rz*Y - ry*Z), y = -39.30318279 + m*(-rz*X + Y + rx*Z), z = -111.45032835 + m*(ry*X - rx*Y + Z);      // xoay khung toạ độ (Coordinate Frame)
  const p = Math.hypot(x, y); let b = Math.atan2(z, p*(1 - G_E2)); for(let i = 0; i < 6; i++){ const q = G_A/Math.sqrt(1 - G_E2*Math.sin(b)**2); b = Math.atan2(z + G_E2*q*Math.sin(b), p); } return [b/RAD, Math.atan2(y, x)/RAD]; }
function gmLocal(o){ const s = Math.sin(o[0]*RAD), w = 1 - G_E2*s*s, M = G_A*(1 - G_E2)/Math.pow(w, 1.5)*RAD, P = G_A/Math.sqrt(w)*Math.cos(o[0]*RAD)*RAD; return {to: g=>[(g[1] - o[1])*P, (g[0] - o[0])*M], from: q=>[o[0] + q[1]/M, o[1] + q[0]/P]}; }
// hàm đổi E,N → [vĩ, kinh]; null = chưa đủ dữ liệu
function gmFit(){
  if(GM.mode === "vn") return {f: (E, N)=>{ const g = tmInv(E, N, GM.cm, GM.k0); return vn2wgs(g[0], g[1]); }, rms: null};
  const C = GM.ctl.filter(c=>isFinite(c.la) && isFinite(c.lo)); if(C.length < 2) return null; const Lc = gmLocal([C[0].la, C[0].lo]), Q = C.map(c=>Lc.to([c.la, c.lo])), n = C.length;
  const me = C.reduce((s, c)=>s + c.E, 0)/n, mn = C.reduce((s, c)=>s + c.N, 0)/n, mx = Q.reduce((s, q)=>s + q[0], 0)/n, my = Q.reduce((s, q)=>s + q[1], 0)/n; let a = 0, b = 0;
  C.forEach((c, i)=>{ const e = c.E - me, m = c.N - mn, x = Q[i][0] - mx, y = Q[i][1] - my; a += e*x + m*y; b += e*y - m*x; }); if(Math.hypot(a, b) < 1e-6) return null; const t = Math.atan2(b, a), co = Math.cos(t), si = Math.sin(t);
  const g = (E, N)=>[mx + co*(E - me) - si*(N - mn), my + si*(E - me) + co*(N - mn)]; let r = 0; C.forEach((c, i)=>{ const q = g(c.E, c.N); r += (q[0] - Q[i][0])**2 + (q[1] - Q[i][1])**2; });
  return {f: (E, N)=>Lc.from(g(E, N)), rms: Math.sqrt(r/n)}; }
const mX = (lo, z)=>(lo + 180)/360*256*2**z, mY = (la, z)=>{ const s = Math.sin(la*RAD); return (0.5 - Math.log((1 + s)/(1 - s))/(4*Math.PI))*256*2**z; };
const iLo = (x, z)=>x/(256*2**z)*360 - 180, iLa = (y, z)=>Math.atan(Math.sinh(Math.PI*(1 - 2*y/(256*2**z))))/RAD;
const GM_T = new Map(); const GM_URL = (z, x, y)=>`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
// khung bản vẽ + tên trục đổi sang [vĩ, kinh]: hệ bản vẽ → hệ máy (ngược CAL.T) → F.f; null = chưa định vị
function gmFrame(F){ if(!F || !DWG.loaded) return null; const S = clDwgSegs().slice(0, 8000), M = CAL.T; if(!S.length) return null;
  if(!M){ let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; S.forEach(s=>s.forEach(q=>{ a = Math.min(a, q.x); b = Math.max(b, q.x); c = Math.min(c, q.y); d = Math.max(d, q.y); })); if(!pts.some(p=>p.E >= a - 5 && p.E <= b + 5 && p.N >= c - 5 && p.N <= d + 5)) return null; }
  const k = M ? M.a*M.a + M.b*M.b : 1, G = (x, y)=>{ if(M){ const u = x - M.c, v = y - M.d; x = (M.a*u + M.b*v)/k; y = (M.a*v - M.b*u)/k; } return F.f(x, y); }, L = S.map(s=>[G(s[0].x, s[0].y), G(s[1].x, s[1].y)]), A = [];
  if(gridIsMade()){ const gi = gridInfo(), cum = (o, D)=>D.reduce((r, d)=>(r.push(r[r.length - 1] + d/1000), r), [+o || 0]), xs = cum(GRID.x0, gi.sx), ys = cum(GRID.y0, gi.sy), e = Math.max(xs[xs.length - 1] - xs[0], ys[ys.length - 1] - ys[0])*0.08 + 0.5;
    xs.forEach((x, i)=>A.push([gridAx("x", i), G(x, ys[0] - e), G(x, ys[0])])); ys.forEach((y, i)=>A.push([gridAx("y", i), G(xs[0] - e, y), G(xs[0], y)])); }
  return {L, A}; }
function viewMap(B, T){
  const F = gmFit(), f2 = v=>(+v).toFixed(7), P = F ? pts.map(p=>({p, g: F.f(p.E, p.N)})).filter(o=>isFinite(o.g[0]) && Math.abs(o.g[0]) < 85) : [], FR = gmFrame(F);
  T.innerHTML = [["ctl", "Theo điểm khống chế"], ["vn", "VN-2000"]].map(([k, l])=>`<button class="seg1${GM.mode === k ? " on" : ""}" data-gm="${k}">${l}</button>`).join("");
  const frT = ()=>{ GM.frm = !GM.frm; gmSave(); if(GM.frm && !FR) toast(DWG.loaded ? "Khung chưa hiện: cần định vị bản vẽ và gắn vị trí bản đồ trước" : "Chưa mở bản vẽ", 3000); viewMap(B, T); };
  T.querySelectorAll("[data-gm]").forEach(b=>b.onclick = ()=>{ GM.mode = b.dataset.gm; GM.cen = null; gmSave(); viewMap(B, T); });
  const opt = s=>`<option value="">— chọn —</option>` + pts.map((p, i)=>`<option value="${i}"${p.id === s ? " selected" : ""}>${esc(p.id)}</option>`).join("");
  B.innerHTML = `<div class="arwrap"><div class="arsvg"><canvas id="gmC" aria-label="Bản đồ vệ tinh"></canvas><div class="arzm"><button id="gmP">+</button><button id="gmM">−</button><button id="gmF" aria-label="Về các điểm đo">⛶</button></div><button id="gmFr" class="gmfr" aria-pressed="${GM.frm}">${GM.frm ? "☑" : "☐"} Khung bản vẽ</button><div class="gmattr">Ảnh: Esri, Maxar, Earthstar Geographics</div><div class="gminf" id="gmI" hidden></div></div>
    <div class="arside"><div class="card">${GM.mode === "vn" ? `<p class="fhint">Dùng khi E, N của máy <b>là toạ độ VN-2000</b> của tỉnh.</p><label>Kinh tuyến trục (độ)<input id="gmCm" type="number" step="0.25" value="${GM.cm}"></label><label>Múi chiếu<select id="gmK"><option value="0.9999"${GM.k0 === 0.9999 ? " selected" : ""}>3° (k = 0,9999)</option><option value="0.9996"${GM.k0 === 0.9996 ? " selected" : ""}>6° (k = 0,9996)</option></select></label>`
      : `<p class="fhint">Cần 2 điểm trở lên. Chọn điểm rồi bấm 📍 và chạm vị trí của nó trên ảnh, hoặc nhập vĩ độ, kinh độ.</p>${GM.ctl.concat([{}]).map((c, i)=>`<div class="gmrow"><select data-gp="${i}">${opt(c.pid)}</select><input data-gl="${i}" placeholder="10.3850000, 107.1240000" value="${c.la != null ? f2(c.la) + ", " + f2(c.lo) : ""}"><button data-gk="${i}" title="Chạm vị trí trên ảnh">📍</button>${c.pid != null ? `<button data-gx="${i}" aria-label="Bỏ">×</button>` : ""}</div>`).join("")}${F ? `<div>Sai số khớp <b class="${F.rms > 5 ? "bad" : "ok"}">${F.rms.toFixed(2)} m</b></div>` : ""}`}
      <label>Đi tới (vĩ độ, kinh độ)<input id="gmGo" placeholder="10.385, 107.124"></label></div>
      <p class="fhint">${F ? `${P.length} điểm trên bản đồ. Chạm một điểm để xem vĩ độ, kinh độ.` : "Chưa gắn được vị trí."} Ảnh vệ tinh có thể lệch vài mét: chỉ để xem vị trí, không dùng để đo.</p></div></div>`;
  $("gmFr").onclick = frT;
  const C = $("gmC"), g = C.getContext("2d"), dp = devicePixelRatio || 1;
  const fitM = ()=>{ if(!P.length){ GM.cen = GM.cen || [10.38, 107.12]; return; } const V = P.map(o=>o.g).concat(GM.frm && FR ? FR.L.flat() : []), a = V.map(g=>g[0]), b = V.map(g=>g[1]); GM.cen = [(Math.min(...a) + Math.max(...a))/2, (Math.min(...b) + Math.max(...b))/2]; let z = 21; for(; z > 3; z -= 0.5) if(mX(Math.max(...b), z) - mX(Math.min(...b), z) < C.clientWidth*0.7 && mY(Math.min(...a), z) - mY(Math.max(...a), z) < C.clientHeight*0.7) break; GM.z = z; };
  if(!GM.cen) fitM();
  let fail = 0;
  const draw1 = ()=>{ if(!document.body.contains(C)) return; const w = C.clientWidth, h = C.clientHeight, z = Math.round(Math.min(19, GM.z)), sc = 2**(GM.z - z); if(C.width !== Math.round(w*dp) || C.height !== Math.round(h*dp)){ C.width = Math.round(w*dp); C.height = Math.round(h*dp); } g.setTransform(dp, 0, 0, dp, 0, 0); g.fillStyle = "#dfe5e0"; g.fillRect(0, 0, w, h);
    const x0 = mX(GM.cen[1], z) - w/2/sc, y0 = mY(GM.cen[0], z) - h/2/sc, N = 2**z;
    for(let i = Math.floor(x0/256); i*256 < x0 + w/sc; i++) for(let j = Math.floor(y0/256); j*256 < y0 + h/sc; j++){ if(j < 0 || j >= N) continue; const k = z + "/" + ((i % N) + N) % N + "/" + j; let m = GM_T.get(k);
      if(!m){ m = new Image(); m.onload = ()=>draw1(); m.onerror = ()=>{ fail++; m.bad = true; draw1(); }; m.src = GM_URL(z, ((i % N) + N) % N, j); GM_T.set(k, m); if(GM_T.size > 400) GM_T.delete(GM_T.keys().next().value); }
      if(m.complete && m.naturalWidth) g.drawImage(m, (i*256 - x0)*sc, (j*256 - y0)*sc, 256*sc + 0.5, 256*sc + 0.5); }
    const at = q=>[(mX(q[1], z) - x0)*sc, (mY(q[0], z) - y0)*sc];
    if(GM.frm && FR){ g.beginPath(); FR.L.forEach(l=>{ const a = at(l[0]), b = at(l[1]); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }); FR.A.forEach(t=>{ const a = at(t[1]), b = at(t[2]); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); });
      g.lineWidth = 4; g.strokeStyle = "rgba(0,0,0,.55)"; g.stroke(); g.lineWidth = 2; g.strokeStyle = "#ffd21f"; g.stroke(); g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 13px Arial";
      FR.A.forEach(t=>{ const q = at(t[1]); g.beginPath(); g.arc(q[0], q[1], 12, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#1d2125"; g.stroke(); g.fillStyle = "#1d2125"; g.fillText(t[0], q[0], q[1] + 1); }); g.textAlign = "start"; g.textBaseline = "alphabetic"; }
    P.forEach(o=>{ const [x, y] = o.s = at(o.g), d = deviation(o.p); g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = !d ? "#1f5fbf" : d.ok ? "#1d9e4b" : "#e02d2d"; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke(); g.font = "bold 13px Arial"; g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.75)"; g.strokeText(o.p.id, x + 9, y - 7); g.fillStyle = "#fff"; g.fillText(o.p.id, x + 9, y - 7); });
    if(GM.mode === "ctl") GM.ctl.forEach(c=>{ if(c.la == null) return; const [x, y] = at([c.la, c.lo]); g.strokeStyle = "#ffd400"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x + 11, y); g.moveTo(x, y - 11); g.lineTo(x, y + 11); g.stroke(); });
    if(fail && ![...GM_T.values()].some(m=>m.naturalWidth)){ g.fillStyle = "#7a1f1f"; g.font = "15px Arial"; g.fillText("Không tải được ảnh vệ tinh – kiểm tra mạng", 14, 26); } };
  C._d = draw1; draw1(); requestAnimationFrame(draw1);
  const geo = (cx, cy)=>{ const R = C.getBoundingClientRect(), z = GM.z; return [iLa(mY(GM.cen[0], z) + cy - R.top - R.height/2, z), iLo(mX(GM.cen[1], z) + cx - R.left - R.width/2, z)]; };
  const zoom = (d, cx, cy)=>{ const R = C.getBoundingClientRect(), px = cx ?? R.left + R.width/2, py = cy ?? R.top + R.height/2, a = geo(px, py); GM.z = Math.max(3, Math.min(22, GM.z + d)); const z = GM.z; GM.cen = [iLa(mY(a[0], z) - (py - R.top - R.height/2), z), iLo(mX(a[1], z) - (px - R.left - R.width/2), z)]; draw1(); };
  const M = new Map(); let mv = false, pd = 0, st = null;
  C.onpointerdown = e=>{ C.setPointerCapture(e.pointerId); M.set(e.pointerId, [e.clientX, e.clientY]); if(M.size === 1){ mv = false; st = [e.clientX, e.clientY]; } else { mv = true; const [a, b] = [...M.values()]; pd = Math.hypot(a[0]-b[0], a[1]-b[1]); } };
  C.onpointermove = e=>{ const o = M.get(e.pointerId); if(!o) return; M.set(e.pointerId, [e.clientX, e.clientY]); if(M.size === 2){ const [a, b] = [...M.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]); zoom(Math.log2(Math.max(1, d)/Math.max(1, pd)), (a[0]+b[0])/2, (a[1]+b[1])/2); pd = d; return; }
    if(!mv && Math.hypot(e.clientX - st[0], e.clientY - st[1]) < 8) return; mv = true; const z = GM.z; GM.cen = [iLa(mY(GM.cen[0], z) - (e.clientY - o[1]), z), iLo(mX(GM.cen[1], z) - (e.clientX - o[0]), z)]; draw1(); };
  C.onpointerup = e=>{ M.delete(e.pointerId); if(mv || M.size) return; const q = geo(e.clientX, e.clientY);
    if(GM.pick != null){ const c = GM.ctl[GM.pick]; GM.pick = null; if(c){ c.la = q[0]; c.lo = q[1]; gmSave(); toast(`Đã gắn điểm ${c.pid}`, 1500); viewMap(B, T); } return; }
    const R = C.getBoundingClientRect(), x = e.clientX - R.left, y = e.clientY - R.top; let b = null; P.forEach(o=>{ const d = Math.hypot(o.s[0] - x, o.s[1] - y); if(d < 22 && (!b || d < b.d)) b = {o, d}; });
    const I = $("gmI"); I.hidden = !b; if(b){ const dv = deviation(b.o.p); I.innerHTML = `<b>Điểm ${esc(b.o.p.id)}</b>${dv ? ` · <span class="${dv.ok ? "ok" : "bad"}">${dv.ok ? "Đạt" : "Vượt"}</span>` : ""}<br>${f2(b.o.g[0])}, ${f2(b.o.g[1])}<br><small>E ${b.o.p.E.toFixed(3)} · N ${b.o.p.N.toFixed(3)}</small>`; } };
  C.onpointercancel = e=>M.delete(e.pointerId); C.onwheel = e=>{ e.preventDefault(); zoom(e.deltaY < 0 ? 0.5 : -0.5, e.clientX, e.clientY); };
  $("gmP").onclick = ()=>zoom(1); $("gmM").onclick = ()=>zoom(-1); $("gmF").onclick = ()=>{ fitM(); draw1(); };
  const ll = s=>{ const m = String(s).trim().split(/[\s,;]+/).map(Number); return m.length >= 2 && isFinite(m[0]) && isFinite(m[1]) && Math.abs(m[0]) <= 85 && Math.abs(m[1]) <= 180 ? m : null; };
  B.querySelectorAll("input").forEach(i=>i.addEventListener("keydown", e=>e.stopPropagation()));
  $("gmGo").onchange = ()=>{ const m = ll($("gmGo").value); if(!m){ toast("Nhập dạng: vĩ độ, kinh độ (vd 10.385, 107.124)", 2400); return; } GM.cen = [m[0], m[1]]; GM.z = 18; draw1(); };
  if($("gmCm")) $("gmCm").onchange = ()=>{ GM.cm = +$("gmCm").value || 107.75; GM.cen = null; gmSave(); viewMap(B, T); }; if($("gmK")) $("gmK").onchange = ()=>{ GM.k0 = +$("gmK").value; GM.cen = null; gmSave(); viewMap(B, T); };
  B.querySelectorAll("[data-gp]").forEach(s=>s.onchange = ()=>{ const i = +s.dataset.gp, p = pts[+s.value]; if(s.value === "" || !p) return; const o = GM.ctl[i] || {}; GM.ctl[i] = Object.assign(o, {pid: p.id, E: p.E, N: p.N}); gmSave(); viewMap(B, T); });
  B.querySelectorAll("[data-gl]").forEach(s=>s.onchange = ()=>{ const i = +s.dataset.gl, m = ll(s.value); if(!GM.ctl[i]){ toast("Chọn điểm trước"); return; } if(!m){ toast("Nhập dạng: vĩ độ, kinh độ"); return; } GM.ctl[i].la = m[0]; GM.ctl[i].lo = m[1]; GM.cen = null; gmSave(); viewMap(B, T); });
  B.querySelectorAll("[data-gk]").forEach(b=>b.onclick = ()=>{ const i = +b.dataset.gk; if(!GM.ctl[i]){ toast("Chọn điểm trước"); return; } GM.pick = i; toast(`Chạm vị trí điểm ${GM.ctl[i].pid} trên ảnh`, 3000); });
  B.querySelectorAll("[data-gx]").forEach(b=>b.onclick = ()=>{ GM.ctl.splice(+b.dataset.gx, 1); gmSave(); viewMap(B, T); });
}
window.addEventListener("resize", ()=>{ const c = document.getElementById("gmC"); if(c && c._d) c._d(); });
