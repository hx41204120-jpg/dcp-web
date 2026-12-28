"use strict";
/* =====================================================================
   1.69.0: AUTO cỡ mũi tên + số (mục 18) · DỜI KÝ HIỆU GỐC 0,0 (mục 11) · GHI CHÚ TRÊN PDF (mục 19)
   Ghi chú lưu theo toạ độ bản vẽ (m) → đổi tỉ lệ / khổ giấy vẫn ở đúng chỗ; nằm trên lớp riêng, không đụng số đo.
   REP.notes = [{id, t: "txt"|"arr"|"num"|"tbl", x, y, x2, y2, s, c, h, f: "hand"|"std", n, rows, fl}]
   ===================================================================== */
/* ---------- Auto mũi tên ---------- */
let RAU = {t: 1, l: 1, h: 1};                    // hệ số Auto so với cỡ gốc: số 3,2 mm · mũi tên 6,4 mm · đầu mũi 2,5 mm
const uK = k=>{ const v = +REP[k]; return v > 0 ? v : 1; };      // hệ số người dùng (nút − / +)
function autoArrow(paperShort, dMin){
  const cl = (v, a, b)=>Math.min(Math.max(v, a), b); let text = cl(paperShort/110, 2, 3.5), len = isFinite(dMin) ? cl(0.1*dMin, 1.8*text, 3*text) : 3*text;
  if(dMin < 3*len){ text = Math.max(1.8, text*dMin/(3*len)); len = 1.8*text; }
  return {text, len, head: 0.525*len}; }                          // đầu mũi 0,525 × dài (rộng 0,18 × dài) – đã duyệt 28/12/2026
function autoOn(){ return REP.auto !== false; }
// độ dày điểm trên giấy (mm): khoảng cách tới nút gần nhất, lấy mức 1/4 thấp nhất – 1 cặp điểm sát nhau lẻ loi không làm cả bản vẽ bị thu nhỏ (cặp đó đã có né chồng số)
function autoDmin(rows, k){ const Q = [], S = new Set(); rows.forEach(r=>{ const x = r.dv ? r.dv.tx : r.q.x, y = r.dv ? r.dv.ty : r.q.y, h = Math.round(x*1000) + "," + Math.round(y*1000); if(S.has(h)) return; S.add(h); Q.push([x*k, y*k]); }); const n = Q.length; if(n < 2) return Infinity; Q.sort((a, b)=>a[0] - b[0]);
  const N = Q.map((q, i)=>{ let m = Infinity; for(const s of [1, -1]) for(let j = i + s; j >= 0 && j < n && Math.abs(Q[j][0] - q[0]) < m; j += s){ const d = Math.hypot(q[0] - Q[j][0], q[1] - Q[j][1]); if(d > 1 && d < m) m = d; } return m; }).sort((a, b)=>a - b);
  return N[Math.floor((n - 1)/4)]; }
function rauSet(d){ const a = autoArrow(297, d); RAU = {t: a.text/3.2, l: a.len/6.4, h: a.head/2.5}; }
// dựng mặt bằng 2 lượt: lượt 1 lấy tỉ lệ → đo độ dày điểm → lượt 2 dựng với cỡ phù hợp
function planAuto(rows, W, H){ if(!autoOn()){ RAU = {t: 1, l: 1, h: 1}; return planSVG(rows, W, H); }
  rauSet(Infinity); let R = planSVG(rows, W, H); for(let i = 0; i < 2 && R.scale; i++){ const o = RAU.t + "|" + RAU.l; rauSet(autoDmin(rows, 1000/R.scale)); if(o === RAU.t + "|" + RAU.l) break; R = planSVG(rows, W, H); } return R; }
// máy / job từ bản cũ: chuyển sang Auto, cất hệ số chỉnh tay cũ để bật lại khi tắt Auto
function autoMigrate(){ if(REP.auto === undefined){ REP.auto = true; REP.manK = {mk: REP.mk, nk: REP.nk, al: REP.al}; REP.mk = REP.nk = REP.al = 1; } }
function autoSet(on){ try{ pvSnap(); }catch(e){} const cur = {mk: REP.mk, nk: REP.nk, al: REP.al}, o = on ? {mk: 1, nk: 1, al: 1} : (REP.manK || {mk: 1, nk: 1, al: 1}); if(!on === autoOn()){ if(on) REP.manK = cur; Object.assign(REP, o); } else if(on) Object.assign(REP, o); REP.auto = on; pvSaveRep(); pvMk(); autoUi(); if(!$("pv").hidden) pvRender(true); }
function autoUi(){ [$("pvAutoK"), $("pvmAutoK")].forEach(b=>{ if(b) b.setAttribute("aria-pressed", String(autoOn())); }); }

