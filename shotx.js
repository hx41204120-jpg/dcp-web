"use strict";
/* =====================================================================
   1.69.0: CỘT OFFSET + KHÔNG XÉT ĐỘ LỆCH (mục 14, 22) · ĐO THỬ, KHÔNG LƯU (mục 10) · BỐ TRÍ ĐIỂM (mục 9)
           · ĐIỂM MỚI NHẤT: la bàn hướng Bắc, xem điểm trước (mục 4)
   Số đo gốc (E, N, H của máy) không bao giờ bị sửa ở đây.
   ===================================================================== */
/* ---------- Offset + không xét (ghi trong điểm: p.doff {x,y,z} mm hệ bản vẽ, p.skip {x,y,h,why}) ---------- */
function ofsTxt(p){ const d = p.doff || {}, f = (k, n)=>d[k] ? `${n}${d[k] > 0 ? "+" : "−"}${Math.abs(d[k])}` : ""; return [f("x", "X"), f("y", "Y"), f("z", "Z")].filter(Boolean).join(" "); }
function skipOn(p){ const s = p.skip; return !!(s && (s.x || s.y || s.h)); }
function skipTxt(p){ const s = p.skip || {}; return [s.x && "ΔX", s.y && "ΔY", s.h && "ΔH"].filter(Boolean).join(", "); }
// áp "không xét" lên kết quả độ lệch: thành phần bị bỏ → "—", không tính Tổng, Đạt / Vượt; bỏ cả 3 → không có kết quả
function skipDev(p, d){
  if(!d || !skipOn(p)) return d; const s = p.skip, key = [s.x ? 1 : 0, s.y ? 1 : 0, s.h ? 1 : 0].join("");
  if(p._skS === d && p._skK === key) return p._skD;
  let r = Object.assign({}, d), na = d.na || "";
  if(s.x && !/x/.test(na)) na += "x"; if(s.y && !/y/.test(na)) na += "y"; if(na) r.na = na;
  if(s.x){ r.dx = 0; r.ox = false; } if(s.y){ r.dy = 0; r.oy = false; } if(s.h){ r.dh = null; r.oz = false; }
  r.d = Math.hypot(/x/.test(na) && s.x ? 0 : r.dx, /y/.test(na) && s.y ? 0 : r.dy); r.ok = !r.ox && !r.oy && !r.oz; r.skip = true;
  if((s.x || s.y) && r.warn) r.warn = null;
  if(/x/.test(na) && /y/.test(na) && r.dh == null) r = null;
  p._skS = d; p._skK = key; p._skD = r; return r;
}
// phương vuông góc với trục gần điểm nhất (đơn vị, hướng ra xa tâm khu vực đo); null = không có trục trong 2 m
function ofsNormal(q){ let b = null; const S = clDwgSegs().concat((CLN.list || []).map(l=>[l.a, l.b]));
  S.forEach(s=>{ const dx = s[1].x - s[0].x, dy = s[1].y - s[0].y, L2 = dx*dx + dy*dy; if(L2 < 1e-6) return; const t = Math.max(0, Math.min(1, ((q.x - s[0].x)*dx + (q.y - s[0].y)*dy)/L2)), d = Math.hypot(q.x - s[0].x - dx*t, q.y - s[0].y - dy*t); if(d < 2 && (!b || d < b.d)) b = {d, ux: dx/Math.sqrt(L2), uy: dy/Math.sqrt(L2)}; });
  if(!b) return null; const c = doffCentre(); let nx = -b.uy, ny = b.ux; if((q.x - c.x)*nx + (q.y - c.y)*ny < 0){ nx = -nx; ny = -ny; } return {x: nx, y: ny}; }
