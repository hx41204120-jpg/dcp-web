"use strict";
/* =====================================================================
   Giả lập bắn – tạo phát bắn giả đi qua đúng đường xử lý như điểm từ máy
   Mỗi phát: điểm thiết kế + độ lệch đặt trước → (tuỳ chọn) gương ở mặt cấu kiện
   → đổi sang hệ máy giả lập → dòng GSI → handleLine(). Sau đó so độ lệch app tính
   với độ lệch đã đặt để kiểm thử.
   ===================================================================== */
const SIM = { rot:0, E0:0, N0:0, sx:null, sy:null, face:true, noise:0, rnd:5, pct:20, delay:500, polar:false, kdev:3,
              results:[], running:false, stop:false };

/* hệ bản vẽ → hệ máy giả lập */
function simToInst(x, y){
  // đã có hệ định vị (2P / 4P / giao hội…) → bắn theo đúng hệ đó: đổi ngược hệ bản vẽ → hệ máy bằng phép định vị hiện tại
  const T = CAL.T; if(T && isFinite(T.a) && isFinite(T.b)){ const D = T.a*T.a + T.b*T.b; if(D > 1e-12){ const u = x - T.c, v = y - T.d; return {E:(T.a*u + T.b*v)/D, N:(-T.b*u + T.a*v)/D}; } }
  const t = SIM.rot*Math.PI/180, c = Math.cos(t), s = Math.sin(t);
  return {E: +SIM.E0 + c*x - s*y, N: +SIM.N0 + s*x + c*y};
}
const sleep = ms => new Promise(r=>setTimeout(r, ms));
const rnd = (a,b) => a + Math.random()*(b-a);
const w16 = (wi, v, info="..06", f=10000) => `${wi}${info}${v<0?"-":"+"}${String(Math.round(Math.abs(v)*f)).padStart(16,"0")}`;

function simStation(){
  if(SIM.sx==null || SIM.sy==null){
    const ex = dwgExtents() || {x0:0,x1:10,y0:0,y1:10};
    SIM.sx = (ex.x0+ex.x1)/2; SIM.sy = ex.y0 - Math.max(10, (ex.y1-ex.y0)*0.6);
  }
  return {x:+SIM.sx, y:+SIM.sy};
}
function simApplyStation(){
  const S = simStation(), I = simToInst(S.x, S.y);
  $("stE").value = I.E.toFixed(4); $("stN").value = I.N.toFixed(4);
  ["stE","stN"].forEach(id=>$(id).dispatchEvent(new Event("change")));
  DEVVER++;
  $("simSx").value = rX(S.x).toFixed(3); $("simSy").value = rY(S.y).toFixed(3);
}