/* ---------- Đổi mm trên giấy ↔ toạ độ bản vẽ ---------- */
let RTF = {};                                    // theo sàn: {a, d, k, W, H}
const rtKey = ()=>REP_FLI == null ? "0" : "f" + REP_FLI;
function rtSet(a, d, k, W, H){ RTF[rtKey()] = {a, d, k, W, H}; }

/* ---------- Ký hiệu gốc 0,0 ---------- */
function orgMark(x, y, W, H){                       // x, y: tâm gốc thật trên giấy
  const D = REP.orgD || [0, 0], cx = Math.max(3, Math.min(W - 14, x + D[0])), cy = Math.max(12, Math.min(H - 4, y + D[1])), mv = Math.hypot(cx - x, cy - y) > 4, K = REP.orgK || [0, 0], kx = (cx + x)/2 + K[0], ky = (cy + y)/2 + K[1];
  let s = "";
  if(mv){ const an = Math.atan2(y - ky, x - kx), h = 2.4; s += `<path d="M${cx.toFixed(2)} ${cy.toFixed(2)}L${kx.toFixed(2)} ${ky.toFixed(2)}L${x.toFixed(2)} ${y.toFixed(2)}" fill="none" stroke="#17201c" stroke-width="0.2"/><path d="M${x.toFixed(2)} ${y.toFixed(2)}L${(x - h*Math.cos(an - 0.2)).toFixed(2)} ${(y - h*Math.sin(an - 0.2)).toFixed(2)}L${(x - h*Math.cos(an + 0.2)).toFixed(2)} ${(y - h*Math.sin(an + 0.2)).toFixed(2)}Z" fill="#17201c"/>`
    + `<g data-lab="g:orgk" data-rel="0,0" class="pvh" style="display:none"><circle cx="${kx.toFixed(2)}" cy="${ky.toFixed(2)}" r="1.6" fill="#fff" stroke="#1f6fd1" stroke-width="0.5"/></g>`; }
  s += `<g data-lab="g:org" data-rel="0,0">${mv ? `<rect x="${cx - 1.5}" y="${cy - 10}" width="13" height="13" fill="#fff"/>` : `<rect x="${cx - 1}" y="${cy - 8}" width="9" height="11" fill="#fff" fill-opacity="0"/>`}<g stroke-width="0.3"><line x1="${cx}" y1="${cy}" x2="${cx+7}" y2="${cy}" stroke="#d81b1b"/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-7}" stroke="#1d7f3f"/></g>`
    + `<path d="M${cx+7} ${cy}l-1.6 -0.65v1.3Z" fill="#d81b1b"/><path d="M${cx} ${cy-7}l-0.65 1.6h1.3Z" fill="#1d7f3f"/><text x="${cx+7.6}" y="${cy+0.7}" font-family="Arial" font-size="1.9" fill="#d81b1b" font-weight="bold">X</text><text x="${cx-0.7}" y="${cy-7.6}" font-family="Arial" font-size="1.9" fill="#1d7f3f" font-weight="bold">Y</text><text x="${cx+1.8}" y="${cy+2.4}" font-family="Arial" font-size="1.6" fill="#17201c" stroke="#fff" stroke-width="0.5" paint-order="stroke">Gốc (0,0)</text></g>`;
  return {svg: s, cx, cy}; }

