/* ---------- Điểm thiết kế (Bản vẽ › Điểm thiết kế) ----------
   Tạo bằng cách chạm trên bản vẽ, nhập X / Y / Z, hoặc nạp file (CSV / TXT / Excel: Tên, X, Y, Z).
   Điểm bắn nằm trong VÙNG QUÉT (bán kính, mặc định 150 mm) của 1 điểm thiết kế → ΔX, ΔY, ΔZ tính so với điểm đó,
   ưu tiên hơn giao trục / ống / đường tâm. Z thiết kế cùng hệ cao độ với "Cao độ TK" (so với cao độ chuẩn định vị); trống Z → theo Cao độ TK.
   Lưu trong máy (ts16_dpt) và trong job; hoàn tác được. */
const DPT = { list: [], R: 150 };
try{ const o = JSON.parse(localStorage.getItem("ts16_dpt") || "null"); if(o){ if(Array.isArray(o.list)) DPT.list = o.list; if(+o.R > 0) DPT.R = +o.R; } }catch(e){}
function dpSave(){ try{ localStorage.setItem("ts16_dpt", JSON.stringify({list: DPT.list, R: DPT.R})); }catch(e){} if(typeof DEVVER !== "undefined") DEVVER++; try{ undoMark(); }catch(e){} }
function dpSnapPts(){ const o = []; DPT.list.forEach(d=>o.push(d.x, d.y)); return o; }
function dpNextId(){ let n = DPT.list.length + 1, id; do{ id = "TK" + n++; }while(DPT.list.some(d=>d.id === id)); return id; }

// độ lệch so với điểm thiết kế gần nhất trong vùng quét
function dpDev(p, q){
  if(!DPT.list.length) return null;
  const R = Math.max(1, +DPT.R || 150)/1000; let best = null;
  DPT.list.forEach(d=>{ const dd = Math.hypot(q.x - d.x, q.y - d.y); if(dd <= R && (!best || dd < best.dd)) best = {d, dd}; });
  if(!best) return null;
  const d = best.d, tl = +DEVSET.tol || 0, over = v=>v != null && Math.round(Math.abs(v)*1000) > tl;
  let dh = null; if(p.H != null){ const Hz = p.H - zBase();
    if(d.z != null && d.z !== "" && isFinite(+d.z)) dh = Hz - (+d.z);
    else { let htk = DEVSET.htk === "" || DEVSET.htk == null ? null : +DEVSET.htk;
      if(htk == null && typeof frameLevels === "function"){ const FL = frameLevels(); if(FL && FL.length) htk = FL.reduce((a, b)=>Math.abs(b - Hz) < Math.abs(a - Hz) ? b : a); }
      if(htk == null && CAL.T && CAL.T.z0 != null) htk = 0; if(htk != null && isFinite(htk)) dh = Hz - htk; } }
  const dev = {type: "điểm TK " + d.id, tx: d.x, ty: d.y, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null, dx: q.x - d.x, dy: q.y - d.y, d: best.dd, dh, dpt: d.id};
  dev.ox = tolPos() && over(dev.dx); dev.oy = tolPos() && over(dev.dy); dev.oz = tolZ() && over(dev.dh); dev.ok = !dev.ox && !dev.oy && !dev.oz;
  return dev;
}

