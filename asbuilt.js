"use strict";
/* =====================================================================
   Hoàn công kiểu DIM PRO: chuỗi kích thước đo/±sai [thiết kế], đường chéo
   kiểm tra, đám mây đánh dấu điểm vượt dung sai.
   Dùng chung cho màn hình (canvas), báo cáo PDF (SVG) và xuất DXF.
   ===================================================================== */

// Gom các điểm có độ lệch theo giao trục thiết kế → lưới cột × hàng
// Kết quả gom lưới dùng lại giữa các lần vẽ (mỗi lần vẽ gọi nhiều chỗ) – chỉ tính lại khi điểm / cài đặt / bản vẽ đổi
const AB_MEMO = {key:null, arr:null, ab:null, st:null};
function abKey(){ const l = pts[pts.length-1]; return DEVVER + "|" + pts.length + "|" + (l ? l.id + ":" + l.E + ":" + l.N : "") + "|" + CAL.pairs.length + "|" + JSON.stringify(DEVSET) + "|" + (DWG.loaded ? DWG.name : ""); }
function asBuilt(){
  if(!DWG.loaded || !DEVSET.show) return null;
  const key = abKey();
  if(AB_MEMO.key === key && AB_MEMO.arr === pts) return AB_MEMO.ab;
  const ab = asBuiltCalc();
  AB_MEMO.key = key; AB_MEMO.arr = pts; AB_MEMO.ab = ab; AB_MEMO.st = null;
  return ab;
}
function asBuiltCalc(){
  const at = new Map();
  pts.forEach(p=>{
    if(!showK() && isK(p)) return;                                 // điểm mốc K/định vị: lấy luôn sai số dư làm độ lệch
    const dv = deviation(p); if(!dv || (/x/.test(dv.na||"") && /y/.test(dv.na||""))) return;      // bỏ xét cả X và Y → không có kích thước
    // điểm gán giao trục / tâm cột, hoặc điểm chỉ bắt vuông góc về 1 trục (dv.na): vẫn đo được kích thước theo phương còn lại
    if(!/giao trục|tâm|đỉnh|điểm TK/.test(dv.type) && !dv.na) return;   // 1.57.2: + điểm thiết kế (DPT)
    if(dv.hx || dv.hy) return;                               // độ lệch vượt ngưỡng đang ẩn → không đưa vào chuỗi kích thước
    dv.pid = p.id; dv.isK = isK(p);
    at.set(Math.round((dv.tx0 != null ? dv.tx0 : dv.tx)*1000) + "," + Math.round((dv.ty0 != null ? dv.ty0 : dv.ty)*1000), {p, dv});   // điểm bắn sau cùng thắng
  });
  if(at.size < 2) return null;
  const clus = (vals, tol) => { const s = [...vals].sort((a,b)=>a-b), o = [];
    s.forEach(v=>{ if(!o.length || v - o[o.length-1].v > tol) o.push({v, n:1}); else { const c = o[o.length-1]; c.v = (c.v*c.n + v)/(c.n+1); c.n++; } });
    return o.map(c=>c.v); };
  const items = [...at.values()];
  // toạ độ cột/hàng của từng điểm: điểm chỉ có ΔY (na="x") không có cột thiết kế → lấy X thực đo, gom về cột gần (≤ 0,6 m)
  const NT = 0.6, colV = it => /x/.test(it.dv.na||"") ? it.dv.cx : (it.dv.tx0 != null ? it.dv.tx0 : it.dv.tx), rowV = it => /y/.test(it.dv.na||"") ? it.dv.cy : (it.dv.ty0 != null ? it.dv.ty0 : it.dv.ty);   // 1.57.1: điểm offset TK vẫn thuộc hàng/cột trục gốc
  const merge = (fixed, loose)=>{ const extra = loose.filter(v=>!fixed.some(c=>Math.abs(c-v) <= NT)); return fixed.concat(clus(extra, NT)).sort((a,b)=>a-b); };
  const cols = merge(clus(items.filter(it=>!/x/.test(it.dv.na||"")).map(colV), 0.005), items.filter(it=>/x/.test(it.dv.na||"")).map(colV));
  const rows = merge(clus(items.filter(it=>!/y/.test(it.dv.na||"")).map(rowV), 0.005), items.filter(it=>/y/.test(it.dv.na||"")).map(rowV));
  const near = (arr, v, tol)=>{ let k = -1, b = tol; arr.forEach((a,i)=>{ const d = Math.abs(a-v); if(d <= b){ b = d; k = i; } }); return k; };
  const ci = it => near(cols, colV(it), /x/.test(it.dv.na||"") ? NT : 0.005), ri = it => near(rows, rowV(it), /y/.test(it.dv.na||"") ? NT : 0.005);
  const grid = new Map();
  items.sort((a,b)=>(a.dv.na ? 0 : 1) - (b.dv.na ? 0 : 1));       // điểm đủ 2 phương thắng điểm 1 phương cùng ô
  items.forEach(it=>{ const c = ci(it), r = ri(it); if(c >= 0 && r >= 0) grid.set(c + ":" + r, it.dv); });
  const g = (c,r)=>grid.get(c + ":" + r);
  const gx = (c,r)=>{ const d = g(c,r); return d && !/x/.test(d.na||"") ? d : null; };   // dùng được cho kích thước theo X
  const gy = (c,r)=>{ const d = g(c,r); return d && !/y/.test(d.na||"") ? d : null; };   // dùng được cho kích thước theo Y
  const out = {cols, rows, grid, chains:[], diags:[]};
  if(cols.length < 2 && rows.length < 2) return out;
  // chuỗi ngang dọc theo một hàng (đo theo X), chuỗi dọc dọc theo một cột (đo theo Y): từng khoang + tổng
  const hChain = (r, side)=>{ const list = cols.map((_,c)=>gx(c,r)).filter(Boolean); if(list.length < 2) return;
    const spans = []; for(let i=1;i<list.length;i++) spans.push(seg(list[i-1], list[i], "x"));
    out.chains.push({side, dir:"h", spans, total: list.length > 2 ? seg(list[0], list[list.length-1], "x") : null}); };
  const vChain = (c, side)=>{ const list = rows.map((_,r)=>gy(c,r)).filter(Boolean); if(list.length < 2) return;
    const spans = []; for(let i=1;i<list.length;i++) spans.push(seg(list[i-1], list[i], "y"));
    out.chains.push({side, dir:"v", spans, total: list.length > 2 ? seg(list[0], list[list.length-1], "y") : null}); };
  // mỗi phía lấy hàng/cột NGOÀI CÙNG có ≥2 điểm (trục biên thiếu điểm thì lùi vào trục kế tiếp)
  const nIn = (fn, n)=>{ let k = 0; for(let i=0;i<n;i++) if(fn(i)) k++; return k; };
  const rowOk = r => nIn(c=>gx(c,r), cols.length) >= 2, colOk = c => nIn(r=>gy(c,r), rows.length) >= 2;
  let rT = -1, rB = -1, cL = -1, cR = -1;
  for(let r=rows.length-1;r>=0;r--) if(rowOk(r)){ rT = r; break; }
  for(let r=0;r<rows.length;r++) if(rowOk(r)){ rB = r; break; }
  for(let c=0;c<cols.length;c++) if(colOk(c)){ cL = c; break; }
  for(let c=cols.length-1;c>=0;c--) if(colOk(c)){ cR = c; break; }
  // chỉ có 1 hàng / 1 cột đủ điểm: đặt chuỗi về phía mép gần nó (cột bên phải → chuỗi bên phải)
  if(rT >= 0) hChain(rT, rT === rB && rT < (rows.length-1)/2 ? "bottom" : "top");
  if(rB >= 0 && rB !== rT) hChain(rB, "bottom");
  // 1.57.6: chuỗi dọc 2 bên lấy ĐIỂM NGOÀI CÙNG CỦA TỪNG HÀNG (đầu thanh biên trên / giữa / dưới có thể khác cột – vd mối nối so le)
  //   → đủ từng khoang Y + tổng như mẫu BestFit; lưới đều thì trùng với cột biên như cũ
  const vEnd = side=>{ const list = rows.map((_,r)=>{ const cs = cols.map((_,c)=>gy(c,r)); if(side === "right") cs.reverse(); return cs.find(Boolean) || null; }).filter(Boolean);
    if(list.length < 2) return false;
    const spans = []; for(let i=1;i<list.length;i++) spans.push(seg(list[i-1], list[i], "y"));
    out.chains.push({side, dir:"v", spans, total: list.length > 2 ? seg(list[0], list[list.length-1], "y") : null}); return true; };
  const cnt = c => nIn(r=>gy(c,r), rows.length), ends = side=>rows.filter((_,r)=>cols.some((_,c)=>gy(c,r))).length;
  if(cL >= 0 && cR !== cL){
    if(ends() > cnt(cL)) vEnd("left"); else vChain(cL, "left");
    if(ends() > cnt(cR)) vEnd("right"); else vChain(cR, "right");
  } else if(cL >= 0) vChain(cL, cL > (cols.length-1)/2 ? "right" : "left");
  else if(cols.length >= 2) { vEnd("left"); vEnd("right"); }
  // đường chéo: mặc định nối 4 mốc K (định vị 4 Point, sắp theo vòng quanh tâm → chéo 1-3, 2-4); chưa đủ 4 K → 4 góc lưới
  //   DEVSET.diagMode: "k" (4 mốc K) | "grid" (4 góc lưới) | "none"; DEVSET.diagX: đường chéo tuỳ chọn [[tên A, tên B], …]
  if(DEVSET.diagOn !== false){
    const mode = DEVSET.diagMode || "k", Kd = kDevs();
    // 1.63.0: định vị nhiều phần – mỗi phần cũ có đủ 4 mốc K (kOld) cũng có cặp đường chéo của phần đó
    const KO = mode === "k" ? kOldDevs() : [];
    KO.forEach(L=>{ const o = ringOrder(L); out.diags.push(seg(o[0], o[2], "d"), seg(o[1], o[3], "d")); });
    if(mode === "k" && Kd.length >= 4){ const o = ringOrder(Kd.slice(0, 4)); out.diags.push(seg(o[0], o[2], "d"), seg(o[1], o[3], "d")); }
    else if(mode === "k" && KO.length){ /* phần hiện tại chưa đủ 4 K: chỉ vẽ chéo các phần cũ */ }
    else if(mode !== "none"){
      const C0 = 0, C1 = cols.length-1, R0 = 0, R1 = rows.length-1;
      if(C1 > 0 && R1 > 0){
        const gd = (c,r)=>{ const d = g(c,r); return d && !d.na ? d : null; };
        const d1a = gd(C0,R1), d1b = gd(C1,R0), d2a = gd(C1,R1), d2b = gd(C0,R0);
        if(d1a && d1b) out.diags.push(seg(d1a, d1b, "d"));
        if(d2a && d2b) out.diags.push(seg(d2a, d2b, "d"));
      }
    }
  }
  (DEVSET.diagX || []).forEach(([a, b])=>{ const A = devById(a), B = devById(b); if(A && B && !A.na && !B.na) out.diags.push(Object.assign(seg(A, B, "d"), {custom:true})); });
  return out;
}
// mốc K của các PHẦN cũ (định vị nhiều phần): nhóm theo phần, chỉ lấy phần có đủ 4 K
function kOldDevs(){ const G = {}; pts.forEach(p=>{ if(!p.kOld || !p.part) return; const d = deviation(p); if(!d || d.na) return; (G[p.part] = G[p.part] || {})[p.kOld] = Object.assign({}, d, {pid: p.id}); });
  return Object.values(G).map(g=>[1, 2, 3, 4].map(i=>g[i]).filter(Boolean)).filter(L=>L.length === 4); }