/* ---------- Ghi chú ---------- */
const PN_COL = [["#1565c0", "Xanh dương"], ["#d32f2f", "Đỏ"], ["#1d7f3f", "Xanh lá"], ["#111111", "Đen"], ["#e67e00", "Cam"], ["#7a3fd1", "Tím"]];
const pnFont = n=>n.f === "std" ? "Arial" : "'DCP Hand','Patrick Hand',cursive";
const pnW = (s, h, f)=>String(s).length*h*(f === "std" ? 0.56 : 0.46);
function pnList(){ const k = REP_FLI; return REP.notesOff ? [] : (REP.notes || []).filter(n=>(n.fl == null ? null : n.fl) === (k == null ? null : k)); }
function pnAt(n, T, two){ const x = two ? n.x2 : n.x, y = two ? n.y2 : n.y; return [Math.max(1, Math.min(T.W - 1, (x - T.a)*T.k)), Math.max(1, Math.min(T.H - 1, (T.d - y)*T.k))]; }
function pnTbl(n){ const h = n.h || 3.4, rh = h*1.65, w1 = h*2.6, R = n.rows || [], w2 = Math.max(26, ...R.map(r=>pnW(r.s || "", h, n.f) + 4)); return {h, rh, w1, w2, W: w1 + w2, H: rh*(R.length + 1)}; }
function pnSVG(){
  const T = RTF[rtKey()], L = pnList(); if(!T || !L.length) return ""; let s = `<g data-notes="1">`;
  L.forEach(n=>{ const [x, y] = pnAt(n, T), c = n.c || "#1565c0", f = pnFont(n), g = `<g data-lab="g:n${n.id}" data-rel="0,0">`;
    if(n.t === "txt"){ const h = n.h || 4.2, l = String(n.s || "").split("\n"), w = Math.max(...l.map(t=>pnW(t, h, n.f))); s += g + `<rect x="${x.toFixed(2)}" y="${(y - h).toFixed(2)}" width="${w.toFixed(2)}" height="${(h*1.25*l.length).toFixed(2)}" fill="#fff" fill-opacity="0"/><text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-family="${f}" font-size="${h}" fill="${c}" stroke="#fff" stroke-width="0.7" paint-order="stroke" stroke-linejoin="round">${l.map((t, i)=>`<tspan x="${x.toFixed(2)}" dy="${i ? h*1.2 : 0}">${esc(t)}</tspan>`).join("")}</text></g>`; }
    else if(n.t === "arr"){ const [a, b] = pnAt(n, T, true), an = Math.atan2(b - y, a - x), h = 3.6; s += g + `<path d="M${x.toFixed(2)} ${y.toFixed(2)}L${(a - h*0.7*Math.cos(an)).toFixed(2)} ${(b - h*0.7*Math.sin(an)).toFixed(2)}" stroke="${c}" stroke-width="${n.h || 0.5}" stroke-linecap="round" fill="none"/><path d="M${x.toFixed(2)} ${y.toFixed(2)}L${a.toFixed(2)} ${b.toFixed(2)}" stroke="#fff" stroke-opacity="0" stroke-width="4"/><path d="M${a.toFixed(2)} ${b.toFixed(2)}L${(a - h*Math.cos(an - 0.28)).toFixed(2)} ${(b - h*Math.sin(an - 0.28)).toFixed(2)}L${(a - h*Math.cos(an + 0.28)).toFixed(2)} ${(b - h*Math.sin(an + 0.28)).toFixed(2)}Z" fill="${c}"/></g>`
        + [["a", x, y], ["b", a, b]].map(([k, u, v])=>`<g data-lab="g:${k}${n.id}" data-rel="0,0" class="pvh" style="display:none"><circle cx="${u.toFixed(2)}" cy="${v.toFixed(2)}" r="1.8" fill="#fff" stroke="#1f6fd1" stroke-width="0.5"/></g>`).join(""); }
    else if(n.t === "num"){ s += g + `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3.2" fill="#fff" stroke="#d32f2f" stroke-width="0.4"/><text x="${x.toFixed(2)}" y="${(y + 1.25).toFixed(2)}" font-family="Arial" font-size="3.4" font-weight="bold" fill="#d32f2f" text-anchor="middle">${n.n}</text></g>`; }
    else if(n.t === "tbl"){ const B = pnTbl(n), X = Math.max(1, Math.min(T.W - B.W - 1, x)), Y = Math.max(1, Math.min(T.H - B.H - 1, y)), R = n.rows || []; s += g + `<rect x="${X.toFixed(2)}" y="${Y.toFixed(2)}" width="${B.W.toFixed(2)}" height="${B.H.toFixed(2)}" fill="#fff" stroke="#17201c" stroke-width="0.25"/><path d="M${(X + B.w1).toFixed(2)} ${Y.toFixed(2)}v${B.H.toFixed(2)}${R.map((_, i)=>`M${X.toFixed(2)} ${(Y + B.rh*(i + 1)).toFixed(2)}h${B.W.toFixed(2)}`).join("")}" stroke="#17201c" stroke-width="0.2" fill="none"/><text x="${(X + B.w1/2).toFixed(2)}" y="${(Y + B.rh*0.68).toFixed(2)}" font-family="Arial" font-weight="bold" font-size="${(B.h*0.85).toFixed(2)}" text-anchor="middle">STT</text><text x="${(X + B.w1 + 1.6).toFixed(2)}" y="${(Y + B.rh*0.68).toFixed(2)}" font-family="Arial" font-weight="bold" font-size="${(B.h*0.85).toFixed(2)}">Ghi chú</text>`
        + R.map((r, i)=>`<text x="${(X + B.w1/2).toFixed(2)}" y="${(Y + B.rh*(i + 1.7)).toFixed(2)}" font-family="Arial" font-size="${B.h}" text-anchor="middle">${r.n}</text><text x="${(X + B.w1 + 1.6).toFixed(2)}" y="${(Y + B.rh*(i + 1.7)).toFixed(2)}" font-family="${f}" font-size="${B.h}" fill="${c}">${esc(r.s || "")}</text>`).join("") + `</g>`; } });
  return s + `</g>`; }
