"use strict";
/* =====================================================================
   Giao hội nghịch: đặt máy tự do, bắn ≥ 3 mốc đã có toạ độ trong lưới mới
   → toạ độ trạm, góc định hướng, cao độ theo lưới mới. Mốc sai số lớn vẫn
   hiện độ lệch, không tự loại (người dùng tự bỏ tích nếu muốn).
   ===================================================================== */
const RES = { marks:[], armed:null, auto:true, last:null };

function resSave(){ try{ localStorage.setItem("ts16_res", JSON.stringify({marks:RES.marks, auto:RES.auto})); }catch(e){} }
function resLoad(){ try{ const r = JSON.parse(localStorage.getItem("ts16_res")||"null"); if(r){ RES.marks = r.marks || []; RES.auto = r.auto !== false; } }catch(e){} }
function resMsg(t, err){ const m = $("resMsg"); m.textContent = t; m.classList.toggle("err", !!err); }

/* ---------- Nhập mốc ---------- */
function resAdd(name, X, Y, H){
  name = String(name || "").trim() || ("M" + (RES.marks.length + 1));
  if(!isFinite(X) || !isFinite(Y)){ resMsg("Toạ độ X, Y của mốc không hợp lệ.", true); return false; }
  const ex = RES.marks.find(m=>m.name === name);
  if(ex){ ex.X = X; ex.Y = Y; ex.H = isFinite(H) ? H : null; }
  else RES.marks.push({name, X, Y, H: isFinite(H) ? H : null, use:true, shot:null});
  return true;
}
function resImportText(text, fname){
  let n = 0;
  text.split(/\r?\n/).forEach(line=>{
    const t = line.trim(); if(!t) return;
    if(/^\*?\d{2}[0-9.]{4}[+-]/.test(t)){                 // GSI-8 / GSI-16
      const r = parseGSI(t); if(r && r["81"] != null && r["82"] != null && resAdd(r.id, r["81"], r["82"], r["83"])) n++;
      return;
    }
    const f = t.split(/[,;\t ]+/);                        // CSV / TXT: Tên, X, Y, H
    if(f.length >= 3 && isFinite(+f[1]) && isFinite(+f[2]) && resAdd(f[0], +f[1], +f[2], f[3] != null ? +f[3] : NaN)) n++;
  });
  resSave(); resRender();
  resMsg(n ? `Đã nạp ${n} mốc từ ${fname}.` : `Không tìm thấy toạ độ mốc trong ${fname} (cần WI 11 + 81/82/83, hoặc dòng Tên,X,Y,H).`, !n);
}

/* ---------- Gán phát bắn ---------- */
function resArm(i){
  RES.armed = i;
  const m = RES.marks[i];
  resMsg(`Đang chờ bắn mốc ${m.name}: ngắm gương vào ${m.name} rồi bấm ALL trên máy` + (bridge && state === "on" ? ` (hoặc "Đo từ app").` : "."));
  resRender();
}
function resOnPoint(p){
  if(RES.armed == null || $("resPanel").hidden) return false;
  const m = RES.marks[RES.armed]; if(!m) { RES.armed = null; return false; }
  m.shot = {id:p.id, E:p.E, N:p.N, H:p.H, pol:p.pol || null};
  p.ctrl = m.name; save();
  log(`  Gán phát ${p.id} cho mốc ${m.name}`);
  RES.armed = null;
  if(RES.auto){ const j = RES.marks.findIndex(k=>k.use && !k.shot); if(j >= 0) RES.armed = j; }
  resSave(); resSolve();
  if(RES.armed != null) resMsg($("resMsg").textContent + ` · Tiếp: bắn mốc ${RES.marks[RES.armed].name}.`);
  return true;
}

