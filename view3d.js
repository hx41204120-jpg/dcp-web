"use strict";
/* =====================================================================
   Xem 3D màn hình đo (không thư viện – chiếu song song trên canvas 2D)
   · bản vẽ (DWG.segs) đặt ở cao độ thiết kế chung · điểm đo tại vị trí đo, cột ΔZ dựng đứng (phóng đại ×1/×20/×50)
   · 1 ngón: xoay (ngang = quay quanh trục đứng, dọc = nghiêng) · 2 ngón / lăn chuột: phóng · nút TRÊN / NGHIÊNG / BÊN
   ===================================================================== */
const V3 = { on:false, az: -0.6, el: 0.55, zoom: 1, panX: 0, panY: 0, k: 20, ex: false };
try{ Object.assign(V3, JSON.parse(localStorage.getItem("ts16_v3") || "{}"), {on:false}); }catch(e){}
function v3Save(){ try{ localStorage.setItem("ts16_v3", JSON.stringify({az:V3.az, el:V3.el, k:V3.k, ex:V3.ex})); }catch(e){} }

function v3Toggle(on){
  V3.on = on == null ? !V3.on : !!on;
  $("cv3").hidden = !V3.on; $("v3Bar").hidden = !V3.on;
  document.body.classList.toggle("v3on", V3.on);
  const b = $("z3d"); if(b){ b.setAttribute("aria-pressed", String(V3.on)); b.textContent = V3.on ? "2D" : "3D"; b.title = b.ariaLabel = V3.on ? "Về 2D" : "Xem 3D"; }
  try{ draw(); }catch(e){}
  if(V3.on){ V3.zoom = 1; V3.panX = V3.panY = 0; v3Ui(); v3Draw(); if(!pts.length && !DWG.loaded) toast("Chưa có bản vẽ / điểm đo để xem 3D"); }
}
function v3Ui(){ const B = $("v3Bar"); if(!B) return; B.querySelectorAll("[data-zk]").forEach(b=>b.classList.toggle("on", +b.dataset.zk === V3.k));
  B.querySelectorAll("[data-zk]").forEach(b=>b.hidden = true); const zs = [...B.querySelectorAll("span")].find(x=>x.textContent === "ΔZ"); if(zs) zs.hidden = true;
  const e = B.querySelector('[data-v="ex"]'); if(e){ const L = typeof frameLevels === "function" ? frameLevels() : null; e.hidden = !(L && L.length > 1); e.classList.toggle("on", !!V3.ex); } }