function ofsDlg(i, then){
  const p = pts[i]; if(!p) return; const d = p.doff || {}, s = p.skip || {};
  ctrDlg(`Offset điểm ${p.id}`, `<div class="plset"><div class="plinf">Nhập số có dấu (mm), chiều từ <b>chỗ đặt gương về vị trí thật</b>. Số đo gốc giữ nguyên; để trống = không offset.</div>
    <div class="plrow"><label>ΔX<input id="ofX" type="number" inputmode="text" step="1" value="${d.x || ""}"></label><label>ΔY<input id="ofY" type="number" inputmode="text" step="1" value="${d.y || ""}"></label><label>ΔZ<input id="ofZ" type="number" inputmode="text" step="1" value="${d.z || ""}"></label></div>
    <div class="plrow"><label>Hướng<select id="ofD"><option value="X+">X+</option><option value="X-">X−</option><option value="Y+">Y+</option><option value="Y-">Y−</option><option value="out">Vuông góc trục, ra ngoài</option><option value="in">Vuông góc trục, vào trong</option></select></label><label>Khoảng cách (mm)<input id="ofL" type="number" inputmode="decimal" step="1"></label></div>
    <div class="plbt"><button type="button" id="ofGo">Điền vào ΔX, ΔY</button><button type="button" id="ofClr">Xoá offset</button></div>
    <div id="ofPv" class="plinf"></div>
    <b>Không xét khi đánh giá (hiện "—")</b><div class="plbt"><label class="chk"><input type="checkbox" id="skX"${s.x ? " checked" : ""}> ΔX</label><label class="chk"><input type="checkbox" id="skY"${s.y ? " checked" : ""}> ΔY</label><label class="chk"><input type="checkbox" id="skH"${s.h ? " checked" : ""}> ΔH</label></div>
    <label>Lý do (bắt buộc khi bỏ ΔX / ΔY)<input id="skW" type="text" maxlength="60" value="${esc(s.why || "")}"></label></div>`, ()=>{
      const o = rd(), sk = {x: $("skX").checked, y: $("skY").checked, h: $("skH").checked, why: $("skW").value.trim()};
      if((sk.x || sk.y) && !sk.why){ alertBox("Bỏ xét ΔX / ΔY cần ghi lý do – chưa lưu."); toast("Cần ghi lý do bỏ xét ΔX / ΔY", 2500); setTimeout(()=>ofsDlg(i, then), 50); return; }
      const old = `${ofsTxt(p) || "0"}${skipOn(p) ? " · bỏ " + skipTxt(p) : ""}`;
      if(o.x || o.y || o.z) p.doff = o; else delete p.doff;
      if(sk.x || sk.y || sk.h) p.skip = sk; else delete p.skip;
      const nw = `${ofsTxt(p) || "0"}${skipOn(p) ? " · bỏ " + skipTxt(p) : ""}`;
      if(old !== nw){ p.ofLog = (p.ofLog || []).concat([{t: Date.now(), a: old, b: nw}]).slice(-20); log(`Offset điểm ${p.id}: ${old} → ${nw}`); }
      save(); DEVVER++; renderTable(); draw(); showLast(p); if(then) then(); }, "Lưu");
  const n = id=>Math.round((+$(id).value || 0)*10)/10, rd = ()=>({x: n("ofX"), y: n("ofY"), z: n("ofZ")});
  let hTouched = !!p.skip || !!p.doff;
  const pv = ()=>{ const o = rd(), q = disp(p); $("ofPv").innerHTML = `Giá trị dùng: X <b>${rX(q.x + o.x/1000).toFixed(3)}</b> · Y <b>${rY(q.y + o.y/1000).toFixed(3)}</b>${p.H != null ? ` · Z <b>${(p.H + o.z/1000 - zBP(p)).toFixed(3)}</b>` : ""}${(p.ofLog || []).length ? `<br>Lần sửa trước: ${esc(p.ofLog[p.ofLog.length - 1].a)} → ${esc(p.ofLog[p.ofLog.length - 1].b)}` : ""}`;
    if(!hTouched) $("skH").checked = !!((o.x || o.y) && !o.z); };       // offset ngang mà chưa có ΔZ → mặc định không xét ΔH (bỏ tick được)
  ["ofX", "ofY", "ofZ"].forEach(id=>$(id).addEventListener("input", pv)); $("skH").addEventListener("change", ()=>{ hTouched = true; });
  $("ofGo").onclick = ()=>{ const L = Math.abs(+$("ofL").value || 0), D = $("ofD").value; if(!L){ toast("Nhập khoảng cách", 1500); return; } let v;
    if(D === "out" || D === "in"){ const N = ofsNormal(disp(p)); if(!N){ toast("Không thấy trục nào trong 2 m quanh điểm này", 2200); return; } const k = D === "out" ? 1 : -1; v = {x: N.x*k, y: N.y*k}; }
    else v = {x: D[0] === "X" ? (D[1] === "+" ? 1 : -1) : 0, y: D[0] === "Y" ? (D[1] === "+" ? 1 : -1) : 0};
    $("ofX").value = Math.round(v.x*L*10)/10 || ""; $("ofY").value = Math.round(v.y*L*10)/10 || ""; pv(); };
  $("ofClr").onclick = ()=>{ ["ofX", "ofY", "ofZ"].forEach(id=>$(id).value = ""); pv(); };
  pv();
}
// ô trong cột Offset của bảng điểm
function ofsCell(p){ const t = ofsTxt(p), k = skipOn(p); return `<button type="button" class="ofc${t || k ? " on" : ""}" data-of="${pts.indexOf(p)}" title="Offset / không xét">${t || (k ? "" : "＋")}${k ? `<small>bỏ ${skipTxt(p)}</small>` : ""}</button>`; }