/* Một phát bắn. design = {x,y,h} (hệ bản vẽ, m); dev = {dx,dy,dh} (mm). Trả về kết quả kiểm thử. */
function simShot(design, dev, opts={}){
  const tx = design.x + dev.dx/1000, ty = design.y + dev.dy/1000;      // tâm thật
  const H = (design.h ?? 0) + dev.dh/1000;
  const m = opts.exact ? null : memSnapshot();
  let mx = tx, my = ty, shiftMm = 0;
  if(m && SIM.face){
    const S = simStation(); let ux = tx - S.x, uy = ty - S.y; const L = Math.hypot(ux,uy);
    if(L > 1e-6){ ux/=L; uy/=L; const sh = memShift(m, ux, uy); mx = tx - ux*sh; my = ty - uy*sh; shiftMm = sh*1000; }
  }
  const nz = opts.exact ? 0 : +SIM.noise/1000;
  if(nz){ mx += rnd(-nz,nz); my += rnd(-nz,nz); }
  const I = simToInst(mx, my);
  const id = String(opts.id || $("nextId").value || "1").slice(0,16);
  let line = `*110001+${id.padStart(16,"0")} ${w16("81",I.E)} ${w16("82",I.N)} ${w16("83",H)}`;
  if(SIM.polar){
    const SE = +$("stE").value||0, SN = +$("stN").value||0, SH = (+$("stH").value||0) + (+$("hi").value||0);
    const dE = I.E-SE, dN = I.N-SN, dZ = H-SH, HD = Math.hypot(dE,dN);
    let hz = Math.atan2(dE,dN); if(hz<0) hz += 2*Math.PI;
    const v = Math.atan2(HD, dZ), sd = Math.hypot(HD, dZ), g = r => r*200/Math.PI;
    line = `*110001+${id.padStart(16,"0")} ${w16("21",g(hz),".322",1e5)} ${w16("22",g(v),".322",1e5)} ${w16("31",sd)} ${w16("81",I.E)} ${w16("82",I.N)} ${w16("83",H)} 87..10+0000000000000000`;
  }
  const before = pts.length;
  // Bắn 2 lần (offset): lần 1 gương lệch theo Y (X đúng), lần 2 lệch theo X (Y đúng) → app ghép lại thành 1 điểm
  if(typeof TWO !== "undefined" && TWO.on && !CAL.capturing && !opts.exact){
    // 1.70.0: Auto / tâm cột – 2 lần theo thứ tự ngẫu nhiên
    if(TWO.md !== "xy"){ const k = twoK(), sg = ()=>Math.random() < 0.5 ? -1 : 1, nx = tx + (nz ? rnd(-nz, nz) : 0), ny = ty + (nz ? rnd(-nz, nz) : 0), hx = k ? (k.bw/2 + k.off)/1000 : 0.15, hy = k ? (k.bh/2 + k.off)/1000 : 0.15, h1 = H + rnd(-0.002, 0.002);
      const P = k ? [[nx + sg()*hx, ny + rnd(-0.25, 0.25)*k.bh/1000], [nx + rnd(-0.25, 0.25)*k.bw/1000, ny + sg()*hy]] : [[nx, ny + sg()*hy], [nx + sg()*hx, ny]]; if(Math.random() < 0.5) P.reverse();
      P.forEach((q, i)=>{ const I = simToInst(q[0], q[1]); handleLine(`*110001+${id.padStart(16,"0")} ${w16("81",I.E)} ${w16("82",I.N)} ${w16("83",i ? 2*H - h1 : h1)}`); });
    } else {
    const off = 0.08 + Math.random()*0.1, sgn = ()=>Math.random() < 0.5 ? -1 : 1;
    const I1 = simToInst(mx, my + sgn()*off), I2 = simToInst(mx + sgn()*off, my), H1 = H + rnd(-0.002, 0.002), H2 = 2*H - H1;
    handleLine(`*110001+${id.padStart(16,"0")} ${w16("81",I1.E)} ${w16("82",I1.N)} ${w16("83",H1)}`);
    line = `*110001+${id.padStart(16,"0")} ${w16("81",I2.E)} ${w16("82",I2.N)} ${w16("83",H2)}`;
    }
  }
  if(!(typeof TWO !== "undefined" && TWO.on && TWO.md !== "xy" && !CAL.capturing && !opts.exact)) handleLine(line);
  if(pts.length === before) return null;
  const p = pts[pts.length-1]; p.sim = true; save();
  const r = simEval({p, id:p.id, set:dev, design, shiftMm, mem:m, exact:!!opts.exact});
  SIM.results.unshift(r); if(SIM.results.length > 200) SIM.results.length = 200;
  simRender();
  return r;
}