/* ---------- Tính giao hội ---------- */
function resSolve(){
  const shot = RES.marks.filter(m=>m.shot), used = shot.filter(m=>m.use);
  RES.last = null;
  if(used.length < 3){ resRender(); resMsg(`Đã bắn ${used.length}/3 mốc tối thiểu. Cần ít nhất 3 mốc để tính và kiểm tra.`); return; }
  const pairs = used.map(m=>({E:m.shot.E, N:m.shot.N, X:m.X, Y:m.Y}));
  const r = solveHelmert(pairs, true);
  if(!r){ resMsg("Các mốc trùng nhau – không tính được.", true); return; }
  const T = r.T;
  const zs = used.filter(m=>m.H != null && m.shot.H != null).map(m=>m.shot.H - m.H);
  const z0 = zs.length ? zs.reduce((a,b)=>a+b,0)/zs.length : 0;
  // độ lệch từng mốc (kể cả mốc đã bỏ tích, để vẫn thấy)
  shot.forEach(m=>{
    const x = T.a*m.shot.E - T.b*m.shot.N + T.c, y = T.b*m.shot.E + T.a*m.shot.N + T.d;
    m.dx = (x - m.X)*1000; m.dy = (y - m.Y)*1000;
    m.dz = (m.H != null && m.shot.H != null) ? ((m.shot.H - z0) - m.H)*1000 : null;
  });
  const rmsXY = Math.sqrt(used.reduce((s,m)=>s + m.dx*m.dx + m.dy*m.dy, 0)/used.length);
  const zz = used.filter(m=>m.dz != null), rmsZ = zz.length ? Math.sqrt(zz.reduce((s,m)=>s + m.dz*m.dz, 0)/zz.length) : null;
  // toạ độ trạm theo hệ máy: từ Hz/V/SD nếu máy gửi, không thì lấy ô Trạm máy bắn
  let stI = null;
  const pol = used.filter(m=>m.shot.pol && m.shot.pol.sd);
  if(pol.length){
    const e = pol.map(m=>{ const q = m.shot.pol, hd = q.sd*Math.sin(q.v); return [m.shot.E - hd*Math.sin(q.hz), m.shot.N - hd*Math.cos(q.hz), m.shot.H != null ? m.shot.H - q.sd*Math.cos(q.v) + (q.ht||0) : null]; });
    const hs = e.filter(v=>v[2] != null);
    stI = {E: e.reduce((s,v)=>s+v[0],0)/e.length, N: e.reduce((s,v)=>s+v[1],0)/e.length, Hax: hs.length ? hs.reduce((s,v)=>s+v[2],0)/hs.length : null, src:"Hz/V/SD"};
  } else stI = {E:+$("stE").value||0, N:+$("stN").value||0, Hax:(+$("stH").value||0) + (+$("hi").value||0), src:"ô Trạm máy bắn"};
  const st = {X: T.a*stI.E - T.b*stI.N + T.c, Y: T.b*stI.E + T.a*stI.N + T.d, Z: stI.Hax != null ? stI.Hax - z0 : null};
  let az = Math.atan2(-T.b, T.a); if(az < 0) az += 2*Math.PI;          // hướng Bắc máy trong lưới mới
  RES.last = {T, z0, rmsXY, rmsZ, st, stI, az, n:used.length};
  resApply();
  resRender();
}
function resApply(){
  const L = RES.last; if(!L) return;
  CAL.T = Object.assign({}, L.T, {z0:L.z0, resect:{n:L.n, rmsXY:L.rmsXY, rmsZ:L.rmsZ}});
  CAL.pairs = []; CAL.res = null; CAL.capturing = false;
  if(L.stI.src === "Hz/V/SD"){ $("stE").value = L.stI.E.toFixed(4); $("stN").value = L.stI.N.toFixed(4); }
  DEVVER++; calSave(); updateMenu(); renderTable(); fit();
  if(pts.length) showLast(pts[pts.length-1]);
  const tol = +DEVSET.tol || 10, bad = RES.marks.filter(m=>m.shot && m.use && Math.hypot(m.dx, m.dy) > tol).map(m=>m.name);
  resMsg(`Đã giao hội ${L.n} mốc · RMS mặt bằng ${L.rmsXY.toFixed(1)} mm` + (L.rmsZ != null ? ` · RMS cao độ ${L.rmsZ.toFixed(1)} mm` : "") +
         (bad.length ? ` · Mốc lệch lớn (> ${tol} mm): ${bad.join(", ")} – vẫn giữ trong tính toán, bỏ tích nếu muốn loại.` : ""), bad.length > 0);
  log(`Giao hội nghịch ${L.n} mốc: trạm X ${L.st.X.toFixed(3)} Y ${L.st.Y.toFixed(3)}` + (L.st.Z != null ? ` Z ${L.st.Z.toFixed(3)}` : "") + ` · RMS ${L.rmsXY.toFixed(1)} mm`);
}

