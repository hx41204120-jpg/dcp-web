/* ---------- Bản vẽ › Vẽ đường thẳng / Vẽ ống ----------
   Đường thẳng: chạm 2 điểm (điểm đo, đỉnh bản vẽ – có bắt điểm) → đường chuẩn, có offset song song (mm, đầu = cuối).
   Ống: đường tâm 2 điểm + bảng đoạn ống (Ø mm, chiều dài m, chainage cộng dồn) – các đoạn khác Ø nối lại, vẽ đúng Ø.
   Độ lệch: điểm đo gần đường / ống được tính về ĐƯỜNG THẲNG TÂM (chiếu vuông góc → chainage):
     – đường thẳng: lệch ngang = khoảng vuông góc − offset; lệch đứng so với đường nối cao độ 2 đầu (nếu 2 đầu là điểm đo).
     – ống: điểm trên đường đỉnh (gần tâm theo mặt bằng) → lệch ĐỨNG = (H − R) − cao độ tâm chuẩn; điểm trên đường hông
       (cách tâm ≈ R) → lệch NGANG = (khoảng vuông góc − R) theo phía; R = Ø/2 của đoạn chứa điểm. */
const PLN = { list: [], sel: -1 };
try{ const o = JSON.parse(localStorage.getItem("ts16_pl") || "null"); if(o && Array.isArray(o.list)) PLN.list = o.list; }catch(e){}
function plSave(){ try{ localStorage.setItem("ts16_pl", JSON.stringify({list: PLN.list})); }catch(e){} if(typeof DEVVER !== "undefined") DEVVER++; try{ undoMark(); }catch(e){} }
const PL_COL = ["#1d6fd1", "#d97706", "#7b3fb5", "#0f9d8a", "#c2185b", "#6d4c41"];

// Ẩn tên (nút Aa / Ẩn tên): ẩn cả tên ống, chữ đoạn, chainage
function plNoNames(){ const e = document.getElementById("labels"); return !!(e && e.value === "none"); }
// tô màu các đoạn ống (2D + 3D) – tuỳ chọn ẩn trong Cài đặt hiển thị
function plFillOn(){ try{ return localStorage.getItem("ts16_plfill") !== "0"; }catch(e){ return true; } }
function plFillSet(v){ try{ localStorage.setItem("ts16_plfill", v ? "1" : "0"); }catch(e){} if(typeof DEVVER !== "undefined") DEVVER++; draw(); if(typeof V3 !== "undefined" && V3.on) v3Draw(); }
// điểm bắt trong 3D: node hình thang (cao độ z0), đầu / mối nối ống tại cao độ tâm
function plSnap3(z0){ const out = []; if(typeof PLN === "undefined") return out;
  PLN.list.forEach(l=>{ if(l.kind === "trap"){ trNodes(l).forEach(q=>out.push({x: q.x, y: q.y, z: z0})); return; }
    const g = plGeom(l), chs = l.kind === "pipe" ? [0].concat(plSegs(l).map(s=>s.c1)) : [0, g.L];
    chs.forEach(ch=>out.push({x: l.a.x + g.ux*ch, y: l.a.y + g.uy*ch, z: plZc(l, ch, z0)}));
    // ống trong 3D: điểm đỉnh (tâm + R) và 2 điểm hông (tâm ± R ngang) ở đầu / cuối mỗi đoạn và giữa đoạn
    if(l.kind === "pipe") plSegs(l).forEach(s=>{ const r = s.d/2000; [s.c0, (s.c0 + s.c1)/2, s.c1].forEach(ch=>{ const x = l.a.x + g.ux*ch, y = l.a.y + g.uy*ch, zc = plZc(l, ch, z0);
      out.push({x, y, z: zc + r}, {x: x + g.nx*r, y: y + g.ny*r, z: zc}, {x: x - g.nx*r, y: y - g.ny*r, z: zc}); }); }); });
  return out; }
// chiếu vuông góc lên đường tâm ống / đường gần nhất (để bắt điểm bất kỳ trên đường tâm)
// ống: thêm 2 đường HÔNG (tâm ± R của đoạn) – bắt được điểm trên đỉnh (= đường tâm trên mặt bằng) và điểm bên hông
function plAxisSnap(x, y, lim){ let best = null;
  if(typeof PLN !== "undefined") PLN.list.forEach(l=>{ if(l.kind === "trap") return; const g = plGeom(l), L = plLen(l), vx = x - l.a.x, vy = y - l.a.y, ch = Math.max(0, Math.min(L, vx*g.ux + vy*g.uy));
    const sg = l.kind === "pipe" ? plSegAt(l, ch) : null, offs = sg ? [0, sg.d/2000, -sg.d/2000] : [0];
    offs.forEach(o=>{ const px = l.a.x + g.ux*ch + g.nx*o, py = l.a.y + g.uy*ch + g.ny*o, d = Math.hypot(x - px, y - py); if(d < lim && (!best || d < best.d)) best = {x: px, y: py, d, side: o}; }); });
  return best; }
function plGeom(l){ const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, L = Math.hypot(dx, dy) || 1e-9; return {ux: dx/L, uy: dy/L, nx: -dy/L, ny: dx/L, L}; }
function plSegs(l){ let c = 0; return (l.segs || []).map((s, i)=>{ const o = {i, d: +s.d || 0, L: +s.L || 0, c0: c, c1: c + (+s.L || 0), note: s.note || ""}; c = o.c1; return o; }); }
function plSegAt(l, ch){ const S = plSegs(l); if(!S.length) return null; return S.find(s=>ch >= s.c0 - 1e-6 && ch <= s.c1 + 1e-6) || (ch < 0 ? S[0] : S[S.length-1]); }
// ống: Điểm 2 chỉ cho HƯỚNG – chiều dài = tổng các đoạn nhập vào; đường: max(khoảng cách 1–2, tổng đoạn)
function plLen(l){ const g = plGeom(l), S = plSegs(l), t = S.length ? S[S.length-1].c1 : 0; return l.kind === "pipe" && t > 0 ? t : Math.max(g.L, t); }
// ống: cao độ TÂM theo số liệu nhập (z1 đầu, z2 cuối; trống z2 = z1); chưa nhập → lấy từ điểm đo ở Điểm 1 (đỉnh − R nếu bắn đỉnh)
const plNum = v=>v !== "" && v != null && isFinite(+v);
function plHasZ(l){ return l.kind === "pipe" ? plNum(l.z1) || l.a.H != null : l.a.H != null && l.b.H != null; }
function plZabs(l, ch){ const L = plLen(l) || 1;
  const z1 = plNum(l.z1) ? +l.z1 : l.a.H - (l.topEnds !== false ? ((plSegAt(l, 0) || {d: 0}).d)/2000 : 0), z2 = plNum(l.z2) ? +l.z2 : z1;
  return z1 + (z2 - z1)*Math.max(0, Math.min(1, ch / L)); }
function plEnd(l){ const g = plGeom(l), L = plLen(l); return {x: l.a.x + g.ux*L, y: l.a.y + g.uy*L}; }
// cao độ tâm chuẩn tại chainage (hệ zU); 2 đầu không có cao độ → z0 (cao độ chuẩn của khung / điểm đo)
function plZc(l, ch, z0){ const g = plGeom(l); if(l.kind === "pipe"){ if(plHasZ(l)) return plZabs(l, ch) - zBase(); const ze = typeof ppZcEst === "function" ? ppZcEst(l, ch) : null; return ze != null ? ze - zBase() : z0 || 0; }
  if(l.a.H == null || l.b.H == null) return z0 || 0;
  let za = l.a.H - zBase(), zb = l.b.H - zBase();
  if(l.kind === "pipe" && l.topEnds !== false){ const s0 = plSegAt(l, 0), s1 = plSegAt(l, g.L); za -= (s0 ? s0.d : 0)/2000; zb -= (s1 ? s1.d : 0)/2000; }
  return za + (zb - za)*(ch / g.L); }
function plMaxR(l){ const S = plSegs(l); return S.length ? Math.max(...S.map(s=>s.d))/2000 : 0; }