// tính lại theo cài đặt hiện tại (đổi hướng dời, định vị… là thấy ngay)
function simEval(r){
  const dv = r.p ? deviation(r.p) : null;
  r.app = null;
  if(dv){
    r.app = {dx:dv.dx*1000, dy:dv.dy*1000, dh:dv.dh==null?null:dv.dh*1000};
    r.sameTarget = Math.hypot(dv.tx-r.design.x, dv.ty-r.design.y) < 0.005;
    r.diff = Math.hypot(r.app.dx-r.set.dx, r.app.dy-r.set.dy);
  }
  return r;
}
function simRandomDev(){
  const tol = +DEVSET.tol || 10;
  if(+SIM.rnd > 0 && Math.random()*100 < +SIM.pct){
    const mag = rnd(tol*1.3, tol*3), a = rnd(0, 2*Math.PI);
    return {dx:mag*Math.cos(a), dy:mag*Math.sin(a), dh:rnd(-tol, tol)};
  }
  const R = +SIM.rnd || 0;
  return {dx:rnd(-R,R), dy:rnd(-R,R), dh:rnd(-R,R)};
}
function designPoints(){
  // chỉ bắn giao điểm các đường tâm (center line) – không bắn tâm tròn, đỉnh hay đối tượng khác; bản vẽ không có đường tâm thì mới dùng tâm / đỉnh
  const c = (DWG.dvAxis && DWG.dvInts && DWG.dvInts.length) ? DWG.dvInts : (DWG.cents && DWG.cents.length) ? DWG.cents : DWG.verts, out = [];
  if(DWG.loaded) for(let i=0;i<c.length;i+=2) out.push({x:c[i], y:c[i+1]});
  // node hình thang / đầu & mối nối ống đã vẽ cũng là tâm thiết kế (bỏ trùng ≤ 1 mm)
  if(typeof plSnapPts === "function"){ const e = plSnapPts(); for(let i=0;i<e.length;i+=2){ const x = e[i], y = e[i+1]; if(!out.some(q=>Math.hypot(q.x - x, q.y - y) < 0.001)) out.push({x, y}); } }
  return out.sort((a,b)=> (a.y-b.y) || (a.x-b.x));
}
// khung K3D có nhiều tầng (DWG.levels): nhân danh sách điểm cho mọi tầng (bắn giả lập 3D)
// khung nhiều tầng: tầng dưới bắn danh sách đã bỏ mốc K (K bắn riêng ở tầng dưới), các tầng trên bắn ĐỦ mọi điểm (full) – trước đây sót các nút K ở tầng trên
function simLevels(list, full){ const L = frameLevels(); if(!L || L.length < 2) return list; return L.flatMap((z, i)=>(i && full ? full : list).map(p=>Object.assign({}, p, {h: z}))); }
function designH(){ const h = $("simH").value.trim(); return h !== "" ? +h : (DEVSET.htk !== "" ? +DEVSET.htk : 0); }

/* ---------- Kịch bản ---------- */
async function simRunAll(list, label){
  if(SIM.running) return;
  SIM.running = true; SIM.stop = false; simBusy(true);
  simMsg(`${label}: ${list.length} điểm…`);
  for(let i=0;i<list.length && !SIM.stop;i++){
    simShot({x:list[i].x, y:list[i].y, h: list[i].h != null ? list[i].h : designH()}, list[i].dev || simRandomDev(), {exact:list[i].exact});
    await sleep(+SIM.delay || 0);
  }
  SIM.running = false; simBusy(false);
  simSummary(SIM.stop ? "Đã dừng" : label);
}
/* 4 Point = hình chữ nhật: tìm 4 giao điểm thiết kế tạo hình chữ nhật lớn nhất (2 đường chéo bằng nhau và chung trung điểm, sai ≤ 1 mm),
   ưu tiên cạnh song song trục bản vẽ; thứ tự K1 góc dưới-trái → K2 dưới-phải → K3 trên-phải → K4 trên-trái (đi vòng quanh) */
