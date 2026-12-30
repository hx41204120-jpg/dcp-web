/* ---------- 1.65.0 (mục 69): lệnh vẽ mới cho thanh Công cụ vẽ ----------
   Move / Copy / Mirror / Extend / Fillet / Chia đều (đặt điểm thiết kế) / Ghi chú chữ & Leader / Đo góc / Đo diện tích / Lớp & bắt điểm
   + nhập toạ độ bằng số khi vẽ (X,Y · @dx,dy · @dài<góc). Nét mới lưu chung CLN.drw (t: "txt" | "ldr"), xuất DXF lớp VE_THEM / GHI_CHU. */
CT_TOOLS.push(
  ["move", CTI('<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>'), "Move"],
  ["copy", CTI('<rect x="8" y="8" width="12" height="12" rx="1"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/>'), "Copy"],
  ["mir", CTI('<path d="M12 3v18" stroke-dasharray="2 2"/><path d="M9 7L4 17h5zM15 7l5 10h-5z"/>'), "Mirror"],
  ["ext", CTI('<path d="M20 4v16M4 12h11"/><path d="M12 9l3 3-3 3"/>'), "Extend"],
  ["fil", CTI('<path d="M4 20V11a7 7 0 0 1 7-7h9"/>'), "Fillet góc"],
  ["div", CTI('<path d="M3 12h18"/><circle cx="3" cy="12" r="1.5" fill="currentColor"/><circle cx="9" cy="12" r="1.5" fill="currentColor"/><circle cx="15" cy="12" r="1.5" fill="currentColor"/><circle cx="21" cy="12" r="1.5" fill="currentColor"/>'), "Chia đều"],
  ["txt", CTI('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'), "Ghi chú chữ"],
  ["ldr", CTI('<path d="M4 20l9-9h7"/><path d="M4 20l1-4 3 3z" fill="currentColor"/>'), "QLeader"],
  ["ang", CTI('<path d="M4 20h16M4 20L16 6"/><path d="M11 20a7 7 0 0 0-2-5"/>'), "Đo góc"],
  ["area", CTI('<path d="M4 18l4-12 12 4-3 9z" fill="currentColor" fill-opacity=".18"/>'), "Đo diện tích"],
  ["lay", CTI('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'), "Lớp & bắt điểm"]);
CLN.hide = CLN.hide || {}; CLN.col = CLN.col || "";
try{ const o = JSON.parse(localStorage.getItem("ts16_cl") || "null"); if(o && o.hide) CLN.hide = o.hide; if(o && o.col) CLN.col = o.col; }catch(e){}
clSave = function(){ try{ localStorage.setItem("ts16_cl", JSON.stringify({list: CLN.list, drw: CLN.drw || [], hide: CLN.hide || {}, col: CLN.col || ""})); }catch(e){} if(typeof DEVVER !== "undefined") DEVVER++; try{ undoMark(); }catch(e){} };
const CT2 = new Set(["move", "copy", "mir", "ext", "fil", "div", "txt", "ldr", "ang", "area", "lay"]);
const drCol = ()=>CLN.col || css("--dwg") || "#1565c0";

