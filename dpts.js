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
function dpUnpack(o){ DPT.list = o && Array.isArray(o.list) ? o.list : []; if(o && +o.R > 0) DPT.R = +o.R; DPT.org = o && o.org === "org" ? "org" : "dwg"; DPM.v = 0; }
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
  const S = pts.filter(p=>p.E != null && !p.ctrOf && !p._ctrIn && !p.tl).map(p=>({p, q: dpQ(p)}));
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
function dpDraw2D(){
  if(!DPT.list.length) return;
  const nn = typeof plNoNames === "function" && plNoNames(), R = (+DPT.R || 150)/1000*view.s;
  ctx.save(); ctx.strokeStyle = "#0e7490"; ctx.fillStyle = "#0e7490"; ctx.lineWidth = 1.6; ctx.font = "bold 12px " + css("--sans");
  const used = dpUsed();
  DPT.list.forEach(d=>{ const [x, y] = toPx(d.x, d.y);
    if(used.has(String(d.id))){ ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x - 5, y + 5); ctx.lineTo(x + 5, y - 5); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1.6; return; }
    ctx.setLineDash([3, 3]); ctx.globalAlpha = 0.45; if(R > 6){ ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI*2); ctx.stroke(); } ctx.globalAlpha = 1; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x - 7, y + 7); ctx.lineTo(x + 7, y - 7); ctx.stroke();
    ctx.beginPath(); ctx.rect(x - 3, y - 3, 6, 6); ctx.stroke();
    if(!nn) ctx.fillText(d.id + (d.z != null && d.z !== "" ? ` (Z ${(+d.z).toFixed(3)})` : ""), x + 9, y - 8); });
  ctx.restore();
}
function dpDraw3D(c, pr, z0){ if(!DPT.list.length) return; c.strokeStyle = "#0e7490"; c.lineWidth = 1.6; c.setLineDash([]);
  DPT.list.forEach(d=>{ const z = d.z != null && d.z !== "" && isFinite(+d.z) ? +d.z : z0, [x, y] = pr(d.x, d.y, z); c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x - 6, y + 6); c.lineTo(x + 6, y - 6); c.stroke(); }); }
function dpReportSVG(X, Y){ if(!DPT.list.length) return ""; let s = ""; const used = dpUsed();
  DPT.list.forEach(d=>{ if(used.has(String(d.id))) return; const x = +X(d.x), y = +Y(d.y); s += `<path d="M${x - 1.2} ${y - 1.2}L${x + 1.2} ${y + 1.2}M${x - 1.2} ${y + 1.2}L${x + 1.2} ${y - 1.2}" fill="none" stroke="#0e7490" stroke-width="0.3"/><text x="${x + 1.6}" y="${y - 1.2}" font-size="2.4" fill="#0e7490" font-family="Arial">${esc(d.id)}</text>`; });
  return s; }