function simRect4(P){
  let Q = P; if(Q.length > 400){ const st = Q.length/400; Q = Array.from({length:400}, (_,i)=>P[Math.floor(i*st)]); }
  const T = 0.001, key = (a,b)=>{ const mx = (a.x+b.x)/2, my = (a.y+b.y)/2, L = Math.hypot(a.x-b.x, a.y-b.y); return Math.round(mx/T) + "|" + Math.round(my/T) + "|" + Math.round(L/T); };
  const H = new Map();
  for(let i=0;i<Q.length;i++) for(let j=i+1;j<Q.length;j++){ const k = key(Q[i], Q[j]); let a = H.get(k); if(!a) H.set(k, a = []); a.push([Q[i], Q[j]]); }
  let best = null, bs = 0;
  H.forEach(list=>{ if(list.length < 2) return;
    for(let u=0;u<list.length;u++) for(let v=u+1;v<list.length;v++){
      const [a,c] = list[u], [b,d] = list[v]; if(a === b || a === d || c === b || c === d) continue;
      const w = Math.hypot(b.x-a.x, b.y-a.y), h = Math.hypot(d.x-a.x, d.y-a.y), area = w*h; if(Math.min(w, h) < 0.05) continue;
      const ang = Math.abs(Math.atan2(b.y-a.y, b.x-a.x)) % (Math.PI/2), al = Math.min(ang, Math.PI/2-ang) < 0.009;   // cạnh song song trục bản vẽ (≤ 0,5°)
      const sc = area * (al ? 10 : 1);
      if(sc > bs){ bs = sc; best = [a, b, c, d]; } } });
  if(!best) return null;
  const cx = best.reduce((t,p)=>t+p.x, 0)/4, cy = best.reduce((t,p)=>t+p.y, 0)/4;
  const ord = best.slice().sort((p,q)=>Math.atan2(p.y-cy, p.x-cx) - Math.atan2(q.y-cy, q.x-cx));   // ngược chiều kim đồng hồ
  const s0 = ord.reduce((bi,p,i)=> p.x+p.y < ord[bi].x+ord[bi].y ? i : bi, 0);
  return ord.slice(s0).concat(ord.slice(0, s0));
}
async function simScenario(nK){
  if(!DWG.loaded && !simHasPl()){ simMsg("Mở bản vẽ DXF (hoặc vẽ hình thang / ống) trước.", true); return; }
  const P = designPoints();
  if(P.length < nK + 1){ simMsg("Bản vẽ không đủ điểm thiết kế để chạy kịch bản.", true); return; }
  SIM.results = [];
  // thứ tự bắn các điểm còn lại: theo hàng (trên → dưới), trong hàng trái → phải – không nhảy lung tung
  const rowOrder = L=>L.slice().sort((a, b)=>(Math.round(b.y*1000) - Math.round(a.y*1000)) || (a.x - b.x));
  const near = (a, q)=>Math.hypot(a.x - q.X, a.y - q.Y) < 0.0005;
  const kd0 = Math.max(0, +SIM.kdev || 0), kr0 = ()=>Math.round(rnd(-kd0, kd0)*10)/10;
  const kShot = q=>({x:q.X, y:q.Y, exact:true, dev: kd0 ? {dx:kr0(), dy:kr0(), dh:kr0()} : {dx:0,dy:0,dh:0}});
  const preset = CAL.pairs && CAL.pairs.length >= 2 && CAL.pairs.every(q=>q.X != null) && !calIsMid4();
  // 1) đã định vị xong (đã có hệ): không bắt mốc lại; vẫn bắn các mốc K trước (K1, K2…) rồi mới tới các điểm khác, theo hệ đang dùng
  if(CAL.T){
    const K = preset ? CAL.pairs : [];
    simMsg(`Đang dùng hệ đã định vị (${calModeName(CAL.n)}) – bắn ${K.length ? K.length + " mốc K trước, rồi " : ""}các điểm theo hàng.`);
    await simRunAll(K.map(kShot).concat(simLevels(rowOrder(P.filter(p=>!K.some(q=>near(p, q)))), rowOrder(P))), `Giả lập theo hệ ${calModeName(CAL.n)}`); return;
  }
  // 2) đã gán mốc K trên bản vẽ (2P / 4P) mà chưa bắn đủ → bắn đúng các mốc đã gán (theo thứ tự K1, K2…), rồi các điểm còn lại
  if(preset){
    CAL.capturing = true; calSave(); simApplyStation();
    const j0 = Math.max(0, calNextField());
    const rest0 = simLevels(rowOrder(P.filter(p=>!CAL.pairs.some(q=>near(p, q)))), rowOrder(P));
    simMsg(`Dùng ${CAL.pairs.length} mốc K đã gán (${calModeName(CAL.pairs.length)}) – bắn K${j0+1}…K${CAL.pairs.length} trước.`);
    await simRunAll(CAL.pairs.slice(j0).map(kShot).concat(rest0), `Kịch bản ${calModeName(CAL.pairs.length)} (mốc đã gán)`); return;
  }
  // 3) chưa có gì → tự chọn mốc K
  const by = f => P.reduce((a,b)=> f(b) < f(a) ? b : a);
  // có hình thang đã vẽ: 4 Point lấy 4 góc hình thang (đáy trái → đáy phải → trên phải → trên trái, quay lại K1)
  const TR = nK === 4 && typeof PLN !== "undefined" ? PLN.list.find(l=>l.kind === "trap") : null;
  const pick = q=>P.reduce((a, b)=>Math.hypot(b.x - q.x, b.y - q.y) < Math.hypot(a.x - q.x, a.y - q.y) ? b : a);
  const R4 = nK === 4 ? (TR ? trCorners(TR).map(pick) : simRect4(P)) : null;
  if(nK === 4 && !R4){ simMsg("Bản vẽ không có 4 giao điểm tạo thành hình chữ nhật (hoặc hình thang) để làm mốc 4 Point.", true); return; }
  const K = nK === 4 ? R4 : [by(p=>p.x+p.y), by(p=>-p.x-p.y)];
  const uniq = K.filter((k,i)=>K.indexOf(k)===i);
  while(uniq.length < nK){                                   // bổ sung điểm xa nhất so với các K đã chọn
    const rest0 = P.filter(p=>!uniq.includes(p)); if(!rest0.length) break;
    const dmin = q=>Math.min(...uniq.map(k=>Math.hypot(k.x-q.x,k.y-q.y)));
    uniq.push(rest0.reduce((a,b)=> dmin(b) > dmin(a) ? b : a));
  }
  if(uniq.length < nK){ simMsg("Không tìm được đủ điểm K khác nhau.", true); return; }
  CAL.mode = "k";                                   // kịch bản dùng toạ độ K thiết kế
  calNew(nK);
  uniq.forEach((k,i)=>{ CAL.pairs[i].X = k.x; CAL.pairs[i].Y = k.y; });
  renderCal(); calSave(); draw();
  simApplyStation();
  const rest = simLevels(rowOrder(P.filter(p=>!uniq.includes(p))), rowOrder(P));
  // mốc K ngoài thực tế cũng có sai số thi công: bắn lệch ngẫu nhiên ± "Lệch tại mốc K" (0 = bắn đúng mốc)
  const kd = Math.max(0, +SIM.kdev || 0), kr = ()=>Math.round(rnd(-kd, kd)*10)/10;
  const list = uniq.map(k=>({x:k.x, y:k.y, exact:true, dev: kd ? {dx:kr(), dy:kr(), dh:kr()} : {dx:0,dy:0,dh:0}})).concat(rest);
  await simRunAll(list, `Kịch bản ${calModeName(nK)}`);
}