/* ---------- Giao diện ---------- */
function resRender(){
  const tol = +DEVSET.tol || 10, f = v => v == null || !isFinite(v) ? "—" : (v>=0?"+":"") + v.toFixed(1);
  $("resRows").innerHTML = RES.marks.map((m,i)=>{
    const big = m.shot && m.dx != null && Math.hypot(m.dx, m.dy) > tol;
    return `<tr class="${RES.armed === i ? "arm" : ""}">
      <td><input type="checkbox" data-u="${i}" ${m.use ? "checked" : ""} title="Dùng mốc này để tính"></td>
      <td class="l"><b>${esc(m.name)}</b></td><td>${m.X.toFixed(3)}</td><td>${m.Y.toFixed(3)}</td><td>${m.H == null ? "—" : m.H.toFixed(3)}</td>
      <td class="l">${m.shot ? esc(m.shot.id) : (RES.armed === i ? "<i>đang chờ…</i>" : "—")}</td>
      <td class="${big?"bad":""}">${m.shot ? f(m.dx) : ""}</td><td class="${big?"bad":""}">${m.shot ? f(m.dy) : ""}</td><td>${m.shot ? f(m.dz) : ""}</td>
      <td class="act"><button data-b="${i}" class="${RES.armed === i ? "primary" : ""}">${m.shot ? "Bắn lại" : "Bắn"}</button><button data-x="${i}" title="Xoá mốc" class="fx">×</button></td></tr>`;
  }).join("") || `<tr><td colspan="10" class="l mut">Chưa có mốc. Nhập tay ở trên hoặc nạp file GSI.</td></tr>`;
  const L = RES.last, dms2 = r => dms(r).replace("-","");
  $("resOut").innerHTML = L ? `<div><span>Trạm X</span><b>${L.st.X.toFixed(3)}</b></div><div><span>Trạm Y</span><b>${L.st.Y.toFixed(3)}</b></div>
    <div><span>Cao độ trục máy</span><b>${L.st.Z == null ? "—" : L.st.Z.toFixed(3)}</b></div><div><span>Bắc máy → lưới</span><b>${dms2(L.az)}</b></div>
    <div><span>RMS mặt bằng</span><b>${L.rmsXY.toFixed(1)} mm</b></div><div><span>RMS cao độ</span><b>${L.rmsZ == null ? "—" : L.rmsZ.toFixed(1) + " mm"}</b></div>
    <div class="wide"><span>Toạ độ trạm hệ máy lấy từ</span><b>${L.stI.src}</b></div>` : `<div class="wide mut">Kết quả hiện khi đã bắn đủ 3 mốc.</div>`;
  $("resAuto").checked = RES.auto;
}
function resInit(){
  resLoad();
  $("btnResPanel").onclick = ()=>{ $("resPanel").hidden = false; closeMenu(); resRender(); if(!RES.marks.length) resMsg("Nhập mốc (tay hoặc file GSI), rồi bấm \"Bắn\" ở mốc cần đo."); };
  $("btnResAdd").onclick = ()=>{ if(resAdd($("resName").value, +$("resX").value, +$("resY").value, $("resH").value === "" ? NaN : +$("resH").value)){
      $("resName").value = ""; $("resX").value = ""; $("resY").value = ""; $("resH").value = ""; resSave(); resRender(); $("resName").focus(); } };
  ["resName","resX","resY","resH"].forEach(id=>$(id).addEventListener("keydown", e=>{ if(e.key === "Enter") $("btnResAdd").click(); }));
  $("btnResFile").onclick = async ()=>{
    if(bridge && bridge.openText){ const r = await bridge.openText([{name:"Toạ độ mốc", extensions:["gsi","txt","csv"]}]); if(r) resImportText(r.text, r.name); return; }
    $("resFile").click();
  };
  $("resFile").onchange = async ()=>{ const f = $("resFile").files[0]; if(!f) return; resImportText(await f.text(), f.name); $("resFile").value = ""; };
  $("resRows").addEventListener("click", e=>{
    const b = e.target.closest("button"); if(!b) return;
    if(b.dataset.b != null){ const i = +b.dataset.b; if(RES.armed === i){ RES.armed = null; resMsg("Đã huỷ chờ bắn."); resRender(); } else resArm(i); }
    if(b.dataset.x != null){ const i = +b.dataset.x; RES.marks.splice(i,1); if(RES.armed === i) RES.armed = null; resSave(); resSolve(); }
  });
  $("resRows").addEventListener("change", e=>{ const c = e.target.closest("input[data-u]"); if(!c) return; RES.marks[+c.dataset.u].use = c.checked; resSave(); resSolve(); });
  $("resAuto").onchange = ()=>{ RES.auto = $("resAuto").checked; resSave(); };
  $("btnResReset").onclick = ()=>{ RES.marks.forEach(m=>{ m.shot = null; m.dx = m.dy = m.dz = null; }); RES.armed = null; RES.last = null; resSave(); resRender(); resMsg("Đã xoá các phát bắn mốc. Bấm \"Bắn\" để đo lại từ đầu."); };
  $("btnResClear").onclick = ()=>{ RES.marks = []; RES.armed = null; RES.last = null; resSave(); resRender(); resMsg("Đã xoá danh sách mốc."); };
  $("btnResStart").onclick = ()=>{ const j = RES.marks.findIndex(k=>k.use && !k.shot); if(j >= 0) resArm(j); else if(RES.marks.length) resArm(0); else resMsg("Chưa có mốc nào.", true); };
  $("resPanel").addEventListener("fclose", ()=>{ RES.armed = null; });
  resRender();
}
