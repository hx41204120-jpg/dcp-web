"use strict";
/* =====================================================================
   1.74.0: LỌC MÉP DẦM KHỎI LỚP ĐƯỜNG TÂM
   Nhiều file DXF để cả mép dầm / cạnh cột trong lớp trục (vd TAM_TRUC) → app tô đỏ và so điểm đo với mép dầm, số lệch sai.
   Cách nhận: gom các đoạn thẳng hàng thành 1 tuyến. Tuyến có 2 tuyến song song ĐỐI XỨNG hai bên (≤ 0,35 m, dài tương đương) = đường tâm,
   2 tuyến hai bên = mép. Chỉ lọc khi thấy rõ lớp bị lẫn (≥ 15 % chiều dài là mép); file sạch giữ nguyên như cũ.
   (Lớp trục thường đặt kiểu CENTER nên mép dầm trong lớp cũng thành nét CENTER → không dựa vào kiểu nét.) "Tính lệch theo › Layer tự chọn" = không lọc.
   Kết quả: p.noAx = true trên nét không phải đường tâm (không tính lệch, vẽ nét liền màu xám trên màn hình và PDF).
   ===================================================================== */
const AX_WMAX = 0.35, AX_TOL = 0.0025, AX_GREY = 0x808080;
function axMark(g){
  const P = (g && g.prims) || []; P.forEach(p=>{ delete p.noAx; }); DWG.axCut = 0;
  if((DEVSET.devSrc || "auto") !== "auto") return;
  const C = P.filter(p=>!p.fill && (AXIS_LT.test(p.lt || "") || AXIS_LAYER.test(p.layer || ""))); if(C.length < 12) return;
  // 1) gom đoạn theo hướng + khoảng cách tới gốc
  const S = []; C.forEach((p, i)=>{ const Q = p.pts; for(let j = 1; j < Q.length; j++){ let dx = Q[j][0] - Q[j-1][0], dy = Q[j][1] - Q[j-1][1]; const L = Math.hypot(dx, dy); if(L < 1e-4) continue;
    let an = Math.atan2(dy, dx); if(an < 0) an += Math.PI; if(an > Math.PI - 1e-3) an -= Math.PI; S.push({i, L, an, a: Q[j-1], b: Q[j]}); } });
  if(!S.length) return; const x0 = S[0].a[0], y0 = S[0].a[1];
  S.sort((a, b)=>a.an - b.an); const dirs = []; S.forEach(s=>{ const d = dirs[dirs.length - 1]; if(d && s.an - d.an < 1.5e-3) d.S.push(s); else dirs.push({an: s.an, S: [s]}); });
  const T = [];
  for(const d of dirs){ let w = 0, m = 0; d.S.forEach(s=>{ w += s.L; m += s.L*s.an; }); const an = m/w, ux = Math.cos(an), uy = Math.sin(an);
    d.S.forEach(s=>{ const mx = (s.a[0] + s.b[0])/2 - x0, my = (s.a[1] + s.b[1])/2 - y0, t1 = (s.a[0]-x0)*ux + (s.a[1]-y0)*uy, t2 = (s.b[0]-x0)*ux + (s.b[1]-y0)*uy; s.o = -mx*uy + my*ux; s.t0 = Math.min(t1, t2); s.t1 = Math.max(t1, t2); });
    d.S.sort((a, b)=>a.o - b.o); const L = []; d.S.forEach(s=>{ const l = L[L.length - 1]; if(l && s.o - l.o < AX_TOL) l.S.push(s); else L.push({o: s.o, S: [s]}); });
    // mỗi tuyến: hợp các khoảng
    L.forEach(l=>{ let sw = 0, so = 0; l.S.forEach(s=>{ sw += s.L; so += s.L*s.o; }); l.o = so/sw; const I = l.S.map(s=>[s.t0, s.t1]).sort((a, b)=>a[0] - b[0]), U = []; I.forEach(v=>{ const u = U[U.length - 1]; if(u && v[0] <= u[1] + 0.002) u[1] = Math.max(u[1], v[1]); else U.push(v.slice()); }); l.U = U; l.len = U.reduce((a, u)=>a + u[1] - u[0], 0); });
    // 2) điểm "là đường tâm" = tổng chiều dài các cặp đối xứng
    const ov = (A, B)=>{ let s = 0, i = 0, j = 0; while(i < A.length && j < B.length){ s += Math.max(0, Math.min(A[i][1], B[j][1]) - Math.max(A[i][0], B[j][0])); A[i][1] < B[j][1] ? i++ : j++; } return s; };
    L.forEach((c, k)=>{ c.mate = []; c.sc = 0; let lo = k - 1, hi = k + 1;
      while(lo >= 0 && hi < L.length && c.o - L[lo].o <= AX_WMAX && L[hi].o - c.o <= AX_WMAX){ const a = c.o - L[lo].o, b = L[hi].o - c.o;
        if(Math.abs(a - b) <= AX_TOL){ const x = L[lo], y = L[hi], mn = Math.min(x.len, y.len), o = ov(x.U, y.U); if(mn > 0.25*Math.max(x.len, y.len) && o >= 0.5*mn && Math.min(ov(c.U, x.U), ov(c.U, y.U)) >= 0.3*Math.min(mn, c.len)){ c.mate.push([x, y]); c.sc += o; } lo--; hi++; }
        else if(a < b) lo--; else hi++; } });
    [...L].sort((a, b)=>b.sc - a.sc).forEach(c=>{ if(!c.sc || c.edge) return; c.ctr = true; c.mate.forEach(([x, y])=>{ if(!x.ctr) x.edge = true; if(!y.ctr) y.edge = true; }); });
    T.push(...L); }
  let tot = 0, ed = 0; T.forEach(l=>{ const s = l.S.reduce((a, q)=>a + q.L, 0); tot += s; if(l.edge) ed += s; });
  if(!(ed >= 0.15*tot)) return;
  // 3) lớp bị lẫn: bỏ mép + tuyến vụn (< 0,8 m, cạnh cột / cung tròn) không có cặp mép hai bên
  const ok = new Float64Array(C.length), al = new Float64Array(C.length); T.forEach(l=>{ const good = !l.edge && (l.ctr || l.len >= 0.8); l.S.forEach(s=>{ al[s.i] += s.L; if(good) ok[s.i] += s.L; }); });
  C.forEach((p, i)=>{ if(ok[i] < 0.5*al[i]){ p.noAx = true; p.col = AX_GREY; p.lt = ""; DWG.axCut++; } });
}