/* ---------- Đo thử (đo không lưu) – 1.70.0: 1 nút trên màn đo, mỗi lần bấm đo 1 lần ---------- */
const TRY = {once: false, p: null, list: []};
function tryMeasure(){ if($("btnMeas") && $("btnMeas").disabled) return; measPending = 0; measure(); TRY.once = !!measPending; }
const tryIs = ()=>TRY.once && !!measPending && Date.now() - measPending < 60000;
function tryDrop(){ if(TRY.p){ TRY.p._skip = true; TRY.p = null; tryBar(); } }          // đo tiếp mà chưa chọn → điểm thử cũ tự bỏ qua
// trả true = đã giữ lại, không ghi vào danh sách chính thức
function tryTake(p){
  const st = STK.on, tr = tryIs(); TRY.once = false; if((!tr && !st) || CAL.capturing) return false; if(typeof calArmed === "function" && !CAL.T && calArmed()) return false;
  measPending = 0; p.mem = st ? null : p.two && p.two.md !== "xy" ? twoMemOf(p.two.k) : memSnapshot();
  if(!st && (+DEVSET.shx || +DEVSET.shy || +DEVSET.shz)){ p.sh = {x: (+DEVSET.shx || 0)/1000, y: (+DEVSET.shy || 0)/1000}; if(p.H != null && +DEVSET.shz){ p.H += (+DEVSET.shz)/1000; p.sh.z = (+DEVSET.shz)/1000; } }
  if(st){ stkShot(p); return true; }
  tryDrop(); if((typeof tiltTag === "function" && tiltTag(p)) || cotTag(p)) p.mem = null; p.id = ($("nextId").value.trim() || "1"); p._try = true; TRY.p = p; TRY.list.push(p); if(TRY.list.length > 50) TRY.list.shift();
  measSt("Đã đo – CHƯA LƯU", "ok", 2500); { const dv = deviation(p); beep(dv ? (dv.ok ? "ok" : "bad") : "rec"); }
  if(!shotZoom(p)) ensureVisible(p); draw(); showLast(p); tryBar(); return true;
}
function trySave(){ const p = TRY.p; if(!p) return; TRY.list = TRY.list.filter(q=>q !== p); TRY.p = null; delete p._try; delete p._skip; if(p.tl){ TLT.on ? tiltTag(p) : 0; } else if(p.kc) cotTag(p); p.id = ($("nextId").value.trim() || p.id); ptCommit(p); setNextId(incId(p.id)); if($("pushId").checked) pushIdToInstrument($("nextId").value); toast("Đã lưu điểm " + p.id, 1800); tryBar(); }
function trySkip(){ const p = TRY.p; if(!p) return; p._skip = true; TRY.p = null; toast("Đã bỏ qua – kết quả vẫn xem được trong phiên này", 2000); draw(); showLast(p); tryBar(); }
function tryBar(){
  let B = $("tryBar"); if(!B){ B = document.createElement("div"); B.id = "tryBar"; B.className = "flbar ctrbar trybar"; document.body.appendChild(B); }
  B.hidden = !TRY.p || !($("last").hidden || mobLastOff()); if(B.hidden) return;           // bảng Điểm mới nhất đã có Lưu / Bỏ qua → chỉ hiện thanh này khi bảng đó đang ẩn
  B.innerHTML = `<b>Đo thử</b><span>chưa lưu</span><button type="button" data-a="s" class="pri">Lưu</button><button type="button" data-a="k">Bỏ qua</button>`;
  B.onclick = e=>{ const a = (e.target.closest("[data-a]") || {dataset: {}}).dataset.a; if(a === "s") trySave(); else if(a === "k") trySkip(); };
}