function pnCss(){ return !REP.notesOff && (REP.notes || []).some(n=>n.f !== "std" && (n.t === "txt" || n.t === "tbl")) ? HAND_FONT_CSS : ""; }
const pnFind = key=>{ const m = /^g:([nab])(\d+)$/.exec(key || ""); return m ? {k: m[1], n: (REP.notes || []).find(o=>o.id === +m[2])} : null; };
const pnNm = {txt: "ghi chú", arr: "mũi tên", num: "số mục", tbl: "bảng note"};
function gName(key){ if(key === "g:org") return "ký hiệu Gốc 0,0"; if(key === "g:orgk") return "khuỷu đường dẫn gốc"; const o = pnFind(key); return o && o.n ? pnNm[o.n.t] : ""; }
// dời theo mm giấy; lưu
function gMove(key, dx, dy){
  if(key === "g:org"){ const o = REP.orgD || [0, 0]; REP.orgD = [+(o[0] + dx).toFixed(2), +(o[1] + dy).toFixed(2)]; }
  else if(key === "g:orgk"){ const o = REP.orgK || [0, 0]; REP.orgK = [+(o[0] + dx).toFixed(2), +(o[1] + dy).toFixed(2)]; }
  else { const o = pnFind(key); if(!o || !o.n) return; const n = o.n, T = RTF[n.fl == null ? "0" : "f" + n.fl]; if(!T) return;
    const mv = two=>{ const [x, y] = pnAt(n, T, two), X = T.a + (x + dx)/T.k, Y = T.d - (y + dy)/T.k; if(two){ n.x2 = X; n.y2 = Y; } else { n.x = X; n.y = Y; } }; if(o.k !== "b") mv(false); if(n.t === "arr" && o.k !== "a") mv(true); }
  pvSaveRep(); }
