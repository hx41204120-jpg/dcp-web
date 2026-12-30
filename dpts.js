/* ---------- Điểm thiết kế (Bản vẽ › Điểm thiết kế) ----------
   Tạo bằng cách chạm trên bản vẽ, nhập X / Y / Z, hoặc nạp file (CSV / TXT / Excel: Tên, X, Y, Z).
   Điểm bắn nằm trong VÙNG QUÉT (bán kính, mặc định 150 mm) của 1 điểm thiết kế → ΔX, ΔY, ΔZ tính so với điểm đó,
   ưu tiên hơn giao trục / ống / đường tâm. Z thiết kế cùng hệ cao độ với "Cao độ TK" (so với cao độ chuẩn định vị); trống Z → theo Cao độ TK.
   Lưu trong máy (ts16_dpt) và trong job; hoàn tác được. */
const DPT = { list: [], R: 150 };
/* 1.76.0: nhập toạ độ thiết kế cho MỘT SỐ vị trí, điểm còn lại vẫn so với trục / giao trục như cũ.
   d.pid = gắn với đúng 1 điểm bắn · d.one = tự lấy 1 điểm bắn gần nhất trong bán kính · không có cả hai = vùng quét kiểu cũ (mọi điểm bắn trong bán kính).
   d.nx / d.ny / Z trống = phương đó tính như hiện tại (so với trục / cao độ chuẩn).
   org "org" = X, Y trong bảng nhập tính từ gốc (0,0) trên màn hình, "dwg" = toạ độ bản vẽ (luôn LƯU theo bản vẽ). */
function dpPack(){ return JSON.stringify({list: DPT.list, R: DPT.R, org: DPT.org || "dwg"}); }
function dpUnpack(o){ DPT.list = o && Array.isArray(o.list) ? o.list : []; if(o && +o.R > 0) DPT.R = +o.R; DPT.org = o && o.org === "org" ? "org" : "dwg"; DPM.v = 0;
  setTimeout(()=>{ if(typeof $ !== "function") return; const P = $("dpP"); if(P && !P.hidden && $("dpRows")) dpPage(); }, 0); }      // hoàn tác / mở job khi bảng đang mở → vẽ lại bảng
const DPM = {v: 0, m: new Map(), n: 0, off: false};
try{ dpUnpack(JSON.parse(localStorage.getItem("ts16_dpt") || "null")); }catch(e){}
function dpSave(){ try{ localStorage.setItem("ts16_dpt", dpPack()); }catch(e){} DPM.v = 0; if(typeof DEVVER !== "undefined") DEVVER++; try{ undoMark(); }catch(e){} }
const dpOff = ()=>DPT.org === "org" && typeof rO === "function" ? rO() : [0, 0];
// điểm bắn trong hệ bản vẽ (đã cộng offset điểm gửi)
function dpQ(p){ const q = disp(p), o = p.doff || {}; return {x: q.x + (+o.x || 0)/1000, y: q.y + (+o.y || 0)/1000, z: p.H == null ? null : zU(p)}; }
const dpZ = d=>d.z != null && d.z !== "" && isFinite(+d.z) ? +d.z : null;
// ghép 1 – 1: điểm chọn tay trước, còn lại lấy cặp gần nhất (có Z thì xét cả cao độ để không nhầm 2 điểm bắn chồng nhau)
function dpMatch(){ if(DPM.v === DEVVER && DPM.n === pts.length) return DPM.m; const M = new Map(), used = new Set(), C = [], R = Math.max(1, +DPT.R || 150)/1000; if(DPM.v === DEVVER) pts.forEach(p=>{ p._dv = 0; p._dfk = ""; });      // vừa thêm / bớt điểm bắn: ghép lại → bỏ kết quả cũ
  DPM.v = DEVVER; DPM.n = pts.length; DPM.m = M;
  const S = pts.filter(p=>p.E != null && !p.ctrOf && !p._ctrIn && !p.tl && !p.kc).map(p=>({p, q: dpQ(p)}));
  DPT.list.forEach(d=>{ if(d.pid != null && S.some(s=>s.p.id === d.pid) && !M.has(d.pid)){ M.set(d.pid, d); used.add(d); } });
  DPT.list.forEach(d=>{ if(used.has(d) || d.pid != null || !d.one) return; const z = dpZ(d); S.forEach(s=>{ const h = Math.hypot(s.q.x - d.x, s.q.y - d.y); if(h <= R && !M.has(s.p.id)) C.push({d, id: s.p.id, w: z != null && s.q.z != null ? Math.hypot(h, s.q.z - z) : h}); }); });
  C.sort((a, b)=>a.w - b.w).forEach(c=>{ if(!used.has(c.d) && !M.has(c.id)){ M.set(c.id, c.d); used.add(c.d); } }); return M; }