// độ lệch của điểm đo so với đường / ống gần nhất (null nếu không thuộc đường nào)
function plDev(p){
  if(!PLN.list.length) return null;
  if(typeof ppDev === "function"){ const d = ppDev(p); if(d) return d;      // 1.52: điểm sát ống → tự nhận ĐỈNH (lệch Y) / HÔNG (cao độ Z)
    if(typeof ppKPts === "function" && ppKPts().has(p.id) && typeof ppOwnerK === "function" && ppOwnerK(p)) return null; }     // mốc K1 / K2 trên ống: chỉ định hướng, không tính độ lệch
  const q = disp(p); let best = null;
  const tb = trDev(p, q);
  PLN.list.forEach((l, li)=>{
    if(l.kind === "trap") return;
    const g = plGeom(l), vx = q.x - l.a.x, vy = q.y - l.a.y, ch = vx*g.ux + vy*g.uy, e = vx*g.nx + vy*g.ny;
    const reach = l.kind === "pipe" ? plMaxR(l) + 0.15 : Math.abs((+l.off || 0)/1000) + 0.15;
    if(ch < -0.2 || ch > plLen(l) + 0.2 || Math.abs(e) > reach) return;
    if(!best || Math.abs(e) < Math.abs(best.e)) best = {l, li, g, ch, e};
  });
  if(tb && (!best || Math.abs(tb.e) <= Math.abs(best.e))) return tb.dev;
  if(!best) return null;
  const {l, g, ch, e} = best;
  // cao độ tâm chuẩn: nối cao độ 2 đầu nếu 2 đầu lấy từ điểm đo (ống: đầu là điểm đỉnh → trừ R của đoạn đầu / cuối)
  let zref = null;
  if(l.kind === "pipe"){ if(plHasZ(l)) zref = plZabs(l, ch);
    // chưa nhập cao độ tâm: lấy Cao độ TK (cài đặt độ lệch), hoặc cao độ chuẩn của định vị (mốc K bắn tại tâm ống)
    else { const htk = DEVSET.htk === "" || DEVSET.htk == null ? null : +DEVSET.htk; if(htk != null && isFinite(htk)) zref = zBase() + htk; else if(CAL.T && CAL.T.z0 != null) zref = zBase(); } }
  else if(l.a.H != null && l.b.H != null){ let za = l.a.H, zb = l.b.H;
    if(l.kind === "pipe" && l.topEnds !== false){ const s0 = plSegAt(l, 0), s1 = plSegAt(l, g.L); za -= (s0 ? s0.d : 0)/2000; zb -= (s1 ? s1.d : 0)/2000; }
    zref = za + (zb - za)*Math.max(0, Math.min(1, ch / g.L)); }
  let side = 0, dPer = 0, dz = null, part, R = 0;
  if(l.kind === "pipe"){
    const s = plSegAt(l, ch); R = s ? s.d/2000 : 0;
    // điểm gần trục (trong nửa bán kính): bắn TÂM hoặc bắn ĐỈNH – lệch ngang = khoảng cách tới đường tâm;
    // cao độ: gần đỉnh (tâm + R) hơn thì coi là điểm đỉnh (trừ R), ngược lại là điểm tâm
    if(Math.abs(e) < R*0.5){ dPer = e; side = 0; part = "tâm";
      if(zref != null && p.H != null){ if(Math.abs(p.H - (zref + R)) < Math.abs(p.H - zref)){ part = "đỉnh"; dz = (p.H - R) - zref; } else dz = p.H - zref; } }
    else { part = "hông"; side = Math.sign(e); dPer = e - side*R; }
  } else { part = "đường"; dPer = e - (+l.off || 0)/1000; if(zref != null && p.H != null) dz = p.H - zref; }
  // thành phần ngang đưa về trục bản vẽ (ống / đường gần song song X → chỉ có ΔY, và ngược lại)
  const tx = l.a.x + g.ux*ch + g.nx*(l.kind === "pipe" ? side*R : (+l.off || 0)/1000), ty = l.a.y + g.uy*ch + g.ny*(l.kind === "pipe" ? side*R : (+l.off || 0)/1000);
  const dev = {type: (l.kind === "pipe" ? "ống " : "đường ") + part, tx, ty, cx: tx + g.nx*dPer, cy: ty + g.ny*dPer, qx: q.x, qy: q.y, shift: 0, mem: null,
    dx: g.nx*dPer, dy: g.ny*dPer, d: Math.abs(dPer), dh: dz, pl: {li: best.li, name: l.name, ch, part, R, per: dPer}};
  // ống / đường gần song song trục X hoặc Y (≤ ~10°) → chỉ 1 thành phần; ống chéo → ΔX, ΔY của độ lệch vuông góc
  if(Math.abs(g.ux) > 0.985) dev.na = "x"; else if(Math.abs(g.uy) > 0.985) dev.na = "y";
  const tl = +DEVSET.tol || 0, over = v=>v != null && Math.round(Math.abs(v)*1000) > tl;
  dev.ox = tolPos() && !/x/.test(dev.na||"") && !dev.hx && over(dev.dx); dev.oy = tolPos() && !/y/.test(dev.na||"") && !dev.hy && over(dev.dy); dev.oz = tolZ() && over(dev.dh);
  dev.ok = !dev.ox && !dev.oy && !dev.oz;
  return dev;
}