// độ lệch của các điểm mốc K đã bắn (theo thứ tự K1…K4)
function kDevs(){ return (CAL.pairs || []).map(k=>{ if(!k.pid) return null; const p = pts.slice().reverse().find(q=>q.id === k.pid && (k.E == null || q.E === k.E)) || pts.slice().reverse().find(q=>q.id === k.pid); const d = p && deviation(p); return d && !d.na ? d : null; }).filter(Boolean); }
function devById(id){ const p = pts.slice().reverse().find(q=>String(q.id) === String(id)); return p ? deviation(p) : null; }
// sắp 4 điểm theo vòng quanh trọng tâm (để chéo luôn là 0-2 và 1-3, bất kể thứ tự K1…K4 chọn thế nào)
function ringOrder(L, fx, fy){ fx = fx || (d=>d.tx); fy = fy || (d=>d.ty); const cx = L.reduce((s, d)=>s + fx(d), 0)/L.length, cy = L.reduce((s, d)=>s + fy(d), 0)/L.length;
  return L.slice().sort((a, b)=>Math.atan2(fy(a) - cy, fx(a) - cx) - Math.atan2(fy(b) - cy, fx(b) - cx)); }
function isK(p){ return !!p.ctrl || !!p.kOld || CAL.pairs.some(k=>k.pid===p.id && k.E===p.E); }   // kOld: mốc K của phần cũ
function showK(){ return true; }        // 1.36.9: luôn hiện độ lệch tại mốc K (sai số dư) – bỏ tuỳ chọn tắt
function seg(a, b, ax){
  const des = ax === "x" ? Math.abs(b.tx - a.tx) : ax === "y" ? Math.abs(b.ty - a.ty) : Math.hypot(b.tx - a.tx, b.ty - a.ty);
  const mea = ax === "x" ? Math.abs(b.cx - a.cx) : ax === "y" ? Math.abs(b.cy - a.cy) : Math.hypot(b.cx - a.cx, b.cy - a.cy);
  return {a, b, des, mea};
}
// "7006/+6" và "[7000]" (mm, số nguyên)
// chênh lệch làm tròn TỪ HIỆU SỐ THẬT (thực tế − thiết kế), rồi thực tế = thiết kế + chênh → số luôn khớp nhau
// (trước đây làm tròn riêng 2 số: 1251,4 → 1251 và 1251,6 → 1252 nên ra "+1" dù chỉ chênh 0,2 mm)
function abRound(s){ const d = Math.round(s.des*1000), df = Math.round((s.mea - s.des)*1000); return {d, df, m: d + df}; }
function abTxt(s){
  const {m, d, df} = abRound(s);
  return {m: `${m}/${df >= 0 ? "+" : "-"}${Math.abs(df)}`, d: `[${d}]`};
}

// Đám mây sửa đổi (revision cloud) quanh tâm (cx, cy), bán kính R, n vòng cung
function cloudPath(cx, cy, R, n){
  n = n || 9; const P = [];
  for(let k=0;k<n;k++){ const a = 2*Math.PI*k/n; P.push([cx + R*Math.cos(a), cy + R*Math.sin(a)]); }
  return P;
}
// Nửa vòng tròn trên mỗi dây cung, các điểm xếp theo góc tăng → cung luôn phình ra ngoài
function cloudCanvas(cx, cy, R, col){
  const P = cloudPath(cx, cy, R, 9), n = P.length;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.setLineDash([]); ctx.beginPath();
  for(let k=0;k<n;k++){
    const a = P[k], b = P[(k+1)%n], mx = (a[0]+b[0])/2, my = (a[1]+b[1])/2, r = Math.hypot(b[0]-a[0], b[1]-a[1])/2;
    const a1 = Math.atan2(a[1]-my, a[0]-mx);
    if(k===0) ctx.moveTo(a[0], a[1]);
    ctx.arc(mx, my, r, a1, a1 + Math.PI, false);
  }
  ctx.stroke(); ctx.restore();
}
function cloudSVG(cx, cy, R, col, sw){
  const P = cloudPath(cx, cy, R, 9), n = P.length;
  let d = `M${P[0][0].toFixed(2)} ${P[0][1].toFixed(2)}`;
  for(let k=1;k<=n;k++){ const a = P[k-1], b = P[k%n], r = Math.hypot(b[0]-a[0], b[1]-a[1])/2; d += `A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${b[0].toFixed(2)} ${b[1].toFixed(2)}`; }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}"/>`;
}
// DXF: Y hướng lên, điểm xếp ngược chiều kim đồng hồ → bulge +1 (nửa vòng tròn phình ra ngoài)
function cloudDXF(cx, cy, R){ return cloudPath(cx, cy, R, 9).map(([x,y])=>[x, y, 1]); }