function dpShot(d){ if(d.pid != null || d.one){ for(const [id, e] of dpMatch()) if(e === d) return pts.find(p=>p.id === id) || null; return null; }
  let b = null, bd = Math.max(1, +DPT.R || 150)/1000; pts.forEach(p=>{ const q = dpQ(p), h = Math.hypot(q.x - d.x, q.y - d.y); if(h <= bd){ bd = h; b = p; } }); return b; }
function dpSnapPts(){ const o = []; DPT.list.forEach(d=>o.push(d.x, d.y)); return o; }
function dpNextId(){ let n = DPT.list.length + 1, id; do{ id = "TK" + n++; }while(DPT.list.some(d=>d.id === id)); return id; }

// độ lệch so với điểm thiết kế gần nhất trong vùng quét
function dpDev(p, q){
  if(!DPT.list.length) return null;
  const R = Math.max(1, +DPT.R || 150)/1000; let best = null;
  const own = dpMatch().get(p.id); if(own) best = {d: own, dd: Math.hypot(own.nx ? 0 : q.x - own.x, own.ny ? 0 : q.y - own.y)};
  else DPT.list.forEach(d=>{ if(d.pid != null || d.one) return; const dd = Math.hypot(q.x - d.x, q.y - d.y); if(dd <= R && (!best || dd < best.dd)) best = {d, dd}; });
  if(!best) return null;
  const d = best.d, tl = +DEVSET.tol || 0, over = v=>v != null && Math.round(Math.abs(v)*1000) > tl;
  let dh = null; if(p.H != null){ const Hz = p.H - zBP(p);
    if(d.z != null && d.z !== "" && isFinite(+d.z)) dh = Hz - (+d.z);
    else { let htk = DEVSET.htk === "" || DEVSET.htk == null ? null : +DEVSET.htk;
      if(htk == null && typeof frameLevels === "function"){ const FL = frameLevels(); if(FL && FL.length) htk = FL.reduce((a, b)=>Math.abs(b - Hz) < Math.abs(a - Hz) ? b : a); }
      if(htk == null && CAL.T && CAL.T.z0 != null) htk = 0; if(htk != null && isFinite(htk)) dh = Hz - htk; } }
  const dev = {type: "điểm TK " + d.id, tx: d.x, ty: d.y, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null, dx: q.x - d.x, dy: q.y - d.y, d: best.dd, dh, dpt: d.id};
  // ô X / Y để trống: lấy độ lệch so với trục như bình thường
  if(d.nx || d.ny){ let B = null; DPM.off = true; try{ B = deviation0(Object.assign({}, p, {_dv: undefined, _dev: undefined, doff: undefined})); } finally { DPM.off = false; }
    if(d.nx && d.ny && B){ dev.type = `${B.type} · Z thiết kế ${d.id}`; ["tx", "ty", "cx", "cy", "shift", "mem", "dx", "dy", "d", "na", "hx", "hy"].forEach(k=>{ dev[k] = B[k]; }); }
    else { let na = ""; [["x", d.nx], ["y", d.ny]].forEach(([k, n])=>{ if(!n) return; if(B && !B["h" + k] && !(B.na || "").includes(k)){ dev["d" + k] = B["d" + k]; dev["t" + k] = q[k] - B["d" + k]; } else { dev["d" + k] = 0; dev["t" + k] = q[k]; na += k; } }); if(na) dev.na = na; } }
  { const na = dev.na || ""; dev.ox = tolPos() && !/x/.test(na) && !dev.hx && over(dev.dx); dev.oy = tolPos() && !/y/.test(na) && !dev.hy && over(dev.dy); } dev.oz = tolZ() && over(dev.dh); dev.ok = !dev.ox && !dev.oy && !dev.oz;
  return dev;
}

// ---- vẽ ----
// 1.57.6: điểm TK đã có điểm đo khớp → không vẽ tên / vòng bán kính (đỡ rối, độ lệch đã hiện ở điểm đo)
function dpUsed(){ const S = new Set(); if(!DPT.list.length) return S;
  pts.forEach(p=>{ try{ const dv = deviation(p); if(dv && dv.dpt != null) S.add(String(dv.dpt)); }catch(e){} }); return S; }