/* ---------- Điểm mới nhất: xem điểm trước + la bàn ---------- */
let LAST_P = null;
function lastSeq(){ return pts.concat(TRY.list); }
function lastNav(p){ LAST_P = p; const L = lastSeq(), i = L.indexOf(p); if(L.length < 2 && !p._try && !p._skip) return "";
  return `<div class="lnav"><button type="button" data-ln="-1" aria-label="Điểm trước"${i <= 0 ? " disabled" : ""}>‹</button><span>${i + 1}/${L.length}${i >= pts.length ? (p._skip ? " · đã bỏ qua" : " · CHƯA LƯU") : ""}</span><button type="button" data-ln="1" aria-label="Điểm sau"${i >= L.length - 1 ? " disabled" : ""}>›</button>${p === TRY.p ? `<button type="button" data-ln="s" class="pri">Lưu</button><button type="button" data-ln="k">Bỏ qua</button>` : ""}</div>`; }
document.addEventListener("click", e=>{ const b = e.target.closest && e.target.closest("[data-ln]"); if(!b) return; const a = b.dataset.ln; if(a === "s"){ trySave(); return; } if(a === "k"){ trySkip(); return; }
  const L = lastSeq(), q = L[L.indexOf(LAST_P) + (+a)]; if(q){ showLast(q); draw(); } });
// góc lệch hướng Bắc (trục N của máy) so với trục Y bản vẽ, độ, thuận chiều kim đồng hồ
function northAng(p){ const T = (p && p.pT) || CAL.T; if(!T) return 0; const o = disp({E: 0, N: 0, pT: p && p.pT}), n = disp({E: 0, N: 1, pT: p && p.pT}); return Math.atan2(n.x - o.x, n.y - o.y)*180/Math.PI; }
function compassSVG(p){ const a = northAng(p), t = Math.abs(a) < 0.05 ? "0°" : `${Math.abs(a).toFixed(1)}° ${a > 0 ? "phải" : "trái"}`;
  return `<g transform="translate(17 17)"><circle r="12" fill="var(--panel)" stroke="var(--muted)"/><g transform="rotate(${a.toFixed(2)})"><path d="M0 -10.5L3.4 1H-3.4Z" fill="#d32f2f"/><path d="M0 10.5L3.4 1H-3.4Z" fill="var(--muted)"/></g></g><text x="2" y="39" font-size="8.5" fill="var(--fg)">N ${t}</text>`; }
function lastToggle(){ const L = $("last"); if(!L.hidden && !(typeof mobLastOff === "function" && mobLastOff())){ const x = L.querySelector(".fhd .fx:not(.lfull)"); if(x) x.click(); else L.hidden = true; return; } if(isPhoneUI()) mobLastOpen(); else { L.hidden = false; if(pts.length) showLast(pts[pts.length - 1]); } }

/* ---------- Bố trí điểm (cắm điểm) ---------- */
const STK = {on: false, tg: null, cur: null, list: [], tol: 5};
try{ const o = JSON.parse(localStorage.getItem("ts16_stk") || "null"); if(o){ STK.list = o.list || []; STK.tol = o.tol || 5; } }catch(e){}
function stkSave(){ try{ localStorage.setItem("ts16_stk", JSON.stringify({list: STK.list, tol: STK.tol})); }catch(e){} }
function stkTargets(){ const T = DPT.list.map(d=>({id: d.id, x: d.x, y: d.y, z: d.z, k: "Điểm thiết kế"}));
  if(CAL.T) pts.forEach(p=>{ const q = disp(p); T.push({id: p.id, x: q.x, y: q.y, z: zU(p), k: "Điểm đo"}); }); return T; }