/* ---------- Độ thẳng trục ----------
   Mỗi tuyến trục (hàng / cột của lưới):
   · ĐƯỜNG CHUẨN: nối 2 điểm mốc K (2P/4 Point) nằm trên tuyến nếu có; nếu không, nối 2 điểm bắn
     cách xa nhau nhất của tuyến (theo toạ độ thực tế đã quy tâm)
   · e(i) = khoảng cách vuông góc từ tâm đo tới đường chuẩn (mm, dấu theo +Y với hàng, +X với cột)
   · cho phép theo chiều dài L (m): A(L) = min(strMax, max(strMin, strPerM·L))
     mặc định 1 mm/m, khoảng đầu tiên tính từ 3 m = 3 mm, tối đa 10 mm
   · toàn tuyến: max|e| ≤ A(L tuyến) · gãy tại nút i (2 ô liền kề): |e(i) − nội suy e(i−1), e(i+1)| ≤ A(L tuyến) */
function strAllow(Lm){
  const perM = DEVSET.strPerM != null ? +DEVSET.strPerM : 1, mn = DEVSET.strMin != null ? +DEVSET.strMin : 3, cap = +DEVSET.strMax || 10;
  return Math.min(cap, Math.max(mn, perM*Lm));
}
function strRuleTxt(){
  const perM = DEVSET.strPerM != null ? +DEVSET.strPerM : 1, mn = DEVSET.strMin != null ? +DEVSET.strMin : 3, cap = +DEVSET.strMax || 10;
  return `${perM} mm/m, tối thiểu ${mn} mm (≤ ${perM ? +(mn/perM).toFixed(1) : 0} m), tối đa ${cap} mm`;
}
function abStraight(ab){
  if(!ab || DEVSET.strOn === false) return [];
  if(ab === AB_MEMO.ab && AB_MEMO.st) return AB_MEMO.st;
  const res = abStraightCalc(ab); if(ab === AB_MEMO.ab) AB_MEMO.st = res; return res;
}
function abStraightCalc(ab){
  const out = [];
  const one = (dir, idx, list)=>{
    if(list.length < 3) return;                                  // 2 điểm luôn nằm trên đường chuẩn: không có gì để xét
    const n = list.length, T = list.map(dv=>dir==="h" ? dv.tx : dv.ty);
    const ks = list.map((dv,i)=>i).filter(i=>list[i].isK), cand = ks.length >= 2 ? ks : list.map((_,i)=>i);
    let ia = cand[0], ib = cand[1], best = -1;
    for(let a=0;a<cand.length;a++) for(let b=a+1;b<cand.length;b++){ const A = list[cand[a]], B = list[cand[b]], d = Math.hypot(B.cx-A.cx, B.cy-A.cy); if(d > best){ best = d; ia = cand[a]; ib = cand[b]; } }
    if(T[ia] > T[ib]){ const t = ia; ia = ib; ib = t; }
    const A = list[ia], B = list[ib], Lr = Math.hypot(B.cx-A.cx, B.cy-A.cy); if(Lr < 1e-6) return;
    const ux = (B.cx-A.cx)/Lr, uy = (B.cy-A.cy)/Lr; let nx = -uy, ny = ux;
    if((dir === "h" && ny < 0) || (dir === "v" && nx < 0)){ nx = -nx; ny = -ny; }
    const E = list.map(dv=>((dv.cx-A.cx)*nx + (dv.cy-A.cy)*ny)*1000);
    const Lt = Math.abs(T[n-1]-T[0]), capT = strAllow(Lt);
    let max = 0, imax = -1; E.forEach((e,i)=>{ if(Math.abs(e) > Math.abs(max)){ max = e; imax = i; } });
    // độ gãy: tại mỗi nút giữa, lệch của nút so với đường nối 2 nút kề bên (2 ô liền kề gập nhau);
    // cho phép = dung sai độ thẳng tính theo TỔNG CHIỀU DÀI toàn tuyến (VD 24 m → tối đa 10 mm)
    const brk = E.map((e,i)=>{ if(i === 0 || i === n-1) return 0; const d = T[i+1]-T[i-1]; if(Math.abs(d) < 1e-9) return 0;
      const t = (T[i]-T[i-1])/d; return e - (E[i-1] + t*(E[i+1]-E[i-1])); });
    const kinks = [];
    for(let i=1;i<n;i++){ const k = Math.max(Math.abs(brk[i-1]), Math.abs(brk[i])), al = capT; kinks.push({i0:i-1, i1:i, k, al, bad: Math.round(k) > al + 1e-9}); }
    const worst = kinks.reduce((a,b)=>(b.k > a.k ? b : a));
    const okT = Math.round(Math.abs(max)) <= capT + 1e-9, okK = !kinks.some(k=>k.bad);
    out.push({dir, idx, list, E, max, imax, capT, kinks, worst, ok: okT && okK, okT, okK, L:Lt, ref:[ia, ib], refK: ks.length >= 2,
              refName: `${A.pid}–${B.pid}${ks.length >= 2 ? " (mốc)" : ""}`});
  };
  for(let r=0;r<ab.rows.length;r++) one("h", r, ab.cols.map((_,c)=>ab.grid.get(c+":"+r)).filter(Boolean));
  for(let c=0;c<ab.cols.length;c++) one("v", c, ab.rows.map((_,r)=>ab.grid.get(c+":"+r)).filter(Boolean));
  return out;
}
const strHl = ()=>DEVSET.strHl !== false;
function strTxt(st){
  if(!st.okK) return `Gãy ${Math.round(st.worst.k)}>${Math.round(st.worst.al)}`;
  if(!st.okT) return `Lệch ${Math.round(Math.abs(st.max))}>${Math.round(st.capT)}`;
  return `Thẳng ${Math.round(Math.abs(st.max))}/${Math.round(st.capT)}`;
}