/* ---------- Giao diện ---------- */
function simHasPl(){ return typeof plSnapPts === "function" && plSnapPts().length > 0; }
function simMsg(t, err){ const m = $("simMsg"); m.textContent = t; m.classList.toggle("err", !!err); }
function simBusy(b){ $("btnSimStop").disabled = !b; ["btnSimOne","btnSimAll","btnSimPl","btnSim2P","btnSim4P"].forEach(id=>$(id).disabled = b); }
function simSummary(label){
  SIM.results = SIM.results.filter(x=>pts.includes(x.p)); SIM.results.forEach(simEval); simRender();
  const r = SIM.results.filter(x=>x.app && !x.exact);
  if(!r.length){ simMsg(`${label}: chưa có điểm nào tính được độ lệch.`); return; }
  const lim = Math.max(0.6, 2*(+SIM.noise||0) + 0.3) + 1.5*Math.max(0, +SIM.kdev||0);
  const bad = r.filter(x=>x.diff > lim || !x.sameTarget);
  const mx = Math.max(...r.map(x=>x.diff));
  const cal = CAL.T ? ` · định vị RMS ${(CAL.T.rms*1000).toFixed(1)} mm` : "";
  simMsg(`${label}: ${r.length} điểm · sai khác lớn nhất ${mx.toFixed(1)} mm${cal} → ` +
         (bad.length ? `${bad.length} điểm KHÔNG khớp (> ${lim.toFixed(1)} mm hoặc so sai điểm thiết kế)` : `KHỚP (ngưỡng ${lim.toFixed(1)} mm)`), bad.length > 0);
  log(`[Giả lập] ${$("simMsg").textContent}`);
}
function simRender(){
  const f = v => v==null ? "—" : (v>=0?"+":"") + v.toFixed(1);
  const lim = Math.max(0.6, 2*(+SIM.noise||0) + 0.3) + 1.5*Math.max(0, +SIM.kdev||0);
  $("simRows").innerHTML = SIM.results.slice(0,12).map(r=>{
    if(r.exact) return `<tr><td>${esc(r.id)}</td><td colspan="5" class="mut">Điểm định vị K ${r.set && (r.set.dx || r.set.dy) ? `(đặt lệch ${f(r.set.dx)} / ${f(r.set.dy)} mm)` : "(bắn đúng mốc)"}</td></tr>`;
    if(!r.app) return `<tr><td>${esc(r.id)}</td><td>${f(r.set.dx)}</td><td>${f(r.set.dy)}</td><td colspan="3" class="mut">chưa có bản vẽ</td></tr>`;
    const ok = r.sameTarget && r.diff <= lim;
    return `<tr><td>${esc(r.id)}</td><td>${f(r.set.dx)}</td><td>${f(r.set.dy)}</td><td>${f(r.app.dx)}</td><td>${f(r.app.dy)}</td><td class="${ok?"ok":"bad"}">${r.sameTarget ? r.diff.toFixed(1) : "sai TK"}</td></tr>`;
  }).join("") || `<tr><td colspan="6" class="mut">Chưa có phát bắn giả lập</td></tr>`;
}
function simSave(){ try{ const {results, running, stop, ...k} = SIM; localStorage.setItem("ts16_sim", JSON.stringify(k)); }catch(e){} }