// ---- trang quản lý ----
const dpF = v=>(v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(0);
function dpResTxt(d){ const p = dpShot(d); if(!p) return d.pid != null ? `⚠ Không còn điểm bắn ${esc(d.pid)}` : `Chưa có điểm bắn trong ${DPT.R} mm`;
  const v = deviation(p); if(!v || v.dpt !== d.id) return `Điểm bắn ${esc(p.id)}`; const t = +DEVSET.tol || 0, c = (n, x, na)=>na || x == null ? `Δ${n} —` : `Δ${n} <b class="${Math.abs(Math.round(x*1000)) > t ? "bad" : ""}">${dpF(Math.round(x*1000))}</b>`;
  return `${d.pid != null ? "🔗" : "↔"} Điểm bắn <u>${esc(p.id)}</u>: ${c("X", v.dx, /x/.test(v.na || ""))} · ${c("Y", v.dy, /y/.test(v.na || ""))} · ${c("Z", v.dh)} mm`; }
function dpPage(){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  const O = dpOff(), rows = DPT.list.map((d, i)=>`<tr><td><input data-i="${i}" data-f="id" type="text" maxlength="16" value="${esc(d.id)}"></td><td><input data-i="${i}" data-f="x" type="number" step="0.001" placeholder="—" value="${d.nx ? "" : (d.x - O[0]).toFixed(3)}"></td><td><input data-i="${i}" data-f="y" type="number" step="0.001" placeholder="—" value="${d.ny ? "" : (d.y - O[1]).toFixed(3)}"></td><td><input data-i="${i}" data-f="z" type="number" step="0.001" placeholder="—" value="${dpZ(d) == null ? "" : (+d.z).toFixed(3)}"></td><td><button type="button" data-del="${i}" aria-label="Xoá">✕</button></td></tr><tr><td colspan="5" class="dpr" data-res="${i}">${dpResTxt(d)}</td></tr>`).join("");
  const html = `<div class="plset">
    <div class="plbt"><button type="button" id="dpShotB" class="primary">＋ Từ điểm đã bắn</button><button type="button" id="dpType">＋ Nhập X / Y / Z</button><button type="button" id="dpTap">＋ Chạm trên bản vẽ</button><button type="button" id="dpFile">Nạp file (CSV / TXT / Excel)</button></div>
    <div class="plrow"><label>Tìm điểm bắn trong (mm)<input id="dpR" type="number" inputmode="decimal" step="10" min="5" value="${DPT.R}"></label><label>X, Y nhập tính từ<select id="dpOrg"><option value="org"${DPT.org === "org" ? " selected" : ""}>Gốc (0,0)</option><option value="dwg"${DPT.org === "org" ? "" : " selected"}>Bản vẽ</option></select></label></div>
    ${DPT.list.length ? `<table class="plt dpt"><thead><tr><th>Tên</th><th>X TK (m)</th><th>Y TK (m)</th><th>Z TK (m)</th><th></th></tr></thead><tbody id="dpRows">${rows}</tbody></table><div class="plbt"><button type="button" id="dpClr" class="bad">Xoá tất cả (${DPT.list.length})</button></div>` : `<p class="plinf">Chưa có điểm thiết kế.</p>`}
    <div class="plinf">Chỉ điểm bắn được ghép ở trên mới so với toạ độ thiết kế; các điểm khác vẫn so với trục như cũ. 🔗 = anh đã chọn điểm bắn, ↔ = app lấy điểm bắn gần nhất. Lệch = điểm bắn − thiết kế. Ô để trống = phương đó tính như cũ. Z tính từ cao độ chuẩn (K1 = 0): cao hơn là dương, thấp hơn là âm.</div>
    <input type="file" id="dpFileIn" accept=".csv,.txt,.xlsx,.dat" hidden></div>`;
  ctrDlg("Điểm thiết kế", html, ()=>{ const r = +$("dpR").value; if(r > 0) DPT.R = r; dpSave(); renderTable(); draw(); }, "Xong");
  setTimeout(()=>{ try{ document.activeElement && document.activeElement.blur(); }catch(e){} }, 60);   // không bật bàn phím ngay
  const upd = ()=>{ draw(); document.querySelectorAll("#dpRows [data-res]").forEach(c=>{ const d = DPT.list[+c.dataset.res]; if(d) c.innerHTML = dpResTxt(d); }); };
  $("dpOrg").onchange = ()=>{ DPT.org = $("dpOrg").value; dpSave(); dpPage(); };
  $("dpR").onchange = ()=>{ const r = +$("dpR").value; if(r > 0){ DPT.R = r; dpSave(); upd(); } };
  const T = $("dpRows"); if(T){ T.querySelectorAll("input").forEach(inp=>inp.onchange = ()=>{ const d = DPT.list[+inp.dataset.i], f = inp.dataset.f, v = inp.value.trim(), o = dpOff(); if(!d) return;
      if(f === "id"){ if(v) d.id = v; } else if(f === "z") d.z = v === "" ? null : +v;
      else { if(v === "" && d.pid == null){ toast("Bỏ trống X / Y chỉ dùng được khi điểm gắn với 1 điểm bắn", 2600); inp.value = (d[f] - o[f === "x" ? 0 : 1]).toFixed(3); return; } if(v === "") d["n" + f] = true; else { delete d["n" + f]; d[f] = +v + o[f === "x" ? 0 : 1]; } }
      dpSave(); upd(); });
    T.querySelectorAll("[data-del]").forEach(b=>b.onclick = ()=>{ DPT.list.splice(+b.dataset.del, 1); dpSave(); draw(); dpPage(); }); }
  if($("dpClr")) $("dpClr").onclick = ()=>{ DPT.list = []; dpSave(); draw(); dpPage(); toast("Đã xoá tất cả điểm thiết kế – ↶ để khôi phục", 2200); };
  $("dpTap").onclick = ()=>{ $("ctrDlg").hidden = true; dpTapAdd(); };
  $("dpType").onclick = ()=>dpEdit(null, dpPage);
  $("dpShotB").onclick = ()=>{ $("ctrDlg").hidden = true; dpShotAdd(); };
  $("dpFile").onclick = ()=>$("dpFileIn").click();
  $("dpFileIn").onchange = async e=>{ const f = e.target.files[0]; if(!f) return;
    try{ const text = /\.xlsx$/i.test(f.name) ? await xlsxToCsv(await f.arrayBuffer()) : await f.text(); dpFirst(); const n = dpImport(text); toast(`Đã nạp ${n} điểm thiết kế từ ${f.name}`, 2500); dpPage(); }
    catch(err){ alertBox("Không đọc được file: " + err.message); } };
}
// điểm thiết kế ĐẦU TIÊN anh nhập → X / Y tính từ gốc trên màn hình
function dpFirst(){ if(DPT.list.length) return; if(CAL.T) DPT.org = "org"; }
// chạm liên tục để thêm điểm (bắt giao trục / node / điểm đo), Esc để dừng
function dpTapAdd(){
  startPick((x, y)=>{ endPick(); dpFirst(); dpEdit({id: dpNextId(), x, y, z: null}, ()=>dpTapAdd()); }, "Điểm thiết kế: chạm vị trí (tự bắt giao trục, node, đầu ống…). Esc để dừng.");
}
// chọn 1 điểm đã bắn → nhập toạ độ thiết kế của nó
function dpShotAdd(){
  if(!pts.length){ toast("Chưa có điểm bắn nào", 1800); return; } const n = pts.length;
  startPick((x, y)=>{ endPick(); if(pickRaw) [x, y] = toWorld(pickRaw[0], pickRaw[1]); let b = null, bd = Infinity; pts.forEach(p=>{ if(p.tl || (typeof flVisible === "function" && !flVisible(p))) return; const q = disp(p), h = Math.hypot(q.x - x, q.y - y); if(h < bd){ bd = h; b = p; } });
    if(!b || bd*view.s > 45){ toast("Chạm gần một điểm bắn", 1800); dpShotAdd(); return; } dpForShot(b); }, `Điểm thiết kế: chạm vào ĐIỂM BẮN cần nhập toạ độ thiết kế (${n} điểm). Esc để dừng.`); }
function dpForShot(p){ dpFirst(); const old = DPT.list.find(d=>d.pid === p.id) || dpMatch().get(p.id); dpEdit(old || {id: dpNextId(), x: null, y: null, z: null, pid: p.id}, dpPage, p); }
function dpEdit(d, then, shot){
  if(!d) dpFirst(); const nw = !d || !DPT.list.includes(d), O = dpOff(); d = d || {id: dpNextId(), x: O[0], y: O[1], z: null}; const p = shot || (d.pid != null ? pts.find(a=>a.id === d.pid) : null), Q = p ? dpQ(p) : null;
  const val = (k, i)=>d[k] == null || d["n" + k] ? "" : (d[k] - O[i]).toFixed(3), ph = v=>v == null ? "—" : "đo " + v.toFixed(3);
  ctrDlg(nw ? (p ? `Toạ độ thiết kế cho điểm ${p.id}` : "Thêm điểm thiết kế") : "Sửa điểm thiết kế", `<div class="plset">${p ? `<div class="plinf">Điểm bắn <b>${esc(p.id)}</b>: X ${(Q.x - O[0]).toFixed(3)} · Y ${(Q.y - O[1]).toFixed(3)}${Q.z != null ? " · Z " + Q.z.toFixed(3) : ""} (m)</div>` : ""}
    <div class="plrow"><label>X thiết kế (m)<input id="dpX" type="number" step="0.001" placeholder="${p ? ph(Q.x - O[0]) : ""}" value="${val("x", 0)}"></label><label>Y thiết kế (m)<input id="dpY" type="number" step="0.001" placeholder="${p ? ph(Q.y - O[1]) : ""}" value="${val("y", 1)}"></label></div>
    <div class="plrow"><label>Z thiết kế (m)<input id="dpZ" type="number" step="0.001" placeholder="${p && Q.z != null ? ph(Q.z) : "trống = như cũ"}" value="${dpZ(d) == null ? "" : d.z}"></label><label>Tên<input id="dpI" type="text" maxlength="16" value="${esc(d.id)}"></label></div>
    ${p ? `<div class="dpv"><div>ΔX (mm)<b id="dpvX">—</b></div><div>ΔY (mm)<b id="dpvY">—</b></div><div>ΔZ (mm)<b id="dpvZ">—</b></div></div>` : ""}
    <div class="plinf">X, Y tính từ ${DPT.org === "org" ? "gốc (0,0) trên màn hình" : "gốc toạ độ bản vẽ"}. Z tính từ cao độ chuẩn (K1 = 0).${p ? " Ô để trống thì phương đó vẫn tính như cũ." : ""}</div></div>`,
    ()=>{ const g = id=>$(id).value.trim(), num = id=>g(id) === "" ? null : +g(id), X = num("dpX"), Y = num("dpY"), Z = num("dpZ");
      if(!p && (X == null || Y == null)){ toast("Nhập đủ X và Y thiết kế", 2000); setTimeout(()=>dpEdit(d, then, shot), 60); return; } if(p && X == null && Y == null && Z == null){ toast("Chưa nhập toạ độ thiết kế nào", 2000); if(then) setTimeout(then, 60); return; }
      const o = {id: g("dpI") || dpNextId(), x: X == null ? Q.x : X + O[0], y: Y == null ? Q.y : Y + O[1], z: Z}; delete d.nx; delete d.ny; if(X == null) o.nx = true; if(Y == null) o.ny = true; if(p) o.pid = p.id; else o.one = true;
      Object.assign(d, o); if(nw) DPT.list.push(d); dpSave(); renderTable(); draw(); if(p) showLast(p); toast(`Đã ${nw ? "thêm" : "lưu"} điểm thiết kế ${o.id}`, 1600); if(then) setTimeout(then, 60); }, nw ? "Thêm" : "Lưu");
  if(p){ const T = +DEVSET.tol || 0, pv = ()=>[["dpX", "dpvX", Q.x - O[0]], ["dpY", "dpvY", Q.y - O[1]], ["dpZ", "dpvZ", Q.z]].forEach(([i, o, m])=>{ const s = $(i).value.trim(), b = $(o); if(s === "" || m == null){ b.textContent = m == null ? "—" : "như cũ"; b.className = ""; return; } const v = Math.round((m - +s)*1000); b.textContent = dpF(v); b.className = Math.abs(v) > T ? "bad" : ""; });
    ["dpX", "dpY", "dpZ"].forEach(i=>$(i).addEventListener("input", pv)); pv(); }
}
// nạp file bảng: Tên, X, Y, Z (có / không có dòng tiêu đề; ngăn bằng , ; tab hoặc khoảng trắng; m hoặc mm tự nhận)
function dpImport(text){
  const rows = text.split(/\r?\n/).map(l=>typeof tabSplit === "function" ? tabSplit(l) : l.trim().split(/[,;\t\s]+/)).filter(Boolean);
  const O = dpOff(); let n = 0; const data = rows.filter(r=>r.length >= 3 && isFinite(+r[r.length >= 4 ? 1 : 0]));
  const nums = data.map(r=>r.length >= 4 ? [+r[1], +r[2]] : [+r[0], +r[1]]), mm = nums.length && nums.every(v=>Number.isInteger(v[0]) && Number.isInteger(v[1])) && nums.some(v=>Math.abs(v[0]) > 1000 || Math.abs(v[1]) > 1000), k = mm ? 0.001 : 1;
  data.forEach(r=>{ const hasId = r.length >= 4 || isNaN(+r[0]); const id = hasId ? String(r[0]) : dpNextId(), o = hasId ? 1 : 0, x = +r[o], y = +r[o + 1], z = r[o + 2] != null && r[o + 2] !== "" && isFinite(+r[o + 2]) ? +r[o + 2]*k : null;
    if(!isFinite(x) || !isFinite(y)) return; const old = DPT.list.find(d=>d.id === id); const v = {id, x: x*k + O[0], y: y*k + O[1], z, one: true}; if(old) Object.assign(old, v); else DPT.list.push(v); n++; });
  dpSave(); draw(); return n;
}