/* ---------- Vẽ trên màn hình ---------- */
function asBuiltCanvas(){
  if(DEVSET.style === "line" || !DEVSET.lines) return;
  const ab = asBuilt(); if(!ab) return;
  const G = css("--dpg"), B = css("--dpb"), Pp = css("--dpp"), red = css("--k2d"), ok = css("--ok");
  const sx = x => toPx(x, 0)[0], sy = y => toPx(0, y)[1];
  const fs = 13, chainsOn = DEVSET.chains !== false;
  const xL = sx(ab.cols[0]), xR = sx(ab.cols[ab.cols.length-1]), yT = sy(ab.rows[ab.rows.length-1]), yB = sy(ab.rows[0]);
  ctx.save(); ctx.lineWidth = 1; ctx.setLineDash([]);
  ctx.font = fs + "px " + css("--sans");
  // độ thẳng: tô đoạn bị gãy + nhãn cuối tuyến
  const MK0 = (typeof markK === "function" ? markK() : 1)*(typeof SCRK !== "undefined" ? SCRK : 1);
  const strs = abStraight(ab), far = chainsOn ? Math.max(62, 42*1.35*MK0 + 19*MK0 + 16) + 38 + 2*fs + 10 + 34 : 46;
  strs.forEach(st=>{
    if(strHl()){
      // đường chuẩn (nét chấm) + tô đoạn gãy vượt, vẽ theo toạ độ thực tế đã quy tâm
      if(!st.ok){ const A = st.list[st.ref[0]], B = st.list[st.ref[1]];
        ctx.save(); ctx.strokeStyle = red; ctx.globalAlpha = 0.7; ctx.lineWidth = 1; ctx.setLineDash([2,4]);
        ctx.beginPath(); ctx.moveTo(...toPx(A.cx, A.cy)); ctx.lineTo(...toPx(B.cx, B.cy)); ctx.stroke(); ctx.restore(); }
      st.kinks.forEach(k=>{ if(!k.bad) return; const a = st.list[k.i0], b = st.list[k.i1];
        ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = red; ctx.lineWidth = 10; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(...toPx(a.cx, a.cy)); ctx.lineTo(...toPx(b.cx, b.cy)); ctx.stroke(); ctx.restore(); });
    }
    const t = strTxt(st), col = st.ok ? ok : red, w = ctx.measureText(t).width + 12, h = fs + 8;
    let x, y;
    if(st.dir === "h"){ x = xR + far; y = sy(st.list[0].ty) - h/2; }
    else { x = sx(st.list[0].tx) - w/2; y = yB + far - 4;
      const vi = strs.filter(q=>q.dir !== "h").indexOf(st), colPx = ab.cols.length > 1 ? Math.abs(sx(ab.cols[1]) - sx(ab.cols[0])) : 1e9;
      const lv = Math.min(4, Math.ceil((w + 6) / colPx)); if(lv > 1) y += (vi % lv)*(h + 6); }
    ctx.fillStyle = css("--plot"); ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = col; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(t, x + 6, y + h/2 + 1); ctx.textBaseline = "alphabetic";
  });
  if(chainsOn){
    const tick = (x,y)=>{ ctx.beginPath(); ctx.moveTo(x-4,y+4); ctx.lineTo(x+4,y-4); ctx.stroke(); };
    // ghi số; nhịp ngắn thì thu chữ cho vừa (tối thiểu 65%), không vừa nữa thì bỏ số để khỏi chồng
    const lbl = (x, y, t, rot, room)=>{ const tt = abTxt(t), w0 = Math.max(ctx.measureText(tt.m).width, ctx.measureText(tt.d).width) + 10;
      const k = Math.min(1, room / w0); if(k < 0.6) return 0;
      ctx.save(); ctx.translate(x, y); if(rot) ctx.rotate(-Math.PI/2); if(k < 1) ctx.scale(k, k);
      // nền che: chữ kích thước nổi lên trên, che nét bản vẽ / trục chạy bên dưới
      ctx.fillStyle = css("--plot"); ctx.fillRect(-w0/2 + 2, -fs - 5, w0 - 4, 2*fs + 10);
      ctx.textAlign = "center"; ctx.fillStyle = G; ctx.fillText(tt.m, 0, -4); ctx.fillStyle = B; ctx.fillText(tt.d, 0, fs + 1); ctx.restore(); return w0; };
    ctx.lineWidth = 1;
    const MKc = (typeof markK === "function" ? markK() : 1)*(typeof SCRK !== "undefined" ? SCRK : 1), stagH = 2*fs + 10;
    if(typeof OED !== "undefined") OED.ch = [];
    ab.chains.forEach((ch, ci)=>{
      // chuỗi đặt ngoài tầm mũi tên độ lệch; nhịp ngắn → so le 2 tầng
      const o1 = Math.max(62, 42*1.35*MKc + 19*MKc + 16);
      const len = s=> ch.dir === "h" ? Math.abs(sx(s.b.tx) - sx(s.a.tx)) : Math.abs(sy(s.b.ty) - sy(s.a.ty));
      const stag = ch.spans.some(s=>{ const tt = abTxt(s); return Math.max(ctx.measureText(tt.m).width, ctx.measureText(tt.d).width) + 10 > len(s); });
      const o2 = o1 + 38 + (stag ? stagH : 0), outS = ch.dir === "h" ? (ch.side === "top" ? -1 : 1) : (ch.side === "left" ? -1 : 1);
      ctx.strokeStyle = B;
      const run = (list, off, canStag, tag)=>{
        const ck = ch.dir + ch.side + ci + tag, CH = {key: ck, dir: ch.dir, out: outS, s: [], t: []}; if(typeof chOff === "function"){ off += chOff(ck); OED.ch.push(CH); }      // 1.69.0: kéo thả hàng DIM
        list.forEach((s, i)=>{
          const st = canStag && stag && i % 2 ? outS*stagH : 0, room = canStag && stag ? 2*len(s) - 6 : len(s);
          if(ch.dir === "h"){
            const x1 = sx(s.a.tx), x2 = sx(s.b.tx), y = ch.side === "top" ? yT - off : yB + off;
            ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); tick(x1, y); tick(x2, y);
            ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(x1, y + (ch.side==="top"?8:-8)); ctx.lineTo(x1, sy(s.a.ty) + (ch.side==="top"?-14:14)); ctx.moveTo(x2, y + (ch.side==="top"?8:-8)); ctx.lineTo(x2, sy(s.b.ty) + (ch.side==="top"?-14:14)); ctx.stroke(); ctx.globalAlpha = 1;
            CH.s.push([x1, y, x2, y]); CH.t.push([(x1+x2)/2, y + st, 60, 2*fs + 12]); lbl((x1+x2)/2, y + st, s, false, room);
          } else {
            const y1 = sy(s.a.ty), y2 = sy(s.b.ty), x = ch.side === "left" ? xL - off : xR + off;
            ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); tick(x, y1); tick(x, y2);
            ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(x + (ch.side==="left"?8:-8), y1); ctx.lineTo(sx(s.a.tx) + (ch.side==="left"?-14:14), y1); ctx.moveTo(x + (ch.side==="left"?8:-8), y2); ctx.lineTo(sx(s.b.tx) + (ch.side==="left"?-14:14), y2); ctx.stroke(); ctx.globalAlpha = 1;
            CH.s.push([x, y1, x, y2]); CH.t.push([x + st, (y1+y2)/2, 2*fs + 12, 60]); lbl(x + st, (y1+y2)/2, s, true, room);
          }
        });
      };
      run(ch.spans, o1, true, "s"); if(ch.total) run([ch.total], o2, false, "t");
    });
    // đường chéo: đường kích thước có mũi tên 2 đầu; chữ đặt ngoài góc, trên phần kéo dài của đường chéo
    ab.diags.forEach(s=>{
      const [x1,y1] = toPx(s.a.tx, s.a.ty), [x2,y2] = toPx(s.b.tx, s.b.ty), L = Math.hypot(x2-x1, y2-y1); if(L < 10) return;
      const ux = (x2-x1)/L, uy = (y2-y1)/L, h = 16, w = 0.3;
      ctx.strokeStyle = Pp; ctx.fillStyle = Pp; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
      const head = (x, y, dx, dy)=>{ const a = Math.atan2(dy, dx); ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x - h*Math.cos(a-w), y - h*Math.sin(a-w)); ctx.lineTo(x - h*Math.cos(a+w), y - h*Math.sin(a+w)); ctx.closePath(); ctx.fill(); };
      head(x1, y1, -ux, -uy); head(x2, y2, ux, uy);
      const D = 150, ex = x1 - ux*D, ey = y1 - uy*D;
      ctx.save(); ctx.globalAlpha = 0.55; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(x1 - ux*14, y1 - uy*14); ctx.lineTo(ex + ux*6, ey + uy*6); ctx.stroke(); ctx.restore();
      const tt = abTxt(s), right = ux > 0;                    // góc trái trên → chữ canh phải, góc phải trên → canh trái
      ctx.font = "bold " + (fs+1) + "px " + css("--sans");
      ctx.textAlign = right ? "right" : "left"; const tx = ex + (right ? -4 : 4);
      { const wd = Math.max(ctx.measureText(tt.m).width, ctx.measureText(tt.d).width) + 8; ctx.fillStyle = css("--plot"); ctx.fillRect(right ? tx - wd + 4 : tx - 4, ey - fs - 4, wd, 2*fs + 10); }
      ctx.fillStyle = G; ctx.fillText(tt.m, tx, ey - 2); ctx.fillStyle = B; ctx.fillText(tt.d, tx, ey + fs + 2); ctx.textAlign = "left";
      ctx.font = fs + "px " + css("--sans");
    });
  }
  ctx.restore();
}