// vẽ trên màn hình đo 2D
function plDraw2D(){
  if(!PLN.list.length) return;
  const s = view.s;
  ctx.save();
  PLN.list.forEach((l, li)=>{
    if(l.kind === "trap"){ trDraw2D(l, li); return; }
    const g = plGeom(l), A = toPx(l.a.x, l.a.y), B = toPx(l.b.x, l.b.y), P = (ch, off)=>toPx(l.a.x + g.ux*ch + g.nx*off, l.a.y + g.uy*ch + g.ny*off);
    if(l.kind === "pipe"){
      plSegs(l).forEach((sg, k)=>{ const r = sg.d/2000, c = PL_COL[k % PL_COL.length], p1 = P(sg.c0, r), p2 = P(sg.c1, r), p3 = P(sg.c1, -r), p4 = P(sg.c0, -r);
        ctx.fillStyle = c + "44"; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.closePath(); if(plFillOn()) ctx.fill(); ctx.stroke();
        const m = P((sg.c0 + sg.c1)/2, -r - 0.25/Math.max(1, s/100)); ctx.fillStyle = c; ctx.font = "bold 12px " + css("--sans"); ctx.textAlign = "center";
        if(!plNoNames()) ctx.fillText(`Đoạn ${k + 1} · Ø${sg.d} · L${Math.round(sg.L*1000)}`, m[0], m[1] + 12); ctx.textAlign = "start"; });
      // vạch chainage ở các mối nối
      ctx.strokeStyle = css("--fg"); ctx.fillStyle = css("--fg"); ctx.lineWidth = 1; ctx.font = "11px " + css("--mono");
      const S = plSegs(l), joints = [0].concat(S.map(x=>x.c1)), R = plMaxR(l);
      joints.forEach(ch=>{ const a = P(ch, R + 0.05), b = P(ch, R + 0.05 + 18/s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); if(plNoNames()) return; const t = P(ch, R + 0.05 + 24/s); ctx.textAlign = "center"; ctx.fillText("Ch " + Math.round(ch*1000), t[0], t[1]); ctx.textAlign = "start"; });
    }
    // đường thẳng tâm ống (suốt chiều dài ống) / đường chuẩn + offset
    const E = P(plLen(l), 0);
    ctx.strokeStyle = l.kind === "pipe" ? "#e1442f" : css("--fg"); ctx.lineWidth = 2.4; ctx.setLineDash(l.kind === "pipe" ? [16, 5, 3, 5] : []);
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(E[0], E[1]); ctx.stroke(); ctx.setLineDash([]);
    if(l.kind === "pipe"){ ctx.strokeStyle = "#e1442f"; ctx.lineWidth = 2;
      [0].concat(plSegs(l).map(x=>x.c1)).forEach(ch=>{ const q = P(ch, 0); ctx.beginPath(); ctx.moveTo(q[0] - 7, q[1]); ctx.lineTo(q[0] + 7, q[1]); ctx.moveTo(q[0], q[1] - 7); ctx.lineTo(q[0], q[1] + 7); ctx.stroke(); });
      if(!plNoNames()){ const mq = P(plLen(l)/2, 0); ctx.fillStyle = "#e1442f"; ctx.font = "bold 12px " + css("--sans"); ctx.fillText("tâm ống", mq[0] + 6, mq[1] - 6); } }
    if(l.kind !== "pipe" && +l.off){ const o = (+l.off)/1000, a = P(0, o), b = P(g.L, o); ctx.strokeStyle = "#f07d1a"; ctx.lineWidth = 2; ctx.setLineDash([9, 5]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.setLineDash([]);
    [[A, "1"], [l.kind === "pipe" ? E : B, "2"]].forEach(([q, t])=>{ ctx.fillStyle = "#f07d1a"; ctx.beginPath(); ctx.arc(q[0], q[1], 7, 0, Math.PI*2); ctx.fill(); if(plNoNames()) return; ctx.fillStyle = css("--fg"); ctx.font = "bold 12px " + css("--sans"); ctx.fillText(`${l.name || (l.kind === "pipe" ? "Ống" : "Đường")} · ${t}`, q[0] + 9, q[1] - 9); });
    if(PLN.sel === li){ ctx.strokeStyle = "#f2c03b"; ctx.lineWidth = 6; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(E[0], E[1]); ctx.stroke(); ctx.globalAlpha = 1; }
  });
  ctx.restore();
}

// tạo đường / ống: chạm điểm 1 rồi điểm 2 (bắt điểm đo hoặc đỉnh bản vẽ)
function plPickPt(msg, cb){
  if(typeof startPick !== "function") return;
  startPick((x, y)=>{ endPick();
    // gần điểm đo nào thì lấy luôn cao độ của điểm đó (để dựng cao độ tâm chuẩn)
    let best = null, bd = Infinity; pts.forEach(p=>{ const q = disp(p), d = Math.hypot(q.x - x, q.y - y); if(d < bd){ bd = d; best = p; } });
    const o = {x, y}; if(best && bd*view.s < 20){ o.H = best.H; o.pid = best.id; const q = disp(best); o.x = q.x; o.y = q.y; }
    cb(o); }, msg);
}
function plNew(kind){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  const nm = kind === "pipe" ? "Ống" : kind === "trap" ? "Thang" : "Đường";
  const m1 = kind === "trap" ? "Hình thang: chạm GÓC ĐÁY 1 (đầu cạnh đáy lớn)" : `${nm}: chạm ĐIỂM 1 (đầu) – điểm đo hoặc đỉnh bản vẽ`;
  const m2 = kind === "trap" ? "Hình thang: chạm GÓC ĐÁY 2 (cuối cạnh đáy lớn) – hình thang dựng về bên trái hướng 1→2" : kind === "pipe" ? "Ống: chạm 1 điểm theo HƯỚNG ống (chỉ lấy hướng – chiều dài, Ø, cao độ tâm theo số liệu nhập)" : `${nm}: chạm ĐIỂM 2 (cuối)`;
  plPickPt(m1 + ". Esc để huỷ.", a=>{
    plPickPt(m2 + ". Esc để huỷ.", b=>{
      const n = PLN.list.filter(l=>l.kind === kind).length + 1;
      if(kind === "trap"){ const B = Math.round(Math.hypot(b.x - a.x, b.y - a.y)*1000), H = Math.round(B*0.5/2);
        const mk = o=>{ PLN.list.push(Object.assign({kind, a, b, name: `${nm} ${n}`, B, T: Math.round(B*0.6), S: 0, flip: false, axn: "TG", rows: [{h: H, name: "C1"}, {h: H, name: "C2"}]}, o || {}));
          PLN.sel = PLN.list.length - 1; plSave(); draw(); trEdit(PLN.sel); };
        mpick({title: "Kiểu hình thang", items: [{val: "nat", label: "Tự nhiên – chạm thêm 2 góc trên", sub: "cạnh trên song song đáy, lệch tuỳ ý; có trục giữa"}, {val: "eq", label: "Đều – nhập kích thước", sub: "đối xứng qua trục giữa"}], onPick: v=>{
          if(v !== "nat"){ mk(); return; }
          plPickPt("Hình thang: chạm GÓC TRÊN 3 (phía góc đáy 2). Esc để huỷ.", c=>{ plPickPt("Hình thang: chạm GÓC TRÊN 4 (phía góc đáy 1). Esc để huỷ.", d=>{
            const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x)/L, uy = (b.y - a.y)/L, nx = -uy, ny = ux;
            const loc = q=>({u: (q.x - a.x)*ux + (q.y - a.y)*uy - L/2, h: (q.x - a.x)*nx + (q.y - a.y)*ny});
            const C = loc(c), D = loc(d), h = (C.h + D.h)/2, flip = h < 0, xr = Math.max(C.u, D.u), xl = Math.min(C.u, D.u), Hm = Math.round(Math.abs(h)*1000);
            mk({T: Math.round((xr - xl)*1000), S: Math.round((xr + xl)/2*1000), flip, rows: [{h: Math.round(Hm/2), name: "C1"}, {h: Hm - Math.round(Hm/2), name: "C2"}]}); }); }); }});
        return; }
      const l = {kind, a, b, name: `${nm} ${n}`, off: 0, segs: kind === "pipe" ? [{d: 1000, L: +Math.hypot(b.x - a.x, b.y - a.y).toFixed(3)}] : []};
      PLN.list.push(l); PLN.sel = PLN.list.length - 1; plSave(); draw(); plEdit(PLN.sel);
    });
  });
}
// đọc ô số liệu ống: đầu ống X/Y, hướng (Điểm 2 chỉ còn là hướng), cao độ tâm 2 đầu
function plRdPipe(l){ const x = +$("plX").value + rO()[0], y = +$("plY").value + rO()[1], az = +$("plAz").value*Math.PI/180;
  if(isFinite(x) && isFinite(y)){ l.a = Object.assign({}, l.a, {x, y}); }
  if(isFinite(az)){ const d = Math.max(1, plLen(l)); l.b = {x: l.a.x + Math.cos(az)*d, y: l.a.y + Math.sin(az)*d}; }
  const z1 = $("plZ1").value.trim(), z2 = $("plZ2").value.trim(); l.z1 = z1 === "" ? null : +z1; l.z2 = z2 === "" ? null : +z2; }
// sửa đường / ống: tên, offset (đường), bảng đoạn ống (ống)
function plEdit(i){
  const l = PLN.list[i]; if(!l) return;
  if(l.kind === "trap"){ trEdit(i); return; }
  const g = plGeom(l);
  const rows = ()=>plSegs(l).map((s, k)=>`<tr><td>${k + 1}</td><td><input data-k="${k}" data-f="d" type="number" inputmode="decimal" value="${s.d}"></td><td><input data-k="${k}" data-f="L" type="number" inputmode="decimal" step="1" value="${Math.round(s.L*1000)}"></td><td>${Math.round(s.c0*1000)}</td><td>${Math.round(s.c1*1000)}</td><td><input data-k="${k}" data-f="note" type="text" value="${esc(s.note)}" placeholder="côn / lệch tâm…"></td><td><button type="button" data-del="${k}" aria-label="Xoá đoạn ${k + 1}">✕</button></td></tr>`).join("");
  const html = `<div class="plset">
    <label>Tên<input id="plName" type="text" value="${esc(l.name || "")}" maxlength="24"></label>
    ${l.kind === "pipe" ? `<div class="plrow"><label>X đầu ống (mm)<input id="plX" data-mm type="number" inputmode="decimal" step="any" value="${rX(l.a.x).toFixed(3)}"></label><label>Y đầu ống (mm)<input id="plY" data-mm type="number" inputmode="decimal" step="any" value="${rY(l.a.y).toFixed(3)}"></label><label>Hướng (°, từ trục X)<input id="plAz" type="number" inputmode="decimal" step="0.001" value="${(Math.atan2(g.uy, g.ux)*180/Math.PI).toFixed(3)}"></label></div>
      <div class="plrow"><label>Cao độ tâm đầu (mm)<input id="plZ1" data-mm type="number" inputmode="decimal" step="any" placeholder="${l.a.H != null ? "theo điểm đo" : "trống"}" value="${plNum(l.z1) ? (+l.z1).toFixed(3) : ""}"></label><label>Cao độ tâm cuối (mm)<input id="plZ2" data-mm type="number" inputmode="decimal" step="any" placeholder="= đầu" value="${plNum(l.z2) ? (+l.z2).toFixed(3) : ""}"></label></div>
      <div class="plinf">Điểm chạm thứ 2 chỉ lấy hướng. Ống và đường tâm vẽ theo số liệu: đầu ống, hướng, các đoạn Ø / dài, cao độ tâm.</div>`
    : `<div class="plinf">Điểm 1 → 2: <b>${Math.round(g.L*1000)} mm</b>${l.a.H != null && l.b.H != null ? ` · cao độ 2 đầu ${l.a.H.toFixed(3)} / ${l.b.H.toFixed(3)}` : " · 2 đầu chưa có cao độ (chạm vào điểm đo để lấy)"}</div>`}
    ${l.kind === "pipe" ? `<table class="plt"><thead><tr><th>Đoạn</th><th>Ø (mm)</th><th>Dài (mm)</th><th>Ch đầu (mm)</th><th>Ch cuối (mm)</th><th>Ghi chú</th><th></th></tr></thead><tbody id="plRows">${rows()}</tbody></table>
      <div class="plbt"><button type="button" id="plAdd">+ Thêm đoạn</button><span id="plSum"></span></div>
      <label class="chk"><input type="checkbox" id="plTop"${l.topEnds !== false ? " checked" : ""}> Điểm 1, 2 bắn trên đỉnh ống (cao độ tâm = đỉnh − R)</label>
      <label class="chk"><input type="checkbox" id="plFill"${plFillOn() ? " checked" : ""}> Tô màu các đoạn ống (2D + 3D)</label>
      <h4 style="margin:10px 0 4px">Độ thẳng ống – bắn đỉnh (lệch Y) / hông (cao độ Z)</h4>
      <div class="plrow"><label>Lùi đầu (mm)<input id="ppOa" type="number" inputmode="decimal" step="10" value="${l.offA != null ? l.offA : 200}"></label><label>Lùi cuối (mm)<input id="ppOb" type="number" inputmode="decimal" step="10" value="${l.offB != null ? l.offB : 200}"></label><label>Tổng dài thiết kế (mm)<input id="ppLt" type="number" inputmode="decimal" step="1" placeholder="${Math.round(plLen(l)*1000)}" value="${l.Ltk ? l.Ltk : ""}"></label></div>
      <div class="plrow"><label>Dung sai ± (mm)<input id="ppTa" type="number" inputmode="decimal" step="0.5" value="${ppTol(l).abs}"></label><label>Theo mm/m<input id="ppTr" type="number" inputmode="decimal" step="0.1" value="${ppTol(l).rate}"></label><label>Lệch kề ≤ (mm)<input id="ppTj" type="number" inputmode="decimal" step="0.5" value="${ppTol(l).adj}"></label></div>
      <div class="plrow"><label>Phía hông bắn<select id="ppSd"><option value="R"${(l.sideDir || "R") === "R" ? " selected" : ""}>Phải (theo hướng đầu → cuối)</option><option value="L"${l.sideDir === "L" ? " selected" : ""}>Trái</option></select></label></div>
      <div class="plbt"><button type="button" id="ppAuto" class="pri">Bắn ống – tự nhận đỉnh / hông</button></div>
      <div class="plbt"><button type="button" id="ppTop">① Đo đường ĐỈNH${l.uid ? ` (${ppPts(l, "top").length} điểm)` : ""}</button><button type="button" id="ppSide">② Đo đường HÔNG${l.uid ? ` (${ppPts(l, "side").length} điểm)` : ""}</button></div>
      <div class="plinf">Lùi đầu / cuối: điểm bắn đầu – cuối cách đầu ống bao nhiêu. Đỉnh → lệch ngang Y, hông → cao độ Z; tham chiếu = 2 điểm xa nhất của mỗi loại. Kích thước thiết kế từng đoạn: nhập ô "KT TK" trên thanh ống lúc bắn (hoặc bấm vào số kích thước trong báo cáo). ① / ② = gán cứng loại điểm.</div>`
    : `<label>Offset song song (mm, đầu = cuối)<input id="plOff" type="number" inputmode="decimal" value="${+l.off || 0}"></label>`}
    <div class="plbt"><button type="button" id="plDel" class="bad">Xoá ${l.kind === "pipe" ? "ống" : "đường"} này</button></div></div>`;
  ctrDlg(l.kind === "pipe" ? "Vẽ ống – các đoạn ống" : "Vẽ đường thẳng", html, ()=>{
    l.name = $("plName").value.trim() || l.name;
    if(l.kind === "pipe"){ l.topEnds = $("plTop").checked; plRdPipe(l); } else l.off = +$("plOff").value || 0;
    plSave(); draw();
  }, "Lưu");
  const sum = ()=>{ const S = plSegs(l), t = S.length ? S[S.length-1].c1 : 0, d = (t - g.L)*1000, el = $("plSum");
    if(el && l.kind === "pipe"){ el.innerHTML = `Tổng chiều dài ống <b>${Math.round(t*1000)} mm</b>`; return; }
    if(el) el.innerHTML = `Tổng ${Math.round(t*1000)} mm · ${Math.abs(d) <= 20 ? `<b class="ok">khớp khoảng cách Điểm 1–2</b>` : `<b class="bad">lệch ${d >= 0 ? "+" : ""}${d.toFixed(0)} mm so với khoảng cách Điểm 1–2 – kiểm tra lại số liệu / mối nối</b>`}`; };
  const bind = ()=>{ const T = $("plRows"); if(!T) return;
    T.querySelectorAll("input").forEach(inp=>inp.onchange = ()=>{ const s = l.segs[+inp.dataset.k]; if(!s) return; s[inp.dataset.f] = inp.dataset.f === "note" ? inp.value : inp.dataset.f === "L" ? (+inp.value)/1000 : +inp.value; T.innerHTML = rows(); bind(); sum(); plSave(); draw(); });
    T.querySelectorAll("[data-del]").forEach(b=>b.onclick = ()=>{ l.segs.splice(+b.dataset.del, 1); T.innerHTML = rows(); bind(); sum(); plSave(); draw(); }); };
  if(l.kind === "pipe"){ ["plX", "plY", "plAz", "plZ1", "plZ2"].forEach(id=>$(id).onchange = ()=>{ plRdPipe(l); plSave(); draw(); }); $("plFill").onchange = ()=>plFillSet($("plFill").checked);
    const ppRd = ()=>{ l.tol = {abs: +$("ppTa").value || 3, rate: +$("ppTr").value || 1, adj: +$("ppTj").value || 2}; l.sideDir = $("ppSd").value;
      l.offA = $("ppOa").value === "" ? 200 : +$("ppOa").value; l.offB = $("ppOb").value === "" ? 200 : +$("ppOb").value; l.Ltk = +$("ppLt").value > 0 ? +$("ppLt").value : null; plSave(); if(typeof DEVVER !== "undefined") DEVVER++; };
    ["ppTa", "ppTr", "ppTj", "ppSd", "ppOa", "ppOb", "ppLt"].forEach(id=>$(id).onchange = ppRd);
    $("ppAuto").onclick = ()=>{ ppRd(); ppStart(i, "auto"); };
    $("ppTop").onclick = ()=>{ ppRd(); ppStart(i, "top"); }; $("ppSide").onclick = ()=>{ ppRd(); ppStart(i, "side"); }; }
  if($("plAdd")) $("plAdd").onclick = ()=>{ const S = plSegs(l), rest = Math.max(0, g.L - (S.length ? S[S.length-1].c1 : 0)); l.segs.push({d: S.length ? S[S.length-1].d : 1000, L: l.kind === "pipe" ? (S.length ? S[S.length-1].L : 1) : +rest.toFixed(3)}); $("plRows").innerHTML = rows(); bind(); sum(); plSave(); draw(); };
  $("plDel").onclick = ()=>{ $("ctrDlg").hidden = true; PLN.list.splice(i, 1); plSave(); draw(); toast("Đã xoá " + (l.name || ""), 1800); };
  bind(); sum();
}
// danh sách đường / ống + bảng độ lệch theo chainage
function plTable(){
  const rows = [];
  pts.forEach(p=>{ const d = deviation(p); if(d && d.pl) rows.push({p, d}); });
  rows.sort((a, b)=>(a.d.pl.li - b.d.pl.li) || (a.d.pl.ch - b.d.pl.ch));
  const f = v=>v == null ? "—" : (v >= 0 ? "+" : "") + (v*1000).toFixed(1);
  const html = rows.length ? `<table class="plt"><thead><tr><th>Đường / ống</th><th>Chainage (mm)</th><th>Điểm</th><th>Vị trí</th><th>Lệch ngang (mm)</th><th>Lệch đứng (mm)</th></tr></thead><tbody>${rows.map((r, k)=>{ const prev = rows[k-1], jump = prev && prev.d.pl.li === r.d.pl.li && prev.d.pl.part === r.d.pl.part ? Math.abs((r.d.pl.part === "đỉnh" ? (r.d.dh || 0) - (prev.d.dh || 0) : r.d.pl.per - prev.d.pl.per))*1000 : 0;
      return `<tr${!r.d.ok ? ' class="bad"' : ""}><td>${esc(r.d.pl.name || "")}</td><td>${Math.round(r.d.pl.ch*1000)}</td><td>${esc(r.p.id)}</td><td>${r.d.pl.part}</td><td>${r.d.pl.part === "đỉnh" ? "—" : f(r.d.pl.per)}</td><td>${f(r.d.dh)}${jump > (+DEVSET.tol || 0) ? ` <small class="bad">Δ liền kề ${jump.toFixed(1)}</small>` : ""}</td></tr>`; }).join("")}</tbody></table>`
    : `<p>Chưa có điểm đo nào nằm trên đường / ống đã vẽ.</p>`;
  ctrDlg("Độ lệch theo chainage", `<div class="plset">${html}</div>`, ()=>{}, "Đóng");
}

// Chọn & xoá đối tượng: chạm vào ống / đường đã vẽ hoặc điểm đo → Sửa / Xoá (Hoàn tác được)
function plHit(x, y){
  let best = null;
  PLN.list.forEach((l, li)=>{ if(l.kind === "trap"){ const e = trSegs(l).reduce((m, s)=>Math.min(m, trDist(s, x, y).d), Infinity); if(e <= 14/view.s && (!best || e < best.d)) best = {li, d: e}; return; }
    const g = plGeom(l), vx = x - l.a.x, vy = y - l.a.y, ch = vx*g.ux + vy*g.uy, e = Math.abs(vx*g.nx + vy*g.ny);
    if(ch < -0.3 || ch > plLen(l) + 0.3) return; const r = (l.kind === "pipe" ? (plSegAt(l, ch) || {d: 0}).d/2000 : 0) + 14/view.s;
    if(e <= r && (!best || e < best.d)) best = {li, d: e}; });
  return best;
}
function pickDelete(){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  startPick((x, y)=>{ endPick();
    const raw = pickRaw || toPx(x, y), [rx, ry] = raw, NAME = {x: "ΔX", y: "ΔY", z: "ΔZ"};
    let bp = null, bd = Infinity; pts.forEach((p, i)=>{ if(typeof flVisible === "function" && !flVisible(p)) return; const q = disp(p), d = Math.hypot(q.x - x, q.y - y); if(d < bd){ bd = d; bp = i; } });
    const items = [], h = plHit(x, y);
    // 1) con số độ lệch (ΔX / ΔY / vòng ΔZ) ở chỗ chạm
    let lh = null; if(typeof LAB !== "undefined") for(let k = LAB.hit.length - 1; k >= 0; k--){ const b = LAB.hit[k].b, m = 6; if(rx >= b.x - m && rx <= b.x + b.w + m && ry >= b.y - m && ry <= b.y + b.h + m){ lh = LAB.hit[k]; break; } }
    if(lh){ const nm = `số ${NAME[lh.k]} điểm ${lh.p.id}`, ed = lh.p.labTxt && lh.p.labTxt[lh.k] != null;
      items.push({val: "lt", label: `Sửa ${nm}`, sub: ed ? `đang hiện "${lh.p.labTxt[lh.k]}" (đã sửa tay)` : "chỉ đổi chữ hiển thị, màn hình + báo cáo"}, {val: "lh", label: `Ẩn ${nm}`});
      if(ed) items.push({val: "lr", label: `Trả ${nm} về số đo gốc`}); }
    // 2) kích thước đo khoảng cách
    const mh = typeof meHit === "function" ? meHit(rx, ry) : null;
    if(mh){ MEAS.sel = mh.i; items.push({val: "me", label: `Sửa kích thước ${meText(MEAS.list[mh.i])}`, sub: "chữ, vị trí, phương đo"}, {val: "md", label: "Xoá kích thước này", sub: "có thể Hoàn tác ↶"}); }
    // 3) điểm đo
    if(bp != null && bd*view.s < 22){ const p = pts[bp]; items.push({val: "pn" + bp, label: `Đổi tên điểm ${p.id}`}, {val: "p" + bp, label: `Xoá điểm ${p.id}`, sub: "có thể Hoàn tác ↶"}); }
    // 4) ống / hình thang
    if(h){ const l = PLN.list[h.li]; PLN.sel = h.li; items.push({val: "e" + h.li, label: `Sửa ${l.name}`, sub: l.kind === "pipe" ? "đầu ống, hướng, đoạn Ø / dài, cao độ tâm" : l.kind === "trap" ? "đáy, các cạnh ngang, tên" : "offset"}, {val: "d" + h.li, label: `Xoá ${l.name}`, sub: "có thể Hoàn tác ↶"}); }
    draw();
    const nH = pts.filter(p=>p.labHide && Object.keys(p.labHide).length).length;
    if(!items.length){ if(nH) items.push({val: "show", label: `Hiện lại các số đã ẩn (${nH} điểm)`}); else { toast("Không có đối tượng ở chỗ chạm – chạm đúng vào con số, điểm đo, kích thước hoặc ống", 2600); return; } }
    mpick({title: "Đối tượng đã chọn", items: items.concat([{val: "again", label: "Chọn đối tượng khác"}]), onPick: v=>{
      PLN.sel = -1; if(typeof MEAS !== "undefined") MEAS.sel = -1;
      if(v === "again"){ pickDelete(); return; }
      if(v === "show"){ pts.forEach(p=>{ delete p.labHide; }); save(); }
      else if(v === "lh"){ lh.p.labHide = lh.p.labHide || {}; lh.p.labHide[lh.k] = true; save(); toast("Đã ẩn – Chọn đối tượng › chỗ trống để hiện lại", 2200); }
      else if(v === "lr"){ delete lh.p.labTxt[lh.k]; if(!Object.keys(lh.p.labTxt).length) delete lh.p.labTxt; save(); }
      else if(v === "lt"){ const cur = lh.p.labTxt && lh.p.labTxt[lh.k] != null ? lh.p.labTxt[lh.k] : "";
        ctrDlg(`Sửa số ${NAME[lh.k]} điểm ${lh.p.id}`, `<div class="plset"><label>Chữ hiển thị (trống = số đo gốc)<input id="ltIn" type="text" maxlength="12" value="${esc(cur)}"></label><div class="plinf">Số đo thật vẫn giữ trong bảng tọa độ; chỉ chữ in trên mặt bằng (màn hình + báo cáo PDF) đổi theo.</div></div>`,
          ()=>{ const t = $("ltIn").value.trim(); if(t === ""){ if(lh.p.labTxt){ delete lh.p.labTxt[lh.k]; if(!Object.keys(lh.p.labTxt).length) delete lh.p.labTxt; } } else { lh.p.labTxt = lh.p.labTxt || {}; lh.p.labTxt[lh.k] = t; } save(); draw(); }, "Lưu"); return; }
      else if(v === "me"){ meShow(mh.i, false); return; }
      else if(v === "md"){ MEAS.list.splice(mh.i, 1); meSave(); toast("Đã xoá kích thước – bấm ↶ để khôi phục", 2200); }
      else if(v.startsWith("pn")){ const p = pts[+v.slice(2)];
        ctrDlg(`Đổi tên điểm ${p.id}`, `<div class="plset"><label>Tên điểm mới<input id="pnIn" type="text" maxlength="16" value="${esc(p.id)}"></label></div>`,
          ()=>{ const t = $("pnIn").value.trim(); if(!t || t === p.id) return; if(pts.some(o=>o !== p && o.id === t)){ toast("Tên " + t + " đã có", 2000); return; } p.id = t; save(); renderTable(); draw(); showLast(p); }, "Lưu"); return; }
      else if(v[0] === "p"){ const i = +v.slice(1), p = pts[i]; adminGate("Xoá điểm " + p.id, ()=>{ pts.splice(i, 1); save(); DEVVER++; renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); toast("Đã xoá điểm " + p.id + " – bấm ↶ để khôi phục", 2500); }); }
      else if(v[0] === "d"){ const l = PLN.list.splice(+v.slice(1), 1)[0]; plSave(); toast("Đã xoá " + l.name + " – bấm ↶ để khôi phục", 2500); }
      else if(v[0] === "e"){ plEdit(+v.slice(1)); return; }
      draw(); }});
  }, "Chạm vào đối tượng: con số độ lệch, điểm đo, kích thước, ống, hình thang. Esc để huỷ.", true);
}