function dpDraw2D(){ dpLive();
  if(!DPT.list.length) return;
  const nn = typeof plNoNames === "function" && plNoNames(), R = (+DPT.R || 150)/1000*view.s;
  ctx.save(); ctx.strokeStyle = "#0e7490"; ctx.fillStyle = "#0e7490"; ctx.lineWidth = 1.6; ctx.font = "bold 12px " + css("--sans");
  const used = dpUsed();
  DPT.list.forEach(d=>{ const [x, y] = toPx(d.x, d.y);
    if(used.has(String(d.id))){ ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x - 5, y + 5); ctx.lineTo(x + 5, y - 5); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1.6; return; }
    ctx.setLineDash([3, 3]); ctx.globalAlpha = 0.45; if(R > 6){ ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI*2); ctx.stroke(); } ctx.globalAlpha = 1; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x - 7, y + 7); ctx.lineTo(x + 7, y - 7); ctx.stroke();
    ctx.beginPath(); ctx.rect(x - 3, y - 3, 6, 6); ctx.stroke();
    if(!nn) ctx.fillText(d.id + (d.z != null && d.z !== "" ? ` (Z ${dpMmS(+d.z)})` : ""), x + 9, y - 8); });
  ctx.restore();
}
function dpDraw3D(c, pr, z0){ if(!DPT.list.length) return; c.strokeStyle = "#0e7490"; c.lineWidth = 1.6; c.setLineDash([]);
  DPT.list.forEach(d=>{ const z = d.z != null && d.z !== "" && isFinite(+d.z) ? +d.z : z0, [x, y] = pr(d.x, d.y, z); c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x - 6, y + 6); c.lineTo(x + 6, y - 6); c.stroke(); }); }
function dpReportSVG(X, Y){ if(!DPT.list.length) return ""; let s = ""; const used = dpUsed();
  DPT.list.forEach(d=>{ if(used.has(String(d.id))) return; const x = +X(d.x), y = +Y(d.y); s += `<path d="M${x - 1.2} ${y - 1.2}L${x + 1.2} ${y + 1.2}M${x - 1.2} ${y + 1.2}L${x + 1.2} ${y - 1.2}" fill="none" stroke="#0e7490" stroke-width="0.3"/><text x="${x + 1.6}" y="${y - 1.2}" font-size="2.4" fill="#0e7490" font-family="Arial">${esc(d.id)}</text>`; });
  return s; }