function stkPage(){
  if(!CAL.T) toast("Chưa định vị: toạ độ bố trí được hiểu theo hệ máy (E, N)", 3200);
  const T = stkTargets(), done = new Set(STK.list.map(s=>s.id));
  const top = `<div class="stkp"><p class="fpnote">Chọn điểm cần bố trí. Khi đang bố trí, các lần bắn <b>không</b> ghi vào danh sách điểm đo.</p>
    <div class="gsiact"><button id="stkAdd">Nhập toạ độ…</button><button id="stkMap">Chạm trên bản vẽ</button><button id="stkCsv"${STK.list.length ? "" : " disabled"}>Xuất kết quả CSV</button></div>
    <input id="stkQ" type="search" placeholder="Tìm tên điểm…" autocomplete="off"><div id="stkL" class="jllist"></div>
    ${STK.list.length ? `<h4 class="jlh">Kết quả đã lưu (mm)</h4><div class="fscroll"><table class="big"><thead><tr><th>Điểm</th><th>ΔX</th><th>ΔY</th><th>ΔZ</th><th>Lệch</th><th></th></tr></thead><tbody>${STK.list.map((s, i)=>`<tr><td>${esc(s.id)}</td><td>${mmS(s.dx)}</td><td>${mmS(s.dy)}</td><td>${mmS(s.dz)}</td><td class="${Math.hypot(s.dx, s.dy)*1000 <= STK.tol ? "ok" : "bad"}">${(Math.hypot(s.dx, s.dy)*1000).toFixed(1)}</td><td><button type="button" class="edb" data-sd="${i}" aria-label="Xoá kết quả">×</button></td></tr>`).join("")}</tbody></table></div>` : ""}</div>`;
  if(typeof homeClose === "function") homeClose(); fpanOpen("Bố trí điểm", "stk", [], {cls: "stk", top});
  const rend = ()=>{ const q = $("stkQ").value.trim().toLowerCase(), L = T.filter(t=>!q || String(t.id).toLowerCase().includes(q));
    $("stkL").innerHTML = L.length ? L.slice(0, 300).map(t=>`<button class="jlrow" data-i="${T.indexOf(t)}"><span class="jlt"><b>${esc(t.id)}</b>${done.has(t.id) ? " <em>đã bố trí</em>" : ""}</span><span class="jlm">${t.k} · X ${rX(t.x).toFixed(3)} · Y ${rY(t.y).toFixed(3)}${t.z != null ? " · Z " + (+t.z).toFixed(3) : ""}</span></button>`).join("") : `<p class="fpnote">Chưa có điểm nào. Bấm Nhập toạ độ, hoặc thêm ở Điểm thiết kế.</p>`;
    $("stkL").querySelectorAll("[data-i]").forEach(b=>b.onclick = ()=>stkStart(T[+b.dataset.i])); };
  $("stkQ").oninput = rend; $("stkQ").onkeydown = e=>e.stopPropagation(); rend();
  document.querySelectorAll("[data-sd]").forEach(b=>b.onclick = ()=>adminGate("Xoá kết quả bố trí " + STK.list[+b.dataset.sd].id, ()=>{ STK.list.splice(+b.dataset.sd, 1); stkSave(); stkPage(); }));
  $("stkAdd").onclick = ()=>{ fpanClose(true); dpEdit({id: dpNextId(), x: 0, y: 0, z: null}, ()=>stkPage()); };
  $("stkMap").onclick = ()=>{ fpanClose(true); try{ lpClose(); }catch(e){} startPick((x, y)=>{ endPick(); stkStart({id: "BT" + (STK.list.length + 1), x, y, z: null, k: "Bản vẽ"}); }, "Bố trí điểm: chạm vị trí cần bố trí (bắt giao trục, đỉnh…). Esc để huỷ."); };
  $("stkCsv").onclick = ()=>{ const n = v=>v == null ? "" : (v*1000).toFixed(1), c = "Diem,X_TK,Y_TK,Z_TK,X_do,Y_do,Z_do,dX_mm,dY_mm,dZ_mm,ThoiGian\n" + STK.list.map(s=>[s.id, s.tx.toFixed(4), s.ty.toFixed(4), s.tz == null ? "" : (+s.tz).toFixed(4), s.x.toFixed(4), s.y.toFixed(4), s.z == null ? "" : s.z.toFixed(4), n(s.dx), n(s.dy), n(s.dz), new Date(s.t).toLocaleString("vi-VN").replace(",", "")].join(",")).join("\n");
    if(bridge && bridge.saveFile) bridge.saveFile(c, baseName() + "_BoTri.csv", [{name: "CSV", extensions: ["csv"]}]); };
}
function stkStart(t){ STK.on = true; STK.tg = t; STK.cur = null; try{ fpanClose(true); lpClose(); homeClose(); }catch(e){} view.cx = t.x; view.cy = t.y; if(view.s < 40) view.s = 40; draw(); stkUi(); }
function stkStop(){ STK.on = false; STK.tg = STK.cur = null; const B = $("stkPan"); if(B) B.hidden = true; draw(); }
function stkShot(p){ const q = disp(p), t = STK.tg, z = CAL.T ? zU(p) : p.H; STK.cur = {x: q.x, y: q.y, z, dx: q.x - t.x, dy: q.y - t.y, dz: t.z != null && z != null ? z - t.z : null, p};
  const d = Math.hypot(STK.cur.dx, STK.cur.dy)*1000; beep(d <= STK.tol ? "ok" : "rec"); draw(); stkUi(); }