/* ---------- Báo cáo PDF (SVG, đơn vị mm giấy) ---------- */
function asBuiltSVG(X, Y){
  if(DEVSET.style === "line" || !DEVSET.lines) return "";
  const ab = asBuilt(); if(!ab) return "";
  const MONO = DEVSET.repMono !== false;                 // kiểu bản vẽ mẫu: nét đen, mũi tên đặc 2 đầu kích thước, chữ đường chéo xoay theo đường chéo
  const G = MONO ? "#111" : "#1e9e3e", B = MONO ? "#111" : "#1f5fbf", Pp = MONO ? "#111" : "#9b30c8", red = "#d9302b", okc = "#1d7f3f", fs = MONO ? 2.7 : 2.3;
  let s = "";
  const xL = +X(ab.cols[0]), xR = +X(ab.cols[ab.cols.length-1]), yT = +Y(ab.rows[ab.rows.length-1]), yB = +Y(ab.rows[0]);
  const T = (x, y, t, c, rot, tk)=>`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-family="Arial" font-size="${fs}" fill="${c}" text-anchor="middle"${rot?` transform="rotate(-90 ${x.toFixed(2)} ${y.toFixed(2)})${RPROT ? ` rotate(180 ${x.toFixed(2)} ${(y - fs*0.35).toFixed(2)})` : ""}"`:""}${tk ? ` data-tx="${tk}"` : ""}>${tk ? repTx(tk, esc(t)) : esc(t)}</text>`;
  // "thực tế/chênh": chênh vượt dung sai nhịp → phần chênh tô đỏ đậm, phần thực tế giữ màu thường
  const TM = (x, y, sg, c, rot, tk)=>{ const {m, df} = abRound(sg), dt = `${df >= 0 ? "+" : "-"}${Math.abs(df)}`, bad = spanBad(sg);
    // 1.53.8: vượt dung sai chỉ thêm mây quanh số – không đổi màu / in đậm
    const txt = `${m}/${dt}`, cl = bad && DEVSET.cloud !== false && typeof cloudSVG === "function" ? cloudSVG(x + (rot ? fs*0.35 : 0), y - (rot ? 0 : fs*0.35), Math.max(2.6, txt.length*fs*0.3), "#C0392B", 0.25).replace("<path ", '<path stroke-dasharray="0.9 0.6" ') : "";
    return cl + `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-family="Arial" font-size="${fs}" fill="${c}" text-anchor="middle"${rot?` transform="rotate(-90 ${x.toFixed(2)} ${y.toFixed(2)})${RPROT ? ` rotate(180 ${x.toFixed(2)} ${(y - fs*0.35).toFixed(2)})` : ""}"`:""}${tk ? ` data-tx="${tk}"` : ""}>${tk ? repTx(tk, txt) : txt}</text>`; };
  const L = (x1,y1,x2,y2,c,w)=>`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${c}" stroke-width="${w||0.25}"/>`;
  const tk = (x,y)=>L(x-0.8, y+0.8, x+0.8, y-0.8, B, 0.25);
  const hd = (x, y, a, c, h)=>`<path d="M${x.toFixed(2)} ${y.toFixed(2)}L${(x-h*Math.cos(a-0.2)).toFixed(2)} ${(y-h*Math.sin(a-0.2)).toFixed(2)}L${(x-h*Math.cos(a+0.2)).toFixed(2)} ${(y-h*Math.sin(a+0.2)).toFixed(2)}Z" fill="${c}"/>`;
  // đầu đường kích thước: kiểu mẫu = mũi tên đặc chĩa ra 2 đầu (nhịp quá ngắn thì gạch chéo), kiểu màu = gạch chéo
  const ends = (x1, y1, x2, y2)=>{ const Ln = Math.hypot(x2-x1, y2-y1); if(!MONO || Ln < 7) return tk(x1,y1) + tk(x2,y2); const a = Math.atan2(y2-y1, x2-x1); return hd(x1, y1, a + Math.PI, B, 2.2) + hd(x2, y2, a, B, 2.2); };
  const BG = (x, y, w, h)=>`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="#fff"/>`;   // nền che dưới chữ kích thước
  const MK0 = repMK();
  const chainsOn = DEVSET.chains !== false, far = chainsOn ? Math.max(10, 8.6*MK0 + 3.2*MK0 + 2.5) + 6 + 2*fs + 1.8 + 4 : 7;
  // độ thẳng trên báo cáo: KHÔNG ghi "Thẳng x/10"; chỉ nhãn đỏ cho trục gãy / lệch (strBadSVG), thanh tô đoạn gãy nằm lớp dưới cùng (strHlSVG)
  if(!chainsOn) return s;
  // chuỗi nằm ngoài tầm mũi tên độ lệch; nhịp ngắn không đủ chỗ ghi số → so le 2 tầng (nhịp lẻ đẩy ra ngoài)
  const MK = repMK(), off1 = Math.max(10, 8.6*MK + 3.2*MK + 2.5), stagH = 2*fs + 1.8;
  // đường gióng dừng cách nút một khoảng > chiều dài mũi tên độ lệch (+1,5 mm) → không bao giờ chạm / giao mũi tên
  const GAP = 8.6*ARW_L*MK + 1.5, gp = d=>Math.min(GAP, Math.abs(d)*0.75);
  // màn xem trước PDF: kéo cả hàng kích thước (đường kích thước + đường gióng + chữ đi cùng nhau), chỉ theo phương vuông góc với hàng; chạm = ẩn hàng
  const LC = REP.labC || {}, lcN = k=>{ const v = LC[k]; return typeof v === "number" && isFinite(v) ? v : 0; };
  const rowG = (key, ax, out, inner)=>LC[key] === "hide" ? "" : `<g data-lab="c:${key}" data-ax="${ax}" data-out="${out}" data-rel="${lcN(key)}">${inner}</g>`;
  // 1.60.1: tên trục (bóng tròn A, B, 1, 2… của bản vẽ) nằm ngoài khung → đẩy chuỗi kích thước ra xa hơn bóng, không đè lên tên trục
  const sc = Math.abs(+X(1) - +X(0)) || 1, bub = {left: 0, right: 0, top: 0, bottom: 0};
  (DWG.texts || []).forEach(t=>{ const q = String(t.s || "").trim(); if(!q || q.length > 3 || !/^[A-Z0-9]+'?$/i.test(q)) return;
    const x = +X(t.x), y = +Y(t.y), R = Math.max(2.5, 1.5*(+t.h || 0.3)*sc) + 2.5;
    if(y >= yT - R && y <= yB + R){ if(x < xL) bub.left = Math.max(bub.left, xL - x + R); if(x > xR) bub.right = Math.max(bub.right, x - xR + R); }
    if(x >= xL - R && x <= xR + R){ if(y < yT) bub.top = Math.max(bub.top, yT - y + R); if(y > yB) bub.bottom = Math.max(bub.bottom, y - yB + R); } });
  Object.keys(bub).forEach(k=>{ if(bub[k] > 60) bub[k] = 0; });           // tên trục quá xa (khác vùng) → bỏ qua
  ab.chains.forEach((ch, ci)=>{
    const len = sg=> ch.dir === "h" ? Math.abs(+X(sg.b.tx) - +X(sg.a.tx)) : Math.abs(+Y(sg.b.ty) - +Y(sg.a.ty));
    const tw = sg=>{ const tt = abTxt(sg); return Math.max(String(tt.m).length, String(tt.d).length)*fs*0.56 + 1; };
    const stag = ch.spans.some(sg=>tw(sg) > len(sg)*0.95);
    const out = ch.dir === "h" ? (ch.side === "top" ? -1 : 1) : (ch.side === "left" ? -1 : 1);
    const run = (list, off0, canStag, tag)=>{ const key = lcK(ch.dir + ch.side + ci + tag), off = off0 + lcN(key); let r = "", tx = "";
      list.forEach((sg, i)=>{ const tt = abTxt(sg), small = canStag && tw(sg) > len(sg)*0.95, sh = small ? out*(i % 2 ? stagH*1.9 : stagH) : 0;
        if(ch.dir === "h"){ const x1 = +X(sg.a.tx), x2 = +X(sg.b.tx), y = ch.side === "top" ? yT - off : yB + off, xm = (x1+x2)/2;
          if(MONO){ const e = ch.side === "top" ? 1 : -1, ya = +Y(sg.a.ty), yb = +Y(sg.b.ty); r += L(x1, y - e*1.2, x1, ya - e*gp(y - ya), B, 0.18) + L(x2, y - e*1.2, x2, yb - e*gp(y - yb), B, 0.18); }
          r += L(x1,y,x2,y,B) + ends(x1,y,x2,y);
          // ô nhỏ: chữ đẩy ra ngoài hàng, có mũi tên dẫn (kiểu Q-leader) chỉ vào giữa đoạn kích thước
          if(sh){ const ty = y + sh + (out < 0 ? fs + 0.8 : -fs - 0.8); r += L(xm, ty, xm, y + (out < 0 ? -0.6 : 0.6), B, 0.15) + hd(xm, y, out < 0 ? Math.PI/2 : -Math.PI/2, B, 1.6); }
          tx += BG(xm - tw(sg)/2, y + sh - fs - 0.6, tw(sg), 2*fs + 1.5) + TM(xm, y - 0.7 + sh, sg, G, false, "dm:" + key + ":" + i) + T(xm, y + fs + 0.4 + sh, tt.d, B, false, "dd:" + key + ":" + i); }
        else { const y1 = +Y(sg.a.ty), y2 = +Y(sg.b.ty), x = ch.side === "left" ? xL - off : xR + off, ym = (y1+y2)/2;
          if(MONO){ const e = ch.side === "left" ? 1 : -1, xa = +X(sg.a.tx), xb = +X(sg.b.tx); r += L(x - e*1.2, y1, xa - e*gp(x - xa), y1, B, 0.18) + L(x - e*1.2, y2, xb - e*gp(x - xb), y2, B, 0.18); }
          r += L(x,y1,x,y2,B) + ends(x,y1,x,y2);
          if(sh){ const tx0 = x + sh + (out < 0 ? fs + 0.8 : -fs - 0.8); r += L(tx0, ym, x + (out < 0 ? -0.6 : 0.6), ym, B, 0.15) + hd(x, ym, out < 0 ? 0 : Math.PI, B, 1.6); }
          tx += BG(x + sh - fs - 0.6, ym - tw(sg)/2, 2*fs + 1.5, tw(sg)) + TM((RPROT ? x + fs + 0.4 : x - 0.7) + sh, ym, sg, G, true, "dm:" + key + ":" + i) + T((RPROT ? x - 0.7 : x + fs + 0.4) + sh, ym, tt.d, B, true, "dd:" + key + ":" + i); } });   // xoay mặt bằng: đổi chỗ để số thực tế vẫn ở trên
      s += rowG(key, ch.dir === "h" ? "y" : "x", out, r + tx); };      // chữ (kèm nền trắng) vẽ sau mọi nét của hàng → luôn nổi trên đường gióng
    const o1 = Math.max(off1, bub[ch.side] || 0);
    run(ch.spans, o1, true, "s"); if(ch.total) run([ch.total], o1 + Math.max(6, 2*fs + 4) + (stag ? stagH*1.9 : 0), false, "t");
  });
  if(MONO) ab.diags.forEach((sg, di)=>{ const x1 = +X(sg.a.tx), y1 = +Y(sg.a.ty), x2 = +X(sg.b.tx), y2 = +Y(sg.b.ty), tt = abTxt(sg), Ln = Math.hypot(x2-x1, y2-y1); if(Ln < 1) return;
    // như bản mẫu: không kẻ đường chéo xuyên khung; mỗi góc một mũi tên dẫn từ ngoài chỉ vào góc, chữ xoay dọc theo mũi tên ở đầu a (kéo = dài / ngắn mũi dẫn)
    const key = lcK("d" + di), ux = (x2-x1)/Ln, uy = (y2-y1)/Ln, D = Math.max(10, 24 + lcN(key));
    s += L(x2 + ux*9, y2 + uy*9, x2, y2, Pp, 0.2) + hd(x2, y2, Math.atan2(-uy, -ux), Pp, 2.6);
    let ang = repAngN(Math.atan2(uy, ux)*180/Math.PI);
    const mx = x1 - ux*D*0.56, my = y1 - uy*D*0.56, wd = Math.max(String(tt.m).length, String(tt.d).length)*fs*0.58 + 1.2;
    s += LC[key] === "hide" ? "" : `<g data-lab="c:${key}" data-ax="d" data-u="${(-ux).toFixed(4)},${(-uy).toFixed(4)}" data-rel="${lcN(key)}">` + L(x1 - ux*D, y1 - uy*D, x1, y1, Pp, 0.2) + hd(x1, y1, Math.atan2(uy, ux), Pp, 2.6)
      + `<g transform="rotate(${ang.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)})">` + BG(mx - wd/2, my - fs - 0.9, wd, 2*fs + 1.9) + L(mx - wd/2, my, mx + wd/2, my, Pp, 0.2)
      + `<text x="${mx.toFixed(2)}" y="${(my-0.7).toFixed(2)}" font-family="Arial" font-size="${fs}" fill="${G}" text-anchor="middle" data-tx="dm:${key}">${repTx("dm:" + key, tt.m)}</text><text x="${mx.toFixed(2)}" y="${(my+fs+0.2).toFixed(2)}" font-family="Arial" font-size="${fs}" fill="${B}" text-anchor="middle" data-tx="dd:${key}">${repTx("dd:" + key, tt.d)}</text></g></g>`; });
  else ab.diags.forEach(sg=>{ const x1 = +X(sg.a.tx), y1 = +Y(sg.a.ty), x2 = +X(sg.b.tx), y2 = +Y(sg.b.ty), tt = abTxt(sg), Ln = Math.hypot(x2-x1, y2-y1); if(Ln < 1) return;
    const ux = (x2-x1)/Ln, uy = (y2-y1)/Ln, h = 2.6, w = 0.3;
    const head = (x, y, dx, dy)=>{ const a = Math.atan2(dy, dx); return `<path d="M${x.toFixed(2)} ${y.toFixed(2)}L${(x-h*Math.cos(a-w)).toFixed(2)} ${(y-h*Math.sin(a-w)).toFixed(2)}L${(x-h*Math.cos(a+w)).toFixed(2)} ${(y-h*Math.sin(a+w)).toFixed(2)}Z" fill="${Pp}"/>`; };
    s += L(x1,y1,x2,y2,Pp,0.25) + head(x1,y1,-ux,-uy) + head(x2,y2,ux,uy);
    const D = 22, ex = x1 - ux*D, ey = y1 - uy*D;
    s += `<line x1="${(x1-ux*2.5).toFixed(2)}" y1="${(y1-uy*2.5).toFixed(2)}" x2="${(ex+ux).toFixed(2)}" y2="${(ey+uy).toFixed(2)}" stroke="${Pp}" stroke-width="0.18" stroke-dasharray="0.8 0.8"/>`;
    const right = ux > 0, an = right ? "end" : "start", tx = ex + (right ? -0.6 : 0.6);
    { const wd = Math.max(String(tt.m).length, String(tt.d).length)*fs*0.6 + 1.2; s += BG(right ? tx - wd + 0.4 : tx - 0.4, ey - fs - 0.5, wd, 2*fs + 1.4); }
    s += `<text x="${tx.toFixed(2)}" y="${(ey-0.4).toFixed(2)}" font-family="Arial" font-size="${fs+0.2}" font-weight="bold" fill="${G}" text-anchor="${an}">${tt.m}</text><text x="${tx.toFixed(2)}" y="${(ey+fs+0.3).toFixed(2)}" font-family="Arial" font-size="${fs}" fill="${B}" text-anchor="${an}">${tt.d}</text>`; });
  return s;
}
// hình học mũi dẫn đường chéo trên báo cáo (mm giấy) – để số độ lệch né mũi dẫn
// khoá nhãn kích thước theo sàn (báo cáo tách sàn): mỗi sàn dời / ẩn / sửa riêng
function lcK(k){ return (typeof REP_FLI !== "undefined" && REP_FLI != null ? "f" + REP_FLI + "_" : "") + k; }
function abDiagObst(X, Y){
  if(DEVSET.style === "line" || !DEVSET.lines || DEVSET.chains === false || DEVSET.repMono === false) return [];
  const ab = asBuilt(); if(!ab) return []; const LC = REP.labC || {}, out = [];
  const seg = (xa, ya, xb, yb)=>{ const n = Math.max(2, Math.ceil(Math.hypot(xb-xa, yb-ya)/0.8)); for(let i=0;i<=n;i++){ const x = xa + (xb-xa)*i/n, y = ya + (yb-ya)*i/n; out.push([x - 0.9, y - 0.9, 1.8, 1.8]); } };
  ab.diags.forEach((sg, di)=>{ const x1 = +X(sg.a.tx), y1 = +Y(sg.a.ty), x2 = +X(sg.b.tx), y2 = +Y(sg.b.ty), Ln = Math.hypot(x2-x1, y2-y1); if(Ln < 1) return;
    const ux = (x2-x1)/Ln, uy = (y2-y1)/Ln, key = lcK("d" + di), v = LC[key], D = Math.max(10, 24 + (typeof v === "number" ? v : 0));
    seg(x2, y2, x2 + ux*9, y2 + uy*9);
    if(v !== "hide") seg(x1, y1, x1 - ux*D, y1 - uy*D); });
  return out;
}
// cạnh nào có chuỗi nhịp so le 2 tầng (chữ dài hơn ô) ở tỉ lệ k (mm giấy / m) → chuỗi tổng bị đẩy ra xa hơn
function abStag(k){
  const r = {top:false, bottom:false, left:false, right:false}; if(DEVSET.chains === false) return r;
  const ab = asBuilt(); if(!ab) return r; const fs = DEVSET.repMono !== false ? 2.7 : 2.3;
  ab.chains.forEach(ch=>{ const tw = sg=>{ const tt = abTxt(sg); return Math.max(String(tt.m).length, String(tt.d).length)*fs*0.56 + 1; };
    const len = sg=>(ch.dir === "h" ? Math.abs(sg.b.tx - sg.a.tx) : Math.abs(sg.b.ty - sg.a.ty))*k;
    if(ch.spans.some(sg=>tw(sg) > len(sg)*0.95)) r[ch.side] = true; });
  return r;
}
const AB_STAGH = ()=>(2*(DEVSET.repMono !== false ? 2.7 : 2.3) + 1.8)*1.9;
// nhịp vượt dung sai (dung sai nhịp = dung sai vị trí ±tol)
function spanBad(sg){ const t = +DEVSET.tol || 0; return Math.abs(abRound(sg).df) > t; }
// tên trục rút gọn cho nhãn gãy: "Trục B" → "B", "Hàng 3" → "H3", "Cột 2" → "C2"
function strShort(st, ab){ const n = strName(st, ab); return n.replace(/^Trục\s+/, "").replace(/^Hàng\s+/, "H").replace(/^Cột\s+/, "C"); }
function strBadTxt(st, ab){ return !st.okK ? `${strShort(st, ab)} ${Math.round(st.worst.k)}>${Math.round(st.worst.al)}` : `${strShort(st, ab)} ${Math.round(Math.abs(st.max))}>${Math.round(st.capT)}`; }
// khoảng cách (mm giấy) từ khung trục ra tới hết chuỗi kích thước – nhãn gãy đặt ngoài vùng này
function abFarMM(){ const MK = repMK(), fs = DEVSET.repMono !== false ? 2.7 : 2.3; return DEVSET.chains !== false ? Math.max(10, 8.6*MK + 3.2*MK + 2.5) + Math.max(6, 2*fs + 4) + fs + 2 : 5; }
// thanh tô đoạn gãy: mảnh, trong suốt ~35 %, vẽ ở lớp dưới cùng (dưới nét bản vẽ và số đo)
function strHlSVG(X, Y){
  if(DEVSET.style === "line" || !DEVSET.lines || !strHl()) return "";
  const ab = asBuilt(); if(!ab) return ""; let s = "";
  abStraight(ab).forEach(st=>st.kinks.forEach(k=>{ if(!k.bad) return; const a = st.list[k.i0], b = st.list[k.i1];
    s += `<line x1="${(+X(a.cx)).toFixed(2)}" y1="${(+Y(a.cy)).toFixed(2)}" x2="${(+X(b.cx)).toFixed(2)}" y2="${(+Y(b.cy)).toFixed(2)}" stroke="#C0392B" stroke-opacity="0.35" stroke-width="0.9" stroke-linecap="round"/>`; }));
  return s;
}
// nhãn đỏ cho trục gãy / lệch (vd "B 17>10") ở đầu trục, ngoài khung và ngoài chuỗi kích thước, không chồng nhau
function strBadSVG(X, Y){
  if(DEVSET.style === "line" || !DEVSET.lines) return "";
  const ab = asBuilt(); if(!ab) return "";
  const bad = abStraight(ab).filter(st=>!st.ok); if(!bad.length) return "";
  // nhãn đặt NGOÀI hết chuỗi kích thước của cạnh đó (kể cả khi chuỗi nhịp so le đẩy chuỗi tổng ra xa)
  const k = Math.abs(+X(1) - +X(0)), sg = abStag(k), fs = 2.8, xR = +X(ab.cols[ab.cols.length-1]), yB = +Y(ab.rows[0]), boxes = []; let s = "";
  const farR = abFarMM() + 2 + (sg.right ? AB_STAGH() : 0), farB = abFarMM() + 2 + (sg.bottom ? AB_STAGH() : 0);
  const hit = b=>boxes.some(q=>b[0] < q[0]+q[2] && b[0]+b[2] > q[0] && b[1] < q[1]+q[3] && b[1]+b[3] > q[1]);
  bad.forEach(st=>{ const t = strBadTxt(st, ab), w = t.length*fs*0.6 + 2, h = fs + 1.6;
    let x, y;
    const ex = RPROT ? Math.max(0, (w - h)/2) + 7 : 0;      // 1.66.0: mặt bằng xoay → nhãn đứng thẳng chiếm chỗ theo chiều kia
    if(st.dir === "h"){ x = xR + farR; y = +Y(st.list[0].ty) - h/2; let b = [x, y, w, h]; for(let k=0;k<6 && hit(b);k++){ x += (RPROT ? h : w) + 1; b = [x, y, w, h]; } }
    else { x = +X(st.list[0].tx) - w/2; y = yB + farB + ex; let b = [x, y, w, h]; for(let k=0;k<6 && hit(b);k++){ y += (RPROT ? w : h) + 1; b = [x, y, w, h]; } }
    boxes.push([x, y, w, h]);
    s += (RPROT ? `<g${repUp(x + w/2, y + h/2)}>` : "") + `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="#FDECEA" stroke="#C0392B" stroke-width="0.3"/><text x="${(x + w/2).toFixed(2)}" y="${(y + h - 1.05).toFixed(2)}" font-family="Arial" font-size="${fs}" font-weight="bold" fill="#C0392B" text-anchor="middle">${esc(t)}</text>` + (RPROT ? "</g>" : ""); });
  return s;
}
// số trục ngang / dọc có nhãn gãy (để chừa lề giấy)
function strBadCount(){ const ab = (DEVSET.style !== "line" && DEVSET.lines) ? asBuilt() : null; const b = abStraight(ab).filter(st=>!st.ok); return {h: b.filter(s=>s.dir === "h").length, v: b.filter(s=>s.dir !== "h").length, w: b.reduce((m, st)=>Math.max(m, strBadTxt(st, ab).length*2.8*0.6 + 2), 0)}; }
// mở rộng khung giấy để chứa chuỗi kích thước (mét thực)
function asBuiltExtents(){
  const ab = (DEVSET.style !== "line" && DEVSET.lines && (DEVSET.chains !== false || DEVSET.strOn !== false)) ? asBuilt() : null;
  if(!ab || (!ab.chains.length && !abStraight(ab).length)) return null;
  return {x0:ab.cols[0], x1:ab.cols[ab.cols.length-1], y0:ab.rows[0], y1:ab.rows[ab.rows.length-1]};
}
// tên trục theo một đường (dir "h" = trục ngang tại toạ độ Y = c0, "v" = trục dọc tại X = c0) – dùng cho nhóm bảng toạ độ
function axisLabelAt(dir, c0){
  const ex = DWG.ext || {x0:-1e9, x1:1e9, y0:-1e9, y1:1e9}, ab = asBuilt();
  const lo = ab ? (dir === "h" ? ab.cols[0] : ab.rows[0]) : (dir === "h" ? ex.x0 : ex.y0), hi = ab ? (dir === "h" ? ab.cols[ab.cols.length-1] : ab.rows[ab.rows.length-1]) : (dir === "h" ? ex.x1 : ex.y1);
  const t = (DWG.texts || []).filter(t=>t.s && t.s.trim().length <= 3 && /^[A-Z0-9]+'?$/i.test(t.s.trim())).map(t=>{
    const a = dir === "h" ? t.y : t.x, b = dir === "h" ? t.x : t.y, off = Math.abs(a - c0), out = b < lo ? lo - b : b > hi ? b - hi : -1;
    return {s:t.s.trim(), off, out}; }).filter(o=>o.out > 0.2 && o.out < 4 && o.off < 0.8).sort((p,q)=>p.off - q.off)[0];
  return t ? t.s : null;
}
// tên trục: chữ ngắn trong bản vẽ nằm trên phần kéo dài của tuyến (vòng tên trục), không thấy thì Hàng/Cột số
function strName(st, ab){
    const c0 = st.dir === "h" ? st.list[0].ty : st.list[0].tx, lo = st.dir === "h" ? ab.cols[0] : ab.rows[0], hi = st.dir === "h" ? ab.cols[ab.cols.length-1] : ab.rows[ab.rows.length-1];
    const t = (DWG.texts || []).filter(t=>t.s && t.s.trim().length <= 3 && /^[A-Z0-9]+'?$/i.test(t.s.trim())).map(t=>{
      const a = st.dir === "h" ? t.y : t.x, b = st.dir === "h" ? t.x : t.y, off = Math.abs(a - c0), out = b < lo ? lo - b : b > hi ? b - hi : -1;
      return {s:t.s.trim(), off, out}; }).filter(o=>o.out > 0.2 && o.out < 4 && o.off < 0.8).sort((p,q)=>p.off - q.off)[0];
    return t ? "Trục " + t.s : (st.dir === "h" ? "Hàng " : "Cột ") + (st.idx+1); }