/* ---------- Vẽ hình thang đều (cân) ----------
   Chạm 2 góc đáy lớn → đáy B (mm, sửa được). Các CẠNH NGANG tuỳ chỉnh như khung 2D: mỗi dòng = khoảng cách tới cạnh trước (mm) + tên;
   cạnh trên cùng rộng T (mm), các cạnh giữa nội suy theo 2 cạnh xiên (hình thang cân, trục đối xứng giữa đáy).
   Độ lệch: điểm đo gần cạnh nào (≤ 150 mm) → lệch vuông góc so với cạnh đó (cạnh ngang / cạnh xiên). */
function trFrame(l){ const g = plGeom(l), B = (+l.B || g.L*1000)/1000, s = l.flip ? -1 : 1;
  const cx = l.a.x + g.ux*B/2, cy = l.a.y + g.uy*B/2;
  let c = 0; const lv = [{h: 0, name: l.base || "Đáy"}].concat((l.rows || []).map((r, i)=>{ c += (+r.h || 0)/1000; return {h: c, name: r.name || ("C" + (i + 1))}; }));
  const Ht = c || 1e-9, T = (+l.T || 0)/1000, S = (+l.S || 0)/1000;     // S = lệch tâm cạnh trên so với tâm đáy (hình thang tự nhiên; 0 = hình thang đều)
  lv.forEach(v=>{ const f = v.h/Ht; v.xl = -B/2 + (S - T/2 + B/2)*f; v.xr = B/2 + (S + T/2 - B/2)*f; v.w = v.xr - v.xl; v.xm = (v.xl + v.xr)/2; });
  const at = (u, h)=>({x: cx + g.ux*u + g.nx*s*h, y: cy + g.uy*u + g.ny*s*h});
  return {g, B, T, S, Ht, lv, at, s};
}
function trSegs(l){ const F = trFrame(l), S = F.lv.map((v, i)=>({p0: F.at(v.xl, v.h), p1: F.at(v.xr, v.h), name: v.name, k: "ngang", w: v.w, i}));
  const b = F.lv[0], top = F.lv[F.lv.length - 1];
  S.push({p0: F.at(b.xl, 0), p1: F.at(top.xl, top.h), name: "Xiên trái", k: "xiên"}, {p0: F.at(b.xr, 0), p1: F.at(top.xr, top.h), name: "Xiên phải", k: "xiên"},
    {p0: F.at(b.xm, 0), p1: F.at(top.xm, top.h), name: l.axn || "Trục giữa", k: "giữa"});
  return S; }