// dữ liệu 3D: điểm đo (x,y,z), điểm thiết kế, cao độ chuẩn
function v3Data(){
  const P = [];
  pts.forEach(p=>{ const q = disp(p), z = zU(p), d = deviation(p);
    const isK = (CAL.pairs || []).some(k=>k.pid === p.id);
    const zd = d && d.dh != null && z != null ? z - d.dh : z;
    P.push({id:p.id, d, x: d ? d.tx : q.x, y: d ? d.ty : q.y, mx: d ? d.cx : q.x, my: d ? d.cy : q.y,
      dx: d && !/x/.test(d.na||"") ? d.dx : 0, dy: d && !/y/.test(d.na||"") ? d.dy : 0, z: z == null ? 0 : z, zd: zd == null ? (z == null ? 0 : z) : zd, dh: d ? d.dh : null, ok: d ? d.ok : null, k: isK, lv: typeof levelOf === "function" ? levelOf(p) : 0}); });
  const zs = P.map(p=>p.zd).filter(v=>isFinite(v)).sort((a, b)=>a - b), z0 = zs.length ? zs[zs.length >> 1] : 0;
  return {P, z0};
}
// cao độ các tầng khung (m, cùng hệ cao độ với điểm đo): khung K3D (DWG.levels) → đúng tầng thiết kế; khung K2D có "Trục Z" → ước theo điểm đo ở tầng trên
function v3Levels(zTop){
  const L = typeof frameLevels === "function" ? frameLevels() : null;
  return L && L.length > 1 ? L : [zTop];
}
// giao trục (x,y) để vẽ cột và chọn nút trong 3D
function v3Ints(){
  const gi = typeof gridInfo === "function" ? gridInfo() : null;
  if(gi && gi.sx.length && gi.sy.length && /^Khung /.test(DWG.name || "")){ const xs = [+GRID.x0 || 0], ys = [+GRID.y0 || 0]; gi.sx.forEach(d=>xs.push(xs[xs.length-1] + d/1000)); gi.sy.forEach(d=>ys.push(ys[ys.length-1] + d/1000)); const I = []; xs.forEach(x=>ys.forEach(y=>I.push(x, y))); return I; }
  return DWG.dvInts || DWG.cents || [];
}
function v3Draw(){
  if(!V3.on) return;
  try{ v3Ui(); }catch(e){}
  const cv = $("cv3"), W0 = $("wrap"); if(!cv || !W0) return;
  const dpr = window.devicePixelRatio || 1, w = W0.clientWidth, h = W0.clientHeight;
  if(cv.width !== Math.round(w*dpr) || cv.height !== Math.round(h*dpr)){ cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr); cv.style.width = w + "px"; cv.style.height = h + "px"; }
  const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const dark = /^(dark|gold)$/.test(themeNow());
  c.fillStyle = dark ? "#11161b" : "#f7f9fb"; c.fillRect(0, 0, w, h);
  const {P, z0} = v3Data(), S = DWG.loaded ? (DWG.segs || []) : [];
  // khung bao để canh giữa
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const ext = (x, y)=>{ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; };
  for(let i = 0; i < S.length && i < 400000; i += 4){ ext(S[i], S[i+1]); ext(S[i+2], S[i+3]); }
  P.forEach(p=>ext(p.x, p.y));
  if(typeof PLN !== "undefined") PLN.list.forEach(l=>{ ext(l.a.x, l.a.y); ext(l.b.x, l.b.y); const e = plEnd(l); ext(e.x, e.y); });
  if(!isFinite(x0)){ x0 = -5; x1 = 5; y0 = -5; y1 = 5; }
  const LV0 = v3Levels(z0), zspan = LV0[LV0.length-1] - LV0[0];
  // tách sàn: khung 3D giữ nguyên, mỗi sàn trải thành mặt bằng phẳng ở tầng dưới cùng (Z=0), xếp hàng theo phương X bên cạnh khung
  //   màn hình đứng (iPad dọc / điện thoại): xếp các sàn về phía trước khung (−Y); màn hình ngang: xếp sang phải (+X)
  const EX = V3.ex && LV0.length > 1, fx0 = x0, fx1 = x1, fy0 = y0, fy1 = y1, planW = Math.max(x1 - x0, 1), planH = Math.max(y1 - y0, 1), PORT = h > w;
  const gapP = Math.max(3, (PORT ? planH : planW)*0.25);
  const OX = i=>PORT ? [0, -(planH + gapP)*(i + 1)] : [(planW + gapP)*(i + 1), 0];
  if(EX){ const o = OX(LV0.length - 1); if(PORT) y0 = fy0 + o[1]; else x1 = fx1 + o[0]; }
  const cx = (x0 + x1)/2, cy = (y0 + y1)/2, span = Math.max(x1 - x0, y1 - y0, zspan, 1);
  const ca = Math.cos(V3.az), sa = Math.sin(V3.az), se = Math.sin(V3.el), ce = Math.cos(V3.el);
  const zc = (LV0[0] + LV0[LV0.length-1]) / 2;
  // vừa khung theo hình chiếu thật (8 góc hộp bao) → xoay góc nào cũng lấp đầy màn hình
  const pu = (x, y, z)=>{ const X = (x - cx)*ca - (y - cy)*sa, Y = (x - cx)*sa + (y - cy)*ca; return [X, -(Y*se + (z - zc)*ce)]; };
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
  [x0, x1].forEach(X=>[y0, y1].forEach(Y=>[LV0[0], LV0[LV0.length-1]].forEach(Z=>{ const q = pu(X, Y, Z); bx0 = Math.min(bx0, q[0]); bx1 = Math.max(bx1, q[0]); by0 = Math.min(by0, q[1]); by1 = Math.max(by1, q[1]); })));
  const sc = Math.min((w - 150) / Math.max(bx1 - bx0, 0.5), (h - 190) / Math.max(by1 - by0, 0.5), Math.min(w, h)*0.8/span*1.6) * V3.zoom;
  const mx = (bx0 + bx1)/2, my = (by0 + by1)/2;
  const pr = (x, y, z)=>{ const q = pu(x, y, z); return [w/2 + V3.panX + (q[0] - mx)*sc, h/2 + 10 + V3.panY + (q[1] - my)*sc]; };
  // khung theo chiều cao: "Trục Z: chiều cao tầng" của Khung lưới trục (VD 4000,3500) → vẽ bản vẽ ở mọi cao độ tầng + cột đứng tại giao trục
  //   có Z0 (Khung lưới trục) → tầng dưới cùng = Z0; không có → coi điểm đo nằm ở tầng trên cùng
  const LV = v3Levels(z0), GA = v3GridAx();
  // khung lưới trục: chỉ vẽ ĐƯỜNG TÂM TRỤC đúng số liệu (trục đầu → trục cuối), nét center line đỏ như CAD; nhiều sàn: mỗi sàn 1 màu
  if(GA) LV.forEach((lz, li)=>{ v3AxLines(c, (x, y)=>pr(x, y, lz), GA, LV.length > 1 && !DEVSET.clCol ? LV_COL[li % LV_COL.length] : (DEVSET.clCol || "#d32f2f"), li === LV.length - 1 ? 1.4 : 1.1); });
  else LV.forEach((lz, li)=>{ const top = li === LV.length - 1;
    c.lineWidth = top ? 1.2 : 0.8; c.strokeStyle = top ? (dark ? "#6b8fb8" : "#3567a3") : (dark ? "#3d5066" : "#9db3cc"); c.beginPath();
    for(let i = 0; i < S.length && i < 400000; i += 4){ const a = pr(S[i], S[i+1], lz), b = pr(S[i+2], S[i+3], lz); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
    c.stroke(); });
  // giao trục cho cột đứng: tính từ Khung lưới trục (X0/Y0 + khoảng cách trục), không có thì lấy giao đường tâm của bản vẽ
  const I = v3Ints();
  if(LV.length > 1 && I){ c.lineWidth = 1.6; c.strokeStyle = dark ? "#7f9cc0" : "#2c5a91"; c.beginPath();
    for(let i = 0; i < I.length && i < 20000; i += 2){ const a = pr(I[i], I[i+1], LV[0]), b = pr(I[i], I[i+1], LV[LV.length-1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
    c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    c.font = "11px " + css("--sans"); c.fillStyle = dark ? "#9fb0c0" : "#56636f";
    if(flNmOn()) LV.forEach((lz, li)=>{ const q = pr(fx1, y0, lz), t = levelName(li, LV); c.font = "bold 12px " + css("--sans"); const tw = c.measureText(t).width, tx = Math.min(q[0] + 12, w - tw - 70); c.fillStyle = dark ? "rgba(17,22,27,.85)" : "rgba(255,255,255,.85)"; c.fillRect(tx - 3, q[1] - 9, tw + 6, 17); c.fillStyle = LV_COL[li % LV_COL.length]; c.fillText(t, tx, q[1] + 4); }); }
  // tên trục (1,2,3… / A,B,C…) ở tầng dưới cùng, ngoài đầu đường trục
  if(/^Khung /.test(DWG.name || "") && typeof gridInfo === "function"){ const gi = gridInfo(); if(gi.sx.length || gi.sy.length){
    const xs = [+GRID.x0 || 0], ys = [+GRID.y0 || 0]; gi.sx.forEach(d=>xs.push(xs[xs.length-1] + d/1000)); gi.sy.forEach(d=>ys.push(ys[ys.length-1] + d/1000));
    const zt = LV[0], off = 2.0;   // 1.37.5: tên trục ở tầng dưới cùng
    c.font = "bold 13px " + css("--sans"); c.textAlign = "center"; c.textBaseline = "middle";
    // đường dẫn mảnh từ đầu trục tới bóng tên (chỉ ở tầng dưới cùng)
    c.strokeStyle = LV.length > 1 && !DEVSET.clCol ? LV_COL[0] : (DEVSET.clCol || "#d32f2f"); c.lineWidth = 0.9; c.setLineDash([]); c.beginPath();
    xs.forEach(x=>{ const a = pr(x, ys[0], zt), b = pr(x, ys[0] - off + 0.45, zt); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); });
    ys.forEach(y=>{ const a = pr(xs[0], y, zt), b = pr(xs[0] - off + 0.45, y, zt); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }); c.stroke();
    const tag = (x, y, t)=>{ const q = pr(x, y, zt); c.fillStyle = dark ? "#11161b" : "#fff"; c.beginPath(); c.arc(q[0], q[1], 10, 0, Math.PI*2); c.fill(); c.strokeStyle = dark ? "#7f9cc0" : "#2c5a91"; c.lineWidth = 1.5; c.stroke(); c.fillStyle = dark ? "#e6edf3" : "#1d2125"; c.fillText(t, q[0], q[1] + 0.5); };
    xs.forEach((x, i)=>tag(x, ys[0] - off, typeof gridAx === "function" ? gridAx("x", i) : String(i+1)));
    ys.forEach((y, j)=>tag(xs[0] - off, y, typeof gridAx === "function" ? gridAx("y", j) : String.fromCharCode(65+j)));
    c.textAlign = "start"; c.textBaseline = "alphabetic"; } }
  // trục X Y Z tại gốc
  // gốc toạ độ: 2P/Reference Line → K1, 4 Point → giao 2 đường chéo (giống bản vẽ 2D / báo cáo)
  { const OR = typeof repOrigin === "function" ? repOrigin() : null, K1 = (CAL.pairs || []).find(k=>k.X != null);
    const gx = OR ? OR[0] : x0, gy = OR ? OR[1] : y0, gz = K1 && K1.Z != null ? K1.Z : (LV.length > 1 ? LV[0] : z0);
    if(V3.toO){ V3.toO = false; const q0 = pr(gx, gy, gz); V3.panX += w/2 - q0[0]; V3.panY += h/2 - q0[1]; return v3Draw(); }   // bấm la bàn trục: đưa gốc toạ độ về giữa màn hình
    const o = pr(gx, gy, gz), L = span*0.12, ax = pr(gx + L, gy, gz), ay = pr(gx, gy + L, gz), azp = pr(gx, gy, gz + L);
    c.lineWidth = 2; [[ax, "#d81b1b", "X"], [ay, "#1d7f3f", "Y"], [azp, "#1d6fd1", "Z"]].forEach(([p, col, t])=>{ c.strokeStyle = col; c.beginPath(); c.moveTo(o[0], o[1]); c.lineTo(p[0], p[1]); c.stroke(); c.fillStyle = col; c.font = "bold 12px " + css("--sans"); c.fillText(t, p[0] + 3, p[1] - 3); }); }
  // nút chọn được (giao trục × tầng): dùng khi gán mốc K / chọn điểm giả lập trong 3D
  V3.nodes = [];
  for(let i = 0; i < I.length && i < 20000; i += 2) LV.forEach(lz=>{ const q = pr(I[i], I[i+1], lz); V3.nodes.push({x:I[i], y:I[i+1], z:lz, sx:q[0], sy:q[1]}); });
  if(typeof plSnap3 === "function") plSnap3(z0).forEach(n=>{ const q = pr(n.x, n.y, n.z); V3.nodes.push({x:n.x, y:n.y, z:n.z, sx:q[0], sy:q[1]}); });
  if(typeof pickCb !== "undefined" && pickCb){ c.fillStyle = dark ? "rgba(255,193,7,.55)" : "rgba(180,83,9,.45)"; V3.nodes.forEach(n=>{ c.beginPath(); c.arc(n.sx, n.sy, 4, 0, Math.PI*2); c.fill(); });
    if(V3.hover){ const q = pr(V3.hover.x, V3.hover.y, V3.hover.z); c.strokeStyle = "#ff8f00"; c.lineWidth = 3; c.beginPath(); c.arc(q[0], q[1], 11, 0, Math.PI*2); c.stroke(); } }
  if(typeof v3Pipes === "function") v3Pipes(c, pr, z0, dark);
  if(typeof clDraw3D === "function") clDraw3D(c, pr, LV[0]);
  if(typeof dpDraw3D === "function") dpDraw3D(c, pr, z0);
  // 1.48: bỏ đường kích thước trong 3D (kết quả bắn đã hiện số)
  v3Station(c, pr, LV, z0, dark);
  // mốc K đã gán
  (CAL.pairs || []).forEach((k, i)=>{ if(k.X == null) return; const q = pr(k.X, k.Y, LV[0] === LV[LV.length-1] ? z0 : (k.Z != null ? k.Z : z0)); c.strokeStyle = "#d97706"; c.lineWidth = 2; c.beginPath(); c.moveTo(q[0], q[1]-9); c.lineTo(q[0]-8, q[1]+6); c.lineTo(q[0]+8, q[1]+6); c.closePath(); c.stroke(); c.fillStyle = "#d97706"; c.font = "bold 12px " + css("--sans"); c.fillText("K" + (i+1), q[0] - 24, q[1] + 18); });
  // điểm đo: ký hiệu giống bản vẽ 2D – mũi tên ΔX, ΔY (số mm ở đầu mũi tên), vòng ΔZ có dấu; màu theo sàn, thành phần vượt dung sai màu đỏ
  const depth = p=>(p.x - cx)*sa + (p.y - cy)*ca;
  const sym = (p, P3)=>v3Sym(c, p, P3, LV, dark);
  P.slice().sort((a, b)=>depth(b) - depth(a)).forEach(p=>v3Sym(c, p, pr, LV, dark, LV.length > 1));
  // mặt bằng từng sàn trải ra bên cạnh khung (Z = tầng dưới cùng)
  if(EX){ const zp = LV[0];
    LV.forEach((lz, li)=>{ const [ox, oy] = OX(li), P2 = (x, y)=>pr(x + ox, y + oy, zp), lc = LV_COL[li % LV_COL.length];
      if(GA) v3AxLines(c, P2, GA, lc, 1.1);
      else { c.lineWidth = 1; c.strokeStyle = dark ? "#6b8fb8" : "#3567a3"; c.beginPath();
      for(let i = 0; i < S.length && i < 400000; i += 4){ const a = P2(S[i], S[i+1]), b = P2(S[i+2], S[i+3]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
      c.stroke(); }
      const tq = PORT ? P2(fx0 - 2.5, (fy0 + fy1)/2) : P2((fx0 + fx1)/2, fy1 + 1.5); const t = levelName(li, LV); c.font = "bold 14px " + css("--sans"); const tw = c.measureText(t).width;
      if(flNmOn()){ c.fillStyle = dark ? "rgba(17,22,27,.9)" : "rgba(255,255,255,.9)"; c.fillRect(tq[0] - tw/2 - 5, tq[1] - 12, tw + 10, 20); c.strokeStyle = lc; c.lineWidth = 1.5; c.strokeRect(tq[0] - tw/2 - 5, tq[1] - 12, tw + 10, 20);
      c.fillStyle = lc; c.textAlign = "center"; c.fillText(t, tq[0], tq[1] + 3); c.textAlign = "start"; }

      P.filter(p=>(p.lv || 0) === li).sort((a, b)=>depth(b) - depth(a)).forEach(p=>sym(p, (x, y)=>P2(x, y)));
    }); }
  // la bàn hướng trục (góc dưới trái): mũi tên X / Y / Z theo góc xoay hiện tại – chạm = về hướng nhìn mặc định, gốc toạ độ ra giữa màn hình
  { const gxc = 46, gyc = h - 92, R = 34; V3.giz = {x: gxc, y: gyc, r: R + 8};
    c.fillStyle = dark ? "rgba(30,38,46,.9)" : "rgba(255,255,255,.92)"; c.strokeStyle = dark ? "#3d5066" : "#c9d0d6"; c.lineWidth = 1; c.beginPath(); c.arc(gxc, gyc, R + 6, 0, Math.PI*2); c.fill(); c.stroke();
    const d3 = (x, y, z)=>{ const X = x*ca - y*sa, Y = x*sa + y*ca; return [X, -(Y*se + z*ce)]; };
    [[d3(1, 0, 0), "#d81b1b", "X"], [d3(0, 1, 0), "#1d7f3f", "Y"], [d3(0, 0, 1), "#1d6fd1", "Z"]].forEach(([v, col, t])=>{
      const ex = gxc + v[0]*R*0.78, ey = gyc + v[1]*R*0.78, L = Math.hypot(v[0], v[1]);
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(gxc, gyc); c.lineTo(ex, ey); c.stroke();
      if(L > 0.15){ const an = Math.atan2(v[1], v[0]); c.beginPath(); c.moveTo(ex + Math.cos(an)*5, ey + Math.sin(an)*5); c.lineTo(ex - 5*Math.cos(an - 0.5), ey - 5*Math.sin(an - 0.5)); c.lineTo(ex - 5*Math.cos(an + 0.5), ey - 5*Math.sin(an + 0.5)); c.fill(); }
      c.font = "bold 12px " + css("--sans"); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, gxc + v[0]*R*1.05 + (L < 0.15 ? 9 : 0), gyc + v[1]*R*1.05); c.textAlign = "start"; c.textBaseline = "alphabetic"; });
    c.fillStyle = dark ? "#9fb0c0" : "#56636f"; c.beginPath(); c.arc(gxc, gyc, 2.5, 0, Math.PI*2); c.fill(); }
  // chú giải
  c.font = "11px " + css("--sans"); const lgY = h - 30;
  c.fillStyle = dark ? "#9fb0c0" : "#56636f"; c.fillText((LV.length > 1 ? "khung: số ΔX/ΔY/ΔZ (mm)" + (V3.ex ? " · mặt bằng sàn: mũi tên ΔX/ΔY, vòng ΔZ" : "") + " · màu theo sàn" : "mũi tên = ΔX / ΔY (mm) · vòng tròn = ΔZ (mm)") + " · vòng rỗng = tâm thiết kế · đỏ = vượt dung sai · chạm la bàn trục = về gốc", 10, lgY - 3);
  // ghi chú góc dưới
  c.font = "12px " + css("--sans"); c.fillStyle = dark ? "#9fb0c0" : "#56636f";
  c.fillText(`3D · nghiêng ${Math.round(V3.el*180/Math.PI)}°${V3.ex && LV.length > 1 ? (" · tách sàn: mặt bằng từng sàn " + (h > w ? "phía trước" : "bên phải") + " khung (Z = tầng dưới)") : ""}${typeof pickCb !== "undefined" && pickCb ? " · chạm vào nút khung để chọn" : ""}`, 10, h - 10);
}
// kích thước (chuỗi khoang theo trục biên + đường chéo) như bản vẽ 2D, tính riêng từng tầng
const V3AB = {key:"", list:[]};
// toạ độ các trục của Khung lưới trục (m), hoặc null nếu bản vẽ không phải khung tạo từ lưới
function v3GridAx(){ if(!/^Khung /.test(DWG.name || "") || typeof gridInfo !== "function") return null; const gi = gridInfo(); if(!gi.sx.length || !gi.sy.length) return null;
  const xs = [+GRID.x0 || 0], ys = [+GRID.y0 || 0]; gi.sx.forEach(d=>xs.push(xs[xs.length-1] + d/1000)); gi.sy.forEach(d=>ys.push(ys[ys.length-1] + d/1000)); return {xs, ys}; }
// vẽ đường tâm trục nét center line (gạch dài – chấm) từ trục đầu tới trục cuối
function v3AxLines(c, P, GA, col, lw){ const {xs, ys} = GA; c.strokeStyle = col; c.lineWidth = lw; c.setLineDash([14, 4, 2, 4]); c.beginPath();
  xs.forEach(x=>{ const a = P(x, ys[0]), b = P(x, ys[ys.length-1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); });
  ys.forEach(y=>{ const a = P(xs[0], y), b = P(xs[xs.length-1], y); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); });
  c.stroke(); c.setLineDash([]); }
function v3DimsCalc(LV, z0){
  if(typeof asBuiltCalc !== "function" || !DWG.loaded || !DEVSET.show || DEVSET.style === "line" || !DEVSET.lines) return [];
  const key = (typeof abKey === "function" ? abKey() : pts.length) + "|" + LV.join(",");
  if(V3AB.key === key) return V3AB.list;
  const all = pts, groups = new Map();
  all.forEach(p=>{ let z = z0; if(LV.length > 1){ const h = zU(p); z = h == null ? LV[0] : LV.reduce((a, b)=>Math.abs(b - h) < Math.abs(a - h) ? b : a); }
    if(!groups.has(z)) groups.set(z, []); groups.get(z).push(p); });
  const list = [];
  try{ groups.forEach((g, z)=>{ pts = g; let ab = null; try{ ab = asBuiltCalc(); }catch(e){} if(ab) list.push({z, ab}); }); }
  finally{ pts = all; }
  V3AB.key = key; V3AB.list = list; return list;
}
function v3Dims(c, pr, LV, z0, dark, opt){
  let L = v3DimsCalc(LV, z0); if(!L.length) return;
  if(opt){ L = L.filter(o=>o.z === opt.z); pr = (x, y)=>opt.pr(x, y); }
  const G = css("--dpg") || "#1d7f3f", Pp = css("--dpp") || "#7b3fb5", bg = dark ? "#11161b" : "#f7f9fb", off = 0.9;
  const lab = (q, t, col)=>{ c.font = "bold 10px " + css("--mono"); const w = c.measureText(t).width + 6; c.fillStyle = bg; c.fillRect(q[0] - w/2, q[1] - 7, w, 13); c.fillStyle = col; c.textAlign = "center"; c.fillText(t, q[0], q[1] + 3); c.textAlign = "start"; };
  L.forEach(({z, ab})=>{
    const cmin = Math.min(...ab.cols), cmax = Math.max(...ab.cols), rmin = Math.min(...ab.rows), rmax = Math.max(...ab.rows);
    c.lineWidth = 1; c.setLineDash([]);
    ab.chains.forEach(ch=>{
      const pos = ch.dir === "h" ? (ch.side === "top" ? rmax + off : rmin - off) : (ch.side === "right" ? cmax + off : cmin - off);
      ch.spans.forEach(s=>{
        const a = ch.dir === "h" ? [s.a.tx, pos] : [pos, s.a.ty], b = ch.dir === "h" ? [s.b.tx, pos] : [pos, s.b.ty];
        const A = pr(a[0], a[1], z), B = pr(b[0], b[1], z), PA = pr(s.a.tx, s.a.ty, z), PB = pr(s.b.tx, s.b.ty, z);
        c.strokeStyle = G; c.globalAlpha = 0.45; c.beginPath(); c.moveTo(PA[0], PA[1]); c.lineTo(A[0], A[1]); c.moveTo(PB[0], PB[1]); c.lineTo(B[0], B[1]); c.stroke(); c.globalAlpha = 1;
        c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
        [A, B].forEach(q=>{ c.beginPath(); c.moveTo(q[0] - 3, q[1] + 3); c.lineTo(q[0] + 3, q[1] - 3); c.stroke(); });
        const bad = typeof spanBad === "function" && spanBad(s);
        lab([(A[0] + B[0])/2, (A[1] + B[1])/2], abTxt(s).m, bad ? "#c0261e" : G);
      });
    });
    ab.diags.forEach(s=>{ const A = pr(s.a.tx, s.a.ty, z), B = pr(s.b.tx, s.b.ty, z);
      c.strokeStyle = Pp; c.lineWidth = 1.2; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); c.setLineDash([]);
      lab([A[0] + (B[0] - A[0])*0.35, A[1] + (B[1] - A[1])*0.35], abTxt(s).m, Pp); });
  });
}
// trạm máy: hình máy toàn đạc tại toạ độ trạm (cao độ trạm nếu có), cột đứng xuống tầng dưới cùng, tia ngắm tới điểm vừa bắn
function v3Station(c, pr, LV, z0, dark){
  const s = typeof stnCurrent === "function" ? stnCurrent() : null; if(!s) return;
  const q = disp(s), zs = s.H != null && isFinite(s.H) && s.H !== 0 ? s.H - zBase() : (LV.length > 1 ? LV[0] : z0);
  const P = pr(q.x, q.y, zs), G0 = pr(q.x, q.y, LV.length > 1 ? LV[0] : z0);
  c.strokeStyle = dark ? "#9fb0c0" : "#56636f"; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(G0[0], G0[1]); c.stroke();
  const last = pts[pts.length - 1]; if(last){ const d = disp(last), zl = zU(last); const M = pr(d.x, d.y, zl == null ? z0 : zl); c.strokeStyle = "#d97706"; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(M[0], M[1]); c.stroke(); c.globalAlpha = 1; }
  c.setLineDash([]);
  const H = 34, W = typeof STN_IMG !== "undefined" && STN_IMG.complete && STN_IMG.naturalWidth ? H * STN_IMG.naturalWidth / STN_IMG.naturalHeight : 0;
  if(W) c.drawImage(STN_IMG, P[0] - W/2, P[1] - H, W, H); else { c.fillStyle = "#d97706"; c.beginPath(); c.arc(P[0], P[1] - 8, 7, 0, Math.PI*2); c.fill(); }
  c.font = "bold 11px " + css("--sans"); c.fillStyle = dark ? "#e6edf3" : "#1d2125"; c.fillText(String(s.id || "Trạm"), P[0] + (W/2 || 8) + 3, P[1] - 6);
}
// ký hiệu độ lệch kiểu 2D tại tâm thiết kế: mũi tên ΔX (theo phương X), ΔY (theo phương Y) dài cố định trên màn hình, số mm ở đầu mũi tên, vòng ΔZ có dấu
function v3Sym(c, p, P3, LV, dark, txt){
  const multi = LV.length > 1, base = multi ? LV_COL[(p.lv || 0) % LV_COL.length] : (css("--dpg") || "#1d7f3f"), red = "#c0261e";
  const D = P3(p.x, p.y, p.zd), nm = typeof hideNames === "function" && hideNames() ? "" : String(p.id);
  const unit = (dx, dy)=>{ const q = P3(p.x + dx, p.y + dy, p.zd), L = Math.hypot(q[0] - D[0], q[1] - D[1]); return L < 1e-6 ? null : [(q[0] - D[0])/L, (q[1] - D[1])/L]; };
  const ux = unit(1, 0), uy = unit(0, 1), AL = 24, mm = v=>{ const r = Math.round(v*1000); return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r); };
  // tâm thiết kế + chấm điểm (mốc K: tam giác)
  c.strokeStyle = dark ? "#cfd8e3" : "#56636f"; c.lineWidth = 1.2; c.beginPath(); c.arc(D[0], D[1], 5, 0, Math.PI*2); c.stroke();
  c.fillStyle = base; c.beginPath(); if(p.k){ c.moveTo(D[0], D[1] - 7); c.lineTo(D[0] - 6, D[1] + 5); c.lineTo(D[0] + 6, D[1] + 5); } else c.arc(D[0], D[1], 3.2, 0, Math.PI*2); c.fill();
  const dv = p.d; let sx = 0, sy = 0;
  if(dv && txt){ // khung 3D nhiều sàn: ghi số ΔX/ΔY/ΔZ (mm) như ban đầu, thành phần vượt ghi đỏ
    const parts = [[/x/.test(dv.na||"") || dv.hx ? null : p.dx, dv.ox], [/y/.test(dv.na||"") || dv.hy ? null : p.dy, dv.oy], [p.dh, dv.oz]];
    c.font = "bold 11px " + css("--mono"); let x = D[0] + 7; const y = D[1] + (nm ? 8 : -6);
    parts.forEach(([v, o], i)=>{ const t = (v == null ? "—" : mm(v)) + (i < 2 ? "/" : ""); c.fillStyle = o ? red : base; c.fillText(t, x, y); x += c.measureText(t).width; });
  }
  else if(dv){
    c.font = "bold 11px " + css("--mono"); c.textBaseline = "middle";
    const arrow = (u, v, over)=>{ if(!u) return; const r = Math.round(v*1000), s = r === 0 ? 1 : Math.sign(r), d = [u[0]*s, u[1]*s];
      const col = over ? red : base, A = [D[0] + d[0]*6, D[1] + d[1]*6], B = [D[0] + d[0]*AL, D[1] + d[1]*AL]; sx += d[0]; sy += d[1];
      { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
        const an = Math.atan2(d[1], d[0]); c.fillStyle = col; c.beginPath(); c.moveTo(B[0] + d[0]*4, B[1] + d[1]*4); c.lineTo(B[0] - 6*Math.cos(an - 0.45), B[1] - 6*Math.sin(an - 0.45)); c.lineTo(B[0] - 6*Math.cos(an + 0.45), B[1] - 6*Math.sin(an + 0.45)); c.fill(); }
      const t = r === 0 ? "0" : String(Math.abs(r)), tw = c.measureText(t).width, T = [B[0] + d[0]*(tw/2 + 7), B[1] + d[1]*9];
      c.fillStyle = dark ? "rgba(17,22,27,.8)" : "rgba(247,249,251,.85)"; c.fillRect(T[0] - tw/2 - 2, T[1] - 7, tw + 4, 14);
      c.fillStyle = col; c.textAlign = "center"; c.fillText(t, T[0], T[1]); c.textAlign = "start"; };
    if(!/x/.test(dv.na||"") && !dv.hx) arrow(ux, p.dx, dv.ox);
    if(!/y/.test(dv.na||"") && !dv.hy) arrow(uy, p.dy, dv.oy);
    if(p.dh != null){ // vòng ΔZ ở góc đối diện hai mũi tên
      const L = Math.hypot(sx, sy) || 1, o = [-sx/L*20, -sy/L*20 - (sx === 0 && sy === 0 ? 20 : 0)], Z = [D[0] + o[0], D[1] + o[1]];
      const t = mm(p.dh); c.font = "bold 10px " + css("--mono"); const R = Math.max(10, c.measureText(t).width/2 + 4);
      c.fillStyle = dark ? "#11161b" : "#fff"; c.beginPath(); c.arc(Z[0], Z[1], R, 0, Math.PI*2); c.fill();
      c.strokeStyle = dv.oz ? red : base; c.lineWidth = 1.5; c.stroke(); c.fillStyle = dv.oz ? red : base; c.textAlign = "center"; c.fillText(t, Z[0], Z[1] + 0.5); c.textAlign = "start"; }
    c.textBaseline = "alphabetic";
  }
  if(nm){ c.font = "bold 11px " + css("--sans"); c.fillStyle = dark ? "#e6edf3" : "#1d2125"; c.fillText(nm, D[0] + 6, D[1] - 8); }
}
/* ---------- Khung nhiều sàn ở chế độ 2D: chỉ hiện điểm + độ lệch của sàn đang bắn; tên sàn + độ lệch của sàn ở dưới cùng ---------- */
const FL = {cur: 0, n: -1};
function flMulti(){ const L = typeof frameLevels === "function" ? frameLevels() : null; return L && L.length > 1 ? L : null; }
function flVisible(p){ const L = flMulti(); return !L || (typeof V3 !== "undefined" && V3.on) || levelOf(p, L) === FL.cur; }
function flWrapDraw(){
  const d0 = window.draw; if(typeof d0 !== "function" || d0.__fl) return;
  const w = function(){
    const L = flMulti(); if(!L || V3.on){ flBar(L); return d0.apply(this, arguments); }
    if(pts.length !== FL.n){ if(pts.length > FL.n && pts.length) FL.cur = levelOf(pts[pts.length-1], L); FL.n = pts.length; }   // bắn điểm mới → chuyển về sàn của điểm đó
    FL.cur = Math.max(0, Math.min(FL.cur, L.length - 1));
    const all = pts; let r;
    try{ pts = all.filter(p=>levelOf(p, L) === FL.cur); r = d0.apply(this, arguments); } finally { pts = all; }
    flBar(L); return r;
  };
  w.__fl = true; window.draw = w;
}
// tuỳ chọn ẩn / hiện tên sàn trên màn hình (Cài đặt hiển thị › Tên sàn); báo cáo PDF vẫn in tên sàn
function flNmOn(){ try{ return localStorage.getItem("ts16_flnm") !== "0"; }catch(e){ return true; } }
function flNmSet(v){ try{ localStorage.setItem("ts16_flnm", v ? "1" : "0"); }catch(e){} draw(); if(typeof V3 !== "undefined" && V3.on) v3Draw(); }
function flBar(L){
  let b = $("flBar");
  // chỉ hiện khi đã có điểm ở ≥ 2 sàn (hoặc đang xem sàn trên); ẩn khi đang định vị (thanh calBar dùng chỗ dưới màn hình)
  const used = L ? new Set(pts.map(p=>levelOf(p, L))) : null;
  if(!L || V3.on || !(used.size > 1 || FL.cur > 0) || ($("calBar") && !$("calBar").hidden)){ if(b) b.hidden = true; return; }
  if(!b){ const W0 = $("wrap"); if(!W0) return; b = document.createElement("div"); b.id = "flBar"; b.className = "flbar"; W0.appendChild(b);
    b.addEventListener("click", e=>{ const t = e.target.closest("[data-f]"); if(!t) return; const L2 = flMulti(); if(!L2) return;
      if(t.dataset.f === "p"){ FL.cur = (FL.cur - 1 + L2.length) % L2.length; draw(); }
      else if(t.dataset.f === "n"){ FL.cur = (FL.cur + 1) % L2.length; draw(); }
      else if(t.dataset.f === "nm" && typeof pvTxEdit === "function") pvTxEdit("fl:" + FL.cur, levelName(FL.cur, L2), v=>{ REP.edt = REP.edt || {}; if(v == null || v === "") delete REP.edt["fl:" + FL.cur]; else REP.edt["fl:" + FL.cur] = v.slice(0, 60); try{ pvSaveRep(); }catch(err){} draw(); });
    }); }
  const P = pts.filter(p=>levelOf(p, L) === FL.cur && !p.noRep); let n = 0, ok = 0, bad = 0, mx = 0;
  P.forEach(p=>{ const d = devOn() ? deviation(p) : null; if(!d) return; n++; if(d.ok) ok++; else bad++; if(d.d > mx) mx = d.d; });
  const col = LV_COL[FL.cur % LV_COL.length];
  b.innerHTML = `<button type="button" data-f="p" aria-label="Sàn dưới">◀</button><button type="button" class="flnm" data-f="nm" style="color:${col};border-color:${col}" title="Chạm để đổi tên sàn (in vào báo cáo)">${flNmOn() ? esc(levelName(FL.cur, L)) + ' <span aria-hidden="true">✎</span>' : "Sàn " + (FL.cur + 1) + "/" + L.length}</button><button type="button" data-f="n" aria-label="Sàn trên">▶</button>`
    + `<span class="flst">${P.length} điểm${n ? ` · <b class="ok">Đạt ${ok}</b> · <b class="${bad ? "bad" : "ok"}">Vượt ${bad}</b> · lớn nhất ${(mx*1000).toFixed(1)} mm` : ""}</span>`;
  b.hidden = false;
}
// ống / đường người dùng vẽ (Bản vẽ › Vẽ ống / Vẽ đường thẳng) trong 3D: vòng mặt cắt ở mỗi mối nối + 4 đường sinh + đường tâm
// bao lồi (monotone chain) các điểm màn hình [x, y]
function v3Hull(P){ const p = P.map(q=>[q[0], q[1]]).sort((a, b)=>a[0] - b[0] || a[1] - b[1]); if(p.length < 3) return p;
  const cr = (o, a, b)=>(a[0] - o[0])*(b[1] - o[1]) - (a[1] - o[1])*(b[0] - o[0]), lo = [], up = [];
  for(const q of p){ while(lo.length >= 2 && cr(lo[lo.length-2], lo[lo.length-1], q) <= 0) lo.pop(); lo.push(q); }
  for(let i = p.length - 1; i >= 0; i--){ const q = p[i]; while(up.length >= 2 && cr(up[up.length-2], up[up.length-1], q) <= 0) up.pop(); up.push(q); }
  up.pop(); lo.pop(); return lo.concat(up); }
function v3Pipes(c, pr, z0, dark){
  if(typeof PLN === "undefined" || !PLN.list.length) return;
  PLN.list.forEach(l=>{
    if(l.kind === "trap"){ c.strokeStyle = "#1d6fd1"; c.lineWidth = 2; c.setLineDash([]);
      trSegs(l).forEach(s=>{ const a = pr(s.p0.x, s.p0.y, z0), b = pr(s.p1.x, s.p1.y, z0); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); });
      if(!plNoNames()){ const F = trFrame(l), tq = F.at(F.lv[F.lv.length - 1].xm, F.Ht), t = pr(tq.x, tq.y, z0); c.fillStyle = "#1d6fd1"; c.font = "bold 12px " + css("--sans"); c.fillText(l.name || "", t[0] + 4, t[1] - 6); }
      return; }
    const g = plGeom(l), S = plSegs(l), zc = ch=>plZc(l, ch, z0);
    const P = (ch, h, v)=>pr(l.a.x + g.ux*ch + g.nx*h, l.a.y + g.uy*ch + g.ny*h, zc(ch) + v);
    const line = (a, b)=>{ c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
    if(l.kind === "pipe"){
      S.forEach((s, k)=>{ const r = s.d/2000, col = PL_COL[k % PL_COL.length];
        // viền màu bao quanh đoạn ống: bao lồi hình chiếu 2 vòng tròn đầu đoạn = đường bao thật của hình trụ, tô nhạt + viền đậm
        const hp = []; [s.c0, s.c1].forEach(ch=>{ for(let i = 0; i < 48; i++){ const t = i/48*Math.PI*2; hp.push(P(ch, r*Math.cos(t), r*Math.sin(t))); } });
        const hull = v3Hull(hp); if(hull.length > 2){ c.beginPath(); hull.forEach((q, i)=>i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
          if(plFillOn()){ c.fillStyle = col; c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1; } c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([]); c.stroke(); }
        c.strokeStyle = col; c.lineWidth = 1.8; c.setLineDash([]);
        [s.c0, s.c1].forEach(ch=>{ c.beginPath(); for(let i = 0; i <= 32; i++){ const t = i/32*Math.PI*2, q = P(ch, r*Math.cos(t), r*Math.sin(t)); if(i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); } c.stroke(); });
        c.globalAlpha = 0.8; [[r, 0], [-r, 0], [0, r], [0, -r]].forEach(([h, v])=>line(P(s.c0, h, v), P(s.c1, h, v))); c.globalAlpha = 1;
        if(!plNoNames()){ const m = P((s.c0 + s.c1)/2, 0, r); c.fillStyle = col; c.font = "bold 12px " + css("--sans"); c.fillText(`Ø${s.d}`, m[0] + 4, m[1] - 6); } });
    }
    const e = plLen(l); c.strokeStyle = "#e1442f"; c.lineWidth = 2.4; c.setLineDash([12, 4, 3, 4]); line(P(0, 0, 0), P(e, 0, 0)); c.setLineDash([]);
    if(!plNoNames()){ const t = P(0, 0, 0); c.fillStyle = "#e1442f"; c.font = "bold 12px " + css("--sans"); c.fillText((l.name || "") + " · tâm", t[0] + 6, t[1] - 6); }
  });
}
function v3Init(){
  const cv = $("cv3"); if(!cv) return;
  const P = new Map(); let pin = null, last = null;
  cv.addEventListener("pointerdown", e=>{ cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY];
    if(P.size === 2){ const [a, b] = [...P.values()]; pin = {d: Math.hypot(a[0]-b[0], a[1]-b[1]), z: V3.zoom, c: [(a[0]+b[0])/2, (a[1]+b[1])/2], px: V3.panX, py: V3.panY}; } });
  cv.addEventListener("pointermove", e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]);
    if(P.size >= 2 && pin){ const [a, b] = [...P.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]), cc = [(a[0]+b[0])/2, (a[1]+b[1])/2];
      V3.zoom = Math.max(0.02, Math.min(80, pin.z * d / Math.max(1, pin.d))); V3.panX = pin.px + cc[0] - pin.c[0]; V3.panY = pin.py + cc[1] - pin.c[1]; v3Draw(); return; }
    if(!last) return; const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY];
    if(e.shiftKey || e.button === 2 || e.buttons === 4){ V3.panX += dx; V3.panY += dy; }
    else { V3.az += dx * 0.008; V3.el = Math.max(0, Math.min(Math.PI/2, V3.el + dy * 0.008)); }
    v3Draw(); });
  let down = null;
  cv.addEventListener("pointerdown", e=>{ down = {x:e.clientX, y:e.clientY, t:Date.now()}; }, true);
  const near = e=>{ const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; let b = null, bd = 34;
    (V3.nodes || []).forEach(n=>{ const d = Math.hypot(n.sx - px, n.sy - py); if(d < bd){ bd = d; b = n; } }); return b; };
  cv.addEventListener("pointerup", e=>{ if(!down || !V3.giz) return; const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    if(Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || Math.hypot(px - V3.giz.x, py - V3.giz.y) > V3.giz.r) return;
    down = null; V3.el = 0.55; V3.az = -0.6; V3.zoom = 1; V3.panX = V3.panY = 0; V3.toO = true; v3Save(); v3Draw(); }, true);
  cv.addEventListener("pointerup", e=>{ if(!down || typeof pickCb === "undefined" || !pickCb) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
    if(moved > 8) return; const n = near(e); if(!n){ toast("Chạm gần một nút khung (giao trục)"); return; }
    V3.pick = {x:n.x, y:n.y, z:n.z}; V3.hover = null; pickCb(n.x, n.y); v3Draw(); }, true);
  cv.addEventListener("pointermove", e=>{ if(typeof pickCb === "undefined" || !pickCb || e.pointerType === "touch") return; const n = near(e); if(n !== V3.hover){ V3.hover = n; v3Draw(); } });
  const up = e=>{ P.delete(e.pointerId); if(P.size < 2) pin = null; if(!P.size){ last = null; v3Save(); } else last = [...P.values()][0]; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e=>{ e.preventDefault(); V3.zoom = Math.max(0.02, Math.min(80, V3.zoom * Math.exp(-e.deltaY*0.0015))); v3Draw(); }, {passive:false});
  $("v3Bar").addEventListener("click", e=>{ const b = e.target.closest("button"); if(!b) return;
    if(b.dataset.zk){ V3.k = +b.dataset.zk; v3Ui(); v3Save(); v3Draw(); return; }
    const v = b.dataset.v;
    if(v === "lv"){ if(typeof fpGrid === "function") fpGrid(); return; }
    if(v === "ex"){ V3.ex = !V3.ex; v3Ui(); v3Save(); V3.zoom = 1; V3.panX = V3.panY = 0; v3Draw(); return; }
    if(v === "top"){ V3.el = Math.PI/2; V3.az = 0; } else if(v === "iso"){ V3.el = 0.55; V3.az = -0.6; } else if(v === "side"){ V3.el = 0.02; V3.az = 0; } else if(v === "x"){ v3Toggle(false); return; }
    V3.zoom = 1; V3.panX = V3.panY = 0; v3Save(); v3Draw(); });
  $("z3d").onclick = ()=>v3Toggle();
  window.addEventListener("resize", ()=>{ if(V3.on) v3Draw(); });
  // vẽ lại khi màn hình đo vẽ lại (điểm mới, đổi cài đặt…); bọc lọc sàn (2D) ở trong cùng để 3D vẫn thấy mọi sàn
  flWrapDraw();
  const d0 = window.draw; if(typeof d0 === "function") window.draw = function(){ const r = d0.apply(this, arguments); if(V3.on) v3Draw(); return r; };
}