// 1.77.0: MỌI ô nhập toạ độ thiết kế tính bằng mm (lưu trong máy vẫn bằng mét như điểm bắn). Bảng NỔI: kéo thanh tiêu đề để dời, "–" thu gọn,
// không che mờ bản vẽ → vừa nhập vừa dời / phóng bản vẽ để kiểm tra; vị trí đang nhập vẽ ngay trên bản vẽ (DPE).
const DPE = {p: null, x: null, y: null, z: null, on: false};
const dpMmS = v=>v == null ? "" : String(+(v*1000).toFixed(1)), dpF = v=>(v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(0);
// điểm đã lưu từ bản cũ bị nhập nhầm mm vào ô mét: cách số đo > 2 m nhưng chia 1000 thì khớp
const dpMM = (v, m)=>v != null && m != null && isFinite(v) && Math.abs(v - m) > 2 && Math.abs(v/1000 - m) <= 2;
function dpBad(d){ const p = d.pid != null ? pts.find(a=>a.id === d.pid) : dpShot(d); if(!p) return []; const q = dpQ(p), O = dpOff(), B = []; [["x", 0], ["y", 1]].forEach(([k, i])=>{ if(!d["n" + k] && dpMM(d[k] - O[i], q[k] - O[i])) B.push(k); }); if(dpMM(dpZ(d), q.z)) B.push("z"); return B; }
function dpFixMM(d){ const O = dpOff(); dpBad(d).forEach(k=>{ if(k === "z") d.z = +d.z/1000; else { const i = k === "y" ? 1 : 0; d[k] = (d[k] - O[i])/1000 + O[i]; } }); dpSave(); renderTable(); draw(); }
function dpResTxt(d){ const p = dpShot(d); if(!p) return d.pid != null ? `⚠ Không còn điểm bắn ${esc(d.pid)}` : `Chưa có điểm bắn trong ${DPT.R} mm`;
  const bad = dpBad(d), i = DPT.list.indexOf(d); if(bad.length) return `⚠ ${bad.map(k=>k.toUpperCase()).join(", ")} của điểm <u>${esc(p.id)}</u> lớn gấp 1000 lần số đo (nhập mm vào ô mét của bản cũ). <button type="button" class="dpfx" data-fix="${i}">Sửa lại</button>`;
  const v = deviation(p); if(!v || v.dpt !== d.id) return `Điểm bắn ${esc(p.id)}`; const t = +DEVSET.tol || 0, c = (n, x, na)=>na || x == null ? `Δ${n} —` : `Δ${n} <b class="${Math.abs(Math.round(x*1000)) > t ? "bad" : ""}">${dpF(Math.round(x*1000))}</b>`;
  return `${d.pid != null ? "🔗" : "↔"} Điểm bắn <u>${esc(p.id)}</u>: ${c("X", v.dx, /x/.test(v.na || ""))} · ${c("Y", v.dy, /y/.test(v.na || ""))} · ${c("Z", v.dh)}`; }

/* ---- bảng nổi ---- */
function dpPanel(title, html){
  let P = $("dpP");
  if(!P){ P = document.createElement("div"); P.id = "dpP"; P.hidden = true; P.setAttribute("role", "dialog"); P.setAttribute("aria-label", "Điểm thiết kế");
    P.innerHTML = '<div class="fhd"><span class="grip" aria-hidden="true">⋮⋮</span><b id="dpPT"></b><button type="button" id="dpPm" class="dpmin" aria-label="Thu gọn">–</button><button type="button" class="fx" aria-label="Đóng">×</button></div><div id="dpPB"></div>';
    document.body.appendChild(P); floatify(P, "dpt"); P.addEventListener("fclose", ()=>{ DPE.dr = []; dpEnd(); });
    { const pl = P._place; P._place = ()=>{ pl(); if(P.hidden) return; const H = innerHeight, t = P.getBoundingClientRect().top; if(P._pos && !P.classList.contains("mini") && H - t < 230){ P._pos.t = Math.max(8, H - 238); pl(); } P.style.maxHeight = Math.min(620, Math.max(300, H*0.56), Math.max(150, H - P.getBoundingClientRect().top - 8)) + "px"; }; }      // không tụt khỏi đáy màn hình; danh sách dài thì cuộn
    $("dpPm").onclick = ()=>{ const m = P.classList.toggle("mini"); $("dpPm").textContent = m ? "+" : "–"; $("dpPm").setAttribute("aria-label", m ? "Mở rộng" : "Thu gọn"); }; }
  $("dpPT").textContent = title; $("dpPB").innerHTML = html; P.classList.remove("mini"); $("dpPm").textContent = "–"; P.hidden = false; P._place(); $("dpPB").scrollTop = 0;
  P.querySelectorAll("#dpPB input").forEach(i=>i.addEventListener("keydown", e=>e.stopPropagation())); }
function dpEnd(){ DPE.on = false; DPE.p = null; draw(); }
function dpHide(){ const P = $("dpP"); if(P) P.hidden = true; dpEnd(); }
/* 1.79.0: bảng nhập theo HÀNG: Tên | X | Y | Z (mm). Bấm ＋ thêm hàng trống, Enter sang ô kế, ô cuối Enter → thêm hàng.
   DPE.dr = hàng đang nhập dở (chưa vào DPT.list); đủ X, Y (hoặc gắn điểm bắn + ít nhất 1 số) thì tự lưu. */
function dpRowNew(o){ dpFirst(); DPE.dr = DPE.dr || []; const d = Object.assign({id: "", x: null, y: null, z: null}, o); let n = 1; while(!d.id || DPT.list.concat(DPE.dr).some(a=>a.id === d.id)) d.id = "TK" + n++; DPE.dr.push(d); return d; }
function dpPage(at){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  DPE.on = false; DPE.p = null; DPE.dr = DPE.dr || []; if(!DPT.list.length && !DPE.dr.length) dpRowNew();
  const O = dpOff(), RW = DPT.list.concat(DPE.dr), isN = d=>!DPT.list.includes(d), shot = d=>d.pid != null ? pts.find(a=>a.id === d.pid) || null : null, mv = v=>v == null ? "" : dpMmS(+v.toFixed(3));
  const cell = (i, k, v)=>`<td><input data-i="${i}" data-f="${k}" type="number" step="any" aria-label="${k.toUpperCase()} thiết kế (mm)" value="${v}"></td>`;
  const res = d=>{ if(!isN(d)) return dpResTxt(d); const p = shot(d); if(!p) return "Nhập X, Y (Z để trống được)"; const q = dpQ(p); return `🔗 Điểm bắn <u>${esc(p.id)}</u> đo được: X ${mv(q.x - O[0])} · Y ${mv(q.y - O[1])}${q.z != null ? " · Z " + mv(q.z) : ""}`; };
  const val = (d, k, i)=>d[k + "_t"] != null ? esc(d[k + "_t"]) : d["n" + k] || d[k] == null ? "" : dpMmS(d[k] - (i < 2 ? O[i] : 0));
  const rows = RW.map((d, i)=>`<tr class="${isN(d) ? "dpnew" : ""}" data-r="${i}"><td><input data-i="${i}" data-f="id" type="text" maxlength="16" aria-label="Tên" value="${esc(d.id)}"></td>${cell(i, "x", val(d, "x", 0))}${cell(i, "y", val(d, "y", 1))}${cell(i, "z", isN(d) ? val(d, "z", 2) : dpMmS(dpZ(d)))}<td><button type="button" data-del="${i}" aria-label="Xoá hàng">✕</button></td></tr><tr data-r="${i}"><td colspan="5" class="dpr" data-res="${i}">${res(d)}</td></tr>`).join("");
  dpPanel("Điểm thiết kế" + (DPT.list.length ? ` (${DPT.list.length})` : ""), `<div class="dpscr"><table class="plt dpt"><thead><tr><th>Tên</th><th>X (mm)</th><th>Y (mm)</th><th>Z (mm)</th><th></th></tr></thead><tbody id="dpRows">${rows}</tbody></table></div>
    <div class="dpadd"><button type="button" id="dpType" class="primary">＋ Thêm hàng</button><button type="button" id="dpShotB">Điểm bắn</button><button type="button" id="dpTap">Chạm vẽ</button><button type="button" id="dpFile">File</button></div>
    <details class="dpopt"${DPE.opt ? " open" : ""}><summary>Tuỳ chọn · ghi chú</summary><div class="plrow"><label>Tìm điểm bắn trong (mm)<input id="dpR" type="number" step="10" min="5" value="${DPT.R}"></label><label>X, Y tính từ<select id="dpOrg"><option value="org"${DPT.org === "org" ? " selected" : ""}>Gốc (0,0)</option><option value="dwg"${DPT.org === "org" ? "" : " selected"}>Bản vẽ</option></select></label></div>
    <div class="plinf">Chỉ điểm bắn ghép ở trên mới so với toạ độ thiết kế; điểm khác vẫn so với trục. 🔗 = anh đã chọn điểm bắn, ↔ = app lấy điểm gần nhất. Ô trống = phương đó tính như cũ. Z tính từ cao độ chuẩn (K1 = 0).</div>${DPT.list.length ? `<button type="button" id="dpClr" class="bad">Xoá tất cả (${DPT.list.length})</button>` : ""}</details>
    <input type="file" id="dpFileIn" accept=".csv,.txt,.xlsx,.dat" hidden>`);
  const T = $("dpRows"), upd = ()=>{ renderTable(); draw(); T.querySelectorAll("[data-res]").forEach(c=>{ c.innerHTML = res(RW[+c.dataset.res]); }); $("dpPT").textContent = "Điểm thiết kế" + (DPT.list.length ? ` (${DPT.list.length})` : ""); };
  const inp = (i, f)=>T.querySelector(`input[data-i="${i}"][data-f="${f}"]`), num = (i, f)=>{ const v = inp(i, f).value.trim(); return v === "" || !isFinite(+v) ? null : +v/1000; };
  // hàng mới: đủ số thì đưa vào danh sách, giữ nguyên ô đang nhập
  const commit = i=>{ const d = RW[i], o = dpOff(), X = num(i, "x"), Y = num(i, "y"), Z = num(i, "z"), p = shot(d), q = p ? dpQ(p) : null; ["x", "y", "z"].forEach(k=>{ d[k + "_t"] = inp(i, k).value; });
    if(!p && (X == null || Y == null) || p && X == null && Y == null && Z == null) return;
    Object.assign(d, {x: X == null ? q.x : X + o[0], y: Y == null ? q.y : Y + o[1], z: Z}); if(X == null) d.nx = true; if(Y == null) d.ny = true; if(!p) d.one = true; ["x_t", "y_t", "z_t"].forEach(k=>delete d[k]);
    DPE.dr = DPE.dr.filter(a=>a !== d); DPT.list.push(d); DPE.on = false; dpSave(); T.querySelectorAll(`tr[data-r="${i}"]`).forEach(r=>r.classList.remove("dpnew")); upd(); if(p && typeof showLast === "function") showLast(p); };
  $("dpPB").onclick = e=>{ const b = e.target.closest && e.target.closest("[data-fix]"); if(!b) return; const d = RW[+b.dataset.fix]; if(d){ dpFixMM(d); toast("Đã sửa lại", 1500); dpPage(); } };
  $("dpPB").querySelector("details").ontoggle = e=>{ DPE.opt = e.target.open; };
  $("dpOrg").onchange = ()=>{ DPT.org = $("dpOrg").value; DPE.orgSet = true; dpSave(); dpPage(); };
  $("dpR").onchange = ()=>{ const r = +$("dpR").value; if(r > 0){ DPT.R = r; dpSave(); upd(); } };
  const I = [...T.querySelectorAll("input")];
  I.forEach((e, n)=>{
    e.onchange = ()=>{ const i = +e.dataset.i, d = RW[i], f = e.dataset.f, v = e.value.trim(), o = dpOff(); if(!d) return;
      if(f === "id"){ if(v) d.id = v; else e.value = d.id; if(isN(d)) return; } else if(isN(d)){ commit(i); return; }
      else if(f === "z") d.z = v === "" ? null : +v/1000;
      else { const oi = o[f === "x" ? 0 : 1]; if(v === "" && d.pid == null){ toast("Bỏ trống X / Y chỉ dùng được khi điểm gắn với 1 điểm bắn", 2600); e.value = dpMmS(d[f] - oi); return; } if(v === "") d["n" + f] = true; else { delete d["n" + f]; d[f] = +v/1000 + oi; } }
      DPE.on = false; dpSave(); upd(); };
    // đang gõ: dấu cam trên bản vẽ chạy theo
    e.addEventListener("input", ()=>{ if(e.dataset.f === "id") return; const i = +e.dataset.i, p = shot(RW[i]), q = p ? dpQ(p) : null, o = dpOff(), X = num(i, "x"), Y = num(i, "y"); Object.assign(DPE, {on: true, p, x: X == null ? (q ? q.x : null) : X + o[0], y: Y == null ? (q ? q.y : null) : Y + o[1], z: num(i, "z")}); draw(); });
    e.addEventListener("focus", ()=>{ const d = RW[+e.dataset.i]; if(!isN(d)) dpSee(d.x, d.y); });
    e.addEventListener("keydown", ev=>{ if(ev.key !== "Enter") return; ev.preventDefault(); if(I[n + 1]) I[n + 1].focus(); else { e.blur(); $("dpType").click(); } }); });
  T.querySelectorAll("[data-del]").forEach(b=>b.onclick = ()=>{ const d = RW[+b.dataset.del]; if(isN(d)) DPE.dr = DPE.dr.filter(a=>a !== d); else { DPT.list.splice(DPT.list.indexOf(d), 1); dpSave(); renderTable(); } draw(); dpPage(); });
  if($("dpClr")) $("dpClr").onclick = ()=>{ DPT.list = []; DPE.dr = []; dpSave(); renderTable(); draw(); dpPage(); toast("Đã xoá tất cả điểm thiết kế – ↶ để khôi phục", 2200); };
  $("dpTap").onclick = ()=>{ dpHide(); dpTapAdd(); };
  $("dpType").onclick = ()=>dpPage(dpRowNew());
  $("dpShotB").onclick = ()=>{ dpHide(); dpShotAdd(); };
  $("dpFile").onclick = ()=>$("dpFileIn").click();
  $("dpFileIn").onchange = async e=>{ const f = e.target.files[0]; if(!f) return;
    try{ const text = /\.xlsx$/i.test(f.name) ? await xlsxToCsv(await f.arrayBuffer()) : await f.text(); dpFirst(); const n = dpImport(text); DPE.dr = DPE.dr.filter(d=>d.x_t || d.y_t || d.pid != null); renderTable(); toast(`Đã nạp ${n} điểm thiết kế từ ${f.name} (hiểu là ${DPE.unit})`, 3000); dpPage(); }
    catch(err){ alertBox("Không đọc được file: " + err.message); } };
  if(at && RW.includes(at)){ const e = inp(RW.indexOf(at), "x"); e.focus(); e.scrollIntoView({block: "nearest"}); }
}
// đưa vị trí đang xét vào phần bản vẽ còn trống (không nằm dưới bảng nổi)
function dpSee(x, y){ const P = $("dpP"), c = cv.getBoundingClientRect(), [sx, sy] = toPx(x, y), b = P && !P.hidden ? P.getBoundingClientRect() : null, X = sx + c.left, Y = sy + c.top, m = 28;
  const hid = b && X > b.left - m && X < b.right + m && Y > b.top - m && Y < b.bottom + m; if(sx > m && sy > m && sx < W() - m && sy < H() - m && !hid) return;
  let tx = W()/2, ty = H()/2; if(b){ const up = b.top - c.top, dn = c.bottom - b.bottom, lf = b.left - c.left, rt = c.right - b.right, M = Math.max(up, dn, lf, rt); if(M === up) ty = up/2; else if(M === dn) ty = H() - dn/2; else if(M === lf) tx = lf/2; else tx = W() - rt/2; }
  view.cx = x - (tx - W()/2)/view.s; view.cy = y + (ty - H()/2)/view.s; draw(); }
// điểm thiết kế ĐẦU TIÊN anh nhập → X / Y tính từ gốc trên màn hình
function dpFirst(){ if(DPT.list.length || DPE.orgSet) return; if(CAL.T) DPT.org = "org"; }
// chạm liên tục để thêm điểm (bắt giao trục / node / điểm đo), Esc để dừng
function dpTapAdd(){
  startPick((x, y)=>{ endPick(); dpFirst(); dpEdit({id: dpNextId(), x, y, z: null}, ()=>{ dpHide(); dpTapAdd(); }); }, "Điểm thiết kế: chạm vị trí (tự bắt giao trục, node, đầu ống…). Esc để dừng.");
}
// chọn 1 điểm đã bắn → nhập toạ độ thiết kế của nó
function dpShotAdd(){
  if(!pts.length){ toast("Chưa có điểm bắn nào", 1800); return; } const n = pts.length;
  startPick((x, y)=>{ endPick(); if(pickRaw) [x, y] = toWorld(pickRaw[0], pickRaw[1]); let b = null, bd = Infinity; pts.forEach(p=>{ if(p.tl || (typeof flVisible === "function" && !flVisible(p))) return; const q = disp(p), h = Math.hypot(q.x - x, q.y - y); if(h < bd){ bd = h; b = p; } });
    if(!b || bd*view.s > 45){ toast("Chạm gần một điểm bắn", 1800); dpShotAdd(); return; } dpForShot(b); }, `Điểm thiết kế: chạm vào ĐIỂM BẮN cần nhập toạ độ thiết kế (${n} điểm). Esc để dừng.`); }
function dpForShot(p){ dpFirst(); const q = dpQ(p), old = DPT.list.find(d=>d.pid === p.id) || dpMatch().get(p.id) || (DPE.dr || []).find(d=>d.pid === p.id); DPE.dr = (DPE.dr || []).filter(d=>d === old || d.pid != null || d.x_t || d.y_t); dpPage(old || dpRowNew({pid: p.id})); dpSee(q.x, q.y); }
function dpEdit(d, then, shot){
  if(!d) dpFirst(); const nw = !d || !DPT.list.includes(d), O = dpOff(); d = d || {id: dpNextId(), x: null, y: null, z: null}; const p = shot || (d.pid != null ? pts.find(a=>a.id === d.pid) : null), Q = p ? dpQ(p) : null;
  const val = (k, i)=>d[k] == null || d["n" + k] ? "" : dpMmS(d[k] - O[i]), ph = v=>v == null ? "" : dpMmS(+v.toFixed(3)), box = (k, m, v)=>`<label>${k} (mm)<input id="dp${k}" type="number" step="any" placeholder="${m == null ? "" : "đo " + ph(m)}" value="${v}">${p ? `<span>Δ${k} <b id="dpv${k}">—</b></span>` : ""}</label>`;
  dpPanel(p ? `Thiết kế của điểm ${p.id}` : nw ? "Thêm điểm thiết kế" : "Sửa điểm thiết kế", `<div class="dpe">${box("X", Q && Q.x - O[0], val("x", 0))}${box("Y", Q && Q.y - O[1], val("y", 1))}${box("Z", Q && Q.z, dpMmS(dpZ(d)))}</div>
    <div class="dpn"><label>Tên<input id="dpI" type="text" maxlength="16" value="${esc(d.id)}"></label><button type="button" id="dpOk" class="primary">${nw ? "Thêm" : "Lưu"}</button><button type="button" id="dpNo">Quay lại</button></div>
    <div class="plinf">${p ? `Đo: X ${ph(Q.x - O[0])} · Y ${ph(Q.y - O[1])}${Q.z != null ? " · Z " + ph(Q.z) : ""}. Ô trống = tính như cũ.` : "Z trống = tính như cũ."} X, Y từ ${DPT.org === "org" ? "gốc (0,0)" : "gốc bản vẽ"}, Z từ K1.</div>`);
  const g = id=>$(id).value.trim(), num = id=>{ const v = g(id); return v === "" || !isFinite(+v) ? null : +v/1000; };
  const T = +DEVSET.tol || 0, pv = ()=>{ const X = num("dpX"), Y = num("dpY"), Z = num("dpZ"); Object.assign(DPE, {on: true, p, x: X == null ? (Q ? Q.x : null) : X + O[0], y: Y == null ? (Q ? Q.y : null) : Y + O[1], z: Z});
    if(p) [["X", X, Q.x - O[0]], ["Y", Y, Q.y - O[1]], ["Z", Z, Q.z]].forEach(([k, v, m])=>{ const b = $("dpv" + k); if(v == null || m == null){ b.textContent = m == null ? "—" : "như cũ"; b.className = "n"; return; } const e = Math.round((m - v)*1000); b.textContent = dpF(e); b.className = Math.abs(e) > T ? "bad" : ""; });
    draw(); };
  ["dpX", "dpY", "dpZ"].forEach(i=>$(i).addEventListener("input", pv)); pv(); if(Q) dpSee(Q.x, Q.y); else if(DPE.x != null && DPE.y != null) dpSee(DPE.x, DPE.y);
  const ok = ()=>{ const X = num("dpX"), Y = num("dpY"), Z = num("dpZ");
    if(!p && (X == null || Y == null)){ toast("Nhập đủ X và Y thiết kế", 2000); return; } if(p && X == null && Y == null && Z == null){ toast("Chưa nhập toạ độ thiết kế nào", 2000); return; }
    const o = {id: g("dpI") || dpNextId(), x: X == null ? Q.x : X + O[0], y: Y == null ? Q.y : Y + O[1], z: Z}; delete d.nx; delete d.ny; if(X == null) o.nx = true; if(Y == null) o.ny = true; if(p) o.pid = p.id; else o.one = true;
    Object.assign(d, o); if(nw) DPT.list.push(d); DPE.on = false; dpSave(); renderTable(); draw(); if(p) showLast(p); toast(`Đã ${nw ? "thêm" : "lưu"} điểm thiết kế ${o.id}`, 1600); (then || dpPage)(); };
  $("dpOk").onclick = ok; $("dpNo").onclick = dpPage; ["dpX", "dpY", "dpZ", "dpI"].forEach(i=>$(i).addEventListener("keydown", e=>{ if(e.key === "Enter"){ e.preventDefault(); ok(); } }));
}
// vị trí đang nhập: dấu + cam tại toạ độ thiết kế, vòng quanh điểm bắn, nét nối
function dpLive(){ if(!DPE.on || DPE.x == null || DPE.y == null || !$("dpP") || $("dpP").hidden) return; const [x, y] = toPx(DPE.x, DPE.y); ctx.save(); ctx.setLineDash([]); ctx.strokeStyle = "#f07d1a"; ctx.lineWidth = 2.4;
  if(DPE.p){ const q = dpQ(DPE.p), [a, b] = toPx(q.x, q.y); ctx.beginPath(); ctx.arc(a, b, 13, 0, Math.PI*2); ctx.stroke(); if(Math.hypot(a - x, b - y) > 3){ ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); } }
  ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.moveTo(x, y - 11); ctx.lineTo(x, y + 11); ctx.stroke(); ctx.restore(); }