function simInit(){
  try{ Object.assign(SIM, JSON.parse(localStorage.getItem("ts16_sim")||"{}")); }catch(e){}
  const map = {simRot:"rot", simE0:"E0", simN0:"N0", simNoise:"noise", simRnd:"rnd", simPct:"pct", simDelay:"delay", simKdev:"kdev"};
  Object.entries(map).forEach(([id,k])=>{ $(id).value = SIM[k]; $(id).addEventListener("change", ()=>{ SIM[k] = +$(id).value || 0; simSave(); }); });
  $("simFace").checked = SIM.face; $("simFace").onchange = ()=>{ SIM.face = $("simFace").checked; simSave(); };
  $("simPolar").checked = SIM.polar; $("simPolar").onchange = ()=>{ SIM.polar = $("simPolar").checked; simSave(); };
  if(SIM.sx!=null){ $("simSx").value = rX(SIM.sx); $("simSy").value = rY(SIM.sy); }
  ["simSx","simSy"].forEach(id=>$(id).addEventListener("change", ()=>{ if(id === "simSx") SIM.sx = $("simSx").value===""?null:+$("simSx").value + rO()[0]; else SIM.sy = $("simSy").value===""?null:+$("simSy").value + rO()[1]; simSave(); }));
  $("btnSimStation").onclick = ()=>{ simApplyStation(); simSave(); simMsg(`Đã đặt trạm giả lập (${Math.round(rX(+SIM.sx)*1000)}, ${Math.round(rY(+SIM.sy)*1000)} mm) và gửi vào toạ độ trạm của app.`); };
  $("btnSimPresetSame").onclick = ()=>{ Object.assign(SIM,{rot:0,E0:0,N0:0}); ["simRot","simE0","simN0"].forEach(id=>$(id).value=0); simSave(); simMsg("Hệ máy = hệ bản vẽ (không cần định vị)."); };
  $("btnSimPresetOff").onclick = ()=>{ Object.assign(SIM,{rot:27.5,E0:5000,N0:8000}); $("simRot").value=27.5; $("simE0").value=5000; $("simN0").value=8000; simSave(); simMsg("Hệ máy lệch hệ bản vẽ (xoay 27.5°, dời 5000/8000 m): phải định vị 2P/4 Point mới khớp."); };
  $("btnSimPick").onclick = ()=>{
    if(!DWG.loaded && !simHasPl()){ simMsg("Chưa có bản vẽ. Nhập X/Y bằng tay hoặc mở DXF.", true); return; }
    startPick((x,y)=>{ $("simX").value = rX(x).toFixed(4); $("simY").value = rY(y).toFixed(4);
      { const ph = typeof ppSimH === "function" ? ppSimH(x, y) : null; if(ph){ $("simH").value = ph.h.toFixed(3); endPick(); simMsg(`Đã chọn điểm ${ph.k === "top" ? "ĐỈNH" : "HÔNG"} ống ${Math.round(rX(x)*1000)}, ${Math.round(rY(y)*1000)} · H ${Math.round(ph.h*1000)} mm. Bấm "Bắn 1 điểm".`); return; } }
      if(typeof V3 !== "undefined" && V3.on && V3.pick && frameLevels()){ $("simH").value = (V3.pick.z + zBase()).toFixed(3); }   // chọn trong 3D: lấy luôn cao độ tầng
      endPick(); simMsg(`Đã chọn điểm thiết kế ${Math.round(rX(x)*1000)}, ${Math.round(rY(y)*1000)} mm. Bấm "Bắn 1 điểm".`); }, "Bấm điểm thiết kế trên bản vẽ. Esc để huỷ.");
    simMsg("Bấm vào điểm thiết kế trên bản vẽ (tự bắt tâm/đỉnh). Esc để huỷ.");
  };
  $("btnSimOne").onclick = ()=>{
    const x = $("simX").value, y = $("simY").value;      // 1.81.1: tính từ Gốc (0,0) đang hiện trên màn hình, giống con trỏ và bảng toạ độ
    if(x==="" || y===""){ simMsg("Chọn điểm thiết kế trên bản vẽ hoặc nhập X, Y.", true); return; }
    const useRnd = $("simUseRnd").checked;
    const dev = useRnd ? simRandomDev() : {dx:+$("simDx").value||0, dy:+$("simDy").value||0, dh:+$("simDh").value||0};
    if(CAL.capturing) simMsg("Đang nhận điểm định vị: phát này được bắn thẳng vào mốc.");
    const r = simShot({x:+x + rO()[0], y:+y + rO()[1], h:designH()}, dev, {exact:CAL.capturing});
    if(r && r.app && !r.exact) simMsg(`${r.id}: đặt (${r.set.dx.toFixed(1)}, ${r.set.dy.toFixed(1)}) · app (${r.app.dx.toFixed(1)}, ${r.app.dy.toFixed(1)}) · sai khác ${r.diff.toFixed(1)} mm` + (r.shiftMm ? ` · gương ở mặt, dời ${r.shiftMm.toFixed(0)} mm` : ""));
  };
  $("btnSimAll").onclick = ()=>{
    if(!DWG.loaded && !simHasPl()){ simMsg("Mở bản vẽ DXF (hoặc vẽ hình thang / ống) trước.", true); return; }
    if(SIM.face && memSnapshot()) simApplyStation();
    simRunAll(simLevels(designPoints()), "Bắn tất cả tâm thiết kế");
  };
  $("btnSimPl").onclick = ()=>{
    if(typeof PLN === "undefined" || !PLN.list.length){ simMsg("Chưa có ống / hình thang nào – vào Bản vẽ › Vẽ ống hoặc Vẽ hình thang trước.", true); return; }
    simRunAll(plSimList(), "Bắn ống / hình đã vẽ");
  };
  $("btnSim2P").onclick = ()=>simScenario(2);
  $("btnSim4P").onclick = ()=>simScenario(4);
  $("btnSimStop").onclick = ()=>{ SIM.stop = true; };
  $("btnSimCheck").onclick = ()=>simSummary("Kiểm tra lại");
  $("btnSimClear").onclick = ()=>{
    const n = pts.filter(p=>p.sim).length; pts = pts.filter(p=>!p.sim); SIM.results = []; save(); renderTable(); draw(); simRender();
    if(pts.length) showLast(pts[pts.length-1]); else $("lastBody").innerHTML = "<b>Điểm mới nhất</b><br>—";
    simMsg(`Đã xoá ${n} điểm giả lập.`); if(!$("calPanel").hidden) renderCal();
  };
  $("btnSimPanel").onclick = ()=>{ $("simPanel").hidden = false; closeMenu(); simRender(); };
  simBusy(false); simRender();
}