/* ---- vẽ chữ / leader trên màn đo ---- */
const _drDraw2D = drDraw2D;
drDraw2D = function(){
  if(CLN.hide && CLN.hide.drw){ const keep = CLN.drw; CLN.drw = []; _drDraw2D(); CLN.drw = keep; }
  else { const keep = CLN.drw; CLN.drw = (keep || []).filter(d=>d.t !== "txt" && d.t !== "ldr"); _drDraw2D(); CLN.drw = keep;
    const T = (keep || []).filter(d=>d.t === "txt" || d.t === "ldr"); if(T.length){ ctx.save(); ctx.fillStyle = ctx.strokeStyle = drCol(); ctx.lineWidth = 1.4; ctx.font = "bold 13px " + css("--sans");
      T.forEach(d=>{ const q = toPx(d.p[d.p.length - 1].x, d.p[d.p.length - 1].y), fz = 5*(d.h || 2.6)*(typeof UIK !== "undefined" && UIK.fs || 1); ctx.font = `bold ${fz.toFixed(1)}px ` + css("--sans");      // 1.69.0: cỡ chữ theo mm đã chọn (2,6 mm = 13 px)
        d._w = ctx.measureText(d.s || "").width; d._h = fz; d._r = d.t === "ldr" && q[0] < toPx(d.p[0].x, d.p[0].y)[0];
        if(d.t === "ldr"){ const a = toPx(d.p[0].x, d.p[0].y), k = toPx(d.p[1].x, d.p[1].y), an = Math.atan2(k[1] - a[1], k[0] - a[0]); ctx.beginPath(); d.p.forEach((w, j)=>{ const u = toPx(w.x, w.y); j ? ctx.lineTo(u[0], u[1]) : ctx.moveTo(u[0], u[1]); }); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + 10*Math.cos(an - 0.3), a[1] + 10*Math.sin(an - 0.3)); ctx.lineTo(a[0] + 10*Math.cos(an + 0.3), a[1] + 10*Math.sin(an + 0.3)); ctx.fill(); }
        ctx.textAlign = d.t === "ldr" && q[0] < toPx(d.p[0].x, d.p[0].y)[0] ? "right" : "left"; ctx.fillText(d.s || "", q[0] + (ctx.textAlign === "left" ? 4 : -4), q[1] - 4); });
      ctx.restore(); } }
  // chọn đối tượng đang Move / Copy / Mirror / Fillet: tô cam
  if(CT.obj){ ctx.save(); ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 4; ctx.globalAlpha = 0.7; ctx.beginPath();
    ct2Path(CT.obj).forEach(L=>L.forEach((q, i)=>{ const a = toPx(q.x, q.y); i ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]); })); ctx.stroke(); ctx.restore(); }
};
const _clDraw2D = clDraw2D;
clDraw2D = function(){ if(CLN.hide && CLN.hide.cl){ const k = CLN.list; CLN.list = []; _clDraw2D(); CLN.list = k; } else _clDraw2D(); };
const _clReportSVG = clReportSVG;
clReportSVG = function(X, Y){
  const kd = CLN.drw, kl = CLN.list; let s = "";
  CLN.drw = CLN.hide && CLN.hide.drw ? [] : (kd || []).filter(d=>d.t !== "txt" && d.t !== "ldr"); CLN.list = CLN.hide && CLN.hide.cl ? [] : kl;
  try{ s = _clReportSVG(X, Y); } finally { CLN.drw = kd; CLN.list = kl; }
  if(CLN.col) s = s.split('stroke="#1565c0"').join(`stroke="${CLN.col}"`);
  if(!(CLN.hide && CLN.hide.drw)) (kd || []).forEach(d=>{ if(d.t !== "txt" && d.t !== "ldr") return; const q = d.p[d.p.length - 1], x = +X(q.x), y = +Y(q.y), c = CLN.col || "#1565c0";
    let right = false;
    if(d.t === "ldr"){ const a = [+X(d.p[0].x), +Y(d.p[0].y)], an = Math.atan2(+Y(d.p[1].y) - a[1], +X(d.p[1].x) - a[0]); right = x < a[0];
      s += `<path d="M${d.p.map(w=>(+X(w.x)).toFixed(2) + " " + (+Y(w.y)).toFixed(2)).join("L")}" stroke="${c}" stroke-width="0.25" fill="none"/><path d="M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${(a[0] + 2.2*Math.cos(an - 0.3)).toFixed(2)} ${(a[1] + 2.2*Math.sin(an - 0.3)).toFixed(2)}L${(a[0] + 2.2*Math.cos(an + 0.3)).toFixed(2)} ${(a[1] + 2.2*Math.sin(an + 0.3)).toFixed(2)}Z" fill="${c}"/>`; }
    s += `<text x="${(x + (right ? -1 : 1)).toFixed(2)}" y="${(y - 0.8).toFixed(2)}" font-size="${(d.h || 2.6)}" font-family="Arial" font-weight="bold" fill="${c}" text-anchor="${right ? "end" : "start"}">${esc(d.s || "")}</text>`; });
  return s;
};