// nạp file bảng: Tên, X, Y, Z (có / không có dòng tiêu đề; ngăn bằng , ; tab hoặc khoảng trắng; mặc định mm, tự nhận file ghi mét)
function dpImport(text){
  const rows = text.split(/\r?\n/).map(l=>typeof tabSplit === "function" ? tabSplit(l) : l.trim().split(/[,;\t\s]+/)).filter(Boolean);
  const O = dpOff(); let n = 0; const data = rows.filter(r=>r.length >= 3 && isFinite(+r[r.length >= 4 ? 1 : 0]));
  const nums = data.map(r=>r.length >= 4 ? [+r[1], +r[2]] : [+r[0], +r[1]]), big = nums.reduce((m, v)=>Math.max(m, Math.abs(v[0]), Math.abs(v[1])), 0), mm = !(big < 1000 && nums.some(v=>!Number.isInteger(v[0]) || !Number.isInteger(v[1]))), k = mm ? 0.001 : 1; DPE.unit = mm ? "mm" : "mét";      // 1.77.0: mặc định mm; toàn số nhỏ < 1000 có phần lẻ → file ghi mét
  data.forEach(r=>{ const hasId = r.length >= 4 || isNaN(+r[0]); const id = hasId ? String(r[0]) : dpNextId(), o = hasId ? 1 : 0, x = +r[o], y = +r[o + 1], z = r[o + 2] != null && r[o + 2] !== "" && isFinite(+r[o + 2]) ? +r[o + 2]*k : null;
    if(!isFinite(x) || !isFinite(y)) return; const old = DPT.list.find(d=>d.id === id); const v = {id, x: x*k + O[0], y: y*k + O[1], z, one: true}; if(old) Object.assign(old, v); else DPT.list.push(v); n++; });
  dpSave(); draw(); return n;
}
