// tỉ lệ ký hiệu riêng cho báo cáo PDF / DXF (chỉnh trong màn xem trước) – tách hẳn với màn hình đo
// 1.69.0: = hệ số người dùng × hệ số Auto (RAU, pdfnote.js)
function repMK(){ return uK("mk")*RAU.h; }
function repAL(){ return uK("al")*RAU.l; }      // 1.68.2: hệ số CHIỀU DÀI mũi tên độ lệch (riêng với cỡ đầu mũi "Mũi tên")
function repNK(){ return (+REP.nk > 0 ? +REP.nk : uK("mk"))*RAU.t; }
// 1.65.3: mũi tên độ lệch theo kiểu bản vẽ kỹ thuật – thân là nét cố định 0,25 mm, đầu mũi kín tô đặc tỉ lệ rộng : dài = 1 : 3,
// dài 2,5 mm × hệ số "Mũi tên" (không quá 60% chiều dài mũi tên). Chiều dài mũi tên L = 6,4·NK·MK mm → h = L·arwHK().
const ARW_STD_W = Math.atan(0.09/0.525), ARW_SW = 0.25;
function arwHK(){ return Math.min(0.6, 2.5/(6.4*repNK())); }
// 1.66.0: XOAY MẶT BẰNG trên báo cáo – bản vẽ cao (dọc) xoay 90° để nằm ngang trang A3 → tỉ lệ to hơn.
// REP.rot: "auto" (xoay khi được tỉ lệ lớn hơn) | "0" | "90". Khi xoay: cả mặt bằng nằm trong <g rotate(-90)>, các số độ lệch, vòng ΔZ,
// tên trục, chữ kích thước được xoay ngược lại để luôn đọc xuôi. RPROT = 1 trong lúc dựng mặt bằng xoay; RPROT_LAST cho màn xem trước.
let RPROT = 0, RPROT_LAST = 0;
function repAngN(a){ const o = RPROT ? 90 : 0; a -= o; while(a > 90) a -= 180; while(a <= -90) a += 180; return a + o; }   // góc chữ dọc theo nét: luôn đọc xuôi trên giấy
function repUp(cx, cy){ return RPROT ? ` transform="rotate(90 ${(+cx).toFixed(2)} ${(+cy).toFixed(2)})"` : ""; }        // xoay ngược 1 nhãn quanh tâm của nó
function planSVGR(rows, Wmm, Hmm){
  // 1.68.0: bỏ xoay mặt bằng theo yêu cầu – thay bằng khổ trang ĐỨNG (REP.orient = "v"); phần dưới giữ lại nhưng không chạy
  RPROT = 0; RPROT_LAST = 0;
  const m = "0";
  if(m === "0") return planAuto(rows, Wmm, Hmm);
  RPROT = 1; let B; try{ B = planSVG(rows, Hmm, Wmm); } finally { RPROT = 0; }
  if(m === "auto"){ const A = planSVG(rows, Wmm, Hmm); if(!B.scale || (A.scale && A.scale <= B.scale)) return A;      // không lớn hơn → giữ nguyên
    RPROT = 1; try{ B = planSVG(rows, Hmm, Wmm); } finally { RPROT = 0; } }                                              // dựng lại để số liệu DXF theo bản xoay
  RPROT_LAST = 1;
  const svg = B.svg.replace(/^<svg([^>]*)width="[^"]*" height="[^"]*" viewBox="[^"]*">/, `<svg$1width="${Wmm}mm" height="${Hmm}mm" viewBox="0 0 ${Wmm} ${Hmm}"><g transform="translate(0 ${Hmm}) rotate(-90)">`).replace(/<\/svg>$/, "</g></svg>");
  return {svg, scale: B.scale, rot: 90};
}
"use strict";
/* =====================================================================
   Báo cáo PDF (A3 ngang) · Xuất DXF · Xuất GSI-16
   ===================================================================== */
const REP = { proj:"", item:"", user:"", check:"", inst:"Leica TS09", sys:"draw", txt:0.15, scale:"auto" };

function hideNames(){ const el = document.getElementById("labels"); return !!el && el.value === "none"; }
function repRows(){
  const kOf = p => { if(p.ctrl) return "Mốc " + p.ctrl; const i = CAL.pairs.findIndex(k=>k.pid===p.id && k.E===p.E && k.N===p.N); return i<0 ? "" : "Mốc K"+(i+1); };
  // điểm đánh dấu "không đưa vào báo cáo" (p.noRep): vẫn giữ trong job / định vị, bỏ khỏi PDF, DXF và khung bản vẽ
  return pts.map((p,i)=>{ if(p.noRep) return null; const dv = deviation(p), raw = disp(p), q = dv ? {x:dv.cx, y:dv.cy} : raw; return {i:i+1, p, q, raw, dv, k:kOf(p)}; }).filter(Boolean);
}
function repStats(rows){
  const d = rows.filter(r=>r.dv);
  const ok = d.filter(r=>r.dv.ok).length;
  // 1.71.3: bỏ "tổng lệch" (chỉ gồm X, Y nên dễ hiểu nhầm khi cao độ lệch lớn) → giá trị lớn nhất theo từng phương
  let xy = null, xyId = "", h = null, hId = ""; const up = (v, id, z)=>{ if(v == null || !isFinite(v)) return; if(z){ if(h == null || Math.abs(v) > Math.abs(h)){ h = v; hId = id; } } else if(xy == null || Math.abs(v) > Math.abs(xy)){ xy = v; xyId = id; } };
  d.forEach(r=>{ const v = r.dv, id = String(r.p.id); if(!/x/.test(v.na||"")) up(v.dx, id); if(!/y/.test(v.na||"")) up(v.dy, id); up(v.dh, id, true); });
  return { n:rows.length, chk:d.length, ok, bad:d.length-ok, xy, xyId, h, hId };
}
const f3 = v => v==null ? "" : v.toFixed(3);
// điểm thiết kế có phải giao điểm 2 đường tâm không (có danh sách giao điểm center line thì so trực tiếp, sai lệch ≤ 1 mm)
// gốc toạ độ thiết kế (0,0) của báo cáo: luôn theo mốc THIẾT KẾ đã chọn trên bản vẽ, không theo điểm bắn
//   Reference Line → giao điểm thiết kế của K1 (kể cả khi chọn “chia đều sai số K1–K2”); 4 Point → giao 2 đường chéo của 4 mốc thiết kế
function repOrigin(){
  const K = CAL.pairs.filter(p=>p.X != null && p.Y != null);
  // 4 Point: giao 2 đường chéo – sắp 4 mốc theo vòng quanh tâm trước (K1…K4 có thể chọn theo thứ tự bất kỳ)
  if(K.length >= 4){ const [p1,p2,p3,p4] = ringOrder(K.slice(0, 4), q=>q.X, q=>q.Y), d1x=p3.X-p1.X, d1y=p3.Y-p1.Y, d2x=p4.X-p2.X, d2y=p4.Y-p2.Y, den = d1x*d2y - d1y*d2x;
    if(Math.abs(den) > 1e-9){ const t = ((p2.X-p1.X)*d2y - (p2.Y-p1.Y)*d2x)/den; return [p1.X + t*d1x, p1.Y + t*d1y]; } }
  return K.length ? [K[0].X, K[0].Y] : null;
}
function isAxisInt(dv){
  if(!/giao trục/.test(dv.type)) return false;
  const I = DWG.dvInts; if(!I || !I.length) return true;
  for(let i=0;i<I.length;i+=2) if(Math.abs(I[i]-dv.tx) < 0.001 && Math.abs(I[i+1]-dv.ty) < 0.001) return true;
  return false;
}
const fm3 = v => v==null || !isFinite(v) ? "" : (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3);      // 1.50.0: bảng toạ độ in mét, 3 số lẻ
const fmm = v => v==null || !isFinite(v) ? "" : String(Math.round(v*1000));          // báo cáo: toạ độ in theo mm (số nguyên)
const f1 = v => v==null ? "" : (v>=0?"+":"") + v.toFixed(1);
const today = () => new Date().toLocaleDateString("vi-VN");