// ---- vẽ ----
// 1.57.6: điểm TK đã có điểm đo khớp → không vẽ tên / vòng bán kính (đỡ rối, độ lệch đã hiện ở điểm đo)
function dpUsed(){ const S = new Set(); if(!DPT.list.length) return S;
  pts.forEach(p=>{ try{ const dv = deviation(p), m = dv && /điểm TK (\S+)/.exec(dv.type || ""); if(m) S.add(m[1]); }catch(e){} }); return S; }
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
function dpPage(){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  const rows = DPT.list.map((d, i)=>`<tr><td><input data-i="${i}" data-f="id" type="text" maxlength="16" value="${esc(d.id)}"></td><td><input data-i="${i}" data-f="x" type="number" step="0.001" value="${(+d.x).toFixed(3)}"></td><td><input data-i="${i}" data-f="y" type="number" step="0.001" value="${(+d.y).toFixed(3)}"></td><td><input data-i="${i}" data-f="z" type="number" step="0.001" placeholder="—" value="${d.z == null || d.z === "" ? "" : (+d.z).toFixed(3)}"></td><td><button type="button" data-del="${i}" aria-label="Xoá ${esc(d.id)}">✕</button></td></tr>`).join("");
  const html = `<div class="plset">
    <div class="plrow"><label>Vùng quét – bán kính (mm)<input id="dpR" type="number" inputmode="decimal" step="10" min="5" value="${DPT.R}"></label></div>
    <div class="plbt"><button type="button" id="dpTap">＋ Chạm trên bản vẽ</button><button type="button" id="dpType">＋ Nhập X / Y / Z</button><button type="button" id="dpFile">Nạp file (CSV / TXT / Excel)</button></div>
    ${DPT.list.length ? `<table class="plt dpt"><thead><tr><th>Tên</th><th>X (m)</th><th>Y (m)</th><th>Z (m)</th><th></th></tr></thead><tbody id="dpRows">${rows}</tbody></table><div class="plbt"><button type="button" id="dpClr" class="bad">Xoá tất cả (${DPT.list.length})</button></div>` : `<p class="plinf">Chưa có điểm thiết kế.</p>`}
    <div class="plinf">Bắn trong vùng quét của điểm thiết kế → ΔX, ΔY, ΔZ so với điểm đó (ưu tiên hơn giao trục). X, Y theo hệ bản vẽ (sau định vị); Z so với cao độ chuẩn định vị, để trống thì theo Cao độ TK.</div>
    <input type="file" id="dpFileIn" accept=".csv,.txt,.xlsx,.dat" hidden></div>`;
  ctrDlg("Điểm thiết kế", html, ()=>{ const r = +$("dpR").value; if(r > 0) DPT.R = r; dpSave(); draw(); }, "Xong");
  setTimeout(()=>{ try{ document.activeElement && document.activeElement.blur(); }catch(e){} }, 60);   // không bật bàn phím ngay
  $("dpR").onchange = ()=>{ const r = +$("dpR").value; if(r > 0){ DPT.R = r; dpSave(); draw(); } };
  const T = $("dpRows"); if(T){ T.querySelectorAll("input").forEach(inp=>inp.onchange = ()=>{ const d = DPT.list[+inp.dataset.i], f = inp.dataset.f; if(!d) return;
      if(f === "id"){ const v = inp.value.trim(); if(v) d.id = v; } else if(f === "z"){ d.z = inp.value.trim() === "" ? null : +inp.value; } else d[f] = +inp.value || 0; dpSave(); draw(); });
    T.querySelectorAll("[data-del]").forEach(b=>b.onclick = ()=>{ DPT.list.splice(+b.dataset.del, 1); dpSave(); draw(); dpPage(); }); }
  if($("dpClr")) $("dpClr").onclick = ()=>{ DPT.list = []; dpSave(); draw(); dpPage(); toast("Đã xoá tất cả điểm thiết kế – ↶ để khôi phục", 2200); };
  $("dpTap").onclick = ()=>{ $("ctrDlg").hidden = true; dpTapAdd(); };
  $("dpType").onclick = ()=>dpEdit(null);
  $("dpFile").onclick = ()=>$("dpFileIn").click();
  $("dpFileIn").onchange = async e=>{ const f = e.target.files[0]; if(!f) return;
    try{ const text = /\.xlsx$/i.test(f.name) ? await xlsxToCsv(await f.arrayBuffer()) : await f.text(); const n = dpImport(text); toast(`Đã nạp ${n} điểm thiết kế từ ${f.name}`, 2500); dpPage(); }
    catch(err){ alertBox("Không đọc được file: " + err.message); } };
}
// chạm liên tục để thêm điểm (bắt giao trục / node / điểm đo), Esc để dừng
function dpTapAdd(){
  startPick((x, y)=>{ endPick(); dpEdit({id: dpNextId(), x, y, z: null}, ()=>dpTapAdd()); }, "Điểm thiết kế: chạm vị trí (tự bắt giao trục, node, đầu ống…). Esc để dừng.");
}
function dpEdit(d, then){
  const nw = !d || !DPT.list.includes(d); d = d || {id: dpNextId(), x: 0, y: 0, z: null};
  ctrDlg(nw ? "Thêm điểm thiết kế" : "Sửa điểm thiết kế", `<div class="plset"><div class="plrow"><label>Tên<input id="dpI" type="text" maxlength="16" value="${esc(d.id)}"></label><label>Z (m)<input id="dpZ" type="number" step="0.001" placeholder="trống = Cao độ TK" value="${d.z == null ? "" : d.z}"></label></div>
    <div class="plrow"><label>X (m)<input id="dpX" type="number" step="0.001" value="${(+d.x).toFixed(3)}"></label><label>Y (m)<input id="dpY" type="number" step="0.001" value="${(+d.y).toFixed(3)}"></label></div></div>`,
    ()=>{ const o = {id: $("dpI").value.trim() || dpNextId(), x: +$("dpX").value || 0, y: +$("dpY").value || 0, z: $("dpZ").value.trim() === "" ? null : +$("dpZ").value};
      if(nw) DPT.list.push(o); else Object.assign(d, o); dpSave(); draw(); toast(`Điểm thiết kế ${o.id}: X ${o.x.toFixed(3)} · Y ${o.y.toFixed(3)}${o.z != null ? " · Z " + o.z.toFixed(3) : ""}`, 2000); if(then) setTimeout(then, 60); }, nw ? "Thêm" : "Lưu");
}
// nạp file bảng: Tên, X, Y, Z (có / không có dòng tiêu đề; ngăn bằng , ; tab hoặc khoảng trắng; m hoặc mm tự nhận)
function dpImport(text){
  const rows = text.split(/\r?\n/).map(l=>typeof tabSplit === "function" ? tabSplit(l) : l.trim().split(/[,;\t\s]+/)).filter(Boolean);
  let n = 0; const data = rows.filter(r=>r.length >= 3 && isFinite(+r[r.length >= 4 ? 1 : 0]));
  const nums = data.map(r=>r.length >= 4 ? [+r[1], +r[2]] : [+r[0], +r[1]]), mm = nums.length && nums.every(v=>Number.isInteger(v[0]) && Number.isInteger(v[1])) && nums.some(v=>Math.abs(v[0]) > 1000 || Math.abs(v[1]) > 1000), k = mm ? 0.001 : 1;
  data.forEach(r=>{ const hasId = r.length >= 4 || isNaN(+r[0]); const id = hasId ? String(r[0]) : dpNextId(), o = hasId ? 1 : 0, x = +r[o], y = +r[o + 1], z = r[o + 2] != null && r[o + 2] !== "" && isFinite(+r[o + 2]) ? +r[o + 2]*k : null;
    if(!isFinite(x) || !isFinite(y)) return; const old = DPT.list.find(d=>d.id === id); const v = {id, x: x*k, y: y*k, z}; if(old) Object.assign(old, v); else DPT.list.push(v); n++; });
  dpSave(); draw(); return n;
}