/* ---- đối tượng: nét vẽ thêm (drw) hoặc đường tâm (cl) ---- */
function ct2Path(o){ if(o.k === "cl"){ const l = CLN.list[o.i]; return l ? [[l.a, l.b]] : []; }
  const d = CLN.drw[o.i]; if(!d) return [];
  if(d.t === "circ"){ const c = d.p[0], r = d.r || 0, P = []; for(let j = 0; j <= 48; j++){ const a = j/48*Math.PI*2; P.push({x: c.x + r*Math.cos(a), y: c.y + r*Math.sin(a)}); } return [P]; }
  if(d.t === "txt"){ const q = d.p[0], e = 6/(view.s || 1); return [[{x: q.x - e, y: q.y}, {x: q.x + e, y: q.y}], [{x: q.x, y: q.y - e}, {x: q.x, y: q.y + e}]]; }
  return [drPath(d, (x, y)=>({x, y}))]; }
function ct2Hit(x, y){ const lim = 22/(view.s || 1); let best = null;
  (CLN.drw || []).forEach((d, i)=>{ let m;
    if(d.t === "circ") m = Math.abs(Math.hypot(x - d.p[0].x, y - d.p[0].y) - (d.r || 0));
    else if(d.t === "txt") m = Math.hypot(x - d.p[0].x, y - d.p[0].y);
    else { m = Infinity; const Q = drPath(d, (a, b)=>({x: a, y: b})); for(let j = 1; j < Q.length; j++) m = Math.min(m, clDist({a: Q[j-1], b: Q[j]}, x, y).d); }
    if(m < lim && (!best || m < best.d)) best = {k: "drw", i, d: m}; });
  CLN.list.forEach((l, i)=>{ const r = clDist(l, x, y); if(r.d < lim && (!best || r.d < best.d)) best = {k: "cl", i, d: r.d}; });
  return best; }
function ct2Clone(o){ return JSON.parse(JSON.stringify(o.k === "cl" ? CLN.list[o.i] : CLN.drw[o.i])); }
function ct2Map(e, f){ if(e.a && e.b){ e.a = f(e.a); e.b = f(e.b); } if(e.p) e.p = e.p.map(f); return e; }
function ct2Put(o, e, copy){ const A = o.k === "cl" ? CLN.list : CLN.drw; if(copy) A.push(e); else A[o.i] = e; }
// tất cả đoạn thẳng dùng để Extend / tìm giao: nét vẽ thêm, đường tâm, đoạn bản vẽ
function ct2Segs(skip){ const S = [];
  (CLN.drw || []).forEach((d, i)=>{ if(d.t === "circ" || d.t === "txt" || (skip && skip.k === "drw" && skip.i === i)) return; const Q = drPath(d, (x, y)=>({x, y})); for(let j = 1; j < Q.length; j++) S.push([Q[j-1], Q[j]]); });
  CLN.list.forEach((l, i)=>{ if(!(skip && skip.k === "cl" && skip.i === i)) S.push([l.a, l.b]); });
  return S.concat(clDwgSegs()); }

/* ---- nhập toạ độ bằng số ---- */
function ct2Coord(s, last){ s = String(s || "").trim().replace(/\s+/g, ""); if(!s) return null; let m;
  if((m = s.match(/^@(-?[\d.]+)<(-?[\d.]+)$/)) && last){ const L = +m[1]/1000, a = +m[2]*Math.PI/180; return {x: last.x + L*Math.cos(a), y: last.y + L*Math.sin(a)}; }
  if((m = s.match(/^@(-?[\d.]+)[,;](-?[\d.]+)$/)) && last) return {x: last.x + m[1]/1000, y: last.y + m[2]/1000};
  if((m = s.match(/^(-?[\d.]+)[,;](-?[\d.]+)$/))) return {x: +m[1]/1000 + rO()[0], y: +m[2]/1000 + rO()[1]};          // toạ độ (mm) tính từ Gốc (0,0) trên màn hình, giống con trỏ
  return null; }