/* ---------- Bản vẽ SVG cho trang 1 ---------- */
// vùng kết quả bắn (điểm đo + gốc thiết kế + ống + cột + chuỗi kích thước) + lề, mở thêm tới tên trục ngay sát ngoài; null = không có / đã gần bằng cả bản vẽ
function repContentBox(rows){
  const ex = dwgExtents(); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const add = (x, y)=>{ if(!isFinite(x) || !isFinite(y)) return; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  rows.forEach(r=>{ add(r.q.x, r.q.y); if(r.dv && isFinite(r.dv.tx)) add(r.dv.tx, r.dv.ty); });
  if(typeof ppExtents === "function"){ const e = ppExtents(); if(e){ add(e.x0, e.y0); add(e.x1, e.y1); } }
  if(typeof colPlanPts === "function") colPlanPts().forEach(([x, y])=>add(x, y));
  if(typeof asBuiltExtents === "function"){ const e = asBuiltExtents(); if(e){ add(e.x0, e.y0); add(e.x1, e.y1); } }
  if(!isFinite(x0) || !ex) return null;
  const m = Math.max(0.3, 0.03*Math.max(x1 - x0, y1 - y0));      // 1.66.1: ôm sát (trước 8% / ≥1,5 m → thừa trống, tỉ lệ nhỏ); lề giấy cho số / chuỗi kích thước đã tính riêng
  x0 -= m; x1 += m; y0 -= m; y1 += m;
  // tên trục (≤3 ký tự, vd A, 12, B') ngay ngoài khung, thẳng hàng với vùng → kéo khung tới để còn đọc được trục
  (DWG.texts || []).forEach(t=>{ const s = String(t.s || "").trim(); if(!s || s.length > 3 || !/^[A-Z0-9]+'?$/i.test(s)) return;
    const inX = t.x >= x0 && t.x <= x1, inY = t.y >= y0 && t.y <= y1, G = 4;
    if(inX && t.y < y0 && t.y > y0 - G) y0 = t.y - 0.8; if(inX && t.y > y1 && t.y < y1 + G) y1 = t.y + 0.8;
    if(inY && t.x < x0 && t.x > x0 - G) x0 = t.x - 0.8; if(inY && t.x > x1 && t.x < x1 + G) x1 = t.x + 0.8; });
  x0 = Math.max(x0, ex.x0); x1 = Math.min(x1, ex.x1); y0 = Math.max(y0, ex.y0); y1 = Math.min(y1, ex.y1);
  if(x1 <= x0 || y1 <= y0) return null;
  if((x1 - x0)*(y1 - y0) > 0.97*(ex.x1 - ex.x0)*(ex.y1 - ex.y0)) return null;          // gần như cả bản vẽ → giữ nguyên (1.66.1: 80% → 97%, khung tên / ghi chú ngoài vùng bắn bị cắt bớt)
  return {x0, x1, y0, y1};
}
function planSVG(rows, Wmm, Hmm){
  rows = rows.filter(r=>!(r.dv && r.dv.ppMerged) && !r.p.col && !(r.p.tl && (DWG.loaded || pts.some(p=>!p.tl))))          // điểm độ thẳng cột: thay bằng ô tóm tắt (colPlanSVG)          // điểm hông đã ghép vào điểm đỉnh cùng mặt cắt → vòng ΔZ đặt tại gốc mũi tên của điểm đỉnh
    .map(r=>r.dv && r.dv.ppZdh != null ? Object.assign({}, r, {dv: Object.assign({}, r.dv, {dh: r.dv.ppZdh, oz: r.dv.ppZoz, ok: r.dv.ok && !r.dv.ppZoz})}) : r);
  let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;
  let ex = dwgExtents();
  if(ex && !REP.fullDwg){ const cb = repContentBox(rows); if(cb) ex = cb; }      // 1.56.3: bản vẽ dài → khung ôm vùng kết quả bắn, không lấy cả bản vẽ
  if(ex){ a=ex.x0; b=ex.x1; c=ex.y0; d=ex.y1; }
  rows.forEach(r=>{ a=Math.min(a,r.q.x); b=Math.max(b,r.q.x); c=Math.min(c,r.q.y); d=Math.max(d,r.q.y); });
  if(typeof colPlanPts === "function") colPlanPts().forEach(([x,y])=>{ a=Math.min(a,x); b=Math.max(b,x); c=Math.min(c,y); d=Math.max(d,y); });
  if(!isFinite(a)) return {svg:"", scale:0};
  const abx = typeof asBuiltExtents === "function" ? asBuiltExtents() : null;
  // lề giấy (mm) đủ cho mũi tên độ lệch, chuỗi kích thước (10/16 mm) và ô độ thẳng (bên phải, phía dưới)
  const MK = repMK(), base = 12*MK, chOn = DEVSET.chains !== false;
  const mCh = chOn ? abFarMM() : base;                        // chuỗi nhịp (+ tầng so le) + chuỗi tổng
  const sb = abx && typeof strBadCount === "function" ? strBadCount() : {h:0, v:0, w:0};   // chỉ trục gãy mới có nhãn → chừa lề đúng chỗ cần
  const mL = abx ? Math.max(base, mCh) : base, mT = abx ? Math.max(base, mCh) : base;
  const mR = abx ? Math.max(base, mCh) + (sb.h ? sb.w + 4 : 0) : base, mB = abx ? Math.max(base, mCh) + (sb.v ? 7 : 0) : base;
  // hộp nội dung trên giấy theo tỉ lệ k (mm/m): bản vẽ (+2 mm), điểm đo (+9 mm cho mũi tên / số), lưới trục + chuỗi kích thước (+ lề chuỗi)
  let px0=Infinity, px1=-Infinity, py0=Infinity, py1=-Infinity;
  rows.forEach(r=>{ px0=Math.min(px0,r.q.x); px1=Math.max(px1,r.q.x); py0=Math.min(py0,r.q.y); py1=Math.max(py1,r.q.y); });
  const box = k=>{ let L = Infinity, R = -Infinity, T = Infinity, B = -Infinity;      // T/B theo trục Y giấy (xuống dưới)
    const put = (x0, x1, y0, y1, ml, mr, mt, mb)=>{ L = Math.min(L, x0*k - ml); R = Math.max(R, x1*k + mr); T = Math.min(T, -y1*k - mt); B = Math.max(B, -y0*k + mb); };
    if(ex) put(ex.x0, ex.x1, ex.y0, ex.y1, 2, 2, 2, 2);   // ex: cả bản vẽ hoặc vùng kết quả (repContentBox)
    if(isFinite(px0)) put(px0, px1, py0, py1, 9, 9, 9, 9);
    { const pe = typeof ppExtents === "function" ? ppExtents() : null; if(pe) put(pe.x0, pe.x1, pe.y0, pe.y1, 8, 8, 10, 30*repNK()); }
    { const cp = typeof colPlanPts === "function" ? colPlanPts() : []; if(cp.length){ const xs = cp.map(q=>q[0]), ys = cp.map(q=>q[1]); put(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), 15, 90, 25, 25); } }   // cột + trạm máy + ô tóm tắt     // ống: CL + 3 hàng kích thước
    if(abx){ const sg = typeof abStag === "function" ? abStag(k) : {}, sh = typeof AB_STAGH === "function" ? AB_STAGH() : 0;      // chuỗi so le → chừa thêm lề
      // 1.60.1: chuỗi kích thước được đẩy ra ngoài tên trục (bóng tròn) → khung chừa thêm chỗ tới tên trục
      let bx0 = abx.x0, bx1 = abx.x1, by0 = abx.y0, by1 = abx.y1;
      (DWG.texts || []).forEach(t=>{ const q = String(t.s || "").trim(); if(!q || q.length > 3 || !/^[A-Z0-9]+'?$/i.test(q)) return; const r = 1.5*(+t.h || 0.3);
        if(t.y >= abx.y0 - 0.5 && t.y <= abx.y1 + 0.5){ if(t.x < abx.x0 && t.x > abx.x0 - 6) bx0 = Math.min(bx0, t.x - r); if(t.x > abx.x1 && t.x < abx.x1 + 6) bx1 = Math.max(bx1, t.x + r); }
        if(t.x >= abx.x0 - 0.5 && t.x <= abx.x1 + 0.5){ if(t.y < abx.y0 && t.y > abx.y0 - 6) by0 = Math.min(by0, t.y - r); if(t.y > abx.y1 && t.y < abx.y1 + 6) by1 = Math.max(by1, t.y + r); } });
      put(bx0, bx1, by0, by1, mL + (sg.left ? sh : 0), mR + (sg.right ? sh : 0), mT + (sg.top ? sh : 0), mB + (sg.bottom ? sh : 0)); }
    if(!isFinite(L)) put(a, b, c, d, 2, 2, 2, 2);
    return {L, R, T, B, w:R-L, h:B-T}; };
  // tỉ lệ chẵn LỚN NHẤT vừa vùng vẽ (vd 1:400 thay 1:500) → mặt bằng chiếm tối đa chỗ trống
  // 1.66.1: tỉ lệ chẵn mịn hơn ở dải nhỏ (bước 5 tới 1:200) → "Tự động" sát tỉ lệ lớn nhất vừa khổ hơn (trước nhảy 1:25 → 1:50 → 1:75)
  const NICE = [10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,100,110,120,125,130,140,150,160,175,180,200,250,300,400,500,600,750,800,1000,1250,1500,2000,2500,3000,4000,5000,6000,7500,8000,10000,12500,15000,20000,25000,30000,40000,50000,75000,100000];
  const fits = N=>{ const q = box(1000/N); return q.w <= Wmm - 1 && q.h <= Hmm - 1; };
  const mode = String(REP.scale || "auto");
  let N;
  if(+mode > 0) N = +mode;
  else if(mode === "fit"){ let lo = 1, hi = 1e6; for(let it=0; it<60; it++){ const m = (lo+hi)/2; if(fits(m)) hi = m; else lo = m; } N = Math.ceil(hi); }
  else N = NICE.find(fits) || 100000;
  const k = 1000/N;                                         // mm giấy / m thực
  if(REP_DXF) REP_DXF.k = k;                                // 1.62.8: DXF dùng lại vị trí số / vòng ΔZ của báo cáo
  // cửa sổ giấy: căn hộp nội dung vào giữa vùng vẽ
  const q = box(k), ox = (Wmm - q.w)/2 - q.L + (+REP.pdx || 0), oy = (Hmm - q.h)/2 - q.T + (+REP.pdy || 0);   // pdx/pdy: dời khung trong màn xem trước
  a = -ox/k; b = a + Wmm/k; d = oy/k; c = d - Hmm/k;
  rtSet(a, d, k, Wmm, Hmm);
  const X = x => ((x-a)*k).toFixed(2), Y = y => ((d-y)*k).toFixed(2);
  let TOP = "";
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${Wmm}mm" height="${Hmm}mm" viewBox="0 0 ${Wmm} ${Hmm}">`;
  s += `<rect x="0" y="0" width="${Wmm}" height="${Hmm}" fill="#fff"/>`;
  if(typeof strHlSVG === "function") s += strHlSVG(X, Y);          // thanh tô đoạn gãy: lớp dưới cùng
  // (không vẽ lưới toạ độ trong báo cáo)
  // bản vẽ thiết kế
  if(typeof trapShapeSVG === "function") s += trapShapeSVG((x, y)=>[+X(x), +Y(y)]);   // 1.65.0: hình thang đã vẽ trong app
  if(DWG.loaded && DWG.polys){
    const pc = c => { if(c == null || DEVSET.cadMono) return "#2f5f99"; const r=(c>>16)&255, g=(c>>8)&255, b=c&255;
      if(r>240&&g>240&&b>240) return "#17201c"; const L=(0.299*r+0.587*g+0.114*b)/255; const f = L>0.62 ? 0.55 : 1;
      return "#" + [r,g,b].map(v=>Math.round(v*f).toString(16).padStart(2,"0")).join(""); };
    // nét bản vẽ: mảnh theo lineweight của CAD (mặc định 0.25 → 0.12 mm), giữ kiểu đường (CENTER, DASHED…) theo đúng tỉ lệ in
    const byCol = new Map(), LT = DWG.ltypes || {}, LTS = DWG.ltscale || 1;
    const prims = DWG.lastG && DWG.lastG.prims ? DWG.lastG.prims.filter(p=>!p.fill) : DWG.polys.map(p=>({pts:p, col:p.col, lw:25}));
    for(const p of prims){
      const P = p.pts; if(!P || P.length < 2) continue;
      const pat = LT[String(p.lt || "").toUpperCase()];
      // kiểu đường trên giấy: giữ tỉ lệ nét / khe của linetype, chu kỳ ≈ 14 mm (×LTSCALE riêng của đối tượng) – không phụ thuộc tỉ lệ mặt bằng nên in ra luôn thấy rõ nét đứt
      const tot = pat ? pat.reduce((x,y)=>x + Math.abs(y), 0) : 0;
      const dash = tot > 0 ? pat.map(v=>Math.max(0.35, Math.abs(v)/tot*14*Math.min(3, Math.max(0.3, p.lts || 1)))).map(v=>v.toFixed(2)).join(" ") : "";
      const w = Math.max(0.2, Math.min(0.35, (p.lw > 0 ? p.lw : 25)/100*0.5)).toFixed(2);      // 1.69.0: nét tối thiểu 0,2 mm, đậm hơn (trước 0,08–0,12 mm bị mờ / đứt khi xem, in)
      const key = (DEVSET.repMono === false ? pc(p.col) : isAxPrim(p) ? (DEVSET.clColRep && DEVSET.clCol ? DEVSET.clCol : "#d81b1b") : "#3a3f44") + "|" + w + "|" + dash;   // khung bản vẽ: đen nhạt; đường tâm (center line): đỏ như CAD
      let pd = byCol.get(key) || ""; pd += "M" + X(P[0][0]) + " " + Y(P[0][1]); for(let i=1;i<P.length;i++) pd += "L" + X(P[i][0]) + " " + Y(P[i][1]); byCol.set(key, pd); }
    s += `<g data-dwg="1">`;
    // 1.74.0: độ mờ bản vẽ nền trên giấy: pha màu với trắng (không dùng trong suốt, giữ bề dày nét → in không bị đứt)
    const DM = REP_DXF ? 1 : repDim(), mix = c=>DM >= 1 || !/^#[0-9a-f]{6}$/i.test(c) ? c : "#" + [1,3,5].map(i=>Math.round(255 - (255 - parseInt(c.slice(i, i+2), 16))*DM).toString(16).padStart(2, "0")).join("");
    byCol.forEach((pd, key)=>{ let [c, w, dash] = key.split("|"); c = mix(c); s += `<path d="${pd}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`; });
    s += `</g>`;
    // 1.61.1: "nét trục xuống dưới" (REP.axUnder) – bóng tên trục tô nền trắng, chữ bản vẽ có viền trắng → nét trục không cắt qua tên trục / chữ
    const und = !!REP.axUnder, tcol = DEVSET.repMono === false ? null : "#6e7378";
    if(und){ s += `<g data-dwgko="1">`;
      for(const t of DWG.texts || []){ const q = String(t.s || "").trim(); if(!q || q.length > 3 || !/^[A-Z0-9]+'?$/i.test(q)) continue; const h = +t.h || 0.3;
        let bc = null, bd = Infinity; repBubbleCands().forEach(cc=>{ if(cc.r < 0.5*h || cc.r > 4*h) return; const dd = Math.hypot(cc.x - t.x, cc.y - t.y); if(dd < Math.max(cc.r, h) && dd < bd){ bd = dd; bc = cc; } });
        if(bc) s += `<circle cx="${X(bc.x)}" cy="${Y(bc.y)}" r="${(bc.r*k).toFixed(2)}" fill="#fff" stroke="${tcol || pc(t.col)}" stroke-width="0.18"/>`; }
      s += `</g>`; }
    s += `<g font-family="Arial"${und ? ` stroke="#fff" stroke-width="0.5" stroke-linejoin="round" paint-order="stroke"` : ""}>`;
    for(const t of DWG.texts){ const fs = t.h*k; if(fs < 1.2) continue;
      s += `<text x="${X(t.x)}" y="${Y(t.y)}" font-size="${fs.toFixed(2)}" fill="${DEVSET.repMono === false ? pc(t.col) : "#6e7378"}" transform="rotate(${(-t.r*180/Math.PI).toFixed(2)} ${X(t.x)} ${Y(t.y)})${RPROT && !t.r && String(t.s || "").trim().length <= 3 ? ` rotate(90 ${(+X(t.x) + String(t.s).trim().length*fs*0.3).toFixed(2)} ${(+Y(t.y) - fs*0.36).toFixed(2)})` : ""}">${esc(t.s)}</text>`; }
    s += `</g>`;
  }
  if(typeof clReportSVG === "function") s += clReportSVG(X, Y);
  if(typeof ctrPlanSVG === "function") s += ctrPlanSVG(X, Y, k);
  if(typeof dpReportSVG === "function") s += dpReportSVG(X, Y);
  if(typeof ppPlanSVG === "function") s += ppPlanSVG(X, Y, k);
  if(typeof colPlanSVG === "function") s += colPlanSVG(X, Y);         // độ thẳng cột: trạm máy, tia ngắm, tóm tắt      // ống: CL + viền + kích thước từ giữa      // điểm thiết kế      // đường tâm vẽ thêm + kích thước (Công cụ vẽ)
  // gốc (0,0): Reference Line → tại mốc K1; 4 Point → giao 2 đường chéo của 4 mốc thiết kế
  let ORG = null, KTOP = "", TOPDOT = "", ARWL = "";      // ARWL: mũi tên độ lệch – vẽ trên nét kích thước, có viền trắng → đường gióng / kích thước không cắt qua mũi tên
  { const o = repOrigin();
    if(o && o[0]>=a && o[0]<=b && o[1]>=c && o[1]<=d){ const x=+X(o[0]), y=+Y(o[1]);
      ORG = orgMark(x, y, Wmm, Hmm); KTOP += ORG.svg; } }
  // điểm khống chế
  // (báo cáo không vẽ mốc K – tam giác và tên K1, K2…)
  // điểm đo + độ lệch
  const placed = [];
  // (tên mốc K không in trên báo cáo → không chiếm chỗ; trước đây ô tên K vô hình đẩy số độ lệch ở góc K ra xa)
  { const o = repOrigin();     // ký hiệu Gốc (0,0) + chữ: số / vòng ΔZ né, không che chữ "Gốc"
    if(o && o[0]>=a && o[0]<=b && o[1]>=c && o[1]<=d){ const x = ORG ? ORG.cx : +X(o[0]), y = ORG ? ORG.cy : +Y(o[1]); placed.push([x + 1.5, y + 0.6, 8.4, 2.4], [x, y - 0.7, 9.4, 1.4], [x - 0.8, y - 9.4, 1.6, 9.4]); } }
  if(typeof abDiagObst === "function") abDiagObst(X, Y).forEach(b=>placed.push([b[0], b[1], b[2], b[3], 2]));   // [.., trọng số] nét dẫn mảnh: né nhưng không đẩy vòng ΔZ đi xa      // số độ lệch né mũi dẫn đường chéo
  // lượt 1: thân mũi tên của mọi điểm vào danh sách vật cản (số / tên của điểm khác sẽ né)
  if(DEVSET.style !== "line" && tolPos()) rows.forEach(r=>{ const dv = r.dv; if(!dv || !(!r.k || showK()) || dvHidden(dv)) return;
    const MK = repMK(), L = 2*3.2*repAL(), ox = +X(dv.tx), oy = +Y(dv.ty), sx = dv.dx < 0 ? -1 : 1, sy = dv.dy < 0 ? -1 : 1;
    const T = 0.3;   // 1.58.0: chỉ thân mũi tên (mảnh) – số được nằm sát cạnh
    if(dvS(dv,"x")) placed.push([Math.min(ox, ox + sx*L), oy - T, L, 2*T]);
    if(dvS(dv,"y")) placed.push([ox - T, Math.min(oy, oy - sy*L), 2*T, L]); });
  rows.forEach(r=>{
    const x = +X(r.q.x), y = +Y(r.q.y), dv = r.dv, col = !dv ? "#0f6b52" : r.k ? "#d4570f" : dv.ok ? "#1d7f3f" : "#c0261e";
    const dimpro = DEVSET.style !== "line";
    const kd = (!r.k || showK()) && !dvHidden(dv);   // điểm mốc K: vẽ độ lệch (sai số dư sau định vị); "Chỉ điểm vượt" → bỏ điểm đạt
    if(dv && kd && dimpro){
      // kiểu DIM PRO tại giao điểm trục thiết kế
      const MK = repMK(), shX = tolPos() && dvS(dv,"x") && !(r.p.labHide||{}).x, shY = tolPos() && dvS(dv,"y") && !(r.p.labHide||{}).y, lab = r.p.lab || {}, labR = r.p.labR || {}, LU = 0.15*MK, MN = repNK(), IDX = repIdx(r.p);   // labR: vị trí kéo trong màn xem trước PDF (mm so với nút); lab: kéo trên màn hình
      const ox = +X(dv.tx), oy = +Y(dv.ty), tol = +DEVSET.tol || 10, L = 2*3.2*repAL(), cloudOn = DEVSET.cloud !== false;      // 1.68.3: 3 chỉnh ĐỘC LẬP – Dài mũi tên (L), Mũi tên (cỡ đầu mũi), Cỡ chữ số
      const dx = Math.round(dv.dx*1000), dy = Math.round(dv.dy*1000), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
      const MONO = DEVSET.repMono !== false, cA = MONO ? "#d01c1c" : "#1e9e3e";   // mũi tên đỏ
      // Đạt / Vượt phân biệt bằng HÌNH DẠNG (in đen trắng vẫn đọc được): Vượt = chữ đậm + mây đứt nét + đỏ; Đạt = chữ thường, màu trung tính
      // 1.53.4: vượt dung sai CHỈ thêm mây – số giữ nguyên màu / nét như điểm đạt
      const C_OK = "#1F6E4A", C_BAD = "#C0392B", cX = C_OK, cY = C_OK, bwX = "", bwY = "";
      const cloudD = (cx, cy, R)=>cloudSVG(cx, cy, R, C_BAD, 0.3).replace("<path ", '<path stroke-dasharray="0.9 0.6" ');
      const arr = (x2, y2, c)=>{ const a = Math.atan2(y2-oy, x2-ox), h = 2.5*MK, w = ARW_STD_W;
        const tx0 = ox - Math.cos(a)*L*0.2, ty0 = oy - Math.sin(a)*L*0.2;      // đuôi mũi tên vượt qua tâm / trục 20% chiều dài
        const bx = x2 - Math.cos(a)*h*0.85, by = y2 - Math.sin(a)*h*0.85;       // thân dừng trong đầu mũi → không lòi nét mảnh ra trước mũi
        const sw = ARW_SW, hp = `M${(x2+Math.cos(a)*0.15).toFixed(2)} ${(y2+Math.sin(a)*0.15).toFixed(2)}L${(x2-h*Math.cos(a-w)).toFixed(2)} ${(y2-h*Math.sin(a-w)).toFixed(2)}L${(x2-h*Math.cos(a+w)).toFixed(2)} ${(y2-h*Math.sin(a+w)).toFixed(2)}Z`;
        const halo = `<line x1="${tx0.toFixed(2)}" y1="${ty0.toFixed(2)}" x2="${bx.toFixed(2)}" y2="${by.toFixed(2)}" stroke="#fff" stroke-width="${(sw + 0.3).toFixed(2)}" stroke-linecap="round"/><path d="${hp}" fill="#fff" stroke="#fff" stroke-width="0.3" stroke-linejoin="round"/>`;
        return halo + `<line x1="${tx0.toFixed(2)}" y1="${ty0.toFixed(2)}" x2="${bx.toFixed(2)}" y2="${by.toFixed(2)}" stroke="${c}" stroke-width="${sw.toFixed(2)}"/><path d="M${(x2+Math.cos(a)*0.15).toFixed(2)} ${(y2+Math.sin(a)*0.15).toFixed(2)}L${(x2-h*Math.cos(a-w)).toFixed(2)} ${(y2-h*Math.sin(a-w)).toFixed(2)}L${(x2-h*Math.cos(a+w)).toFixed(2)} ${(y2-h*Math.sin(a+w)).toFixed(2)}Z" fill="${c}"/>`; };
      if(shX) ARWL += arr(ox + sx*L, oy, cA);
      if(shY) ARWL += arr(ox, oy - sy*L, cA);
      // thân + đầu mũi tên của chính điểm này: số / mây không được che (trước đây mây đè làm mũi tên chỉ còn "<")
      const HH = Math.max(0.3, 0.8*2.5*MK*Math.tan(ARW_STD_W));   // 1.58.0: vật cản = đúng bề rộng đầu mũi (số được nằm sát cạnh đầu mũi)
      if(shX) placed.push([Math.min(ox, ox + sx*L) - 0.2, oy - HH, L + 0.4, 2*HH, 8]);
      if(shY) placed.push([ox - HH, Math.min(oy, oy - sy*L) - 0.2, 2*HH, L + 0.4, 8]);
      const LT = r.p.labTxt || {}, fsN = 3.2*MN, tX = LT.x != null ? esc(String(LT.x)) : String(Math.abs(dx)), tY = LT.y != null ? esc(String(LT.y)) : String(Math.abs(dy)),   // labTxt: số người dùng sửa trong màn xem trước
        wX = tX.length*fsN*0.56, wY = tY.length*fsN*0.56;
      // chọn chỗ đặt số không đè số / mây / tên của điểm khác (thử lần lượt các vị trí quanh mũi tên)
      const hitB = b=>placed.some(q=>b[0]<q[0]+q[2] && b[0]+b[2]>q[0] && b[1]<q[1]+q[3] && b[1]+b[3]>q[1]);
      const cr = w=>Math.max(2.4*MN, w/2 + 1.1*MN);           // bán kính mây (gọn hơn bản cũ)
      const tbox = (lx, by, w, cl)=>{ if(cl){ const r = cr(w), cx = lx + w/2, cy = by - fsN*0.35; return [cx - r, cy - r*0.9, 2*r, 1.8*r]; } return [lx - 0.3, by - fsN*0.8, w + 0.6, fsN]; };
      const pickT = (axis, w, cl)=>{ const pad = cl ? Math.max(0, cr(w) - w/2) : 0;
        const cds = devNumCands(axis, ox, oy, axis === "x" ? sx : sy, L, w, fsN, 0.16*MK, pad, false, axis === "x" ? (shY ? sy : 0) : (shX ? sx : 0));
        // chấm điểm: chồng lấn có trọng số (số / vòng khác nặng, nét dẫn đường chéo nhẹ hơn) + phạt tầng xa → số luôn sát mũi tên
        let rr = null, bc = Infinity;
        cds.forEach((c, ci)=>{ const t = tbox(c[0], c[1], w, cl), A = t[2]*t[3];
          const ov = placed.reduce((s0, q)=>{ const ix = Math.min(t[0] + t[2], q[0] + q[2]) - Math.max(t[0], q[0]), iy = Math.min(t[1] + t[3], q[1] + q[3]) - Math.max(t[1], q[1]); return s0 + (ix > 0 && iy > 0 ? ix*iy*(q[4] != null ? q[4] : 3) : 0); }, 0);
          const cost = ov + (ci >= 6 ? A*0.9 : 0) + ci*0.05;
          if(cost < bc){ bc = cost; rr = {c, b:{x:t[0], y:t[1], w:t[2], h:t[3]}}; } });
        placed.push([rr.b.x, rr.b.y, rr.b.w, rr.b.h]); return rr.c; };
      const fixT = (kk, w, cl)=>{ const c = labR[kk] ? [ox + labR[kk][0], oy + labR[kk][1]] : [ox + lab[kk][0]*LU, oy + lab[kk][1]*LU]; placed.push(tbox(c[0], c[1], w, cl)); return c; };
      const has = kk=>!!(labR[kk] || lab[kk]);
      const pX = shX ? (has("x") ? fixT("x", wX, cloudOn && dv.ox) : pickT("x", wX, cloudOn && dv.ox)) : null, pY = shY ? (has("y") ? fixT("y", wY, cloudOn && dv.oy) : pickT("y", wY, cloudOn && dv.oy)) : null;
      if(REP_DXF) REP_DXF[IDX] = { L, fsN, x: pX && [pX[0]-ox, pX[1]-oy, wX, cr(wX)], y: pY && [pY[0]-ox, pY[1]-oy, wY, cr(wY)] };
      const gO = (kk, p, v)=>`<g data-lab="${IDX}:${kk}" data-rel="${(p[0]-ox).toFixed(2)},${(p[1]-oy).toFixed(2)}" data-val="${v}"${LT[kk] != null ? ' data-ed="1"' : ""}>` + (RPROT ? `<g${repUp(kk === "z" ? p[0] : p[0] + (kk === "x" ? wX : wY)/2, kk === "z" ? p[1] : p[1] - fsN*0.35)}>` : "");
      const gC = RPROT ? "</g></g>" : "</g>";   // nhóm kéo được trong màn xem trước
      const nbg = (p, w)=>`<rect x="${(p[0]-0.3).toFixed(2)}" y="${(p[1]-fsN*0.84).toFixed(2)}" width="${(w+0.6).toFixed(2)}" height="${(fsN*1.02).toFixed(2)}" fill="#fff"/>`;   // nền che dưới số độ lệch
      if(shX) TOP += gO("x", pX, tX) + nbg(pX, wX) + `<text x="${pX[0].toFixed(2)}" y="${pX[1].toFixed(2)}" font-family="Arial" font-size="${fsN.toFixed(2)}" fill="${cX}"${bwX}>${tX}</text>` + (cloudOn && dv.ox ? cloudD(pX[0] + wX/2, pX[1] - fsN*0.35, cr(wX)) : "") + gC;
      if(shY) TOP += gO("y", pY, tY) + nbg(pY, wY) + `<text x="${pY[0].toFixed(2)}" y="${pY[1].toFixed(2)}" font-family="Arial" font-size="${fsN.toFixed(2)}" fill="${cY}"${bwY}>${tY}</text>` + (cloudOn && dv.oy ? cloudD(pY[0] + wY/2, pY[1] - fsN*0.35, cr(wY)) : "") + gC;
      if(dv.dh != null && !(r.p.labHide||{}).z && tolZ()){ // vòng ΔZ đồng cỡ = vòng "+3" nới 5%, chữ giữ cỡ căn giữa; tự chọn góc trống
        const dz = Math.round(dv.dh*1000), t = LT.z != null ? esc(String(LT.z)) : (dz > 0 ? "+" : "") + dz, zr = 2.4*1.05*MN, zf = 2.5*MN;
        const zR = (cloudOn && dv.oz) ? zr + 1.1*MN : zr;
        const zW = Math.max(zR, String(t).length*zf*0.28 + 0.4);      // 1.76.1: số dài hơn vòng → chừa chỗ theo bề rộng chữ
        const zo = zR*0.8 + 0.6*MK;   // 1.57.7: xa điểm hơn                    // sát điểm hơn; vướng thì đổi góc rồi mới lùi ra
        const zp = labR.z ? [ox + labR.z[0], oy + labR.z[1]] : lab.z ? [ox + lab.z[0]*LU, oy + lab.z[1]*LU] : devZPickNear(ox, oy, sx, sy, zo, zR, placed, zW);
        placed.push([zp[0]-zW, zp[1]-zR, 2*zW, 2*zR]);
        if(REP_DXF && REP_DXF[IDX]) REP_DXF[IDX].z = [zp[0]-ox, zp[1]-oy, zr, zf, zr + 1.1*MN];
        const zx = zp[0], zy = zp[1];
        // vòng ΔZ: đạt = viền xanh mảnh, chữ thường; vượt = viền đỏ dày, chữ đậm (cỡ vòng cố định)
        const zc = "#d01c1c";
        TOP += gO("z", zp, t) + `<circle cx="${zx.toFixed(2)}" cy="${zy.toFixed(2)}" r="${zr.toFixed(2)}" fill="#fff" stroke="${zc}" stroke-width="0.18"/>${zW > zr*1.15 && zW > zR ? `<rect x="${(zx - zW + 0.3).toFixed(2)}" y="${(zy - zf*0.5).toFixed(2)}" width="${(2*zW - 0.6).toFixed(2)}" height="${zf.toFixed(2)}" fill="#fff"/>` : ""}<text x="${zx.toFixed(2)}" y="${(zy+zf*0.36).toFixed(2)}" font-family="Arial" font-size="${zf.toFixed(2)}" fill="${C_OK}" text-anchor="middle">${t}</text>`;
        if(cloudOn && dv.oz) TOP += cloudD(zx, zy, zr + 1.1*MN);
        TOP += gC; }
    }
    if(dv && kd && !dimpro){
      // mũi tên phóng đại: 1 mm lệch = 0.6 mm giấy, tối đa 10 mm
      const L = Math.min(10, dv.d*1000*0.6), ang = Math.atan2(-dv.dy, dv.dx);
      if(L > 0.4){ const tx = x - Math.cos(ang)*L, ty = y - Math.sin(ang)*L;
        s += `<line x1="${tx.toFixed(2)}" y1="${ty.toFixed(2)}" x2="${x}" y2="${y}" stroke="${col}" stroke-width="0.3" marker-end="url(#ar)"/>`; }
    }
    if(dv && !r.k && DEVSET.kmode !== "off"){
      const m = dv.mem, rw = m ? (m.type==="pipe" ? m.od/2000 : m.type==="box" ? m.bw/2000 : 0) * k : 0, rh = m ? (m.type==="pipe" ? m.od/2000 : m.type==="box" ? m.bh/2000 : 0) * k : 0;
      const da = 'stroke="#d81b1b" stroke-width="0.25" fill="none" stroke-dasharray="3 0.8 0.8 0.8"';
      if(m && m.type==="pipe") s += `<circle cx="${x}" cy="${y}" r="${rw.toFixed(2)}" ${da}/>`;
      if(m && m.type==="box") s += `<rect x="${(x-rw).toFixed(2)}" y="${(y-rh).toFixed(2)}" width="${(2*rw).toFixed(2)}" height="${(2*rh).toFixed(2)}" ${da}/>`;
      const ex = Math.max(rw*1.35, 2.5), ey = Math.max(rh*1.35, 2.5);
      if(DEVSET.cross) s += `<path d="M${(x-ex).toFixed(2)} ${y}H${(x+ex).toFixed(2)}M${x} ${(y-ey).toFixed(2)}V${(y+ey).toFixed(2)}" ${da}/>`;   // dấu cộng đỏ: mặc định ẩn
    }
    { const pk = Math.max(0.35, Math.min(1.5, repMK()));
      if(DEVSET.repMono !== false && dv && DEVSET.style !== "line"){ const nx = +X(dv.tx), ny = +Y(dv.ty);      // chấm tròn nhỏ tại tâm / chân vuông góc trên trục (gốc của độ lệch)
        TOPDOT += `<circle cx="${nx.toFixed(2)}" cy="${ny.toFixed(2)}" r="${(0.42*pk).toFixed(2)}" fill="#111"/>`; }
      else s += `<circle cx="${x}" cy="${y}" r="${(0.7*pk).toFixed(2)}" fill="${col}"/>`; }
    // đặt nhãn: thử 8 vị trí quanh điểm, chọn chỗ không đè nhãn khác
    if(hideNames() || (DEVSET.style !== "line" && !REP.names)) return;     // tên điểm trong báo cáo: mặc định ẩn (bật ở màn xem trước), hoặc khi Nhãn điểm = Ẩn
    const lines = [{t:r.p.id + (r.k && r.k!==r.p.id ? " ("+r.k+")" : ""), fs:2.3, b:true, c:"#17201c"}];
    if(dv && kd && DEVSET.style === "line"){ lines.push({t:(!/x/.test(dv.na||"")?`X${f1(dv.dx*1000)} `:"") + (!/y/.test(dv.na||"")?`Y${f1(dv.dy*1000)}`:""), fs:1.9, c:col}); if(dv.dh!=null) lines.push({t:`H${f1(dv.dh*1000)}`, fs:1.9, c:col}); }
    if(dv && kd && DEVSET.style !== "line") lines[0].fs = 1.8;
    const bw = Math.max(...lines.map(l=>l.t.length*l.fs*0.56)) + 0.6, bh = lines.reduce((a,l)=>a+l.fs*1.15,0) + 0.4;
    const cand = [[1.4,-2.6],[1.4,1.4],[-1.4-bw,-2.6],[-1.4-bw,1.4],[1.4,-bh-1.4],[-bw/2,1.8],[-bw/2,-bh-1.8],[1.4,bh*0.6]];
    const free = (bx,by)=>!placed.some(q=>bx<q[0]+q[2] && bx+bw>q[0] && by<q[1]+q[3] && by+bh>q[1]);
    for(let k=1;k<=12;k++) cand.push([1.4, -2.6 + k*(bh+0.3)], [1.4, -2.6 - k*(bh+0.3)]);
    let pos = cand[0];
    for(const c of cand){ const bx=x+c[0], by=y+c[1]; if(!placed.some(q=>bx<q[0]+q[2] && bx+bw>q[0] && by<q[1]+q[3] && by+bh>q[1])){ pos=c; break; } }
    const bx = x+pos[0], by = y+pos[1]; placed.push([bx,by,bw,bh]);
    let ly = by;
    lines.forEach(l=>{ ly += l.fs*1.05; s += `<text x="${bx.toFixed(2)}" y="${ly.toFixed(2)}" font-family="Arial" font-size="${l.fs}"${l.b?' font-weight="bold"':""} fill="${l.c}">${esc(l.t)}</text>`; ly += l.fs*0.1; });
  });
  if(typeof asBuiltSVG === "function") s += asBuiltSVG(X, Y);
  if(typeof trapDimsSVG === "function") s += trapDimsSVG((x, y)=>[+X(x), +Y(y)]);     // 1.65.0 (mục 28): kích thước hình thang
  if(typeof strBadSVG === "function") TOP += strBadSVG(X, Y);      // nhãn trục gãy: nổi trên cùng
  s += ARWL;
  s += TOPDOT;
  s += KTOP;
  s += TOP + pnSVG();          // số độ lệch + vòng cao độ (có nền trắng) vẽ sau cùng → luôn nổi trên nét bản vẽ, mũi tên, kích thước
  s += `<defs><marker id="ar" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6Z" fill="context-stroke"/></marker></defs>`;
  // mũi tên Bắc (không vẽ thước tỉ lệ)
  // 1.50.0: bỏ mũi tên hướng Y / N ở góc mặt bằng
  s += `</svg>`;
  return {svg:s, scale:N};
}

/* ---------- HTML báo cáo ---------- */
// khung nhiều sàn: báo cáo tách riêng từng sàn – các trang MẶT BẰNG của mọi sàn đặt trước, các trang BẢNG TOẠ ĐỘ đặt sau; đánh số trang liên tục
let REP_ALL = null, REP_FLI = null, REP_DXF = null, REP_DXF_K = 0;   // REP_DXF: vị trí nhãn báo cáo cho DXF; REP_DXF_K: mm giấy / m thực của báo cáo
function repIdx(p){ return (REP_ALL || pts).indexOf(p); }
// chữ sửa tay trên màn xem trước (REP.edt[key]); key: fl:i tên sàn · co:i:cột toạ độ / độ lệch trong bảng · dm:/dd: chữ kích thước
// 1.68.5: chữ kích thước sửa tay nhớ kèm số tự động lúc sửa (REP.edtB) – đo lại / dời điểm làm số tự động đổi thì bỏ chữ sửa tay, in số đo mới → PDF không lệch với màn đo
let REP_AUTO = {}, REP_OVR = {};      // số tự động của từng chữ kích thước; các chữ đang bị sửa tay khác số đo (key → [tự động, sửa tay])
function repTx(key, def){ const o = REP.edt && REP.edt[key], dim = /^d[md]:/.test(key); if(dim) REP_AUTO[key] = def;
  if(o == null || o === "") return def;
  if(dim){ const b = REP.edtB && REP.edtB[key]; if(b != null && b !== def) return def; if(o !== def) REP_OVR[key] = [def, o]; }
  return esc(o); }
// dữ liệu chỉ thuộc 1 job (chữ sửa tay, vị trí / ẩn hàng kích thước, dời khung) → xoá khi tạo / mở job khác, không để dính sang số liệu job mới
function repJobReset(){ REP.notes = []; delete REP.notesOff; delete REP.orgD; delete REP.orgK; REP.edt = {}; REP.edtB = {}; REP.labC = {}; REP.labTop = []; REP.pdx = 0; REP.pdy = 0; }
function repTd(key, def, cls){ return `<td${cls ? ` class="${cls}"` : ""}>${def}</td>`; }     // 1.38.0: bảng toạ độ giữ chữ mặc định, không sửa tay
function buildReportHTML(){
  RTF = {}; REP_AUTO = {}; REP_OVR = {};
  const L = typeof frameLevels === "function" ? frameLevels() : null;
  if(!L || L.length < 2 || REP.byFloor === false) return buildReportHTML1();
  const all = pts, groups = L.map(()=>[]);
  all.forEach(p=>groups[levelOf(p, L)].push(p));
  const used = groups.map((g, i)=>({g, i})).filter(o=>o.g.length);
  if(used.length < 2) return buildReportHTML1();
  let head = "", plans = [], tables = [];
  try{
    REP_ALL = all;
    used.forEach(({g, i})=>{ pts = g; REP_FLI = i;
      const h = buildReportHTML1(), b0 = h.indexOf("<body>"), b1 = h.lastIndexOf("</body>");
      if(!head) head = h.slice(0, b0 + 6);
      const secs = h.slice(b0 + 6, b1).split(/(?=<section )/).filter(x=>/^<section /.test(x));
      if(secs.length){ plans.push(secs[0]); tables.push(...secs.slice(1)); } });
  } finally { pts = all; REP_ALL = null; REP_FLI = null; }
  const pages = plans.concat(tables), T = pages.length;
  // ô ký + dòng tác giả chỉ giữ ở trang cuối cùng của cả báo cáo
  for(let k = 0; k < T - 1; k++){ pages[k] = pages[k].replace(/<div class="sign">[\s\S]*?<\/div><\/div>/, "").replace(/<div class="pfoot last"><span class="credit">[\s\S]*?<\/span>/, `<div class="pfoot"><span>DIMENSIONAL CONTROL PRO · ${today()}</span>`); }
  return head + pages.map((sc, k)=>sc.replace(/Trang \d+\/\d+/g, `Trang ${k + 1}/${T}`)).join("\n") + "</body></html>";
}
function buildReportHTML1(){
  const rows = repRows(), st = repStats(rows), hasDev = devOn();
  const sys = CAL.T ? "Hệ bản vẽ (sau định vị)" : "Hệ toạ độ máy";
  const FORM1 = REP.page1 === "ptsc" && typeof formPage1 === "function";     // trang 1 theo form PTSC
  const UF1 = !FORM1 && typeof ufCur === "function" ? ufCur() : null, UFP = UF1 ? ufPlotMM(UF1) : null;   // 1.65.0: form nạp từ ảnh
  // form PTSC: vùng bản vẽ chia 2 – trái mặt bằng, phải cột ~330 px (tổng hợp, dung sai, độ thẳng, chú giải)
  const SIDE_W = 0;
  // 1.68.0: khổ A3 ĐỨNG cho mẫu chuẩn và form PTSC (form nạp từ ảnh / PDF giữ khổ của form). Trang 1 đứng; các trang sau (bảng…) là trang ngang xoay 90° trong tờ đứng → cả file 1 khổ đứng
  const VPG = REP.orient === "v" && !UF1 && (FORM1 ? typeof formPage1v === "function" : true);      // 1.49.2: bỏ cột tổng hợp / dung sai / chú giải bên phải form PTSC – mặt bằng chiếm cả vùng vẽ
  const plot = UFP ? planSVGR(rows, +UFP.w.toFixed(1), +UFP.h.toFixed(1)) : VPG ? planSVGR(rows, FORM1 ? FORMV.plot.w : 277, FORM1 ? FORMV.plot.h : 352) : FORM1 ? planSVGR(rows, +(FORM_PLOT.w - SIDE_W - 1.5).toFixed(1), +FORM_PLOT.h.toFixed(1)) : planSVGR(rows, 400, 240);          // trang 1 chỉ có mặt bằng → khung lớn hơn
  const calTxt = CAL.T ? `${calModeName(CAL.pairs.filter(p=>p.X!=null&&p.E!=null).length)} · xoay ${dms(CAL.T.th)} · k=${CAL.T.k.toFixed(6)} · RMS ${(CAL.T.rms*1000).toFixed(1)} mm` : "Không";
  const info = (l,v)=>`<div><span>${l}</span><b>${esc(v||"—")}</b></div>`;
  const head = (page,total)=>`<header class="hd"><div class="tt"><div class="t1">DIMENSIONAL CONTROL PRO · BÁO CÁO KIỂM TRA KÍCH THƯỚC</div><div class="t2">${esc(REP.proj||"Dự án")} — ${esc(REP.item||"Hạng mục")}${REP_FLI != null ? ` · <span data-tx="fl:${REP_FLI}" class="flnm">${esc(levelName(REP_FLI))}</span>` : ""}</div></div>
    <div class="info">${info("Ngày đo", today())}${info("Máy đo", REP.inst)}${info("Bản vẽ", DWG.loaded?DWG.name:"—")}${info("Hệ toạ độ", sys)}</div>
    <div class="pg">Trang ${page}/${total}</div></header><div class="pfoot"><span>DIMENSIONAL CONTROL PRO · ${today()}</span><span>Trang ${page}/${total}</span></div>`;
  // bảng
  const O = CAL.T ? (repOrigin() || [0, 0]) : [0, 0], fx = v=>v == null ? null : v - O[0], fy = v=>v == null ? null : v - O[1];   // toạ độ báo cáo tính từ gốc thiết kế (0,0)
  // bảng trang 2+: tuỳ chọn chỉ in điểm vượt, nhóm theo trục (trục ngang của giao điểm thiết kế)
  let tRows = REP.onlyBadRows ? rows.filter(r=>r.dv && !r.dv.ok) : rows.slice();
  const grpKey = r=>r.dv && /trục|tâm|đỉnh/.test(r.dv.type) && !/y/.test(r.dv.na||"") ? Math.round(r.dv.ty*1000) : null;
  if(REP.groupAxis) tRows.sort((a,b)=>{ const ga = grpKey(a), gb = grpKey(b); if(ga == null || gb == null) return (ga == null) - (gb == null) || a.i - b.i; return gb - ga || (a.dv.tx - b.dv.tx); });
  const RAW = CAL.T && REP.showRaw !== false;          // 1.54.1: bật / tắt cột "Máy bắn" (nút dung sai ở cột phải xem trước)
  // 1.62.5: tuỳ chọn xuất – trang bảng kết quả (TAB) và từng nhóm cột đối chiếu: Thiết kế (DES), Sau set trục / tâm đo (SET)
  const TAB = REP.tabPages !== false, DES = hasDev && REP.showDes !== false, SET = REP.showSet !== false;
  // 1.65.1: bảng cân đối – cột Mốc riêng, "So với" dời về cuối, độ rộng cột cố định (colgroup), số căn phải cùng 1 kiểu chữ
  const KC = tRows.some(r=>r.k), MP = tRows.some(r=>r.p.part != null && r.p.part !== tRows[0].p.part);
  const DZ = DES && typeof DPT !== "undefined" && DPT.list.some(d=>dpZ(d) != null), DN = DES ? (DZ ? 3 : 2) : 0;      // 1.76.0: so với điểm thiết kế → thêm cột Z thiết kế
  const nCols = 2 + (KC ? 1 : 0) + (MP ? 1 : 0) + DN + (RAW ? 3 : 0) + (SET ? 3 : 0) + (hasDev ? 5 : 0);
  const cg = `<colgroup><col style="width:9mm"><col style="width:17mm">${MP ? '<col style="width:11mm">' : ""}${KC ? '<col style="width:11mm">' : ""}${DN + (RAW ? 3 : 0) + (SET ? 3 : 0) ? `<col style="width:${DZ ? 23 : 25}mm">`.repeat(DN + (RAW ? 3 : 0) + (SET ? 3 : 0)) : ""}${hasDev ? '<col style="width:16mm">'.repeat(3) + '<col style="width:17mm"><col>' : ""}</colgroup>`;
  const trs = tRows.map((r, ri)=>{
    let gh = "";
    if(REP.groupAxis){ const g = grpKey(r), gp = ri ? grpKey(tRows[ri-1]) : undefined;
      if(ri === 0 || g !== gp){ const nm = g == null ? null : axisLabelAt("h", g/1000), yv = g == null ? "" : fm3(CAL.T ? fy(g/1000) : g/1000);
        gh = `<tr class="grp"><td colspan="${nCols}">${g == null ? "Điểm khác (không thuộc giao trục)" : `Trục ${nm ? esc(nm) : ""}${nm ? " · " : ""}Y = ${yv} m`}</td></tr>`; } }
    const CK = "co:" + repIdx(r.p) + ":";
    // mốc K cũng đánh giá Đạt / Vượt theo độ lệch (sai số dư sau định vị), kèm tên mốc
    const dv = r.dv, res = !dv ? "<td></td>" : `<td class="${dv.ok?"ok":"bad"}">${dv.ok?"Đạt":"Vượt"}</td>`;
    return gh + `<tr${dv && !dv.ok ? ' class="bad"' : ""}><td class="c">${r.i}</td><td class="c nm">${esc(r.p.id)}</td>${MP ? `<td class="c">${r.p.part != null ? r.p.part : ""}</td>` : ""}${KC ? `<td class="c k">${r.k ? esc((/K\d+/.exec(r.k) || [r.k])[0]) : ""}</td>` : ""}`
      // toạ độ thiết kế: giao 2 đường tâm → X và Y; vuông góc với 1 đường tâm → chỉ toạ độ của trục đó (X hoặc Y); còn lại trống
      + (DES ? (()=>{ const km = /K(\d+)/.exec(r.k || ""), kp = km && CAL.pairs[+km[1]-1];
          if(kp && kp.X != null) return repTd(CK+"tx", fm3(fx(kp.X))) + repTd(CK+"ty", fm3(fy(kp.Y)));               // mốc K: toạ độ thiết kế = giao điểm đã chọn trên bản vẽ
          if(!dv) return "<td></td><td></td>";
          if(!dv.na) return isAxisInt(dv) || /tâm|đỉnh|điểm TK/.test(dv.type) ? repTd(CK+"tx", fm3(fx(dv.tx))) + repTd(CK+"ty", fm3(fy(dv.ty))) : "<td></td><td></td>";       // giao 2 đường tâm: ghi cả X, Y
          if(!/trục|điểm TK/.test(dv.type)) return "<td></td><td></td>";                                                          // vuông góc với cạnh (không phải đường tâm): trống
          return /x/.test(dv.na||"") ? "<td></td>" + repTd(CK+"ty", fm3(fy(dv.ty))) : repTd(CK+"tx", fm3(fx(dv.tx))) + "<td></td>"; })() : "") + (DZ ? (()=>{ const t = dv && dv.dpt != null && DPT.list.find(d=>d.id === dv.dpt), z = t ? dpZ(t) : null; return z == null ? "<td></td>" : repTd(CK+"tz", fm3(z)); })() : "")       // vuông góc với 1 đường tâm: chỉ toạ độ của trục đó
      + (RAW ? repTd(CK+"E", fm3(r.p.E)) + repTd(CK+"N", fm3(r.p.N)) + repTd(CK+"H", fm3(r.p.H)) : "")
      + (SET ? repTd(CK+"x", fm3(CAL.T ? fx(r.q.x) : r.q.x)) + repTd(CK+"y", fm3(CAL.T ? fy(r.q.y) : r.q.y)) + repTd(CK+"z", fm3(CAL.T ? zU(r.p) : r.p.H)) : "")
      + (hasDev ? repTd(CK+"dx", dv&&!/x/.test(dv.na||"")?f1(dv.dx*1000):"") + repTd(CK+"dy", dv&&!/y/.test(dv.na||"")?f1(dv.dy*1000):"") + repTd(CK+"dh", dv&&dv.dh!=null?f1(dv.dh*1000):"") + `${res}<td class="l sv">${dv?dv.type + (dv.mem ? " · " + esc(memLabel(dv.mem)) : ""):""}</td>` : "")
      + `</tr>`;
  }).join("");
  const SKR = tRows.filter(r=>skipOn(r.p)), OFR = tRows.filter(r=>r.p.doff && ofsTxt(r.p));      // 1.69.0: chú thích điểm offset / không xét
  const skNote = SKR.length || OFR.length ? `<div class="sknote">${SKR.length ? `<div>* Không xét khi đánh giá: ${SKR.map(r=>`<b>${esc(r.p.id)}</b> (${skipTxt(r.p)}${r.p.skip.why ? " – " + esc(r.p.skip.why) : ""})`).join("; ")}.</div>` : ""}${OFR.length ? `<div>Điểm gửi, đã cộng offset (mm): ${OFR.map(r=>`<b>${esc(r.p.id)}</b> ${ofsTxt(r.p)}`).join("; ")}.</div>` : ""}</div>` : "";
  const thead = `<tr><th rowspan="2">STT</th><th rowspan="2">Tên điểm</th>${MP ? '<th rowspan="2">Phần</th>' : ""}${KC ? '<th rowspan="2">Mốc</th>' : ""}${DES?`<th colspan="${DN}">Thiết kế (m)</th>`:""}${RAW?'<th colspan="3">Máy bắn (m)</th>':""}${SET?`<th colspan="3">${CAL.T?"Sau set trục (m)":"Tâm đo thực tế (m)"}</th>`:""}${hasDev?'<th colspan="3">Độ lệch (mm)</th><th rowspan="2">Kết quả</th><th rowspan="2">So với</th>':""}</tr>
    <tr>${DES?"<th>X</th><th>Y</th>" + (DZ ? "<th>Z</th>" : ""):""}${RAW?"<th>E</th><th>N</th><th>H</th>":""}${SET?`<th>${CAL.T?"X":"E"}</th><th>${CAL.T?"Y":"N"}</th><th>${CAL.T&&CAL.T.z0?"Z":"H"}</th>`:""}${hasDev?"<th>ΔX</th><th>ΔY</th><th>ΔH</th>":""}</tr>`;
  const strT = "";
  // 1.65.1: dòng TRẠM MÁY trên bảng – toạ độ trạm (hệ máy) + vị trí trạm trong hệ bản vẽ, mỗi phần định vị 1 dòng
  const stnTxt = (()=>{ if(!RAW) return ""; const E0 = +($("stE") || {}).value || 0, N0 = +($("stN") || {}).value || 0, H0 = +($("stH") || {}).value || 0, hi = +($("hi") || {}).value || 0;
    const seen = new Map(); tRows.forEach(r=>{ const k = r.p.part != null ? r.p.part : (CAL.part || 1); if(!seen.has(k)) seen.set(k, r.p); });
    const one = (k, p)=>{ let d = ""; if(CAL.T){ try{ const q = disp({E: E0, N: N0, pT: p && p.pT}); d = ` <span class="sx">→ hệ bản vẽ X ${fm3(fx(q.x))} · Y ${fm3(fy(q.y))}</span>`; }catch(e){} }
      return `<span class="st"><b>${seen.size > 1 ? "Trạm máy – phần " + k : "Trạm máy"}</b> E ${fm3(E0)} · N ${fm3(N0)} · H ${fm3(H0)} · cao máy ${fm3(hi)}${d}</span>`; };
    return `<div class="stn">${[...seen].map(([k, p])=>one(k, p)).join("")}</div>`; })();      // 1.38.0: các trang bảng chỉ còn bảng toạ độ + độ lệch (bỏ bảng độ thẳng)
  // trang 2 mở đầu bằng ô tổng hợp + chú thích (dời từ trang 1) → trang 2 chứa ít dòng bảng hơn
  const rowArr = trs.split("</tr>").filter(Boolean).map(x=>x+"</tr>");
  // chia trang: trang đầu bảng 26 dòng (có ô tổng hợp), các trang sau 34 dòng; tiêu đề nhóm trục không nằm lẻ ở cuối trang
  const NR = rowArr.length, perPage = 34, firstN = 34, PG = [];
  for(let i = 0; i < NR || !PG.length; ){ let e = Math.min(NR, i + (PG.length ? perPage : firstN));
    while(e < NR && e - 1 > i && rowArr[e-1].startsWith('<tr class="grp"')) e--;
    PG.push([i, e]); if(e >= NR) break; i = e; }
  const NOPL = !DWG.loaded && !rows.some(r=>!r.p.tl);      // 1.70.0: job chỉ đo nghiêng cột cũng bỏ trang mặt bằng trống
    // 1.64.3: job chỉ có ống / ảnh (không điểm, không bản vẽ) → bỏ trang mặt bằng trống + bảng trống
  if(!TAB || NOPL) PG.length = 0;                     // tắt trang bảng kết quả: chỉ còn mặt bằng (+ các trang ống / cột / ảnh nếu có)
  const tPages = PG.length, pgStart = i=>PG[i][0], pgEnd = i=>PG[i][1];
  const lastN = tPages ? NR - pgStart(tPages-1) : 0, strOwn = !!strT && tPages && lastN > (tPages === 1 ? 8 : 16);
  const phN = typeof photoReportPageCount === "function" ? photoReportPageCount() : 0;
  const ppN = typeof ppReportPageCount === "function" ? ppReportPageCount() : 0;      // trang độ thẳng ống ĐỈNH / HÔNG
  const cvN = typeof colReportPageCount === "function" ? colReportPageCount() : 0;     // trang độ thẳng cột
  const piN = typeof pipeReportPageCount === "function" && REP_FLI == null ? pipeReportPageCount() : 0;     // 1.62.0: trang nội suy tâm ống
  const ciN = typeof ctrRepPageCount === "function" ? ctrRepPageCount() : 0;      // 1.75.0: trang kiểm tra nội suy tâm (điểm vòng tròn)
  const P1 = NOPL && (ppN + cvN + piN + phN) > 0 ? 0 : 1;      // có trang mặt bằng (trang 1) không
  const total = P1 + tPages + (strOwn ? 1 : 0) + ciN + ppN + cvN + piN + phN;
  let tablePages = "";
  const footBox = "";      // 1.38.0: bỏ ô tổng hợp thống kê (tổng điểm, đạt, vượt…) ở trang bảng
  for(let i=0;i<tPages;i++){
    tablePages += `<section class="page">${head(i+1+P1,total)}${i === 0 ? footBox : ""}<div class="tbw"><h2>Bảng toạ độ và độ lệch</h2>${stnTxt}
      <table class="tb">${cg}<thead>${thead}</thead><tbody>${rowArr.slice(pgStart(i), pgEnd(i)).join("") || `<tr><td colspan="${nCols}" class="l">${REP.onlyBadRows ? "Không có điểm vượt dung sai." : "—"}</td></tr>`}</tbody></table>${i === tPages - 1 ? skNote : ""}</div>
      ${i===tPages-1 && !strOwn ? strT + sign() : ""}</section>`;
  }
  if(strOwn) tablePages += `<section class="page">${head(tPages+1+P1,total)}${strT}${sign()}</section>`;
  if(ciN) tablePages += ctrRepPages(head, 1 + P1 + tPages + (strOwn ? 1 : 0), total);
  if(ppN) tablePages += ppReportPages(head, 1 + P1 + tPages + (strOwn ? 1 : 0) + ciN, total);
  if(cvN) tablePages += colReportPages(head, 1 + P1 + tPages + (strOwn ? 1 : 0) + ciN + ppN, total);
  if(piN) tablePages += pipeReportPages(head, 1 + P1 + tPages + (strOwn ? 1 : 0) + ciN + ppN + cvN, total);
  if(phN) tablePages += photoReportPages(head, 1 + P1 + tPages + (strOwn ? 1 : 0) + ciN + ppN + cvN + piN, total);
  function sign(){ if(REP.page1 === "ptsc") return "";          // dùng form PTSC: ô ký đã có ở trang 1
    return `<div class="sign"><div><span>Người đo</span><b>${esc(REP.user||"")}</b></div><div><span>Người kiểm tra</span><b>${esc(REP.check||"")}</b></div></div>`; }
  const sum = hasDev
    ? `<div class="kpi"><div><span>Tổng điểm</span><b>${st.n}</b></div><div><span>Kiểm tra</span><b>${st.chk}</b></div><div class="ok"><span>Đạt</span><b>${st.ok}</b></div><div class="bad"><span>Vượt</span><b>${st.bad}</b></div>
       <div><span>ΔX / ΔY lớn nhất</span><b>${st.xy==null?"—":f1(st.xy*1000)+" mm"}</b><i>${esc(st.xyId)}</i></div><div><span>ΔH lớn nhất</span><b>${st.h==null?"—":f1(st.h*1000)+" mm"}</b><i>${esc(st.hId)}</i></div>
       <div><span>Dung sai đang áp dụng</span><b class="sm">${esc(typeof tolActiveTxt === "function" ? tolActiveTxt() : "±" + DEVSET.tol + " mm")}</b></div><div><span>Định vị</span><b class="sm">${esc(calTxt)}</b></div></div>`
    : `<div class="kpi"><div><span>Tổng điểm</span><b>${st.n}</b></div><div><span>Định vị</span><b class="sm">${esc(calTxt)}</b></div></div>`;
  // trang cuối: dòng tác giả (tiếng Anh)
  { const cr = `<span class="credit"><b>DIMENSIONAL CONTROL PRO</b> · Precision dimensional control, engineered by <b>P.Q. Tuan</b> · Hotline <b>0898 679 769</b></span>`;
    const k = tablePages.lastIndexOf('<div class="pfoot"><span>');           // trang cuối: thay chữ trái của dòng chân trang bằng dòng tác giả
    if(k >= 0){ const e = tablePages.indexOf("</span>", k); tablePages = tablePages.slice(0, k) + '<div class="pfoot last">' + cr + tablePages.slice(e + 7); } }
  tablePages = tablePages.replace("@@FOOT@@", `<div class="foot">${sum}
    <div class="legend"><div><i style="background:#1d7f3f"></i>Đạt (≤ ${DEVSET.tol} mm)</div><div><i style="background:#c0261e"></i>Vượt dung sai</div>
      <div><i style="background:#d4570f"></i>Điểm định vị K</div><div>→ Hướng lệch (phóng đại)</div>
      ${pts.some(p=>p.mem) ? `<div><span style="display:inline-block;width:6mm;border-top:0.3mm dashed #d81b1b;vertical-align:middle;margin-right:1.5mm"></span>Khung ${DEVSET.kmode==="k3d"?"K3D":"K2D"} tại tâm thực tế</div>` : ""}${+DEVSET.off ? `<div>Offset gương ${DEVSET.off} mm</div>` : ""}
      <div style="grid-column:1/3;color:#6b7782">Ghi chú tại điểm: X/Y/H = độ lệch tâm đo − thiết kế (mm)</div></div>
  </div>`);
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(baseName())}_BaoCao</title><style>
@page{size:A3 ${VPG ? "portrait" : "landscape"};margin:0}
${VPG ? `.page.pv{width:297mm;height:420mm}.page.pv .hd{grid-template-columns:1fr 18mm;grid-template-areas:'t p' 'i i'}.page.pv .hd .tt{grid-area:t}.page.pv .hd .pg{grid-area:p}.page.pv .hd .info{grid-area:i;margin-top:2mm}
.page.pv .t1{font-size:12.5pt;white-space:normal}.page.pv .plot{width:277mm;height:352mm}
.shv{width:297mm;height:420mm;position:relative;overflow:hidden;page-break-after:always}.shv:last-child{page-break-after:auto}
.shv>.page{position:absolute;left:0;top:0;transform-origin:0 0;transform:translate(0,420mm) rotate(-90deg);page-break-after:auto}` : ""}
*{box-sizing:border-box}body{margin:0;font-family:Arial,"Segoe UI",sans-serif;color:#17201c;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:420mm;height:297mm;padding:10mm;position:relative;page-break-after:always;overflow:hidden}
.pfoot.last{border-top:0.5mm solid #0f4c5c;color:#33424d}.credit{font-size:8.5pt;letter-spacing:.06em}.credit b{color:#0f4c5c}
.pfoot{position:absolute;left:10mm;right:10mm;bottom:3.5mm;display:flex;justify-content:space-between;border-top:0.2mm solid #cfd6dc;padding-top:1.2mm;font-size:7.5pt;color:#6b7782}
.page:last-child{page-break-after:auto}
.formp{padding:0}.pfoot.fpf{left:6.2mm;right:6.2mm;bottom:0.8mm;padding-top:0.6mm;border-top:none}.fplot{position:absolute;overflow:hidden}.fplot svg{width:100%;height:100%;display:block}.fscale{position:absolute;font-size:8pt;color:#33424d;background:#fff;padding:0.5mm 1.5mm;border:0.2mm solid #9aa6b1}
.hd{display:grid;grid-template-columns:205mm 1fr 22mm;gap:6mm;align-items:center;background:linear-gradient(90deg,#0f4c5c 0%,#17697a 70%,#1f7f8f 100%);color:#fff;border-bottom:1.2mm solid #e8862a;border-radius:1.5mm 1.5mm 0 0;padding:3mm 5mm;margin-bottom:4mm}
.t1{font-size:14pt;font-weight:bold;letter-spacing:.03em;white-space:nowrap}.t2{font-size:10pt;color:#cfe6ea;margin-top:1mm}
.info{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm 4mm;font-size:8.5pt}.info span{display:block;color:#9fd0d8;font-size:7pt;text-transform:uppercase;letter-spacing:.05em}
.pg{font-size:9pt;text-align:right;color:#fff;font-weight:bold}
.plot{border:0.4mm solid #6f9aa4;height:240mm;width:400mm;overflow:hidden}.plot>svg{display:block;width:100%;height:100%}
.foot{display:grid;grid-template-columns:1fr 92mm;gap:4mm;margin:0 0 4mm}
.kpi{display:grid;grid-template-columns:repeat(8,1fr);border:0.3mm solid #8fb3bb;border-top:1mm solid #0f4c5c;background:#f4f9fa}
.kpi div{padding:2mm 3mm;border-right:0.2mm solid #dde3e8}.kpi div:last-child{border-right:0}
.kpi span{display:block;font-size:7pt;color:#6b7782;text-transform:uppercase;letter-spacing:.04em}.kpi b{font-size:13pt}.kpi b.sm{font-size:8pt;font-weight:normal}.kpi i{display:block;font-size:7.5pt;color:#6b7782;font-style:normal}
.kpi .ok{background:#e7f5ec}.kpi .bad{background:#fbeaea}.kpi .ok b{color:#1d7f3f}.kpi .bad b{color:#c0261e}.kpi span{color:#3d6a74!important}
.legend{border:0.3mm solid #8fb3bb;border-top:1mm solid #e8862a;background:#fffaf4;padding:2mm 3mm;font-size:8pt;display:grid;grid-template-columns:1fr 1fr;gap:1mm 3mm;align-content:center}
.legend i{display:inline-block;width:3mm;height:3mm;border-radius:50%;vertical-align:-0.5mm;margin-right:1.5mm}
.scale{position:absolute;left:14mm;top:43mm;font-size:9pt;background:#0f4c5c;color:#fff;padding:1mm 2.5mm;border-radius:1mm}
h2{font-size:11pt;margin:0 0 3mm;color:#0f4c5c;border-left:1.2mm solid #e8862a;padding-left:2.5mm}
table{width:100%;border-collapse:collapse;font-size:8.5pt;font-variant-numeric:tabular-nums}
.sknote{margin-top:3mm;font-size:8.5pt;line-height:1.45;max-width:380mm;white-space:normal}.tbw{width:max-content;max-width:100%;margin:0 auto}table.tb{table-layout:fixed;width:auto;min-width:0;max-width:100%}table.tb col:last-child{width:44mm}table.tb td{font-family:Arial,sans-serif;padding:1.1mm 1.8mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}table.tb th{padding:1.3mm 1mm;font-size:7.8pt;line-height:1.15}
table.tb td.c{text-align:center}table.tb td.sv{font-size:7.8pt;color:#33414b}table.tb tbody tr:nth-child(even):not(.bad):not(.grp) td{background:#f6f8fa}
.stn{display:flex;flex-wrap:wrap;gap:1.5mm 6mm;margin:-1mm 0 2.5mm;font-size:8.5pt;color:#1d2125}.stn .st{background:#eef4f6;border:0.25mm solid #b9ccd3;border-radius:1mm;padding:1mm 2.5mm;font-variant-numeric:tabular-nums}.stn b{color:#0f4c5c;margin-right:1.5mm}.stn .sx{color:#3d6a74}
th{background:#0f4c5c;color:#fff;border:0.2mm solid #2c6a78;padding:1.2mm 1.5mm;font-size:8pt}
td{border:0.2mm solid #c3ccd4;padding:1mm 1.5mm;text-align:right;font-family:Consolas,"Courier New",monospace}
td.l{text-align:left;font-family:Arial,sans-serif}td span.k{color:#d4570f;font-weight:normal}td.ok{color:#1d7f3f;font-weight:bold;text-align:center;font-family:Arial}td.bad{color:#c0261e;font-weight:bold;text-align:center;font-family:Arial}td.k{color:#d4570f;text-align:center;font-family:Arial}
td.ok{color:#1F6E4A}td.bad{color:#C0392B}tr.bad td{background:#FDECEA}
tr.grp td{background:#eef2f5;color:#0f3f6e;font-weight:bold;text-align:left;font-family:Arial;border-top:0.4mm solid #0f3f6e}
.sign{position:absolute;right:10mm;bottom:10mm;display:grid;grid-template-columns:repeat(2,60mm);border:0.3mm solid #0f4c5c}
.sign div{height:28mm;padding:2mm 3mm;border-right:0.2mm solid #9aa6b1;display:flex;flex-direction:column;justify-content:space-between}.sign div:last-child{border-right:0}
.sign span{font-size:7.5pt;color:#0f4c5c;text-transform:uppercase;font-weight:bold}.sign b{font-size:10pt}
.fside{position:absolute;display:flex;flex-direction:column;gap:2mm;overflow:hidden;font-size:7.5pt;color:#1d2125;border-left:0.25mm solid #C9D0D6;padding-left:2mm}
.fside .sk{display:grid;grid-template-columns:1fr 1fr;gap:1.2mm}.fside .sk div{border:0.25mm solid #C9D0D6;border-radius:1mm;padding:1.2mm 2mm;background:#fff}
.fside .sk span{display:block;font-size:6.5pt;color:#5A6670;text-transform:uppercase;letter-spacing:.03em}.fside .sk b{font-size:15pt;line-height:1.1}.fside .sk b small{font-size:8pt;font-weight:normal}.fside .sk i{display:block;font-style:normal;font-size:6.5pt;color:#5A6670}
.fside .sk .ok{background:#EAF6EF;border-color:#1F6E4A}.fside .sk .ok b{color:#1F6E4A}.fside .sk .bad{background:#FDECEA;border-color:#C0392B}.fside .sk .bad b{color:#C0392B}
.fside .sb{border:0.25mm solid #C9D0D6;border-radius:1mm;padding:1.2mm 2mm}.fside h4{margin:0 0 1mm;font-size:7.5pt;color:#0f3f6e;text-transform:uppercase;letter-spacing:.03em}
.fside ul{margin:0;padding-left:3.5mm}.fside li{margin:0.3mm 0}.fside p{margin:0}.fside .mut{color:#5A6670;font-size:6.5pt;margin-top:0.8mm}
.fside table.st{width:100%;border-collapse:collapse;font-size:7pt}.fside table.st th{background:#f1f3f5;color:#33424d;border:0.2mm solid #C9D0D6;padding:0.6mm 1mm;font-size:6.5pt}
.fside table.st td{border:0.2mm solid #C9D0D6;padding:0.5mm 1mm;font-family:Arial;text-align:center}.fside table.st td:first-child{text-align:left;font-weight:bold}
.fside table.st tr.g td{background:#FDECEA;color:#C0392B;font-weight:bold}
.fside .lg div{display:flex;align-items:center;gap:1.5mm;margin:0.3mm 0;line-height:1.15}.fside .lg svg{flex:0 0 9mm}
${typeof PHOTO_REPORT_CSS !== "undefined" ? PHOTO_REPORT_CSS : ""}
${typeof UF_CSS !== "undefined" ? UF_CSS : ""}
${pnCss()}
</style></head><body>
${!P1 ? "" : UF1 ? ufPage1(UF1, plot, rows.filter(x=>x.dv && !x.dv.ok).length + repStrBad(), total) : VPG && FORM1 ? formPage1v(plot, rows.filter(x=>x.dv && !x.dv.ok).length + repStrBad(), total) : VPG ? `<section class="page pv">${head(1,total)}
  <div class="plot">${plot.svg}</div>
  <div class="scale">Tỉ lệ 1:${plot.scale} (khổ A3)</div>
</section>` : FORM1 ? formPage1(plot, rows.filter(x=>x.dv && !x.dv.ok).length + repStrBad(), total, "", SIDE_W) : `<section class="page">${head(1,total)}
  <div class="plot">${plot.svg}</div>
  <div class="scale">Tỉ lệ 1:${plot.scale} (khổ A3)</div>
</section>`}
${VPG ? tablePages.replace(/<section class="page/g, '<div class="shv"><section class="page').replace(/<\/section>/g, "</section></div>") : tablePages}
</body></html>`;
}

/* Vòng ΔZ: luôn bám sát điểm. Thử 8 hướng quanh nút ở vòng gần trước; chấm điểm = diện tích chồng lấn + phạt khoảng cách,
   nên thà chồng nhẹ một nét mảnh còn hơn trôi xa khỏi điểm (trước đây vướng mũi dẫn đường chéo ở góc là vòng bị đẩy ra rất xa) */
function devZPickNear(ox, oy, sx, sy, off, R, placed, W){ W = W || R;
  const dirs = [[-sx, sy], [sx, sy], [-sx, -sy], [sx, -sy], [0, sy*1.25], [-sx*1.25, 0], [sx*1.25, 0], [0, -sy*1.25]];
  const ov = b=>placed.reduce((a, q)=>{ const ix = Math.min(b[0] + b[2], q[0] + q[2]) - Math.max(b[0], q[0]), iy = Math.min(b[1] + b[3], q[1] + q[3]) - Math.max(b[1], q[1]); return a + (ix > 0 && iy > 0 ? ix*iy*(q[4] != null ? q[4] : 3) : 0); }, 0);     // chồng lên số / vòng khác: phạt nặng
  const A = 4*R*R; let best = null, bc = Infinity;
  [1, 1.25, 1.55].forEach((k, ki)=>dirs.forEach((v, di)=>{ const n = Math.hypot(v[0], v[1]), cx = ox + v[0]/n*off*1.41*k + Math.sign(v[0])*(W - R), cy = oy + v[1]/n*off*1.41*k;
    const c = ov([cx - W, cy - R, 2*W, 2*R]) + ki*A*0.22 + (di > 3 ? A*0.6 : di > 0 ? A*0.08*di : 0);
    if(c < bc){ bc = c; best = [cx, cy]; } }));
  return best;
}

/* ---------- Cột phải trang 1 (form PTSC): tổng hợp · dung sai đang áp dụng · độ thẳng theo trục · chú giải ---------- */
function repStrBad(){ const ab = (DWG.loaded && DEVSET.show) ? asBuilt() : null; return abStraight(ab).filter(s=>!s.ok).length; }

/* ---------- DXF (R12, mở được trong mọi bản AutoCAD) ---------- */
// chữ có dấu → \\U+XXXX (file ghi ASCII, AutoCAD đọc đúng tiếng Việt)
function dxfU(s){ return String(s).replace(/[^\x20-\x7E]/g, c=>"\\U+" + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")); }
/* 1.69.0 (mục 13): DIM là đối tượng DIMENSION thật (kéo, sửa được trong AutoCAD). DXFD = {B: [các khối *Dn], n}; null = kiểu cũ (nét rời) */
let DXFD = null;
// p1, p2: 2 chân (m); q: 1 điểm trên đường kích thước; ang: 0 | 90 | null (xiên); tx: chữ; th: cao chữ (đơn vị bản vẽ); tp: tâm chữ
function dxfDim(g, U, lay, p1, p2, q, ang, t1, t2, th, tp){
  const D = DXFD, nm = "*D" + (++D.n), G = (c, v)=>D.B.push(String(c), String(v)), ln = (l, a, b)=>{ G(0,"LINE"); G(8,l); G(10,U(a[0])); G(20,U(a[1])); G(30,0); G(11,U(b[0])); G(21,U(b[1])); G(31,0); };
  let a, b, dir; if(ang === 90){ a = [q[0], p1[1]]; b = [q[0], p2[1]]; } else if(ang === 0){ a = [p1[0], q[1]]; b = [p2[0], q[1]]; } else { const ux = p2[0] - p1[0], uy = p2[1] - p1[1], L = Math.hypot(ux, uy) || 1, nx = -uy/L, ny = ux/L, k = (q[0] - p1[0])*nx + (q[1] - p1[1])*ny; a = [p1[0] + nx*k, p1[1] + ny*k]; b = [p2[0] + nx*k, p2[1] + ny*k]; }
  const ar = Math.atan2(b[1] - a[1], b[0] - a[0]), un = +U(1)/1, h = th*0.9/un; let rot = ang == null ? ar*180/Math.PI : ang; if(rot > 90.01) rot -= 180; if(rot <= -89.99) rot += 180;
  G(0,"BLOCK"); G(8,"0"); G(2,nm); G(70,1); G(10,0); G(20,0); G(30,0); G(3,nm);
  const ext = (p, e)=>{ const dx = e[0] - p[0], dy = e[1] - p[1], L = Math.hypot(dx, dy); if(L < 1e-9) return; const s = Math.min(L*0.4, th*1.2/un)/L, o = th*0.5/un/L; ln(lay, [p[0] + dx*s, p[1] + dy*s], [e[0] + dx*o, e[1] + dy*o]); };
  ext(p1, a); ext(p2, b); ln(lay, a, b);
  [[a, ar + Math.PI], [b, ar]].forEach(([e, w])=>{ const P = d=>[e[0] - h*Math.cos(w + d), e[1] - h*Math.sin(w + d)], u = P(0.17), v = P(-0.17); G(0,"SOLID"); G(8,lay); [[10, e], [11, u], [12, v], [13, v]].forEach(([c, z])=>{ G(c,U(z[0])); G(c+10,U(z[1])); G(c+20,0); }); });
  const cr = Math.cos(rot*Math.PI/180), sr = Math.sin(rot*Math.PI/180), T = (s, up, l)=>{ const x = tp[0] - sr*up, y = tp[1] + cr*up; G(0,"TEXT"); G(8,l); G(10,U(x)); G(20,U(y)); G(30,0); G(40,th.toFixed(4)); G(1,dxfU(s)); G(50,rot.toFixed(4)); G(72,1); G(11,U(x)); G(21,U(y)); G(31,0); G(73,2); };
  if(t2){ T(t1, th*0.75/un, "KT_DO"); T(t2, -th*0.75/un, "KT_THIETKE"); } else T(t1, th*0.75/un, "KT_DO");
  G(0,"ENDBLK"); G(8,"0");
  g(0,"DIMENSION"); g(8,lay); g(2,nm); g(10,U(b[0])); g(20,U(b[1])); g(30,0); g(11,U(tp[0])); g(21,U(tp[1])); g(31,0); g(70,(ang == null ? 1 : 0) + 128); g(1,dxfU(t1) + (t2 ? "\\X" + dxfU(t2) : ""));
  g(13,U(p1[0])); g(23,U(p1[1])); g(33,0); g(14,U(p2[0])); g(24,U(p2[1])); g(34,0); if(ang) g(50,ang); g(3,"DCP");
}
function buildDXF(){
  // 1.62.8: dựng báo cáo một lần để lấy đúng vị trí số độ lệch / vòng ΔZ đã né chồng chữ (giống xem trước PDF) → DXF không còn số đè lên nhau
  let RD = null; REP_DXF = {}; try{ buildReportHTML(); RD = REP_DXF.k ? REP_DXF : null; }catch(e){} REP_DXF = null;
  REP_DXF_K = RD ? RD.k : 0;
  const u = DWG.loaded ? DWG.unitF : 1, U = v => (v/u).toFixed(4);
  const th = (REP.txt || 0.15)/u;
  const L = [];
  const g = (c,v)=>{ L.push(String(c)); L.push(String(v)); };
  const kname = DEVSET.kmode==="k3d" ? "K3D" : "K2D";
  const layers = [["DIEM_TK",4,"CONTINUOUS"],["BAN_VE",8,"CONTINUOUS"],["NET_KHUAT",9,"DASHED"],["TAM_TRUC",1,"TAMTRUC"],["DIEM_DO",4,"CONTINUOUS"],["TEN_DIEM",7,"CONTINUOUS"],["LECH_DAT",3,"CONTINUOUS"],["LECH_VUOT",1,"CONTINUOUS"],["DINH_VI",30,"CONTINUOUS"],[kname,1,"CENTER"],["TOADO_MAY",8,"CONTINUOUS"],["LECH_Z",1,"CONTINUOUS"],["GOC_TRUC",2,"CONTINUOUS"],["KT_DO",3,"CONTINUOUS"],["KT_THIETKE",5,"CONTINUOUS"],["KT_DUONG",5,"CONTINUOUS"],["KT_GIONG",5,"CONTINUOUS"],["DUONG_CHEO",6,"CONTINUOUS"],["MAY_VUOT",1,"CONTINUOUS"],["DO_THANG",1,"CONTINUOUS"],["DO_THANG_DAT",3,"CONTINUOUS"],["VE_THEM",5,"CONTINUOUS"],["GHI_CHU",2,"CONTINUOUS"],["HINH_THANG",8,"CONTINUOUS"],["KT_THANG",7,"CONTINUOUS"]];
  // 1.64.2: định vị nhiều phần – mỗi phần 1 lớp PHAN_k (màu như màn đo: xanh dương · cam · xanh lá · tím · xanh ngọc · hồng), khung nét đứt + nhãn
  const PACI = [5, 30, 3, 200, 4, 6], PON = typeof partsOn === "function" && partsOn(), paci = k=>PACI[((+k || 1) - 1) % PACI.length];
  const PL = PON ? [...new Set(repRows().map(r=>ptPart(r.p)))].sort((a, b)=>a - b) : [];
  PL.forEach(k=>layers.push(["PHAN_" + k, paci(k), "DASHED"]));
  g(0,"SECTION"); g(2,"HEADER"); g(9,"$ACADVER"); g(1,"AC1009"); g(9,"$INSUNITS"); g(70, u===0.001?4:u===0.01?5:6); g(0,"ENDSEC");
  g(0,"SECTION"); g(2,"TABLES");
  const cl = [0.05,-0.01,0.01,-0.01].map(v=>v/u);   // nét center: 50 · 10 · 10 · 10 mm thực
  g(0,"TABLE"); g(2,"LTYPE"); g(70,4);
  { const dl = [0.12, -0.06].map(v=>v/u);   // nét đứt khung phần: 120 · 60 mm thực
    g(0,"LTYPE"); g(2,"DASHED"); g(70,0); g(3,"Dashed __ __ __"); g(72,65); g(73,2); g(40,dl.reduce((a,b)=>a+Math.abs(b),0).toFixed(4)); dl.forEach(v=>g(49,v.toFixed(4))); }
  g(0,"LTYPE"); g(2,"CONTINUOUS"); g(70,0); g(3,"Solid line"); g(72,65); g(73,0); g(40,0);
  g(0,"LTYPE"); g(2,"CENTER"); g(70,0); g(3,"Center ____ _ ____ _"); g(72,65); g(73,4); g(40,cl.reduce((a,b)=>a+Math.abs(b),0).toFixed(4)); cl.forEach(v=>g(49,v.toFixed(4)));
  // đường tâm trục (lớp TAM_TRUC, đỏ): chu kỳ nét ≈ 14 mm trên giấy theo tỉ lệ báo cáo (như PDF)
  { const kq = RD ? RD.k : 20, tc = [8, -2.2, 1.6, -2.2].map(v=>v/kq/u);
    g(0,"LTYPE"); g(2,"TAMTRUC"); g(70,0); g(3,"Tam truc ____ _ ____"); g(72,65); g(73,4); g(40,tc.reduce((a,b)=>a+Math.abs(b),0).toFixed(4)); tc.forEach(v=>g(49,v.toFixed(4))); }
  g(0,"ENDTAB");
  g(0,"TABLE"); g(2,"LAYER"); g(70,layers.length);
  // 1.62.8: tên điểm + toạ độ máy để TẮT sẵn (báo cáo không in, bật lại trong Layer của CAD) – tránh đè lên số độ lệch
  const OFF = {TEN_DIEM: 1, TOADO_MAY: 1};
  layers.forEach(([n,c,lt])=>{ g(0,"LAYER"); g(2,n); g(70,0); g(62, OFF[n] ? -c : c); g(6,lt); });
  g(0,"ENDTAB");
  DXFD = REP.dxfDim === false ? null : {B: [], n: 0};
  if(DXFD){ const f = v=>v.toFixed(4); g(0,"TABLE"); g(2,"DIMSTYLE"); g(70,1); g(0,"DIMSTYLE"); g(2,"DCP"); g(70,0); g(3,""); g(4,""); g(5,""); g(6,""); g(7,""); [[40,1],[41,th*0.9],[42,th*0.8],[43,th*2],[44,th*0.5],[45,0],[46,0],[47,0],[48,0],[140,th],[141,0],[142,0],[143,25.4],[144,1],[145,0],[146,1],[147,th*0.4]].forEach(([c, v])=>g(c, f(v))); [[71,0],[72,0],[73,0],[74,0],[75,0],[76,0],[77,1],[78,8],[170,0],[171,2],[172,0],[173,0],[174,0],[175,0],[176,0],[177,0],[178,0]].forEach(([c, v])=>g(c, v)); g(0,"ENDTAB"); }
  g(0,"ENDSEC"); const iBlk = L.length;
  g(0,"SECTION"); g(2,"ENTITIES");
  const line = (lay,x1,y1,x2,y2)=>{ g(0,"LINE"); g(8,lay); g(10,U(x1)); g(20,U(y1)); g(30,0); g(11,U(x2)); g(21,U(y2)); g(31,0); };
  const text = (lay,x,y,h,s)=>{ g(0,"TEXT"); g(8,lay); g(10,U(x)); g(20,U(y)); g(30,0); g(40,h.toFixed(4)); g(1,dxfU(s)); };
  // nét bản vẽ: nét có kiểu đường đứt (CENTER, DASHED… – đường tâm trục) → lớp TAM_TRUC màu đỏ như báo cáo; còn lại → BAN_VE
  if(DWG.loaded && DWG.lastG && DWG.lastG.prims){ const LTt = DWG.ltypes || {};
    DWG.lastG.prims.forEach(p=>{ if(p.fill || !p.pts || p.pts.length < 2) return; const pat = LTt[String(p.lt || "").toUpperCase()], lay = isAxPrim(p) ? "TAM_TRUC" : pat && pat.some(v=>v < 0) ? "NET_KHUAT" : "BAN_VE";      // 1.77.0: nét khuất ra lớp riêng, không lẫn vào lớp trục
      for(let i=1;i<p.pts.length;i++) line(lay, p.pts[i-1][0], p.pts[i-1][1], p.pts[i][0], p.pts[i][1]); }); }
  else if(DWG.loaded && DWG.polys) DWG.polys.forEach(p=>{ for(let i=1;i<p.length;i++) line(AXIS_LT.test(p.lt || "") ? "TAM_TRUC" : /DASH|HIDDEN/i.test(p.lt || "") ? "NET_KHUAT" : "BAN_VE",p[i-1][0],p[i-1][1],p[i][0],p[i][1]); });
  // 1.63.0: chữ K1…K4 đặt phía ĐỐI DIỆN vòng ΔZ của điểm K (vị trí vòng lấy từ báo cáo) → không đè nhau
  CAL.pairs.forEach((pr,i)=>{ if(pr.X==null) return; let x = pr.X, y = pr.Y - (REP.txt||0.15)*2.2;
    const kp = pr.pid != null ? pts.slice().reverse().find(q=>q.id === pr.pid && (pr.E == null || q.E === pr.E)) : null, rd = kp && RD && RD[repIdx(kp)];
    if(rd && rd.z){ const W = v=>v/RD.k, dx = -W(rd.z[0]), dy = W(rd.z[1]), L = Math.hypot(dx, dy) || 1, s = Math.max(W(rd.z[2])*2.4, (REP.txt||0.15)*1.6);
      x = pr.X + dx/L*s - th*u*0.8; y = pr.Y + dy/L*s - th*u*0.35; }
    text("DINH_VI", x, y, th, "K"+(i+1)); });
  const tm = REP.txt || 0.15;
  if(PON){ const B = {}; repRows().forEach(r=>{ const k = ptPart(r.p), b = B[k] = B[k] || {x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, n: 0};
      b.x0 = Math.min(b.x0, r.q.x); b.y0 = Math.min(b.y0, r.q.y); b.x1 = Math.max(b.x1, r.q.x); b.y1 = Math.max(b.y1, r.q.y); b.n++; });
    Object.keys(B).forEach(k=>{ const b = B[k], pd = tm*3, L = "PHAN_" + k, x0 = b.x0 - pd, y0 = b.y0 - pd, x1 = b.x1 + pd, y1 = b.y1 + pd;
      line(L, x0, y0, x1, y0); line(L, x1, y0, x1, y1); line(L, x1, y1, x0, y1); line(L, x0, y1, x0, y0);
      text(L, x0 + tm*0.4, y1 - tm*1.7, th*1.2, `PHAN ${k} - ${b.n} diem`); }); }   // nhãn nằm TRONG khung (không đè chuỗi kích thước)
  repRows().forEach(r=>{
    const {x,y} = r.q, pc = PON ? paci(ptPart(r.p)) : 0;      // chấm điểm theo màu phần
    g(0,"POINT"); g(8,"DIEM_DO"); if(pc) g(62,pc); g(10,U(x)); g(20,U(y)); g(30, r.p.H==null?0:(r.p.H/u).toFixed(4));
    g(0,"CIRCLE"); g(8,"DIEM_DO"); if(pc) g(62,pc); g(10,U(x)); g(20,U(y)); g(30,0); g(40,(tm*0.25/u).toFixed(4));
    if(!hideNames()) text("TEN_DIEM", x + tm*0.5, y + tm*0.4, th, r.p.id.replace(/[^\x20-\x7E]/g,"?"));
    if(CAL.T && !hideNames()) text("TOADO_MAY", x + tm*0.5, y - tm*1.9, th*0.7, `May: E=${r.p.E.toFixed(3)} N=${r.p.N.toFixed(3)}`);
    if(r.dv && !r.k && DEVSET.kmode !== "off"){
      const m = r.dv.mem, z = DEVSET.kmode==="k3d" && r.p.H!=null ? (r.p.H/u).toFixed(4) : 0;
      const hw = m ? (m.type==="pipe" ? m.od/2000 : m.type==="box" ? m.bw/2000 : 0.1) : 0.1, hh = m ? (m.type==="pipe" ? m.od/2000 : m.type==="box" ? m.bh/2000 : 0.1) : 0.1;
      const L3 = (x1,y1,x2,y2)=>{ g(0,"LINE"); g(8,kname); g(10,U(x1)); g(20,U(y1)); g(30,z); g(11,U(x2)); g(21,U(y2)); g(31,z); };
      if(m && m.type==="pipe"){ g(0,"CIRCLE"); g(8,kname); g(10,U(x)); g(20,U(y)); g(30,z); g(40,(hw/u).toFixed(4)); }
      if(m && m.type==="box"){ L3(x-hw,y-hh,x+hw,y-hh); L3(x+hw,y-hh,x+hw,y+hh); L3(x+hw,y+hh,x-hw,y+hh); L3(x-hw,y+hh,x-hw,y-hh); }
      L3(x-hw*1.35,y,x+hw*1.35,y); L3(x,y-hh*1.35,x,y+hh*1.35);
    }
    if(r.dv && (!r.k || showK()) && DEVSET.style !== "line" && !dvHidden(r.dv)){
      // kiểu DIM PRO: mũi tên ΔX, ΔY tại giao điểm trục + vòng ΔZ (theo menu dung sai: Vị trí / Cao độ / Chỉ điểm vượt)
      const rd = RD && RD[repIdx(r.p)];
      if(rd){ // 1.62.8: đúng như báo cáo – mũi tên, số (cạnh đầu mũi tên, đã né chồng), mây, vòng ΔZ; đổi mm giấy → m thực (Y giấy hướng xuống)
        const kq = RD.k, W = v=>v/kq, dv = r.dv, ox = dv.tx, oy = dv.ty, L = W(rd.L), cloudOn = DEVSET.cloud !== false, lay = "LECH_DAT";
        const dx = Math.round(dv.dx*1000), dy = Math.round(dv.dy*1000), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1, LT = r.p.labTxt || {};
        const arr = (x2, y2)=>{ const a = Math.atan2(y2-oy, x2-ox), h = W(2.5*repMK()), w = ARW_STD_W; line(lay, ox - Math.cos(a)*L*0.2, oy - Math.sin(a)*L*0.2, x2 - Math.cos(a)*h*0.85, y2 - Math.sin(a)*h*0.85);
          g(0,"SOLID"); g(8,lay); g(10,U(x2)); g(20,U(y2)); g(30,0); g(11,U(x2-h*Math.cos(a-w))); g(21,U(y2-h*Math.sin(a-w))); g(31,0);
          g(12,U(x2-h*Math.cos(a+w))); g(22,U(y2-h*Math.sin(a+w))); g(32,0); g(13,U(x2-h*Math.cos(a+w))); g(23,U(y2-h*Math.sin(a+w))); g(33,0); };
        const num = (q, t, ol)=>{ const x = ox + W(q[0]), y = oy - W(q[1]); text(lay, x, y, W(rd.fsN)/u, t);
          if(cloudOn && ol) cloudDXFput(g, U, x + W(q[2])/2, y + W(rd.fsN)*0.35, W(q[3])); };
        if(rd.x){ arr(ox + sx*L, oy); num(rd.x, LT.x != null ? String(LT.x) : String(Math.abs(dx)), dv.ox); }
        if(rd.y){ arr(ox, oy + sy*L); num(rd.y, LT.y != null ? String(LT.y) : String(Math.abs(dy)), dv.oy); }
        if(rd.z && dv.dh != null){ const dz = Math.round(dv.dh*1000), t = LT.z != null ? String(LT.z) : (dz > 0 ? "+" : "") + dz, zx = ox + W(rd.z[0]), zy = oy - W(rd.z[1]);
          g(0,"CIRCLE"); g(8,"LECH_Z"); g(10,U(zx)); g(20,U(zy)); g(30,0); g(40,(W(rd.z[2])/u).toFixed(4));
          g(0,"TEXT"); g(8,"LECH_Z"); g(10,U(zx)); g(20,U(zy)); g(30,0); g(40,(W(rd.z[3])/u).toFixed(4)); g(1,t); g(72,1); g(11,U(zx)); g(21,U(zy)); g(31,0); g(73,2);
          if(cloudOn && dv.oz) cloudDXFput(g, U, zx, zy, W(rd.z[4])); }
        return; }
      const MK = repMK(), shX = tolPos() && dvS(r.dv,"x"), shY = tolPos() && dvS(r.dv,"y"), thm = th*MK;
      const dv = r.dv, ox = dv.tx, oy = dv.ty, tol = +DEVSET.tol || 10, L = tm*4.6*ARW_L*repAL(), cloudOn = DEVSET.cloud !== false;
      const dx = Math.round(dv.dx*1000), dy = Math.round(dv.dy*1000), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
      const arr = (x2, y2, lay)=>{ const a = Math.atan2(y2-oy, x2-ox), h = tm*4.6*ARW_L*arwHK()*repMK(), w = ARW_STD_W; line(lay, ox - Math.cos(a)*L*0.2, oy - Math.sin(a)*L*0.2, x2 - Math.cos(a)*h*0.85, y2 - Math.sin(a)*h*0.85);
        g(0,"SOLID"); g(8,lay); g(10,U(x2)); g(20,U(y2)); g(30,0); g(11,U(x2-h*Math.cos(a-w))); g(21,U(y2-h*Math.sin(a-w))); g(31,0);
        g(12,U(x2-h*Math.cos(a+w))); g(22,U(y2-h*Math.sin(a+w))); g(32,0); g(13,U(x2-h*Math.cos(a+w))); g(23,U(y2-h*Math.sin(a+w))); g(33,0); };
      const lx = "LECH_DAT", ly = "LECH_DAT";   // mũi tên luôn xanh; điểm vượt có đám mây ở layer MAY_VUOT
      if(shX) arr(ox + sx*L, oy, lx);
      if(shY) arr(ox, oy + sy*L, ly);
      const tq = tm*MK, nX = String(Math.abs(dx)), nY = String(Math.abs(dy)), wX = tq*0.6*nX.length, wY = tq*0.6*nY.length;
      const xX = sx > 0 ? ox + L + tq*0.3 : ox - L - tq*0.3 - wX, yX = oy + tq*0.4, xY = ox + tq*0.5, yY = oy + sy*(L - tq*0.4) - (sy > 0 ? 0 : tq);
      if(shX) text(lx, xX, yX, thm, nX);
      if(shY) text(ly, xY, yY, thm, nY);
      if(shX && cloudOn && dv.ox) cloudDXFput(g, U, xX + wX/2, yX + tq*0.45, Math.max(tq*1.3, wX/2 + tq*0.9));
      if(shY && cloudOn && dv.oy) cloudDXFput(g, U, xY + wY/2, yY + tq*0.45, Math.max(tq*1.3, wY/2 + tq*0.9));
      if(dv.dh != null && tolZ()){ // vòng ΔZ đồng cỡ = vòng "+3" nới 5%
        const dz = Math.round(dv.dh*1000), t = (dz > 0 ? "+" : "") + dz, zx = ox - sx*tq*3, zy = oy - sy*tq*3, zr = tq*1.01*1.05;
        g(0,"CIRCLE"); g(8,"LECH_Z"); g(10,U(zx)); g(20,U(zy)); g(30,0); g(40,(zr/u).toFixed(4));
        g(0,"TEXT"); g(8,"LECH_Z"); g(10,U(zx)); g(20,U(zy)); g(30,0); g(40,thm.toFixed(4)); g(1,t); g(72,1); g(11,U(zx)); g(21,U(zy)); g(31,0); g(73,2);
        if(cloudOn && dv.oz) cloudDXFput(g, U, zx, zy, zr + tq*0.9); }
    }
    if(r.dv && (!r.k || showK()) && DEVSET.style === "line"){
      const lay = r.dv.ok ? "LECH_DAT" : "LECH_VUOT";
      line(lay, x, y, r.dv.tx, r.dv.ty);
      text(lay, x + tm*0.5, y - tm*0.9, th*0.8, (!/x/.test(r.dv.na||"") ? `dX=${f1(r.dv.dx*1000)} ` : "") + (!/y/.test(r.dv.na||"") ? `dY=${f1(r.dv.dy*1000)}` : "") + (r.dv.dh!=null?` dH=${f1(r.dv.dh*1000)}`:""));
    }
  });
  if(typeof asBuiltDXF === "function") asBuiltDXF(g, line, text, U, u, tm);
  // 1.65.0: phần vẽ thêm (nét, đường tâm, ghi chú) + hình thang & kích thước hình thang
  const kPap = RD ? RD.k : 20, dSolid = (lay, p, w)=>{ const h = 2.4/kPap, A = [p.x + h*Math.cos(w - 0.28), p.y + h*Math.sin(w - 0.28)], B = [p.x + h*Math.cos(w + 0.28), p.y + h*Math.sin(w + 0.28)]; g(0,"SOLID"); g(8,lay); [[10, [p.x, p.y]], [11, A], [12, B], [13, B]].forEach(([c, z])=>{ g(c,U(z[0])); g(c+10,U(z[1])); g(c+20,0); }); };
  if(typeof ct2DXF === "function") ct2DXF(line, (lay, x, y, h, s)=>text(lay, x, y, h ? h/(RD ? RD.k : 20)/u : th, s), (lay, x, y, r)=>{ g(0,"CIRCLE"); g(8,lay); g(10,U(x)); g(20,U(y)); g(30,0); g(40,U(r)); }, dSolid);
  if(typeof pnDXF === "function") pnDXF(line, (lay, x, y, h, s)=>text(lay, x, y, h/kPap/u, s), (lay, x, y, r)=>{ g(0,"CIRCLE"); g(8,lay); g(10,U(x)); g(20,U(y)); g(30,0); g(40,U(r)); }, dSolid, kPap);
  // 1.69.0: kích thước đo thẳng / xiên và điểm thiết kế
  if(typeof MEAS !== "undefined") MEAS.list.forEach(m=>{ const G0 = meWorld(m), t = meText(m); if(DXFD) dxfDim(g, U, "KT_DUONG", [m.a.x, m.a.y], [m.b.x, m.b.y], G0.q, G0.ang, t, "", th, G0.mid); else { line("KT_DUONG", G0.a[0], G0.a[1], G0.b[0], G0.b[1]); line("KT_GIONG", m.a.x, m.a.y, G0.a[0], G0.a[1]); line("KT_GIONG", m.b.x, m.b.y, G0.b[0], G0.b[1]); text("KT_DO", G0.mid[0], G0.mid[1], th, t); } });
  if(typeof DPT !== "undefined") DPT.list.forEach(d=>{ const r = tm*0.6; line("DIEM_TK", d.x - r, d.y - r, d.x + r, d.y + r); line("DIEM_TK", d.x + r, d.y - r, d.x - r, d.y + r); if(!hideNames()) text("DIEM_TK", d.x + r, d.y + r, th*0.8, String(d.id)); });
  if(typeof trapDXF === "function") trapDXF(g, line, U, RD ? RD.k : 20, u);
  if(CAL.T){ const L = Math.max(1, tm*8);
    line("GOC_TRUC", 0, 0, L, 0); line("GOC_TRUC", 0, 0, 0, L);
    text("GOC_TRUC", L*1.05, 0, th, "X"); text("GOC_TRUC", 0, L*1.05, th, "Y");
    text("GOC_TRUC", tm*0.5, -tm*1.6, th*0.8, `Goc truc (0,0) - xoay ${(CAL.T.th*180/Math.PI).toFixed(5)} do`); }
  g(0,"ENDSEC"); g(0,"EOF");
  if(DXFD && DXFD.B.length) L.splice(iBlk, 0, "0", "SECTION", "2", "BLOCKS", ...DXFD.B, "0", "ENDSEC");
  DXFD = null;
  return L.join("\r\n") + "\r\n";
}

/* ---------- GSI-16 ---------- */
function buildGSI(sys){
  const useDraw = (sys || REP.sys) === "draw" && CAL.T;
  const w = (wi, v)=> `${wi}..06${v<0?"-":"+"}${String(Math.round(Math.abs(v)*10000)).padStart(16,"0")}`;
  return pts.map((p,i)=>{
    const q = useDraw ? disp(p) : {x:p.E, y:p.N};
    const id = String(p.id).replace(/\s/g,"_").slice(-16).padStart(16,"0");
    let s = `*11${String(i+1).padStart(4,"0")}+${id} ${w("81",q.x)} ${w("82",q.y)}`;
    const hz = useDraw ? zU(p) : p.H;
    if(hz!=null) s += ` ${w("83",hz)}`;
    return s + " ";
  }).join("\r\n") + "\r\n";
}

/* ---------- Nút xuất ---------- */
function stamp(){ const d = new Date(), p = n=>String(n).padStart(2,"0"); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`; }
// 1.54.3: tên file chỉ dùng ký tự ASCII an toàn – bỏ dấu tiếng Việt, "–" "—" → "-", bỏ ký tự lạ
// (Zalo / Messenger… chặn file có ký tự Unicode trong tên để chống giả đuôi file)
function safeFileName(s){
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, c=>c === "đ" ? "d" : "D")
    .replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[^\x20-\x7E]/g, "").replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, " ").trim(); }
function baseName(){ return (safeFileName(REP.proj) || "DimensionalControl") + "_" + stamp(); }
async function exportPDF(){
  if(!pts.length){ log("Chưa có điểm để xuất báo cáo."); return; }
  if(!bridge || !bridge.exportPdf){ log("Xuất PDF chỉ có trong bản .exe."); return; }
  const html = buildReportHTML(), ov = Object.entries(REP_OVR);
  // 1.68.5: còn chữ kích thước sửa tay khác số đo → hỏi trước khi xuất
  if(ov.length && typeof mpick === "function"){
    mpick({menu:true, title:`${ov.length} chữ kích thước sửa tay khác số đo`, items:[
      {val:"auto", label:"Xuất theo số đo (nên dùng)", sub: ov.slice(0, 4).map(([, [a, b]])=>`${b} → ${a}`).join(" · ") + (ov.length > 4 ? " …" : "")},
      {val:"keep", label:"Giữ chữ sửa tay", sub:"PDF sẽ khác màn đo ở các chỗ này"}], onPick: v=>{
        if(v === "auto"){ if(typeof pvSnap === "function") pvSnap(); ov.forEach(([k])=>{ delete REP.edt[k]; if(REP.edtB) delete REP.edtB[k]; }); pvSaveRep(); if(!$("pv").hidden) pvRender(true); }
        exportPDFAsk(buildReportHTML()); }});
    return; }
  await exportPDFAsk(html);
}
// 1.83.1: báo cáo nhiều trang → hỏi xuất trang đầu hay tất cả
const repPageEls = d=>[...d.body.children].filter(e=>e.matches(".shv, section.page"));
function repFirstPage(html){
  const d = new DOMParser().parseFromString(html, "text/html"), P = repPageEls(d); if(P.length < 2) return html;
  P.slice(1).forEach(e=>e.remove());
  const w = d.createTreeWalker(P[0], NodeFilter.SHOW_TEXT); while(w.nextNode()){ const n = w.currentNode; if(/Trang 1\/\d+/.test(n.data)) n.data = n.data.replace(/Trang 1\/\d+/, "Trang 1/1"); }
  return "<!doctype html>" + d.documentElement.outerHTML; }
async function exportPDFAsk(html){
  const n = repPageEls(new DOMParser().parseFromString(html, "text/html")).length;
  if(n < 2 || typeof mpick !== "function"){ await exportPDFGo(html); return; }
  mpick({menu:true, title:"Lưu PDF", items:[{val:"all", label:`Tất cả ${n} trang`}, {val:"1", label:"Chỉ trang đầu tiên", sub:"mặt bằng trang 1"}],
    onPick: v=>v === "1" ? exportPDFGo(repFirstPage(html), "_Trang1") : exportPDFGo(html)});
}
async function exportPDFGo(html, sfx){
  log("Đang tạo báo cáo PDF…"); toast("Đang tạo báo cáo PDF…");
  const f = await bridge.exportPdf(html, baseName() + "_BaoCao" + (sfx || "") + ".pdf");
  log(f ? "Đã xuất PDF: " + f : "Đã huỷ xuất PDF.");
}
async function exportDXF(){
  if(!pts.length){ log("Chưa có điểm để xuất."); return; }
  if(!bridge){ log("Chỉ có trong bản .exe."); return; }
  const go = async d=>{ REP.dxfDim = d; pvSaveRep(); const f = await bridge.saveFile(buildDXF(), baseName() + ".dxf", [{name:"AutoCAD DXF", extensions:["dxf"]}]); if(f) log("Đã xuất DXF: " + f); };
  if(typeof mpick === "function") mpick({menu:true, title:"Xuất DXF", items:[{val:"d", label:"DIM sửa được trong AutoCAD", sub:"mỗi kích thước là 1 đối tượng DIMENSION"}, {val:"l", label:"DIM dạng nét rời", sub:"kiểu cũ, dùng khi phần mềm khác không đọc được DIM"}], onPick: v=>go(v === "d")}); else go(true);
}
async function exportGSI(){
  if(!pts.length){ log("Chưa có điểm để xuất."); return; }
  if(!bridge){ log("Chỉ có trong bản .exe."); return; }
  const flt = [{name:"Leica GSI", extensions:["gsi"]},{name:"Text", extensions:["txt"]}];
  if(REP.sys !== "inst" && !CAL.T) log("Chưa định vị – GSI xuất theo toạ độ máy.");
  if(REP.sys === "both" && CAL.T){
    const f1 = await bridge.saveFile(buildGSI("inst"), baseName() + "_MayBan.gsi", flt); if(f1) log("Đã xuất GSI hệ máy bắn: " + f1);
    const f2 = await bridge.saveFile(buildGSI("draw"), baseName() + "_SetTruc.gsi", flt); if(f2) log("Đã xuất GSI hệ set trục: " + f2);
    return;
  }
  const f = await bridge.saveFile(buildGSI(REP.sys === "both" ? "inst" : REP.sys), baseName() + (CAL.T && REP.sys==="draw" ? "_SetTruc" : "_MayBan") + ".gsi", flt);
  if(f) log("Đã xuất GSI-16: " + f);
}
function repInit(){
  try{ Object.assign(REP, JSON.parse(localStorage.getItem("ts16_rep")||"{}")); }catch(e){}
  autoMigrate();
  const map = {repProj:"proj", repItem:"item", repUser:"user", repCheck:"check", repInst:"inst", repSys:"sys", repTxt:"txt", repScale:"scale"};
  Object.entries(map).forEach(([id,k])=>{
    $(id).value = REP[k];
    $(id).addEventListener("change", ()=>{ REP[k] = id==="repTxt" ? Math.max(0.01, +$(id).value || 0.15) : $(id).value; try{ localStorage.setItem("ts16_rep", JSON.stringify(REP)); }catch(e){} });
  });
  $("btnPdf").onclick = ()=>{ closeMenu(); if(typeof pvOpen === "function") pvOpen(); else exportPDF(); };
  $("btnDxfOut").onclick = ()=>{ closeMenu(); exportDXF(); };
  $("btnGsiOut").onclick = ()=>{ closeMenu(); exportGSI(); };
}

// 1.61.1: ứng viên bóng tên trục: CIRCLE + polyline khép kín gần tròn (bóng vẽ bằng LWPOLYLINE cung) – tâm, bán kính (m)
let REP_BUB = {k: null, L: []};
function repBubbleCands(){
  const src = DWG.lastG && DWG.lastG.prims ? DWG.lastG.prims : DWG.polys || []; if(REP_BUB.k === src) return REP_BUB.L;
  const L = (DWG.circs || []).map(c=>({x: c.x, y: c.y, r: c.r}));
  src.forEach(p=>{ const P = p.pts || p; if(!P || P.length < 8 || P.length > 400) return; const a = P[0], z = P[P.length - 1]; if(Math.hypot(a[0] - z[0], a[1] - z[1]) > 0.02) return;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; P.forEach(q=>{ if(q[0] < x0) x0 = q[0]; if(q[0] > x1) x1 = q[0]; if(q[1] < y0) y0 = q[1]; if(q[1] > y1) y1 = q[1]; });
    const w = x1 - x0, h = y1 - y0; if(w < 0.05 || w > 6 || Math.abs(w - h) > 0.12*w) return;
    const cx = (x0 + x1)/2, cy = (y0 + y1)/2, r = (w + h)/4; if(P.some(q=>Math.abs(Math.hypot(q[0] - cx, q[1] - cy) - r) > 0.12*r)) return;
    L.push({x: cx, y: cy, r}); });
  REP_BUB = {k: src, L}; return L;
}