// hướng di chuyển gương, nhìn từ máy: ra xa / về gần, sang phải / trái
function stkMove(c, t){ const s = stnCurrent(); if(!s) return null; const S = disp({E: s.E, N: s.N, H: s.H}), ux = c.x - S.x, uy = c.y - S.y, L = Math.hypot(ux, uy); if(L < 0.05) return null;
  const mx = t.x - c.x, my = t.y - c.y; return {far: (mx*ux + my*uy)/L, right: (mx*uy - my*ux)/L}; }
function stkUi(){
  let B = $("stkPan"); if(!B){ B = document.createElement("div"); B.id = "stkPan"; B.className = "stkpan"; document.body.appendChild(B); }
  const t = STK.tg, c = STK.cur; if(!t){ B.hidden = true; return; } B.hidden = false;
  const s = stnCurrent(), m = c && stkMove(c, t), d = c ? Math.hypot(c.dx, c.dy)*1000 : null, ok = d != null && d <= STK.tol, mm1 = v=>Math.abs(v) >= 1 ? Math.abs(v).toFixed(3) + " m" : (Math.abs(v)*1000).toFixed(0) + " mm";
  let g = "";
  if(c){ const R = 62, mx = m ? m.right : t.x - c.x, my = m ? m.far : t.y - c.y, D = Math.hypot(mx, my)*1000, sc = R/Math.max(20, Math.min(D*1.15, 1e6)), px = -mx*1000*sc, py = my*1000*sc;
    g = `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="${ok ? "#1d7f3f" : "#d32f2f"}"/>${D > 1 ? `<path d="M${px.toFixed(1)} ${py.toFixed(1)}L0 0" stroke="${ok ? "#1d7f3f" : "#d32f2f"}" stroke-width="2"/>` : ""}`; }
  B.innerHTML = `<div class="stkh"><b>Bố trí ${esc(t.id)}</b><button type="button" data-k="x" aria-label="Đóng">×</button></div>
    <div class="stkb"><svg viewBox="-75 -75 150 150" role="img" aria-label="Bia ngắm, tâm là điểm thiết kế"><circle r="62" class="b1"/><circle r="41" class="b1"/><circle r="20" class="b1"/><path d="M-70 0H70M0 -70V70" class="b1"/><circle r="3" fill="currentColor"/>${g}
      <g transform="translate(-60 -60)"><path d="M0 -8L-7 7H7Z" fill="#f07d1a"/><text x="10" y="4" font-size="9" fill="currentColor">${esc((s && s.id) || "Trạm máy")}</text></g></svg>
    <div class="stkm">${!c ? "<p>Ngắm gương rồi bấm <b>ĐO</b>. Tâm bia là vị trí cần bố trí.</p>" : ok ? `<p class="okb">ĐÚNG VỊ TRÍ<br><small>lệch ${d.toFixed(0)} mm (≤ ${STK.tol})</small></p>`
      : m ? `<p>${m.far >= 0 ? "↑ Ra xa máy" : "↓ Về gần máy"} <b>${mm1(m.far)}</b></p><p>${m.right >= 0 ? "→ Sang phải" : "← Sang trái"} <b>${mm1(m.right)}</b></p><small>nhìn từ máy tới gương</small>` : `<p>Dời X <b>${mmS(-c.dx)}</b> · Y <b>${mmS(-c.dy)}</b> mm</p>`}
      ${c && c.dz != null ? `<p>${c.dz > 0 ? "Hạ xuống" : "Nâng lên"} <b>${mm1(c.dz)}</b></p>` : ""}${c ? `<small>Lệch so với thiết kế: ΔX ${mmS(c.dx)} · ΔY ${mmS(c.dy)}${c.dz != null ? " · ΔZ " + mmS(c.dz) : ""} mm</small>` : ""}</div></div>
    <div class="stkf"><button type="button" data-k="m" class="pri">ĐO</button><button type="button" data-k="s"${c ? "" : " disabled"}>Lưu kết quả</button><button type="button" data-k="n">Điểm khác</button><button type="button" data-k="t">Dung sai ${STK.tol}</button></div>`;
  B.onclick = e=>{ const k = (e.target.closest("[data-k]") || {dataset: {}}).dataset.k;
    if(k === "x") stkStop(); else if(k === "m"){ const b = $("btnMeas"); if(b && !b.disabled) b.click(); else measure(); } else if(k === "n"){ stkStop(); stkPage(); }
    else if(k === "t") ctrDlg("Dung sai bố trí", `<div class="plset"><label>mm<input id="stkT" type="number" min="1" step="1" value="${STK.tol}"></label></div>`, ()=>{ STK.tol = Math.max(1, +$("stkT").value || 5); stkSave(); stkUi(); draw(); }, "Lưu");
    else if(k === "s" && STK.cur){ const c = STK.cur; STK.list = STK.list.filter(s=>s.id !== t.id).concat([{id: t.id, tx: t.x, ty: t.y, tz: t.z, x: c.x, y: c.y, z: c.z, dx: c.dx, dy: c.dy, dz: c.dz, t: Date.now()}]); stkSave(); toast("Đã lưu kết quả bố trí " + t.id, 1800); draw(); } };
}

/* ---------- vẽ thêm trên màn đo ---------- */
function shotxDraw(){
  ctx.save(); ctx.setLineDash([]);
  // offset: nối chỗ đặt gương → vị trí tính ra
  pts.forEach(p=>{ if(!p.doff || (!p.doff.x && !p.doff.y) || (typeof flVisible === "function" && !flVisible(p))) return; const q = disp(p), a = toPx(q.x, q.y), b = toPx(q.x + (+p.doff.x || 0)/1000, q.y + (+p.doff.y || 0)/1000);
    ctx.strokeStyle = ctx.fillStyle = "#b45309"; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(b[0], b[1], 4, 0, 7); ctx.stroke(); });
  TRY.list.forEach(p=>{ const q = disp(p), [x, y] = toPx(q.x, q.y), r = p === LAST_P ? 9 : 6; ctx.strokeStyle = ctx.fillStyle = p._skip ? "#8a8a8a" : "#7a3fd1"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.stroke(); if(!p._skip){ ctx.font = "bold 12px " + css("--sans"); ctx.textAlign = "left"; ctx.fillText("chưa lưu", x + r + 3, y - 4); } });
  STK.list.forEach(s=>{ const [x, y] = toPx(s.x, s.y); ctx.strokeStyle = "#0e7490"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x - 6, y + 6); ctx.stroke(); });
  if(STK.on && STK.tg){ const [x, y] = toPx(STK.tg.x, STK.tg.y); ctx.strokeStyle = "#0e7490"; ctx.lineWidth = 2; [6, 14].forEach(r=>{ ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }); ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y); ctx.moveTo(x, y - 20); ctx.lineTo(x, y + 20); ctx.stroke();
    if(STK.cur){ const [a, b] = toPx(STK.cur.x, STK.cur.y); ctx.strokeStyle = ctx.fillStyle = "#d32f2f"; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(a, b, 5, 0, 7); ctx.fill(); } }
  if(LAST_P && pts.includes(LAST_P) && LAST_P !== pts[pts.length - 1] && !$("last").hidden){ const q = disp(LAST_P), [x, y] = toPx(q.x, q.y); ctx.strokeStyle = css("--accent"); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.stroke(); }
  ctx.restore();
}
// vị trí dùng trong bảng = điểm đo + offset (mm, hệ bản vẽ)
function ofsPos(p){ const q = disp(p), d = p.doff; return d ? {x: q.x + (+d.x || 0)/1000, y: q.y + (+d.y || 0)/1000} : q; }
// dữ liệu riêng của job: xoá khi tạo job mới (j = null), nạp lại khi mở job
function jobXReset(j){
  TRY.p = null; TRY.list = []; TRY.once = false; tryBar(); stkStop(); LAST_P = null;
  STK.list = (j && j.stk && j.stk.list) || []; if(j && j.stk && j.stk.tol) STK.tol = j.stk.tol; stkSave();
  AREA.list = (j && j.area && j.area.list) || []; AREA.cur = null; areaSave();
  GM.ctl = (j && j.map && j.map.ctl) || []; if(j && j.map){ GM.mode = j.map.mode || GM.mode; GM.cm = j.map.cm || GM.cm; GM.k0 = j.map.k0 || GM.k0; } GM.cen = null; gmSave();
  DEVSET.chOff = (j && j.dev && j.dev.chOff) || {};
}