const _ctInUi = ctInUi;
ctInUi = function(k, n){
  _ctInUi(k, n); const E = $("ctIn"); if(!E) return;
  if(!["line", "pl", "rect", "circ", "move", "copy", "mir", "area", "ang"].includes(k) || (/^(move|copy|mir)$/.test(k) && !CT.st)) return;
  if(E.hidden){ E.innerHTML = ""; E.hidden = false; }
  const row = document.createElement("div"); row.className = "ctxy";
  row.innerHTML = `<label>Toạ độ<input id="ctXY" type="text" inputmode="text" placeholder="X,Y · @dx,dy · @dài<góc (mm)" autocomplete="off"></label><button type="button" id="ctXYGo">Đặt điểm</button>`;
  E.prepend(row);
  const go = ()=>{ const P = CT.pts || [], last = P.length ? P[P.length - 1] : CT.base || null, q = ct2Coord($("ctXY").value, last);
    if(!q){ toast(last ? "Nhập X,Y hoặc @dx,dy / @dài<góc (mm, độ)" : "Điểm đầu: nhập X,Y (mm)", 2200); return; }
    if(typeof pickCb !== "undefined" && pickCb){ try{ endPick(); }catch(e){} } ctAct(q.x, q.y); };
  $("ctXY").addEventListener("keydown", e=>{ e.stopPropagation(); if(e.key === "Enter"){ e.preventDefault(); go(); } }); $("ctXYGo").onclick = go;
};