function trDist(s, x, y){ const dx = s.p1.x - s.p0.x, dy = s.p1.y - s.p0.y, L = Math.hypot(dx, dy) || 1e-9, ux = dx/L, uy = dy/L, vx = x - s.p0.x, vy = y - s.p0.y;
  const t = vx*ux + vy*uy, e = -vx*uy + vy*ux, tc = Math.max(0, Math.min(L, t));
  return {t, e, L, ux, uy, nx: -uy, ny: ux, d: t >= -1e-6 && t <= L + 1e-6 ? Math.abs(e) : Math.hypot(x - (s.p0.x + ux*tc), y - (s.p0.y + uy*tc))}; }
// cao độ thiết kế của hình thang: Cài đặt độ lệch › Cao độ TK, rồi cao độ TK riêng của hình thang, rồi cao độ chuẩn của định vị (= 0)
function trDh(l, p){ const z0 = zBase(), Hz = p.H == null ? null : p.H - z0; if(Hz == null) return null;
  let htk = DEVSET.htk === "" || DEVSET.htk == null ? null : +DEVSET.htk;
  if(htk == null && l.Hz !== "" && l.Hz != null && isFinite(+l.Hz)) htk = +l.Hz;
  if(htk == null && CAL.T && CAL.T.z0 != null) htk = 0;
  return htk == null || !isFinite(htk) ? null : Hz - htk; }