function gDel(key){ if(key.startsWith("g:org")){ gReset(key); return; } const o = pnFind(key); if(!o || !o.n) return; REP.notes = REP.notes.filter(n=>n !== o.n); if(o.n.t === "num"){ REP.notes.forEach(n=>{ if(n.t === "tbl") n.rows = (n.rows || []).filter(r=>r.n !== o.n.n || (n.fl ?? null) !== (o.n.fl ?? null)); }); } pvSaveRep(); }
function gReset(key){ if(key === "g:org"){ delete REP.orgD; delete REP.orgK; } else if(key === "g:orgk") delete REP.orgK; else { toast("Ghi chú không có vị trí tự động", 1500); return; } pvSaveRep(); }
function gEdit(key){ if(key.startsWith("g:org")){ mpick({menu: true, title: "Ký hiệu Gốc 0,0", items: [{val: "r", label: "Đặt lại về tâm gốc"}], onPick: ()=>{ pvSnap(); gReset("g:org"); pvRender(true); }}); return; } const o = pnFind(key); if(o && o.n) pnEdit(o.n); }
function pnEdit(n, fresh){
  const col = `<label>Màu<select id="pnC">${PN_COL.map(([v, l])=>`<option value="${v}"${(n.c || PN_COL[0][0]) === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>`, fn = `<label>Kiểu chữ<select id="pnF"><option value="hand"${n.f !== "std" ? " selected" : ""}>Viết tay</option><option value="std"${n.f === "std" ? " selected" : ""}>Thường (Arial)</option></select></label>`, hh = (v, a, b, st)=>`<label>Cỡ (mm)<input id="pnH" type="number" min="${a}" max="${b}" step="${st}" value="${v}"></label>`;
  if(n.t === "num"){ const t = (REP.notes || []).find(q=>q.t === "tbl" && (q.fl ?? null) === (n.fl ?? null)); if(t){ pnEdit(t); return; } return; }
  const html = n.t === "txt" ? `<label>Nội dung<textarea id="pnS" rows="3">${esc(n.s || "")}</textarea></label><div class="plrow">${fn}${col}${hh(n.h || 4.2, 2, 15, 0.2)}</div>`
    : n.t === "arr" ? `<div class="plrow">${col}<label>Độ dày (mm)<input id="pnH" type="number" min="0.2" max="2" step="0.1" value="${n.h || 0.5}"></label></div><div class="plinf">Kéo 2 chấm tròn ở đầu để chỉnh hướng; kéo thân để dời cả mũi tên.</div>`
    : `<div id="pnR">${(n.rows || []).map((r, i)=>`<label>Mục ${r.n}<input data-pr="${i}" type="text" maxlength="80" value="${esc(r.s || "")}"></label>`).join("")}</div><div class="plbt"><button type="button" id="pnAdd">＋ Thêm mục</button></div><div class="plrow">${fn}${col}${hh(n.h || 3.4, 2, 8, 0.2)}</div>`;
  const rd = ()=>{ if($("pnC")) n.c = $("pnC").value; if($("pnF")) n.f = $("pnF").value; if($("pnH")) n.h = Math.max(n.t === "arr" ? 0.2 : 1.5, +$("pnH").value || n.h || 4); document.querySelectorAll("[data-pr]").forEach(i=>{ if(n.rows[+i.dataset.pr]) n.rows[+i.dataset.pr].s = i.value.trim(); }); };
  ctrDlg({txt: "Viết chữ", arr: "Mũi tên", tbl: "Bảng note"}[n.t], `<div class="plset">${html}</div>`, ()=>{ if(!fresh) pvSnap(); if(n.t === "txt"){ const s = $("pnS").value.trim(); if(!s){ toast("Chưa có nội dung"); return; } n.s = s.slice(0, 400); } rd(); if(fresh && !REP.notes.includes(n)) REP.notes.push(n); pvSaveRep(); pvRender(true); pvSelect("g:n" + n.id); }, "Lưu");
  if($("pnS")) $("pnS").addEventListener("keydown", e=>e.stopPropagation());
  if($("pnAdd")) $("pnAdd").onclick = ()=>{ rd(); $("ctrDlg").hidden = true; pnAddItem(n); }; }
const pnId = ()=>Math.max(0, ...(REP.notes || []).map(n=>n.id)) + 1;
// vị trí thêm mới: giữa phần trang đang nhìn thấy
function pnSpot(){ const d = $("pvFrame").contentDocument, w = $("pvFrame").contentWindow, S = [...d.querySelectorAll(".plot>svg,.fplot>svg,.ufp svg,.page svg")].filter(s=>s.querySelector("[data-dwg],[data-lab]")); let b = null;
  S.forEach((s, i)=>{ const r = s.getBoundingClientRect(), v = Math.min(r.bottom, w.innerHeight) - Math.max(r.top, 0); if(!b || v > b.v) b = {s, i, r, v}; }); if(!b) return null; const ks = Object.keys(RTF), key = ks.length > 1 ? ks[b.i] || ks[0] : ks[0], T = RTF[key]; if(!T) return null;
  const mm = b.r.width/T.W, px = Math.max(12, Math.min(T.W - 40, (Math.max(b.r.left, 0) + Math.min(b.r.right, w.innerWidth))/2/mm - b.r.left/mm)), py = Math.max(12, Math.min(T.H - 12, (Math.max(b.r.top, 0) + Math.min(b.r.bottom, w.innerHeight))/2/mm - b.r.top/mm));
  return {T, px, py, fl: key === "0" ? null : +key.slice(1), at: (dx, dy)=>({x: T.a + (px + dx)/T.k, y: T.d - (py + dy)/T.k})}; }
function pnAddItem(t){ const p = pnSpot(); if(!p) return; pvSnap(); REP.notes = REP.notes || []; let n = t; if(!n) n = REP.notes.find(q=>q.t === "tbl" && (q.fl ?? null) === p.fl);
  if(!n){ const q = {x: p.T.a + (p.T.W - 62)/p.T.k, y: p.T.d - 14/p.T.k}; n = Object.assign({id: pnId(), t: "tbl", rows: [], c: "#1565c0", f: "hand", h: 3.4, fl: p.fl}, q); REP.notes.push(n); }
  const k = Math.max(0, ...n.rows.map(r=>r.n)) + 1; n.rows.push({n: k, s: ""}); const m = Object.assign({id: pnId(), t: "num", n: k, fl: n.fl}, p.at((k % 5)*9 - 18, 0)); REP.notes.push(m); pvSaveRep(); pvRender(true); pvSelect("g:n" + m.id); pnEdit(n); toast(`Mục ${k}: kéo vòng số tới chỗ cần chú thích`, 3000); }
function pnMenu(){
  if(typeof pvmEdit === "function") try{ pvmTx(false); pvmEdit(true); }catch(e){}
  const N = (REP.notes || []).length; mpick({menu: true, title: "Ghi chú trên PDF", items: [{val: "txt", label: "Viết chữ", sub: "viết tay hoặc chữ thường, chọn màu"}, {val: "arr", label: "Vẽ mũi tên"}, {val: "num", label: "Đánh số + bảng note", sub: "thêm 1 mục vào bảng chú thích"}].concat(N ? [{val: "off", label: REP.notesOff ? "Hiện lại ghi chú" : "Ẩn ghi chú khi xuất"}, {val: "clr", label: `Xoá tất cả ghi chú (${N})`}] : []), onPick: v=>{
    if(v === "off"){ REP.notesOff = !REP.notesOff; pvSaveRep(); pvRender(true); return; } if(v === "clr"){ pvSnap(); REP.notes = []; pvSaveRep(); pvRender(true); toast("Đã xoá – bấm Quay lại để lấy lại", 1800); return; }
    REP.notesOff = false; REP.notes = REP.notes || []; if(v === "num"){ pnAddItem(); return; } const p = pnSpot(); if(!p){ toast("Mở trang mặt bằng trước"); return; }
    if(v === "txt"){ const L = REP.pnLast || {}; pnEdit(Object.assign({id: pnId(), t: "txt", s: "", f: "hand", c: L.c || "#1565c0", h: 4.2, fl: p.fl}, p.at(0, 0)), true); }
    else { pvSnap(); const a = p.at(0, 0), b = p.at(25, 14), n = {id: pnId(), t: "arr", x: a.x, y: a.y, x2: b.x, y2: b.y, c: "#1565c0", h: 0.5, fl: p.fl}; REP.notes.push(n); pvSaveRep(); pvRender(true); pvSelect("g:n" + n.id); toast("Kéo 2 đầu mũi tên tới vị trí cần chỉ", 2600); } }}); }
// DXF: ghi chú (lớp GHI_CHU)
function pnDXF(line, text, circle, solid, k){ const K = REP_FLI; if(REP.notesOff) return; (REP.notes || []).forEach(n=>{ const T = RTF[n.fl == null ? "0" : "f" + n.fl]; if(n.t === "txt") String(n.s).split("\n").forEach((s, i)=>text("GHI_CHU", n.x, n.y - i*n.h*1.2/k, n.h, s));
    else if(n.t === "arr"){ line("GHI_CHU", n.x, n.y, n.x2, n.y2); solid("GHI_CHU", {x: n.x2, y: n.y2}, Math.atan2(n.y - n.y2, n.x - n.x2)); }
    else if(n.t === "num"){ circle("GHI_CHU", n.x, n.y, 3.2/k); text("GHI_CHU", n.x - 1/k, n.y - 1.2/k, 2.6, String(n.n)); }
    else if(n.t === "tbl"){ const B = pnTbl(n), w = v=>v/k, [px, py] = T ? pnAt(n, T) : [0, 0], x = T ? T.a + Math.min(T.W - B.W - 1, px)/T.k : n.x, y = T ? T.d - py/T.k : n.y, R = n.rows || []; for(let i = 0; i <= R.length + 1; i++) line("GHI_CHU", x, y - w(B.rh*i), x + w(B.W), y - w(B.rh*i)); [0, B.w1, B.W].forEach(v=>line("GHI_CHU", x + w(v), y, x + w(v), y - w(B.H)));
      text("GHI_CHU", x + w(1), y - w(B.rh*0.7), B.h*0.7, "STT"); text("GHI_CHU", x + w(B.w1 + 1.6), y - w(B.rh*0.7), B.h*0.7, "Ghi chú"); R.forEach((r, i)=>{ text("GHI_CHU", x + w(1.5), y - w(B.rh*(i + 1.7)), B.h*0.7, String(r.n)); text("GHI_CHU", x + w(B.w1 + 1.6), y - w(B.rh*(i + 1.7)), B.h*0.7, r.s || ""); }); } }); void K; }