/* ---- thông báo từng bước ---- */
const _ctHint = ctHint;
ctHint = function(t){ _ctHint(t); const d = $("ctDone"); if(d && CT.tool === "area") d.hidden = (CT.pts || []).length < 3; };
const _ctPlDone = ctPlDone;
ctPlDone = function(){ if(CT.tool === "area"){ ct2Area(CT.pts || []); CT.pts = []; draw(); ctArm(); return; } _ctPlDone(); };
const _ctTool = ctTool;
ctTool = function(k){ CT.obj = null; CT.base = null; CT.st = 0; _ctTool(k); if(k === "lay") ct2Layers(); };
const _ctArm = ctArm;
ctArm = function(){
  const k = CT.tool; if(!CT2.has(k)) return _ctArm();
  if(k === "lay") return;
  const n = (CT.pts || []).length, st = CT.st || 0;
  const msg = {move: ["Move: chạm nét / đường tâm cần dời", "Move: chạm ĐIỂM GỐC", "Move: chạm ĐIỂM ĐẾN"][st], copy: ["Copy: chạm nét / đường tâm cần sao chép", "Copy: chạm ĐIỂM GỐC", "Copy: chạm ĐIỂM ĐẾN (chạm tiếp để sao chép thêm)"][st],
    mir: ["Mirror: chạm nét / đường tâm cần lấy đối xứng", "Mirror: chạm ĐIỂM 1 của trục đối xứng", "Mirror: chạm ĐIỂM 2 của trục đối xứng"][st],
    ext: "Extend: chạm gần ĐẦU MÚT cần kéo dài – kéo tới đường gần nhất", fil: st ? "Fillet: chạm ĐƯỜNG THẲNG 2 (phía giữ lại)" : "Fillet: chạm ĐƯỜNG THẲNG 1 (phía giữ lại)",
    div: "Chia đều: chạm đoạn thẳng (nét vẽ, đường tâm, đoạn bản vẽ)", txt: "Ghi chú: chạm vị trí đặt chữ", ldr: n ? "QLeader: chạm vị trí đặt CHỮ" : "QLeader: chạm chỗ cần chỉ, KÉO ra rồi thả",
    ang: ["Đo góc: chạm ĐIỂM 1 (trên cạnh 1)", "Đo góc: chạm ĐỈNH góc", "Đo góc: chạm ĐIỂM 2 (trên cạnh 2)"][n] || "", area: n ? `Đo diện tích: điểm ${n + 1} · ✓ Xong khi đủ` : "Đo diện tích: chạm ĐIỂM 1 của vùng"}[k];
  ctHint(msg); ctInUi(k, (k === "move" || k === "copy" || k === "mir") ? (st ? 1 : 0) : n);
  const pickObj = (k === "move" || k === "copy" || k === "mir") && !st || k === "ext" || k === "fil" || k === "div";
  startPick((x, y)=>{ endPick(); ctAct(x, y); }, msg + ". Esc để thoát.", pickObj);
};
const _ctAct = ctAct;
ctAct = function(x, y){
  const k = CT.tool; if(!CT2.has(k)) return _ctAct(x, y);
  const raw = (typeof pickRaw !== "undefined" && pickRaw) ? toWorld(pickRaw[0], pickRaw[1]) : [x, y];
  if(k === "move" || k === "copy" || k === "mir"){
    if(!CT.st){ const h = ct2Hit(raw[0], raw[1]); if(!h){ toast("Chạm đúng vào nét vẽ thêm / đường tâm", 1800); ctArm(); return; } CT.obj = h; CT.st = 1; draw(); ctArm(); return; }
    if(CT.st === 1){ CT.base = {x, y}; CT.pts = [{x, y}]; CT.st = 2; draw(); ctArm(); return; }
    const b = CT.base, o = CT.obj, e = ct2Clone(o);
    if(k === "mir"){ const dx = x - b.x, dy = y - b.y, L2 = dx*dx + dy*dy; if(L2 < 1e-10){ toast("2 điểm trục trùng nhau", 1500); ctArm(); return; }
      ct2Map(e, q=>{ const t = ((q.x - b.x)*dx + (q.y - b.y)*dy)/L2, fx = b.x + dx*t, fy = b.y + dy*t; return {x: 2*fx - q.x, y: 2*fy - q.y}; }); ct2Put(o, e, true);
      CT.obj = null; CT.st = 0; CT.pts = []; clSave(); draw(); toast("Đã tạo bản đối xứng (bản gốc giữ nguyên – xoá bằng Xoá 1 chi tiết nếu không cần)", 2400); ctArm(); return; }
    const dx = x - b.x, dy = y - b.y; ct2Map(e, q=>({x: q.x + dx, y: q.y + dy}));
    if(k === "move"){ ct2Put(o, e, false); CT.obj = null; CT.st = 0; CT.pts = []; clSave(); draw(); toast(`Đã dời ${Math.round(Math.hypot(dx, dy)*1000)} mm`, 1500); ctArm(); return; }
    ct2Put(o, e, true); clSave(); draw(); toast("Đã sao chép – chạm tiếp để sao chép thêm, Esc để thôi", 1800); ctArm(); return;
  }
  if(k === "ext"){ ct2Extend(raw[0], raw[1]); ctArm(); return; }
  if(k === "fil"){ const h = ct2Line(raw[0], raw[1]); if(!h){ toast("Chạm vào đường thẳng (nét Đường thẳng hoặc đường tâm)", 2000); ctArm(); return; }
    if(!CT.st){ CT.obj = h.o; CT.f1 = h; CT.st = 1; draw(); ctArm(); return; }
    if(h.o.k === CT.f1.o.k && h.o.i === CT.f1.o.i){ toast("Chọn đường thứ 2 khác đường 1", 1500); ctArm(); return; }
    const f1 = CT.f1; CT.st = 0; CT.obj = null;
    ctrDlg("Fillet góc", `<div class="plset"><label>Bán kính bo (mm) – 0 = nối góc nhọn<input id="ctFR" type="number" inputmode="decimal" step="any" value="${CT.lastR ?? 0}"></label></div>`,
      ()=>{ const R = Math.max(0, +$("ctFR").value || 0); CT.lastR = R; ct2Fillet(f1, h, R/1000); }, "Bo góc");
    ctWaitDlg(); return; }
  if(k === "div"){ let s = null; const h = ct2Line(raw[0], raw[1]); if(h) s = [h.a, h.b]; else { const c = ctLineAt(raw[0], raw[1]); if(c) s = [c.a, c.b]; }
    if(!s){ toast("Chạm vào đoạn thẳng cần chia", 1600); ctArm(); return; }
    ctrDlg("Chia đều đoạn thẳng", `<div class="plset"><label>Số phần bằng nhau<input id="ctDN" type="number" inputmode="numeric" min="2" step="1" value="${CT.lastN || 4}"></label>
      <label class="chk"><input type="checkbox" id="ctDE" ${CT.lastE ? "checked" : ""}> Đặt cả 2 đầu mút</label><div class="plinf">Đoạn dài ${Math.round(Math.hypot(s[1].x - s[0].x, s[1].y - s[0].y)*1000)} mm. Các điểm chia thành ĐIỂM THIẾT KẾ (TK…) để bắn so sánh.</div></div>`,
      ()=>{ const N = Math.max(2, Math.min(500, Math.round(+$("ctDN").value || 0))), E = $("ctDE").checked; CT.lastN = N; CT.lastE = E; let c = 0;
        for(let i = E ? 0 : 1; i <= (E ? N : N - 1); i++){ const t = i/N; DPT.list.push({id: dpNextId(), x: s[0].x + (s[1].x - s[0].x)*t, y: s[0].y + (s[1].y - s[0].y)*t, z: null, one: true}); c++; }
        dpSave(); draw(); toast(`Đã đặt ${c} điểm thiết kế (bước ${Math.round(Math.hypot(s[1].x - s[0].x, s[1].y - s[0].y)/N*1000)} mm)`, 2000); }, "Chia");
    ctWaitDlg(); return; }
  if(k === "txt" || (k === "ldr" && (CT.pts || []).length)){ const P = k === "ldr" ? [CT.pts[0], {x, y}] : [{x, y}]; CT.pts = [];
    ctrDlg(k === "ldr" ? "Leader – ghi chú" : "Ghi chú chữ", `<div class="plset"><label>Nội dung<input id="ctTS" type="text" value=""></label><label>Cao chữ trên báo cáo (mm)<input id="ctTH" type="number" inputmode="decimal" step="0.1" value="${CT.lastH || 2.6}"></label></div>`,
      ()=>{ const s = ($("ctTS").value || "").trim(); if(!s) return; CT.lastH = Math.max(1, Math.min(10, +$("ctTH").value || 2.6)); CLN.drw = CLN.drw || []; CLN.drw.push({t: k, p: P, s, h: CT.lastH}); clSave(); draw(); }, "Đặt");
    ctWaitDlg(); return; }
  if(k === "ldr"){ CT.pts = [{x, y}]; draw(); ctArm(); return; }
  if(k === "ang"){ const P = CT.pts = CT.pts || []; P.push({x, y}); if(P.length < 3){ draw(); ctArm(); return; }
    const [a, o, b] = P, a1 = Math.atan2(a.y - o.y, a.x - o.x), a2 = Math.atan2(b.y - o.y, b.x - o.x); let g = Math.abs(a2 - a1); if(g > Math.PI) g = 2*Math.PI - g;
    CT.pts = []; draw(); ctrDlg("Đo góc", `<div class="plset"><div style="font-size:22px;font-weight:bold;text-align:center;margin:6px 0">${dms(g)}</div><div class="plinf">= ${(g*180/Math.PI).toFixed(4)}° · phần bù ${dms(Math.PI - g)}</div></div>`, ()=>{}, "OK"); ctWaitDlg(); return; }
  if(k === "area"){ const P = CT.pts = CT.pts || []; if(P.length >= 3 && Math.hypot(x - P[0].x, y - P[0].y) < 8/(view.s || 1)){ ctPlDone(); return; } P.push({x, y}); draw(); ctArm(); return; }
};
function ct2Area(P){ if(P.length < 3){ toast("Cần ít nhất 3 điểm", 1500); return; }
  let A = 0, L = 0; for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length]; A += a.x*b.y - b.x*a.y; L += Math.hypot(b.x - a.x, b.y - a.y); } A = Math.abs(A)/2;
  ctrDlg("Đo diện tích", `<div class="plset"><div style="font-size:22px;font-weight:bold;text-align:center;margin:6px 0">${A.toFixed(3)} m²</div><div class="plinf">Chu vi ${L.toFixed(3)} m · ${P.length} đỉnh</div></div>`, ()=>{}, "OK"); }