function trDev(p, q){
  const tl = +DEVSET.tol || 0, over = v=>v != null && Math.round(Math.abs(v)*1000) > tl;
  const fin = dev=>{ dev.ox = tolPos() && !/x/.test(dev.na||"") && over(dev.dx); dev.oy = tolPos() && !/y/.test(dev.na||"") && over(dev.dy); dev.oz = tolZ() && over(dev.dh); dev.ok = !dev.ox && !dev.oy && !dev.oz; return dev; };
  // 1) gần node (giao trục hình thang) → lệch ΔX, ΔY so với node (như giao trục khung lưới) + ΔZ
  const R = Math.max(0.05, Math.min(0.3, (+DEVSET.R || 0.15)));
  let bn = null;
  PLN.list.forEach((l, li)=>{ if(l.kind !== "trap") return; trNodes(l).forEach(n=>{ const d = Math.hypot(q.x - n.x, q.y - n.y); if(d <= R && (!bn || d < bn.d)) bn = {l, li, n, d}; }); });
  if(bn){ const {l, li, n} = bn, dev = {type: "giao trục " + (l.name || "thang") + " · " + n.name, tx: n.x, ty: n.y, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null,
      dx: q.x - n.x, dy: q.y - n.y, d: bn.d, dh: trDh(l, p), pl: {li, name: (l.name || "") + " · " + n.name, ch: 0, part: "node", R: 0, per: 0}};
    return {e: bn.d, dev: fin(dev)}; }
  // 2) dọc cạnh / trục giữa → lệch vuông góc với cạnh đó + ΔZ
  let best = null;
  PLN.list.forEach((l, li)=>{ if(l.kind !== "trap") return;
    trSegs(l).forEach(s=>{ const r = trDist(s, q.x, q.y); if(r.t < -0.05 || r.t > r.L + 0.05 || Math.abs(r.e) > 0.15) return;
      const sc = Math.abs(r.e) + (s.k === "ngang" ? 0 : 0.002);
      if(!best || sc < best.sc) best = {l, li, s, r, sc, e: r.e}; }); });
  if(!best) return null;
  const {l, li, s, r} = best, tx = s.p0.x + r.ux*r.t, ty = s.p0.y + r.uy*r.t;
  const dev = {type: "trục " + (l.name || "thang") + " · " + s.name, tx, ty, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null,
    dx: r.nx*r.e, dy: r.ny*r.e, d: Math.abs(r.e), dh: trDh(l, p), pl: {li, name: (l.name || "") + " · " + s.name, ch: r.t, part: s.k, R: 0, per: r.e}};
  if(Math.abs(r.ux) > 0.985) dev.na = "x"; else if(Math.abs(r.uy) > 0.985) dev.na = "y";
  return {e: r.e, dev: fin(dev)};
}
function trDraw2D(l, li){
  const F = trFrame(l), S = trSegs(l), px = o=>toPx(o.x, o.y), nn = plNoNames(), s = view.s, fg = css("--fg"), AX = "#d23c3c", DM = "#0f8a78";
  const line = (a, b)=>{ ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
  const top = F.lv[F.lv.length - 1], bot = F.lv[0], poly = [F.at(bot.xl, 0), F.at(bot.xr, 0), F.at(top.xr, top.h), F.at(top.xl, top.h)].map(px);
  // các đường hình thang = TÂM TRỤC: nét trục (chấm gạch), kéo dài quá node 1 đoạn như khung lưới
  const ext = 0;      // các trục vẽ đúng từ node tới node (không kéo dài thừa)
  ctx.strokeStyle = AX; ctx.lineWidth = 1.6; ctx.setLineDash([16, 4, 3, 4]);
  S.forEach(sg=>{ const dx = sg.p1.x - sg.p0.x, dy = sg.p1.y - sg.p0.y, L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L;
    line(toPx(sg.p0.x - ux*ext, sg.p0.y - uy*ext), toPx(sg.p1.x + ux*ext, sg.p1.y + uy*ext)); });
  ctx.setLineDash([]);
  if(PLN.sel === li){ ctx.strokeStyle = "#f2c03b"; ctx.lineWidth = 7; ctx.globalAlpha = 0.5; ctx.beginPath(); poly.forEach((q, i)=>i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1; }
  // node (giao trục)
  ctx.fillStyle = AX; trNodes(l).forEach(q=>{ const p = px(q); ctx.beginPath(); ctx.arc(p[0], p[1], q.k === 1 ? 2.5 : 3.5, 0, Math.PI*2); ctx.fill(); });
  if(nn) return;
  // bóng tên trục ngang ở đầu trái (ngoài hình)
  const ux = F.g.ux, uy = F.g.uy, nx = F.g.nx*F.s, ny = F.g.ny*F.s;
  const pxOff = (o, du, dn)=>{ const p = toPx(o.x, o.y); return [p[0] + (ux*du + nx*dn)*1, p[1] - (uy*du + ny*dn)*1]; };   // dịch theo px (trục y màn hình ngược)
  ctx.font = "bold 12px " + css("--sans"); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  { const mt = pxOff(F.at(top.xm + (top.xm - bot.xm)/(F.Ht || 1)*ext, top.h + ext), 0, 16), nm = l.axn || "TG", r0 = Math.max(11, ctx.measureText(nm).width/2 + 5);
    ctx.strokeStyle = AX; ctx.lineWidth = 1.4; ctx.fillStyle = css("--plot") || "#fff"; ctx.beginPath(); ctx.arc(mt[0], mt[1], r0, 0, Math.PI*2); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.fillText(nm, mt[0], mt[1] + 1); }
  F.lv.forEach(v=>{ const a = F.at(v.xl, v.h), c = pxOff(a, -(ext*s + 16), 0); ctx.strokeStyle = AX; ctx.lineWidth = 1.4; ctx.fillStyle = css("--plot") || "#fff";
    const r = Math.max(11, ctx.measureText(v.name).width/2 + 5); ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, Math.PI*2); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.fillText(v.name, c[0], c[1] + 1); });
  // dim: đường dim + vạch, đặt NGOÀI hình
  const dim = (A, B, dn, txt)=>{ const a = pxOff(A, 0, dn), b = pxOff(B, 0, dn), a0 = px(A), b0 = px(B);
    ctx.strokeStyle = DM; ctx.lineWidth = 1; ctx.globalAlpha = 0.55; line(a0, a); line(b0, b); ctx.globalAlpha = 1; line(a, b);
    const t = (q, k)=>{ const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ex = (dx - dy)/L*4, ey = (dy + dx)/L*4; ctx.beginPath(); ctx.moveTo(q[0] - ex, q[1] - ey); ctx.lineTo(q[0] + ex, q[1] + ey); ctx.stroke(); };
    t(a); t(b); const m = [(a[0] + b[0])/2, (a[1] + b[1])/2]; let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if(ang > Math.PI/2) ang -= Math.PI; if(ang < -Math.PI/2) ang += Math.PI;
    ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(ang); ctx.fillStyle = DM; ctx.font = "12px " + css("--mono"); ctx.fillText(txt, 0, -8); ctx.restore(); };
  // cạnh dưới cùng: dim dưới đáy; cạnh trên cùng: dim trên đỉnh
  dim(F.at(bot.xl, 0), F.at(bot.xr, 0), -28, String(Math.round(F.B*1000)));
  dim(F.at(top.xl, top.h), F.at(top.xr, top.h), 28, String(Math.round(top.w*1000)));
  // khoảng cách các cạnh ngang: chuỗi dim bên phải, ngoài cạnh xiên
  const xr = Math.max(bot.xr, top.xr);
  for(let i = 1; i < F.lv.length; i++){ const A = F.at(xr, F.lv[i-1].h), B = F.at(xr, F.lv[i].h), a = pxOff(A, 34, 0), b = pxOff(B, 34, 0);
    ctx.strokeStyle = DM; ctx.lineWidth = 1; line(a, b); [a, b].forEach(q=>{ ctx.beginPath(); ctx.moveTo(q[0] - 4, q[1] + 4); ctx.lineTo(q[0] + 4, q[1] - 4); ctx.stroke(); });
    ctx.globalAlpha = 0.45; [[F.at(F.lv[i].xr, F.lv[i].h), b], [F.at(F.lv[i-1].xr, F.lv[i-1].h), a]].forEach(([o, q])=>line(px(o), q)); ctx.globalAlpha = 1;
    const m = [(a[0] + b[0])/2, (a[1] + b[1])/2]; let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if(ang > Math.PI/2) ang -= Math.PI; if(ang < -Math.PI/2) ang += Math.PI;
    ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(ang); ctx.fillStyle = DM; ctx.font = "12px " + css("--mono"); ctx.fillText(String(Math.round((F.lv[i].h - F.lv[i-1].h)*1000)), 0, -8); ctx.restore(); }
  // bề rộng cạnh ngang ở giữa: số ngoài đầu phải
  ctx.textAlign = "left"; ctx.fillStyle = DM; ctx.font = "12px " + css("--mono");
  F.lv.forEach((v, i)=>{ if(i === 0 || i === F.lv.length - 1) return; const q = pxOff(F.at(v.xr, v.h), ext*s + 6, 0); ctx.fillText("↔ " + Math.round(v.w*1000), q[0], q[1] - 9); });
  const t = pxOff(F.at(top.xm, F.Ht), 0, 78); ctx.fillStyle = fg; ctx.font = "bold 12px " + css("--sans"); ctx.textAlign = "center"; ctx.fillText(l.name || "Thang", t[0], t[1]);
  ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
}
function trEdit(i){
  const l = PLN.list[i]; if(!l) return;
  const rows = ()=>{ const F = trFrame(l); return (l.rows || []).map((r, k)=>`<tr><td>${k + 1}</td><td><input data-k="${k}" data-f="name" type="text" maxlength="12" value="${esc(r.name || "")}"></td><td><input data-k="${k}" data-f="h" type="number" inputmode="decimal" step="1" value="${+r.h || 0}"></td><td>${Math.round(F.lv[k + 1].h*1000)}</td><td>${Math.round(F.lv[k + 1].w*1000)}</td><td><button type="button" data-del="${k}" aria-label="Xoá cạnh ${k + 1}">✕</button></td></tr>`).join(""); };
  const html = `<div class="plset">
    <label>Tên<input id="trName" type="text" value="${esc(l.name || "")}" maxlength="24"></label>
    <div class="plrow"><label>Đáy lớn B (mm)<input id="trB" type="number" inputmode="decimal" value="${+l.B || 0}"></label><label>Cạnh trên cùng T (mm)<input id="trT" type="number" inputmode="decimal" value="${+l.T || 0}"></label></div>
    <div class="plrow"><label>Lệch tâm cạnh trên S (mm)<input id="trS" type="number" inputmode="decimal" value="${+l.S || 0}"></label><label>Cao độ TK (mm, trống = theo định vị)<input data-mm id="trHz" type="number" inputmode="decimal" step="any" value="${l.Hz == null ? "" : esc(l.Hz)}"></label></div>
    <div class="plrow"><label>Tên cạnh đáy<input id="trBase" type="text" maxlength="12" value="${esc(l.base || "Đáy")}"></label><label>Tên trục giữa<input id="trAx" type="text" maxlength="12" value="${esc(l.axn || "TG")}"></label></div>
    <table class="plt"><thead><tr><th>#</th><th>Tên cạnh ngang</th><th>K.cách (mm)</th><th>Cao (mm)</th><th>Rộng (mm)</th><th></th></tr></thead><tbody id="trRows">${rows()}</tbody></table>
    <div class="plbt"><button type="button" id="trAdd">+ Thêm cạnh ngang</button><span class="plinf">K.cách = khoảng cách tới cạnh trước. Cạnh cuối = cạnh trên cùng (rộng T). S = 0: hình thang đều; S ≠ 0: hình thang tự nhiên (cạnh trên lệch sang phải +, trái −). Các cạnh giữa nội suy theo 2 cạnh xiên.</span></div>
    <label class="chk"><input type="checkbox" id="trFlip"${l.flip ? " checked" : ""}> Lật phía (dựng về bên phải hướng góc 1 → 2)</label>
    <div class="plbt"><button type="button" id="trDel" class="bad">Xoá hình thang này</button></div></div>`;
  const rd = ()=>{ l.name = $("trName").value.trim() || l.name; l.B = +$("trB").value || l.B; l.T = +$("trT").value || 0; l.S = +$("trS").value || 0; const hz = $("trHz").value.trim(); l.Hz = hz === "" ? null : +hz;
    l.base = $("trBase").value.trim() || "Đáy"; l.axn = $("trAx").value.trim() || "TG"; l.flip = $("trFlip").checked; };
  ctrDlg(+l.S ? "Hình thang tự nhiên" : "Vẽ hình thang", html, ()=>{ rd(); plSave(); draw(); }, "Lưu");
  const upd = ()=>{ $("trRows").innerHTML = rows(); bind(); plSave(); draw(); };
  const bind = ()=>{ const T = $("trRows");
    T.querySelectorAll("input").forEach(inp=>inp.onchange = ()=>{ const r = l.rows[+inp.dataset.k]; if(!r) return; r[inp.dataset.f] = inp.dataset.f === "h" ? (+inp.value || 0) : inp.value; upd(); });
    T.querySelectorAll("[data-del]").forEach(b=>b.onclick = ()=>{ if(l.rows.length <= 1){ toast("Cần ít nhất 1 cạnh ngang (cạnh trên)", 1800); return; } l.rows.splice(+b.dataset.del, 1); upd(); }); };
  ["trB", "trT", "trS", "trHz", "trAx", "trFlip", "trName", "trBase"].forEach(id=>$(id).onchange = ()=>{ rd(); upd(); });
  $("trAdd").onclick = ()=>{ const last = l.rows[l.rows.length - 1]; l.rows.push({h: last ? +last.h || 1000 : 1000, name: "C" + (l.rows.length + 1)}); upd(); };
  $("trDel").onclick = ()=>{ $("ctrDlg").hidden = true; PLN.list.splice(i, 1); plSave(); draw(); toast("Đã xoá " + (l.name || ""), 1800); };
  bind();
}
// giả lập bắn các đối tượng đã vẽ: ống (điểm đỉnh + 2 hông mỗi đoạn), hình thang (3 điểm mỗi cạnh)
function plSimList(){
  const out = [], zb = zBase(), h0 = typeof designH === "function" ? designH() : 0;
  PLN.list.forEach(l=>{
    if(l.kind === "trap"){ const ht = l.Hz !== "" && l.Hz != null && isFinite(+l.Hz) ? +l.Hz + zb : h0; trNodes(l).forEach(n=>out.push({x: n.x, y: n.y, h: ht})); return; }
    const g = plGeom(l), hasZ = plHasZ(l);
    const zc = ch=>hasZ ? plZc(l, ch, 0) + zb : h0;
    if(l.kind === "pipe") plSegs(l).forEach(s=>{ const R = s.d/2000;
      [0.25, 0.5, 0.75].forEach(f=>{ const ch = s.c0 + (s.c1 - s.c0)*f, x = l.a.x + g.ux*ch, y = l.a.y + g.uy*ch;
        out.push({x, y, h: zc(ch) + R}); if(f === 0.5){ out.push({x: x + g.nx*R, y: y + g.ny*R, h: zc(ch)}, {x: x - g.nx*R, y: y - g.ny*R, h: zc(ch)}); } }); });
    else [0.25, 0.5, 0.75].forEach(f=>{ const ch = g.L*f, o = (+l.off || 0)/1000; out.push({x: l.a.x + g.ux*ch + g.nx*o, y: l.a.y + g.uy*ch + g.ny*o, h: zc(ch)}); });
  });
  return out;
}

// Điểm tâm (node) của hình thang: 2 đầu + giao trục đối xứng trên mỗi cạnh ngang. Góc: [đáy trái, đáy phải, trên phải, trên trái]
function trNodes(l){ const F = trFrame(l), out = [];
  F.lv.forEach((v, i)=>{ [v.xl, v.xm, v.xr].forEach((u, k)=>{ const q = F.at(u, v.h); out.push({x: q.x, y: q.y, lv: i, k, name: v.name}); }); });
  return out; }
function trCorners(l){ const F = trFrame(l), b = F.lv[0], t = F.lv[F.lv.length - 1]; return [F.at(b.xl, 0), F.at(b.xr, 0), F.at(t.xr, t.h), F.at(t.xl, t.h)]; }
// điểm bắt (snap) / điểm thiết kế từ đối tượng đã vẽ: node hình thang; ống & đường: 2 đầu + mối nối đoạn (trên đường tâm)
function plSnapPts(){
  const out = []; if(typeof PLN === "undefined") return out;
  PLN.list.forEach(l=>{
    if(l.kind === "trap"){ trNodes(l).forEach(q=>out.push(q.x, q.y)); return; }
    const g = plGeom(l), chs = l.kind === "pipe" ? [0].concat(plSegs(l).map(s=>s.c1)) : [0, g.L];
    chs.forEach(ch=>out.push(l.a.x + g.ux*ch, l.a.y + g.uy*ch));
    // ống: đầu / cuối mỗi đoạn trên 2 đường hông
    if(l.kind === "pipe") plSegs(l).forEach(s=>{ const r = s.d/2000; [s.c0, s.c1].forEach(ch=>[r, -r].forEach(o=>out.push(l.a.x + g.ux*ch + g.nx*o, l.a.y + g.uy*ch + g.ny*o))); });
  });
  return out; }
// 4 mốc K đều là góc của cùng 1 hình thang → chấp nhận (4 Point hình thang)
function trIsK4(P){ if(typeof PLN === "undefined") return false;
  return PLN.list.some(l=>{ if(l.kind !== "trap") return false; const C = trCorners(l); return P.every(p=>C.some(c=>Math.hypot(c.x - p.X, c.y - p.Y) < 0.002)); }); }

/* ---------- 1.65.0 (mục 28): KÍCH THƯỚC HÌNH THANG trên báo cáo PDF / DXF ----------
   Lấy điểm đo đã bắt vào node hình thang (giao trục). Mỗi hình thang:
   · rộng từng tầng (node trái → phải) · từng đoạn xiên trái / phải giữa 2 tầng liền nhau · chiều cao (trục giữa đáy → đỉnh, theo phương vuông góc đáy).
   Mỗi kích thước = {a, b, des, mea, kind, side, li}: a/b có tx,ty (thiết kế) cx,cy (thực tế) như chuỗi kích thước. */
function trapDims(){
  if(typeof PLN === "undefined" || !PLN.list.some(l=>l.kind === "trap")) return [];
  const D = []; pts.forEach(p=>{ const d = deviation(p); if(d && d.pl && d.pl.part === "node" && /^giao trục/.test(d.type || "")) D.push(d); });
  const out = [];
  PLN.list.forEach((l, li)=>{ if(l.kind !== "trap") return;
    const F = trFrame(l), N = trNodes(l), M = {};
    N.forEach(n=>{ D.forEach(d=>{ if(Math.abs(d.tx - n.x) < 1e-6 && Math.abs(d.ty - n.y) < 1e-6) M[n.lv + ":" + n.k] = d; }); });     // điểm bắn sau cùng thắng
    const g = (i, k)=>M[i + ":" + k], top = F.lv.length - 1;
    const C = trCorners(l), cx = C.reduce((s, c)=>s + c.x, 0)/4, cy = C.reduce((s, c)=>s + c.y, 0)/4;
    const up = {x: F.g.nx*F.s, y: F.g.ny*F.s};      // hướng từ đáy lên đỉnh
    const mk = (a, b, kind, side, des, mea)=>{ const s = seg(a, b, "d"); if(des != null){ s.des = des; s.mea = mea; } return Object.assign(s, {kind, side, li, cen: {x: cx, y: cy}, up}); };
    F.lv.forEach((v, i)=>{ if(g(i, 0) && g(i, 2)) out.push(mk(g(i, 0), g(i, 2), "rộng " + v.name, i === 0 ? "out" : i === top ? "out" : "up")); });
    for(let i = 0; i < top; i++){
      if(g(i, 0) && g(i + 1, 0)) out.push(mk(g(i, 0), g(i + 1, 0), "xiên trái", "out"));
      if(g(i, 2) && g(i + 1, 2)) out.push(mk(g(i, 2), g(i + 1, 2), "xiên phải", "out")); }
    if(g(0, 1) && g(top, 1)){ const a = g(0, 1), b = g(top, 1), nx = F.g.nx*F.s, ny = F.g.ny*F.s;   // cao: chiếu lên phương vuông góc đáy
      out.push(mk(a, b, "cao", "height", F.Ht, (b.cx - a.cx)*nx + (b.cy - a.cy)*ny)); }
  });
  return out;
}
// vẽ trên báo cáo (mm giấy). P(x,y) → [px,py]; o: {fs, B, G, BG, L, hd}
function trapDimsSVG(P, o){
  const L = trapDims(); if(!L.length || DEVSET.chains === false) return "";
  o = Object.assign({fs: DEVSET.repMono !== false ? 2.7 : 2.3, B: DEVSET.repMono !== false ? "#111" : "#1f5fbf", G: DEVSET.repMono !== false ? "#111" : "#1e9e3e",
    BG: (x, y, w, h)=>`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="#fff"/>`,
    L: (x1, y1, x2, y2, c, w)=>`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${c}" stroke-width="${w || 0.2}"/>`,
    hd: (x, y, a, c, h)=>`<path d="M${x.toFixed(2)} ${y.toFixed(2)}L${(x-h*Math.cos(a-0.2)).toFixed(2)} ${(y-h*Math.sin(a-0.2)).toFixed(2)}L${(x-h*Math.cos(a+0.2)).toFixed(2)} ${(y-h*Math.sin(a+0.2)).toFixed(2)}Z" fill="${c}"/>`}, o || {});
  let s = "";
  L.forEach(sg=>{
    const a = P(sg.a.tx, sg.a.ty), b = P(sg.b.tx, sg.b.ty), c = P(sg.cen.x, sg.cen.y), Ln = Math.hypot(b[0] - a[0], b[1] - a[1]); if(Ln < 2) return;
    let ux = (b[0] - a[0])/Ln, uy = (b[1] - a[1])/Ln, nx = -uy, ny = ux;
    const mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2;
    if(sg.side === "up"){ const t = P(sg.a.tx + sg.up.x, sg.a.ty + sg.up.y); if((t[0] - a[0])*nx + (t[1] - a[1])*ny < 0){ nx = -nx; ny = -ny; } }   // tầng giữa: phía trên đường tầng
    else if((mx - c[0])*nx + (my - c[1])*ny < 0){ nx = -nx; ny = -ny; }
    let off = sg.side === "up" ? 7 : 11, A = a, Bq = b;
    if(sg.side === "height"){   // chiều cao: đặt ngoài cạnh xiên phải
      const pl = PLN.list[sg.li], C = trCorners(pl).map(q=>P(q.x, q.y)), far = Math.max(...C.map(q=>(q[0] - mx)*(-uy) + (q[1] - my)*ux));
      nx = -uy; ny = ux; if(far < 0){ nx = uy; ny = -ux; } off = Math.abs(far) + 22; }
    const x1 = A[0] + nx*off, y1 = A[1] + ny*off, x2 = Bq[0] + nx*off, y2 = Bq[1] + ny*off, gap = sg.side === "height" ? 3 : 7;
    s += o.L(A[0] + nx*gap, A[1] + ny*gap, x1 + nx*1.2, y1 + ny*1.2, o.B, 0.13) + o.L(Bq[0] + nx*gap, Bq[1] + ny*gap, x2 + nx*1.2, y2 + ny*1.2, o.B, 0.13);
    s += o.L(x1, y1, x2, y2, o.B, 0.2) + o.hd(x1, y1, Math.atan2(y1 - y2, x1 - x2), o.B, 2.2) + o.hd(x2, y2, Math.atan2(y2 - y1, x2 - x1), o.B, 2.2);
    const tt = abTxt(sg); let ang = typeof repAngN === "function" && !o.T ? repAngN(Math.atan2(uy, ux)*180/Math.PI) : Math.atan2(uy, ux)*180/Math.PI; if(o.T || typeof repAngN !== "function"){ if(ang > 90) ang -= 180; if(ang < -90) ang += 180; }
    const f = sg.side === "up" ? 0.28 : 0.5, tx = x1 + (x2 - x1)*f, ty = y1 + (y2 - y1)*f, fs = o.fs, wd = Math.max(String(tt.m).length, String(tt.d).length)*fs*0.58 + 1.4;
    if(o.T){ s += o.T(tx, ty, ang, tt, fs); return; }
    s += `<g data-trd="${esc(sg.kind)}" transform="rotate(${ang.toFixed(2)} ${tx.toFixed(2)} ${ty.toFixed(2)})">` + o.BG(tx - wd/2, ty - fs - 0.9, wd, 2*fs + 1.9)
      + `<text x="${tx.toFixed(2)}" y="${(ty - 0.6).toFixed(2)}" font-family="Arial" font-size="${fs}" fill="${o.G}" text-anchor="middle">${tt.m}</text>`
      + `<text x="${tx.toFixed(2)}" y="${(ty + fs + 0.1).toFixed(2)}" font-family="Arial" font-size="${fs}" fill="${o.B}" text-anchor="middle">${tt.d}</text></g>`;
  });
  return s;
}
// hình thang trên báo cáo: khung (xám), các tầng ngang, trục giữa (đỏ nét chấm gạch) – vẽ dưới điểm / mũi tên
function trapShapeSVG(P){
  if(typeof PLN === "undefined") return ""; let s = "";
  PLN.list.forEach(l=>{ if(l.kind !== "trap") return;
    trSegs(l).forEach(g=>{ const a = P(g.p0.x, g.p0.y), b = P(g.p1.x, g.p1.y), ax = g.k === "giữa";
      s += `<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}" stroke="${ax ? "#d81b1b" : "#6e7378"}" stroke-width="${ax ? 0.15 : 0.25}"${ax ? ' stroke-dasharray="8 2.2 1.6 2.2"' : ""}/>`; }); });
  return s;
}
// DXF: khung hình thang (lớp HINH_THANG, trục giữa TAM_TRUC) + kích thước (lớp KT_THANG) – cùng bố cục như báo cáo; kq = mm giấy / m thực
function trapDXF(g, line, U, kq, u){
  if(typeof PLN === "undefined") return;
  PLN.list.forEach(l=>{ if(l.kind !== "trap") return; trSegs(l).forEach(s=>line(s.k === "giữa" ? "TAM_TRUC" : "HINH_THANG", s.p0.x, s.p0.y, s.p1.x, s.p1.y)); });
  const W = v=>v/kq;   // mm giấy → m
  trapDimsSVG((x, y)=>[x*kq, -y*kq], {
    L: (x1, y1, x2, y2)=>{ line("KT_THANG", W(x1), -W(y1), W(x2), -W(y2)); return ""; },
    hd: (x, y, a, c, h)=>{ [a - 0.2, a + 0.2].forEach(b=>line("KT_THANG", W(x), -W(y), W(x - h*Math.cos(b)), -W(y - h*Math.sin(b)))); return ""; },
    BG: ()=>"",
    T: (tx, ty, ang, tt, fs)=>{ const h = W(fs)/u, r = -ang*Math.PI/180;
      [[tt.m, -0.6 - fs*0.1], [tt.d, fs + 0.1 - fs*0.1]].forEach(([s, dy])=>{ const X = W(tx) + W(dy)*Math.sin(r), Y = -W(ty) - W(dy)*Math.cos(r);
        g(0,"TEXT"); g(8,"KT_THANG"); g(10,U(X)); g(20,U(Y)); g(30,0); g(40,h.toFixed(4)); g(1,s); g(50,(-ang).toFixed(3)); g(72,1); g(11,U(X)); g(21,U(Y)); g(31,0); }); return ""; }});
}