// bảng độ thẳng cho báo cáo

/* ---------- Xuất DXF (đơn vị bản vẽ) ---------- */
// g, line, text, U là hàm của buildDXF; tm = cỡ chữ (m)
function cloudDXFput(g, U, cx, cy, R){
  const P = cloudDXF(cx, cy, R);
  g(0,"POLYLINE"); g(8,"MAY_VUOT"); g(66,1); g(70,1); g(10,0); g(20,0); g(30,0);
  P.forEach(([x,y,b])=>{ g(0,"VERTEX"); g(8,"MAY_VUOT"); g(10,U(x)); g(20,U(y)); g(30,0); g(42,b.toFixed(6)); });
  g(0,"SEQEND"); g(8,"MAY_VUOT");
}
function asBuiltDXF(g, line, text, U, u, tm){
  if(DEVSET.style === "line" || !DEVSET.lines) return;
  const ab = asBuilt(); if(!ab) return;
  const th = tm/u;
  const ctext = (lay, x, y, s, rot, al)=>{ g(0,"TEXT"); g(8,lay); g(10,U(x)); g(20,U(y)); g(30,0); g(40,th.toFixed(4)); g(1,s); if(rot) g(50,90); g(72,al==null?1:al); g(11,U(x)); g(21,U(y)); g(31,0); };
  const xL = ab.cols[0], xR = ab.cols[ab.cols.length-1], yT = ab.rows[ab.rows.length-1], yB = ab.rows[0];
  const MK0 = repMK();
  const chainsOn = DEVSET.chains !== false, far = chainsOn ? Math.max(tm*6, tm*(4.6*MK0 + 1.2*MK0 + 1.5)) + tm*4 + tm*3.6 + tm*4 : tm*4;
  abStraight(ab).forEach(st=>{
    if(strHl()) st.kinks.forEach(k=>{ if(k.bad){ const a = st.list[k.i0], b = st.list[k.i1]; line("DO_THANG", a.cx, a.cy, b.cx, b.cy); } });
    const t = strTxt(st).replace("ẳ","a").replace("ã","a").replace("Gãy","Gay").replace("Thẳng","Thang").replace("Lệch","Lech");
    if(st.dir === "h") ctext(st.ok ? "DO_THANG_DAT" : "DO_THANG", xR + far, st.list[0].ty - tm*0.4, t, false, 0);
    else ctext(st.ok ? "DO_THANG_DAT" : "DO_THANG", st.list[0].tx, yB - far, t);
  });
  if(!chainsOn) return;
  const MKd = repMK(), off1 = Math.max(tm*6, tm*(4.6*MKd + 1.2*MKd + 1.5)), stagH = tm*3.6;
  ab.chains.forEach(ch=>{
    const len = sg=> ch.dir === "h" ? Math.abs(sg.b.tx - sg.a.tx) : Math.abs(sg.b.ty - sg.a.ty);
    const stag = ch.spans.some(sg=>{ const tt = abTxt(sg); return Math.max(String(tt.m).length, String(tt.d).length)*tm*0.62 + tm > len(sg); });
    const out = ch.dir === "h" ? (ch.side === "top" ? 1 : -1) : (ch.side === "left" ? -1 : 1);
    // 1.62.8: đường gióng như báo cáo – vượt qua đường kích thước 1,2 mm giấy, dừng cách nút > chiều dài mũi tên độ lệch (không chạm mũi tên)
    const kq = (typeof REP_DXF_K !== "undefined" && REP_DXF_K) || 20, GAPW = (8.6*ARW_L*MKd + 1.5)/kq, gpw = d=>Math.min(GAPW, Math.abs(d)*0.75), ov = 1.2/kq;
    const run = (list, off, canStag)=>list.forEach((sg, i)=>{ const tt = abTxt(sg), k = tm*0.5, sh = canStag && stag && i % 2 ? out*stagH : 0;
      if(DXFD){ const v = ch.dir !== "h", x = v ? (ch.side === "left" ? xL - off : xR + off) : 0, y = v ? 0 : (ch.side === "top" ? yT + off : yB - off), a = [sg.a.tx, sg.a.ty], b = [sg.b.tx, sg.b.ty];
        dxfDim(g, U, "KT_DUONG", a, b, v ? [x, a[1]] : [a[0], y], v ? 90 : 0, tt.m, tt.d, th, v ? [x + sh, (a[1] + b[1])/2] : [(a[0] + b[0])/2, y + sh]); return; }
      if(ch.dir === "h"){ const y = ch.side === "top" ? yT + off : yB - off, e = ch.side === "top" ? 1 : -1;
        [sg.a, sg.b].forEach(q=>line("KT_GIONG", q.tx, y + e*ov, q.tx, q.ty + e*gpw(y - q.ty)));
        line("KT_DUONG", sg.a.tx, y, sg.b.tx, y); line("KT_DUONG", sg.a.tx-k, y-k, sg.a.tx+k, y+k); line("KT_DUONG", sg.b.tx-k, y-k, sg.b.tx+k, y+k);
        ctext("KT_DO", (sg.a.tx+sg.b.tx)/2, y + tm*0.4 + sh, tt.m); ctext("KT_THIETKE", (sg.a.tx+sg.b.tx)/2, y - tm*1.4 + sh, tt.d); }
      else { const x = ch.side === "left" ? xL - off : xR + off, e = ch.side === "left" ? -1 : 1;
        [sg.a, sg.b].forEach(q=>line("KT_GIONG", x + e*ov, q.ty, q.tx + e*gpw(x - q.tx), q.ty));
        line("KT_DUONG", x, sg.a.ty, x, sg.b.ty); line("KT_DUONG", x-k, sg.a.ty-k, x+k, sg.a.ty+k); line("KT_DUONG", x-k, sg.b.ty-k, x+k, sg.b.ty+k);
        ctext("KT_DO", x - tm*0.4 + sh, (sg.a.ty+sg.b.ty)/2, tt.m, true); ctext("KT_THIETKE", x + tm*1.4 + sh, (sg.a.ty+sg.b.ty)/2, tt.d, true); } });
    run(ch.spans, off1, true); if(ch.total) run([ch.total], off1 + tm*4 + (stag ? stagH : 0), false);
  });
  ab.diags.forEach(sg=>{ const tt = abTxt(sg), Ln = Math.hypot(sg.b.tx-sg.a.tx, sg.b.ty-sg.a.ty); if(Ln < 1e-6) return;
    const ux = (sg.b.tx-sg.a.tx)/Ln, uy = (sg.b.ty-sg.a.ty)/Ln, h = tm*1.3, w = 0.3;
    line("DUONG_CHEO", sg.a.tx, sg.a.ty, sg.b.tx, sg.b.ty);
    const head = (x, y, dx, dy)=>{ const a = Math.atan2(dy, dx);
      g(0,"SOLID"); g(8,"DUONG_CHEO"); g(10,U(x)); g(20,U(y)); g(30,0); g(11,U(x-h*Math.cos(a-w))); g(21,U(y-h*Math.sin(a-w))); g(31,0);
      g(12,U(x-h*Math.cos(a+w))); g(22,U(y-h*Math.sin(a+w))); g(32,0); g(13,U(x-h*Math.cos(a+w))); g(23,U(y-h*Math.sin(a+w))); g(33,0); };
    head(sg.a.tx, sg.a.ty, -ux, -uy); head(sg.b.tx, sg.b.ty, ux, uy);
    const D = tm*14, ex = sg.a.tx - ux*D, ey = sg.a.ty - uy*D, right = ux > 0;
    line("DUONG_CHEO", sg.a.tx - ux*tm*1.5, sg.a.ty - uy*tm*1.5, ex, ey);
    ctext("KT_DO", ex + (right ? -tm*0.3 : tm*0.3), ey + tm*0.4, tt.m, false, right ? 2 : 0);
    ctext("KT_THIETKE", ex + (right ? -tm*0.3 : tm*0.3), ey - tm*1.4, tt.d, false, right ? 2 : 0); });
}