// đường thẳng chạm vào (nét Đường thẳng 2 điểm, 1 cạnh polyline, hoặc đường tâm)
function ct2Line(x, y){ const h = ct2Hit(x, y); if(!h) return null;
  if(h.k === "cl"){ const l = CLN.list[h.i]; return {o: h, a: l.a, b: l.b, tap: {x, y}}; }
  const d = CLN.drw[h.i]; if(d.t !== "line") return null; return {o: h, a: d.p[0], b: d.p[1], tap: {x, y}}; }
function ct2SetEnds(o, a, b){ if(o.k === "cl"){ CLN.list[o.i].a = a; CLN.list[o.i].b = b; } else CLN.drw[o.i].p = [a, b]; }
function ct2Fillet(f1, f2, R){
  const X = clSegX(f1.a, f1.b, f2.a, f2.b), d1 = {x: f1.b.x - f1.a.x, y: f1.b.y - f1.a.y}, d2 = {x: f2.b.x - f2.a.x, y: f2.b.y - f2.a.y}, den = d1.x*d2.y - d1.y*d2.x;
  if(Math.abs(den) < 1e-12){ toast("2 đường song song – không bo được", 1800); return; }
  const t = ((f2.a.x - f1.a.x)*d2.y - (f2.a.y - f1.a.y)*d2.x)/den, P = {x: f1.a.x + d1.x*t, y: f1.a.y + d1.y*t}; void X;
  // phía giữ lại = phía chạm; đầu xa nhất phía đó giữ nguyên
  const side = (f)=>{ const ux = f.b.x - f.a.x, uy = f.b.y - f.a.y, L = Math.hypot(ux, uy), s = ((f.tap.x - P.x)*ux + (f.tap.y - P.y)*uy) >= 0 ? 1 : -1; const u = {x: s*ux/L, y: s*uy/L};
    const far = ((f.a.x - P.x)*u.x + (f.a.y - P.y)*u.y) > ((f.b.x - P.x)*u.x + (f.b.y - P.y)*u.y) ? f.a : f.b; return {u, far}; };
  const s1 = side(f1), s2 = side(f2), cs = s1.u.x*s2.u.x + s1.u.y*s2.u.y, th = Math.acos(Math.max(-1, Math.min(1, cs)));
  if(R <= 0){ ct2SetEnds(f1.o, s1.far, P); ct2SetEnds(f2.o, s2.far, P); clSave(); draw(); toast("Đã nối góc", 1300); return; }
  const tl = R/Math.tan(th/2), T1 = {x: P.x + s1.u.x*tl, y: P.y + s1.u.y*tl}, T2 = {x: P.x + s2.u.x*tl, y: P.y + s2.u.y*tl};
  const len = f=>Math.hypot(f.far.x - P.x, f.far.y - P.y); if(tl > len(s1) || tl > len(s2)){ toast("Bán kính quá lớn so với chiều dài đường", 1800); return; }
  const bx = s1.u.x + s2.u.x, by = s1.u.y + s2.u.y, bl = Math.hypot(bx, by), dc = R/Math.sin(th/2), C = {x: P.x + bx/bl*dc, y: P.y + by/bl*dc};
  const A1 = Math.atan2(T1.y - C.y, T1.x - C.x); let dA = Math.atan2(T2.y - C.y, T2.x - C.x) - A1; while(dA > Math.PI) dA -= 2*Math.PI; while(dA < -Math.PI) dA += 2*Math.PI;
  const arc = []; for(let j = 0; j <= 16; j++){ const a = A1 + dA*j/16; arc.push({x: C.x + R*Math.cos(a), y: C.y + R*Math.sin(a)}); }
  ct2SetEnds(f1.o, s1.far, T1); ct2SetEnds(f2.o, s2.far, T2); CLN.drw = CLN.drw || []; CLN.drw.push({t: "pl", p: arc, closed: false, arc: {c: C, r: R}});
  clSave(); draw(); toast(`Đã bo góc R${Math.round(R*1000)}`, 1400);
}
function ct2Extend(x, y){
  const h = ct2Line(x, y); if(!h){ toast("Chạm gần đầu mút của nét Đường thẳng / đường tâm", 1800); return; }
  const endB = Math.hypot(x - h.b.x, y - h.b.y) < Math.hypot(x - h.a.x, y - h.a.y), O = endB ? h.a : h.b, E = endB ? h.b : h.a;
  const ux = E.x - O.x, uy = E.y - O.y, L = Math.hypot(ux, uy); let best = Infinity;
  ct2Segs(h.o).forEach(s=>{ const vx = s[1].x - s[0].x, vy = s[1].y - s[0].y, den = ux*vy - uy*vx; if(Math.abs(den) < 1e-12) return;
    const t = ((s[0].x - O.x)*vy - (s[0].y - O.y)*vx)/den, w = ((s[0].x - O.x)*uy - (s[0].y - O.y)*ux)/den;
    if(w >= -1e-9 && w <= 1 + 1e-9 && t > 1 + 1e-6 && t < best) best = t; });
  if(!isFinite(best)){ toast("Không có đường nào để kéo tới", 1600); return; }
  const N = {x: O.x + ux*best, y: O.y + uy*best}; ct2SetEnds(h.o, endB ? O : N, endB ? N : O);
  clSave(); draw(); toast(`Đã kéo dài ${Math.round((best - 1)*L*1000)} mm`, 1500);
}
/* ---- lớp & bắt điểm ---- */
function ct2Layers(){
  const H = CLN.hide = CLN.hide || {}, on = v=>v ? "☐ ẩn" : "☑ hiện";
  const cols = [["", "Mặc định (xanh)"], ["#d81b1b", "Đỏ"], ["#1e9e3e", "Xanh lá"], ["#e67e00", "Cam"], ["#7a3fd1", "Tím"], ["#111111", "Đen"]];
  const S = typeof SNAP !== "undefined" ? SNAP : {}, sn = k=>S[k] !== false ? "☑" : "☐";
  mpick({title: "Lớp & bắt điểm", menu: true, items: [
    {val: "drw", label: `Nét vẽ thêm & ghi chú: ${on(H.drw)}`}, {val: "cl", label: `Đường tâm vẽ thêm: ${on(H.cl)}`},
    {val: "col", label: "Màu nét vẽ thêm", sub: (cols.find(c=>c[0] === (CLN.col || "")) || cols[0])[1]},
    {val: "s:end", label: `${sn("end")} Bắt đầu mút`}, {val: "s:mid", label: `${sn("mid")} Bắt trung điểm`}, {val: "s:int", label: `${sn("int")} Bắt giao điểm`},
    {val: "s:cen", label: `${sn("cen")} Bắt tâm tròn`}, {val: "s:pts", label: `${sn("pts")} Bắt điểm đo`}], onPick: v=>{
      if(v === "drw" || v === "cl"){ H[v] = !H[v]; clSave(); draw(); setTimeout(ct2Layers, 0); return; }
      if(v === "col"){ mpick({title: "Màu nét vẽ thêm", value: CLN.col || "", items: cols.map(([c, l])=>({val: c, label: l, ic: `<span style="display:inline-block;width:16px;height:16px;border-radius:3px;background:${c || "#1565c0"}"></span>`})),
        onPick: c=>{ CLN.col = c; clSave(); draw(); setTimeout(ct2Layers, 0); }}); return; }
      if(v.startsWith("s:")){ const k = v.slice(2); S[k] = S[k] === false; try{ localStorage.setItem("ts16_snap", JSON.stringify(SNAP)); }catch(e){} const el = $({end: "snapEnd", mid: "snapMid", int: "snapInt", cen: "snapCen", pts: "snapPts"}[k]); if(el) el.checked = S[k] !== false; setTimeout(ct2Layers, 0); }
    }});
}
/* ---- DXF: phần vẽ thêm (nét, đường tâm, ghi chú) ---- */
function ct2DXF(line, text, circle, solid){
  if(!(CLN.hide && CLN.hide.cl)) CLN.list.forEach(l=>line("TAM_TRUC", l.a.x, l.a.y, l.b.x, l.b.y));
  if(CLN.hide && CLN.hide.drw) return;
  (CLN.drw || []).forEach(d=>{
    if(d.t === "circ") return circle("VE_THEM", d.p[0].x, d.p[0].y, d.r || 0);
    if(d.t === "txt" || d.t === "ldr"){ const q = d.p[d.p.length - 1]; if(d.t === "ldr"){ for(let j = 1; j < d.p.length; j++) line("GHI_CHU", d.p[j-1].x, d.p[j-1].y, d.p[j].x, d.p[j].y); if(solid) solid("GHI_CHU", d.p[0], Math.atan2(d.p[1].y - d.p[0].y, d.p[1].x - d.p[0].x)); } text("GHI_CHU", q.x, q.y, d.h, d.s || ""); return; }
    const Q = drPath(d, (x, y)=>({x, y})); for(let j = 1; j < Q.length; j++) line("VE_THEM", Q[j-1].x, Q[j-1].y, Q[j].x, Q[j].y); });
}
const _ctDel = ctDel;
ctDel = function(x, y, raw){ const lim = 22/(view.s || 1); let di = -1, dd = lim;
  (CLN.drw || []).forEach((d, i)=>{ if(d.t !== "txt") return; const m = Math.hypot(x - d.p[0].x, y - d.p[0].y); if(m < dd){ dd = m; di = i; } });
  if(di >= 0){ CLN.drw.splice(di, 1); clSave(); draw(); toast("Đã xoá ghi chú", 1300); return; } _ctDel(x, y, raw); };
