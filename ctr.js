/* ---------- Nội suy tâm (menu Chọn chế độ) ----------
   Nhập bán kính thiết kế R + dải ± (mặc định 20 mm) → ra màn hình đo, chạm chọn tâm thiết kế (trước hoặc sau khi bắn đều được).
   App lấy các điểm đo cách tâm đó trong khoảng R − dải … R + dải (mặt bằng, sàn đang xem), đủ ≥ 4 điểm thì khớp đường tròn
   (Kasa đã tâm hoá → Gauss–Newton hình học) ra tâm nội suy. "Xuất điểm" tạo một điểm có tên (TAM1, TAM2…) trong danh sách điểm:
   điểm này chọn được theo tên ở ô K của Reference Line / 4 Point (hoặc gán ngay). Các điểm bề mặt đã dùng được bỏ khỏi báo cáo. */
const CTR = { on: false, R: 200, band: 20, name: "TAM1", c: null, auto: true, scan: true, ix: 0 };
try{ Object.assign(CTR, JSON.parse(localStorage.getItem("ts16_ctr") || "{}")); }catch(e){}
CTR.on = false; CTR.c = null;
function ctrSave(){ try{ localStorage.setItem("ts16_ctr", JSON.stringify({R: CTR.R, band: CTR.band, name: CTR.name, auto: CTR.auto, scan: CTR.scan})); }catch(e){} }

// các điểm dùng để nội suy: trong dải quanh tâm thiết kế (theo toạ độ đang hiển thị), không phải điểm tâm đã xuất, cùng sàn đang xem
function ctrPts(){
  // chọn tay (quét khung / chạm bật-tắt): chỉ dùng các điểm đã chọn
  if(CTR.sel && CTR.sel.length){ const S = new Set(CTR.sel); return pts.filter(p=>S.has(p.id) && !p.ctr); }
  if(CTR.scan){ const m = ctrCur(); return m ? m.P : []; }
  if(!CTR.c) return [];
  const r0 = (CTR.R - CTR.band) / 1000, r1 = (CTR.R + CTR.band) / 1000;
  return pts.filter(p=>{ if(p.ctr || (typeof flVisible === "function" && !flVisible(p))) return false;
    const q = disp(p), d = Math.hypot(q.x - CTR.c.x, q.y - CTR.c.y); return d >= r0 && d <= r1; });
}
// khớp đường tròn trên toạ độ máy (E, N): trả {E, N, r, rms, max, n}
function ctrFit(P){
  const n = P.length; if(n < 3) return null;
  let mx = 0, my = 0; P.forEach(p=>{ mx += p.E; my += p.N; }); mx /= n; my /= n;
  // Kasa trên toạ độ đã đưa về trọng tâm
  let Suu = 0, Svv = 0, Suv = 0, Suuu = 0, Svvv = 0, Suvv = 0, Svuu = 0;
  P.forEach(p=>{ const u = p.E - mx, v = p.N - my; Suu += u*u; Svv += v*v; Suv += u*v; Suuu += u*u*u; Svvv += v*v*v; Suvv += u*v*v; Svuu += v*u*u; });
  const det = Suu*Svv - Suv*Suv; if(Math.abs(det) < 1e-12) return null;
  const b1 = 0.5*(Suuu + Suvv), b2 = 0.5*(Svvv + Svuu);
  let a = (b1*Svv - b2*Suv)/det, b = (Suu*b2 - Suv*b1)/det;
  let r = Math.sqrt(a*a + b*b + (Suu + Svv)/n);
  // Gauss–Newton hình học (tối thiểu tổng bình phương khoảng cách tới đường tròn)
  for(let it = 0; it < 30; it++){
    let JtJ = [[0,0,0],[0,0,0],[0,0,0]], Jtr = [0,0,0];
    P.forEach(p=>{ const u = p.E - mx - a, v = p.N - my - b, d = Math.hypot(u, v) || 1e-12, res = d - r, J = [-u/d, -v/d, -1];
      for(let i = 0; i < 3; i++){ Jtr[i] += J[i]*res; for(let j = 0; j < 3; j++) JtJ[i][j] += J[i]*J[j]; } });
    const s = ctrSolve3(JtJ, Jtr.map(x=>-x)); if(!s) break;
    a += s[0]; b += s[1]; r += s[2]; if(Math.abs(s[0]) + Math.abs(s[1]) + Math.abs(s[2]) < 1e-9) break;
  }
  let ss = 0, mxr = 0; P.forEach(p=>{ const e = Math.hypot(p.E - mx - a, p.N - my - b) - r; ss += e*e; mxr = Math.max(mxr, Math.abs(e)); });
  return { E: mx + a, N: my + b, r, rms: Math.sqrt(ss / n), max: mxr, n };
}
function ctrSolve3(A, y){
  const M = A.map((r, i)=>[...r, y[i]]);
  for(let c = 0; c < 3; c++){ let p = c; for(let r = c+1; r < 3; r++) if(Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if(Math.abs(M[p][c]) < 1e-15) return null; [M[c], M[p]] = [M[p], M[c]];
    for(let r = 0; r < 3; r++) if(r !== c){ const f = M[r][c] / M[c][c]; for(let k = c; k < 4; k++) M[r][k] -= f*M[c][k]; } }
  return [M[0][3]/M[0][0], M[1][3]/M[1][1], M[2][3]/M[2][2]];
}
function ctrMark(P){ const S = new Set(P); let ch = false; pts.forEach(p=>{ const v = S.has(p) || undefined; if(!!p._ctrIn !== !!v){ ch = true; if(v) p._ctrIn = true; else delete p._ctrIn; } }); if(ch && typeof DEVVER !== "undefined") DEVVER++; return ch; }
function ctrResult(){ const P = ctrPts(); if(P.length < 4) return {P, f: null};
  const f = ctrFit(P); if(f){ const H = P.filter(p=>p.H != null); f.H = H.length ? H.reduce((s, p)=>s + p.H, 0) / H.length : null; } return {P, f}; }

/* ---------- 1.60.4: Tự động quét mốc · 1.71.2: quét TOÀN BỘ điểm trong job, mọi cỡ vòng, không cần nhập R ----------
   Tìm vòng theo 2 cách rồi gộp: (1) các điểm bắn LIÊN TIẾP nằm trên một đường tròn; (2) gom điểm đứng gần nhau ở nhiều khoảng nối
   (0,1 → 6,4 m, chênh cao ≤ 0,3 m để cột nhiều tầng không lẫn). Vòng ít điểm phải khớp chặt hơn để điểm dầm rời rạc không thành mốc giả.
   Mỗi điểm chỉ thuộc 1 mốc (ưu tiên nhiều điểm, sai số nhỏ). Bán kính thiết kế lấy từ vòng tròn bản vẽ: trùng tâm (khi đã định vị)
   hoặc gần bán kính nhất trong dải. Mốc xếp theo thứ tự bắn (K1, K2… khi gán 2P / 4P). */
let CTR_SC = { key: "", list: [] };
// vòng khớp có đáng tin không: 4 điểm ≤ 3 mm, 5 điểm ≤ 6 mm, từ 6 điểm ≤ dải; điểm trải ít nhất 1/3 vòng
function ctrGood(P, f, band){
  if(!f || f.r < 0.02 || f.r > 5 || f.max > Math.min(band, f.n <= 4 ? 0.003 : f.n === 5 ? 0.006 : band, Math.max(0.004, f.r*0.06))) return false;
  const A = P.map(p=>Math.atan2(p.N - f.N, p.E - f.E)).sort((x, y)=>x - y); let gap = A[0] + 2*Math.PI - A[A.length - 1]; for(let i = 1; i < A.length; i++) gap = Math.max(gap, A[i] - A[i-1]);
  return gap <= Math.PI*4/3; }
function ctrScan(){
  const vis = pts.filter(p=>!p.ctr && !p.tl && !p.kc && p.E != null && p.N != null);
  const key = [vis.length, vis.length ? vis[vis.length - 1].id : "", typeof DEVVER !== "undefined" ? DEVVER : 0, CTR.band, (DWG.circs || []).length, CAL.T ? 1 : 0].join("|");
  if(CTR_SC.key === key) return CTR_SC.list;
  const band = CTR.band / 1000, n = vis.length, cand = [], had = new Set();
  const add = P=>{ const f = ctrFit(P); if(!ctrGood(P, f, band)) return false; const k = P.map(p=>vis.indexOf(p)).sort((a, b)=>a - b).join(","); if(!had.has(k)){ had.add(k); cand.push({P, f}); } return true; };
  const dH = (a, b)=>a.H == null || b.H == null ? 0 : Math.abs(a.H - b.H);
  // (1) điểm bắn liên tiếp
  for(let i = 0; i + 4 <= n; ){ let P = vis.slice(i, i + 4), ok = null; const flat = P.every(p=>dH(p, P[0]) <= 0.3);
    if(flat) for(let j = i + 4; ; j++){ const f = ctrFit(P); if(!f || f.max > band || f.r > 5) break; if(ctrGood(P, f, band)) ok = P.slice(); if(j >= n || dH(vis[j], P[0]) > 0.3) break; P = P.concat([vis[j]]); }
    if(ok){ add(ok); i += ok.length; } else i++; }
  // (2) gom cụm theo khoảng cách, nhiều cỡ
  for(const L of n > 6000 ? [] : [0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.4]){
    const grid = new Map(), ck = (a, b)=>a + "," + b, gx = vis.map(p=>[Math.floor(p.E/L), Math.floor(p.N/L)]); gx.forEach((g, i)=>{ const k = ck(g[0], g[1]); grid.has(k) ? grid.get(k).push(i) : grid.set(k, [i]); });
    const seen = new Uint8Array(n);
    for(let i = 0; i < n; i++){ if(seen[i]) continue; const st = [i], G = []; seen[i] = 1;
      while(st.length){ const a = st.pop(), p = vis[a]; G.push(a); for(let u = -1; u <= 1; u++) for(let v = -1; v <= 1; v++) for(const j of grid.get(ck(gx[a][0] + u, gx[a][1] + v)) || [])
        if(!seen[j] && Math.hypot(p.E - vis[j].E, p.N - vis[j].N) <= L && dH(p, vis[j]) <= 0.3){ seen[j] = 1; st.push(j); } }
      if(G.length < 4 || G.length > 400) continue;
      // bỏ dần điểm lạ lẫn vào cụm, nhưng phải giữ được ít nhất 60 % số điểm
      let P = G.sort((a, b)=>a - b).map(j=>vis[j]); const min = Math.max(4, Math.ceil(P.length*0.6));
      while(!add(P) && P.length > min){ const f = ctrFit(P); if(!f) break; let w = 0, wd = -1; P.forEach((p, k)=>{ const d = Math.abs(Math.hypot(p.E - f.E, p.N - f.N) - f.r); if(d > wd){ wd = d; w = k; } }); P = P.filter((_, k)=>k !== w); } } }
  // mỗi điểm chỉ dùng 1 lần: vòng nhiều điểm, sai số nhỏ lấy trước
  cand.sort((a, b)=>b.P.length - a.P.length || a.f.rms - b.f.rms);
  const C = DWG.circs || [], list = [], used = new Set();
  cand.forEach(({P, f})=>{ if(P.some(p=>used.has(p))) return; P.forEach(p=>used.add(p));
    const Hh = P.filter(p=>p.H != null); f.H = Hh.length ? Hh.reduce((s, p)=>s + p.H, 0) / Hh.length : null;
    const q = disp(Object.assign({}, P[0], {E: f.E, N: f.N}));
    // vòng tròn thiết kế: trùng tâm (≤ max(5 cm, r)) và cùng bán kính trong dải → có lệch tâm; không thì chỉ lấy bán kính gần nhất
    let dc = null, dd = Infinity, Rt = null, rd = Infinity;
    C.forEach(c=>{ const e = Math.abs(c.r - f.r); if(e > band) return; const d = Math.hypot(c.x - q.x, c.y - q.y);
      if(d <= Math.max(0.05, f.r) && d < dd){ dd = d; dc = c; } if(e < rd){ rd = e; Rt = c.r; } });
    if(dc) Rt = dc.r;
    list.push({ P, f, q, dc, R: Rt != null ? Rt * 1000 : null, t: Math.min(...P.map(p=>pts.indexOf(p))) }); });
  list.sort((a, b)=>a.t - b.t);
  CTR_SC = { key, list }; return list;
}
// 1.71.2: xuất tâm của TẤT CẢ mốc tìm thấy (theo thứ tự bắn)
function ctrAll(){
  const L = ctrScan().slice(); if(!L.length){ toast("Chưa thấy mốc nào (cần ≥ 4 điểm bắn quanh một vòng tròn)", 2800); return; }
  mpick({menu: true, title: `Xuất ${L.length} tâm?`, items: [{val: "y", label: `Xuất ${L.length} điểm tâm`, sub: L.slice(0, 6).map(m=>`Ø ${(m.f.r*2000).toFixed(0)} (${m.f.n} điểm)`).join(" · ") + (L.length > 6 ? " …" : "") + " · điểm mặt được thay bằng điểm tâm, ↶ để khôi phục"}],
    onPick: ()=>{ const ids = L.map(m=>ctrMakePoint(m.P, m.f, m.R).id); CTR.ix = 0; ctrSaved(); toast(`Đã xuất ${ids.length} tâm: ${ids[0]}${ids.length > 1 ? " → " + ids[ids.length - 1] : ""}`, 3000); }});
}
function ctrCur(){ const L = ctrScan(); if(!L.length) return null; if(CTR.ix >= L.length || CTR.ix < 0) CTR.ix = 0; return L[CTR.ix]; }
// tạo điểm tâm từ một mốc (xoá các điểm mặt đã dùng); quiet = không hỏi gán K
function ctrMakePoint(P, f, R){
  let id = CTR.name || "TAM1"; while(pts.some(p=>p.id === id)) id = typeof incId === "function" ? incId(id) : id + "_";
  const p = { id, E: f.E, N: f.N, H: f.H, t: Date.now(), ctr: { n: f.n, r: f.r, rms: f.rms, max: f.max, R: R != null ? R : CTR.R, band: CTR.band, from: P.map(q=>q.id), raw: P.map(q=>({id: q.id, E: q.E, N: q.N, H: q.H})) } };
  const used = new Set(P); for(let i = pts.length - 1; i >= 0; i--) if(used.has(pts[i])) pts.splice(i, 1);
  pts.push(p); CTR.name = typeof incId === "function" ? incId(id) : id; ctrSave();
  log(`  Nội suy tâm ${id}: E ${f.E.toFixed(4)} N ${f.N.toFixed(4)}${f.H != null ? " H " + f.H.toFixed(4) : ""} · Ø ${(f.r*2000).toFixed(1)} mm · ${f.n} điểm · sai số ${(f.rms*1000).toFixed(1)} mm`);
  return p;
}
function ctrSaved(){ save(); if(typeof DEVVER !== "undefined") DEVVER++; renderTable(); draw(); ctrBar(); if(typeof refreshChips === "function") refreshChips(); }
// Pic chọn điểm: chạm vào mốc trên bản vẽ → xuất điểm tâm
function ctrPickMoc(){
  const L = ctrScan(); if(!L.length){ toast("Chưa thấy mốc nào (cần ≥ 4 điểm bắn quanh một vòng tròn)", 2800); return; }
  startPick((x, y)=>{ endPick(); if(pickRaw) [x, y] = toWorld(pickRaw[0], pickRaw[1]);      // 1.71.2: vị trí chạm thật, không bắt dính giao trục
    let bi = -1, bd = Infinity; L.forEach((m, i)=>{ const d = Math.hypot(m.q.x - x, m.q.y - y); if(d < bd){ bd = d; bi = i; } });
    const m = L[bi]; if(!m || bd > Math.max(m.f.r * 1.6, 30 / (view.s || 1))){ toast("Chạm gần tâm một mốc (vòng xanh)", 2200); return; }
    CTR.ix = bi; const p = ctrMakePoint(m.P, m.f, m.R); ctrSaved(); toast(`Đã xuất điểm ${p.id} · Ø ${(m.f.r*2000).toFixed(1)} mm`, 2500); },
    "Pic chọn điểm: chạm vào mốc (vòng xanh) cần xuất điểm tâm. Esc để huỷ.", true);
}
// Gán 2P / 4P: n mốc đầu tiên (thứ tự bắn) → điểm tâm → K1…Kn
function ctrSetK(n){
  const L = ctrScan().slice(); if(L.length < n){ toast(`Gán ${n === 2 ? "2P" : "4P"} cần ${n} mốc – mới thấy ${L.length}`, 3000); return; }
  const M = L.slice(0, n);
  if(typeof calNew !== "function") return;
  calNew(n); if(typeof calBar === "function") calBar(null);
  M.forEach((m, i)=>{ const p = ctrMakePoint(m.P, m.f, m.R); if(m.dc && CAL.T){ CAL.pairs[i].X = m.dc.x; CAL.pairs[i].Y = m.dc.y; } calAssign(i, p, true); });
  CTR.ix = 0; ctrSaved();
  if(CAL.pairs.some(p=>p.X == null) && typeof calPickChain === "function"){
    toast(`Đã gán ${n} tâm mốc vào K1…K${n} (theo thứ tự bắn) – chạm vị trí từng mốc trên bản vẽ`, 4000); calPickChain(0);
  } else toast(`Đã gán ${n} tâm mốc vào K1…K${n}`, 3000);
}

// vẽ trên màn hình đo 2D: tâm thiết kế, 2 vòng dải quét, điểm được dùng, vòng khớp + tâm nội suy
function ctrDraw2D(){
  if(!CTR.on || (!CTR.scan && !CTR.c && !(CTR.sel && CTR.sel.length) && !CTR.box)) return;
  const s = view.s;
  ctx.save();
  if(CTR.c && !(CTR.sel && CTR.sel.length)){ const [cx, cy] = toPx(CTR.c.x, CTR.c.y), r0 = (CTR.R - CTR.band)/1000*s, r1 = (CTR.R + CTR.band)/1000*s, rd = CTR.R/1000*s;
  ctx.lineWidth = 1.2; ctx.strokeStyle = "#d97706"; ctx.setLineDash([5, 4]);
  [r0, r1].forEach(r=>{ if(r > 0){ ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke(); } });
  ctx.setLineDash([]); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(cx, cy, rd, 0, Math.PI*2); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 9, cy); ctx.lineTo(cx + 9, cy); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 9); ctx.stroke(); }
  if(CTR.box){ const a = toPx(CTR.box.x, CTR.box.y), b = pickHover ? toPx(pickHover.x, pickHover.y) : a; ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.fillStyle = "rgba(37,99,235,.08)";
    ctx.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); ctx.strokeRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); ctx.setLineDash([]); }
  const {P, f} = ctrResult();
  const man = CTR.sel && CTR.sel.length;
  if(CTR.scan && !man){ const L = ctrScan(), all = []; L.forEach(m=>all.push(...m.P)); if(ctrMark(all)) setTimeout(()=>draw(), 0); ctrDrawScan(L); ctx.restore(); return; }
  if(ctrMark(P)) setTimeout(()=>draw(), 0);       // điểm vào / ra dải → vẽ lại để bỏ ký hiệu độ lệch của điểm bề mặt
  ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2; P.forEach(p=>{ const q = disp(p), [x, y] = toPx(q.x, q.y); ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI*2); ctx.stroke(); });
  if(f){ const q = disp({E: f.E, N: f.N}), [x, y] = toPx(q.x, q.y);
    ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, f.r*s, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = "#16a34a"; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 12); ctx.stroke();
    ctx.font = "bold 13px " + css("--sans"); ctx.fillText(`${CTR.name} (nội suy)`, x + 10, y - 10); }
  ctx.restore();
}
// 1.60.4: vẽ các mốc tìm thấy: vòng thiết kế (xanh dương), vòng đo + tâm (xanh lá), nhãn R / Ø; mốc đang chọn có khung vàng
function ctrDrawScan(L){
  const s = view.s, fs = 12.5; ctx.font = "bold " + fs + "px " + css("--sans"); ctx.textBaseline = "middle";
  L.forEach((m, i)=>{ const [x, y] = toPx(m.q.x, m.q.y), rp = m.f.r * s;
    if(m.dc){ const [dx, dy] = toPx(m.dc.x, m.dc.y); ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(dx, dy, m.dc.r * s, 0, Math.PI*2); ctx.stroke(); }
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 1.5; m.P.forEach(p=>{ const q = disp(p), [px, py] = toPx(q.x, q.y); ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI*2); ctx.stroke(); });
    ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, rp, 0, Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9); ctx.stroke();
    if(i === CTR.ix){ const h = Math.max(10, Math.min(rp * 0.6, 22)); ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3; ctx.strokeRect(x - h, y - h, 2*h, 2*h); }
    const t = `${i + 1}. ${m.R != null ? "R " + m.R.toFixed(0) + " · " : ""}Ø đo ${(m.f.r*2000).toFixed(1)}`, w = ctx.measureText(t).width, lx = x + Math.max(rp, 10) * 0.72 + 6, ly = y - Math.max(rp, 10) * 0.72 - 8;
    ctx.fillStyle = css("--panel") || "#fff"; ctx.globalAlpha = 0.85; ctx.fillRect(lx - 3, ly - fs*0.7, w + 6, fs*1.4); ctx.globalAlpha = 1;
    ctx.fillStyle = "#15803d"; ctx.fillText(t, lx, ly); });
  ctx.textBaseline = "alphabetic";
}
// thanh dưới màn hình đo khi đang nội suy tâm
function ctrBar(){
  let b = $("ctrBar");
  if(!CTR.on || (typeof V3 !== "undefined" && V3.on)){ if(b) b.hidden = true; return; }
  if(!b){ const W0 = $("wrap"); if(!W0) return; b = document.createElement("div"); b.id = "ctrBar"; b.className = "flbar ctrbar"; W0.appendChild(b);
    b.addEventListener("click", e=>{ if(Date.now() - (cv._up || 0) < 450) return;      // cú chạm vừa rồi là chạm bản vẽ (thanh hiện lại dưới ngón tay)
      const t = e.target.closest("[data-c]"); if(!t) return; const a = t.dataset.c;
      if(a === "pick") ctrPickCentre(); else if(a === "out") ctrExport(); else if(a === "set") ctrPage(); else if(a === "x") ctrStop();
      else if(a === "box") ctrBoxSel(); else if(a === "tap") ctrTapSel(); else if(a === "auto"){ CTR.sel = null; draw(); ctrBar(); }
      else if(a === "pk") ctrPickMoc(); else if(a === "all") ctrAll(); else if(a === "k2") ctrSetK(2); else if(a === "k4") ctrSetK(4);
      else if(a === "nx"){ const n = ctrScan().length; CTR.ix = n ? (CTR.ix + 1) % n : 0; draw(); ctrBar(); }
      else if(a === "man"){ CTR.scan = false; CTR.sel = null; ctrSave(); draw(); ctrBar(); }
      else if(a === "scan"){ CTR.scan = true; CTR.sel = null; CTR.c = null; ctrSave(); draw(); ctrBar(); } }); }
  const {P, f} = ctrResult();
  let st;
  const man = CTR.sel && CTR.sel.length;
  if(CTR.scan && !man){ const L = ctrScan(), m = ctrCur();
    st = !L.length ? "Đang quét mốc – bắn ≥ 4 điểm quanh mỗi mốc tròn" : (()=>{ const q = m.dc ? {x:(m.q.x - m.dc.x)*1000, y:(m.q.y - m.dc.y)*1000} : null, bad = m.f.max*1000 > CTR.band;
      return `<b class="ok">${L.length} mốc</b> · mốc ${CTR.ix + 1}: ${m.f.n} điểm · Ø đo ${(m.f.r*2000).toFixed(1)}${m.R != null ? ` (TK ${(m.R*2).toFixed(0)})` : ""}${q ? ` · lệch tâm ${q.x >= 0 ? "+" : ""}${q.x.toFixed(1)} / ${q.y >= 0 ? "+" : ""}${q.y.toFixed(1)} mm` : ""} · sai số <b class="${bad ? "bad" : "ok"}">${(m.f.rms*1000).toFixed(1)}</b> mm`; })();
    b.innerHTML = `<button type="button" class="flnm" data-c="pk">Pic chọn điểm</button><button type="button" data-c="all" title="Xuất tâm của mọi mốc tìm thấy">Xuất hết${L.length ? ` (${L.length})` : ""}</button><button type="button" data-c="k2">Gán 2P</button><button type="button" data-c="k4">Gán 4P</button>${L.length > 1 ? `<button type="button" data-c="nx">Mốc tiếp ▶</button>` : ""}<button type="button" data-c="man" title="Chuyển sang chọn tâm / chọn điểm bằng tay">Thủ công</button>`
      + `<button type="button" data-c="set" aria-label="Cài đặt nội suy tâm">±${CTR.band}</button><button type="button" data-c="x" aria-label="Thoát nội suy tâm">✕</button><span class="flst">Tự động quét mốc · ${st}</span>`;
    b.hidden = false; return; }
  if(!CTR.c && !man) st = "Chạm <b>Chọn tâm</b> (lọc theo R ± dải) hoặc <b>Quét chọn</b> / <b>Chạm chọn</b> các điểm mặt cần dùng";
  else if(!f) st = man ? `${P.length}/4 điểm đã chọn` : `${P.length}/4 điểm trong dải R ${CTR.R} ± ${CTR.band} mm`;
  else { const q = disp({E: f.E, N: f.N}), dx = CTR.c ? (q.x - CTR.c.x)*1000 : null, dy = CTR.c ? (q.y - CTR.c.y)*1000 : null, bad = f.max*1000 > CTR.band;
    st = `<b class="ok">${f.n} điểm${man ? " (chọn tay)" : ""}</b> · Ø đo ${(f.r*2000).toFixed(1)}${CTR.c ? ` (TK ${CTR.R*2}) · lệch tâm ${dx >= 0 ? "+" : ""}${dx.toFixed(1)} / ${dy >= 0 ? "+" : ""}${dy.toFixed(1)} mm` : ""} · sai số <b class="${bad ? "bad" : "ok"}">${(f.rms*1000).toFixed(1)}</b> mm`; }
  b.innerHTML = `<button type="button" data-c="pick">${CTR.c ? "Chọn lại tâm" : "Chọn tâm"}</button><button type="button" data-c="box" title="Kéo khung chọn các điểm mặt">Quét chọn</button><button type="button" data-c="tap" title="Chạm từng điểm để bật / tắt">Chạm chọn</button>${man ? `<button type="button" data-c="auto" title="Bỏ chọn tay – lọc theo R ± dải">Tự lọc</button>` : ""}<button type="button" class="flnm" data-c="out"${f ? "" : " disabled"}>Xuất điểm ${esc(CTR.name)}</button>`
    + `<button type="button" data-c="set" aria-label="Cài đặt nội suy tâm">R ${CTR.R} ±${CTR.band}</button><button type="button" data-c="x" aria-label="Thoát nội suy tâm">✕</button><button type="button" data-c="scan" title="Tự động quét mốc">Tự động</button><span class="flst">Nội suy tâm · ${st}</span>`;
  b.hidden = false;
}
function ctrPickCentre(){
  if(typeof startPick !== "function") return;
  startPick((x, y)=>{ CTR.c = {x, y}; endPick(); draw(); ctrBar();
    const {P} = ctrResult(); toast(P.length >= 4 ? `Đã chọn tâm – ${P.length} điểm trong dải, xem tâm nội suy` : `Đã chọn tâm – bắn quanh ống (cần ≥ 4 điểm trong dải R ± ${CTR.band} mm)`, 3000); },
    "Chạm vào TÂM THIẾT KẾ của ống trên bản vẽ (tự bắt tâm / đỉnh gần nhất). Esc để huỷ.", true);
}
// quét chọn: chạm 2 góc khung → chọn các điểm nằm trong khung (cộng thêm vào danh sách đã chọn)
function ctrBoxSel(){
  startPick((x, y)=>{ endPick(); CTR.box = {x, y};
    startPick((x2, y2)=>{ endPick(); const a = CTR.box; CTR.box = null; const x0 = Math.min(a.x, x2), x1 = Math.max(a.x, x2), y0 = Math.min(a.y, y2), y1 = Math.max(a.y, y2);
      const S = new Set(CTR.sel || []); let n = 0; pts.forEach(p=>{ if(p.ctr || (typeof flVisible === "function" && !flVisible(p))) return; const q = disp(p); if(q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1){ S.add(p.id); n++; } });
      CTR.sel = [...S]; draw(); ctrBar(); toast(`Đã chọn ${n} điểm (tổng ${CTR.sel.length})`, 1800); }, "Quét chọn: chạm GÓC 2 của khung. Esc để huỷ.", true);
  }, "Quét chọn: chạm GÓC 1 của khung bao các điểm mặt. Esc để huỷ.", true);
}
// chạm chọn: chạm từng điểm để bật / tắt (Esc để xong)
function ctrTapSel(){
  startPick((x, y)=>{ endPick(); let bp = null, bd = Infinity; pts.forEach(p=>{ if(p.ctr) return; const q = disp(p), d = Math.hypot(q.x - x, q.y - y); if(d < bd){ bd = d; bp = p; } });
    if(bp && bd*view.s < 24){ const S = new Set(CTR.sel || []); if(S.has(bp.id)) S.delete(bp.id); else S.add(bp.id); CTR.sel = [...S]; draw(); ctrBar(); }
    ctrTapSel(); }, "Chạm chọn: chạm từng điểm mặt để bật / tắt. Esc khi xong.", true);
}
function ctrStart(){ CTR.on = true; if(typeof homeClose === "function") try{ homeClose(); }catch(e){} if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  CTR.ix = 0; draw(); ctrBar(); if(!CTR.scan) ctrPickCentre(); }
function ctrStop(){ CTR.on = false; CTR.c = null; ctrMark([]); if(typeof endPick === "function" && typeof pickCb !== "undefined" && pickCb) endPick(); draw(); ctrBar(); }
function ctrExport(){
  const {P, f} = ctrResult(); if(!f){ toast("Chưa đủ 4 điểm trong dải để nội suy tâm", 2500); return; }
  let id = CTR.name || "TAM1"; while(pts.some(p=>p.id === id)) id = typeof incId === "function" ? incId(id) : id + "_";
  const p = { id, E: f.E, N: f.N, H: f.H, t: Date.now(), ctr: { n: f.n, r: f.r, rms: f.rms, max: f.max, R: CTR.R, band: CTR.band, from: P.map(q=>q.id), raw: P.map(q=>({id: q.id, E: q.E, N: q.N, H: q.H})) } };
  // 1.50.0: xuất tâm → XOÁ các điểm mặt đã dùng, chỉ giữ điểm tâm nội suy (toạ độ điểm mặt lưu trong p.ctr.raw; ↶ để khôi phục)
  const used = new Set(P); for(let i = pts.length - 1; i >= 0; i--) if(used.has(pts[i])) pts.splice(i, 1);
  CTR.sel = null;
  pts.push(p); CTR.name = typeof incId === "function" ? incId(id) : id; ctrSave();
  save(); if(typeof DEVVER !== "undefined") DEVVER++; renderTable(); draw(); ctrBar(); if(typeof refreshChips === "function") refreshChips();
  log(`  Nội suy tâm ${id}: E ${f.E.toFixed(4)} N ${f.N.toFixed(4)}${f.H != null ? " H " + f.H.toFixed(4) : ""} · Ø ${(f.r*2000).toFixed(1)} mm · ${f.n} điểm · sai số ${(f.rms*1000).toFixed(1)} mm`);
  // gán ngay làm mốc K (Reference Line / 4 Point) nếu đang có mốc chưa có điểm đo
  const free = (CAL.pairs || []).map((q, i)=>({q, i})).filter(o=>o.q.E == null);
  if(free.length && typeof mpick === "function"){
    mpick({title: `Đã xuất điểm ${id} – gán làm mốc?`, items: free.map(o=>({val: String(o.i), label: `Gán vào K${o.i + 1}`, sub: o.q.X != null ? `bản vẽ ${o.q.X.toFixed(3)}, ${o.q.Y.toFixed(3)}` : "chưa chọn vị trí trên bản vẽ"})).concat([{val: "", label: "Không gán – để chọn theo tên sau"}]),
      onPick: v=>{ if(v !== "" && v != null) calAssign(+v, p); }});
  } else toast(`Đã xuất điểm ${id} – chọn theo tên ở ô K của Reference Line / 4 Point`, 3500);
}
// trang cài đặt (menu Chọn chế độ › Nội suy tâm)
function ctrPage(){
  const html = `<div class="ctrset">
    <label>Bán kính thiết kế R (mm)<input id="ctrR" type="number" inputmode="decimal" step="1" min="1" value="${CTR.R}"></label>
    <label>Dải quét ± (mm)<input id="ctrB" type="number" inputmode="decimal" step="1" min="1" value="${CTR.band}"></label>
    <label class="ctrck"><span><input id="ctrS" type="checkbox"${CTR.scan ? " checked" : ""}> Tự động quét mốc</span></label>
    <label>Tên điểm tâm tiếp theo<input id="ctrN" type="text" value="${esc(CTR.name)}" maxlength="16"></label>
    <p><b>Tự động:</b> app quét <b>toàn bộ điểm trong job</b> (kể cả nạp từ file GSI), tự tìm mọi vòng tròn lớn nhỏ (≥ 4 điểm), nội suy tâm, hiện R thiết kế (lấy từ vòng tròn bản vẽ) và Ø đo. Chạm <b>Pic chọn điểm</b> để xuất 1 tâm, <b>Xuất hết</b> để xuất tất cả, hoặc <b>Gán 2P / 4P</b> để đưa các tâm mốc (theo thứ tự bắn) vào K1…K4. Không cần nhập R.</p><p><b>Thủ công:</b> app lấy các điểm cách tâm thiết kế từ R − dải đến R + dải, đủ <b>4 điểm</b> trở lên thì nội suy tâm. Chọn tâm trước hay bắn trước đều được.</p></div>`;
  ctrDlg("Nội suy tâm", html, ()=>{ const R = +$("ctrR").value, B = +$("ctrB").value, N = $("ctrN").value.trim(); CTR.scan = $("ctrS").checked; CTR.sel = null;
    if(R > 0) CTR.R = R; if(B > 0) CTR.band = B; if(N) CTR.name = N; ctrSave(); if(CTR.on){ draw(); ctrBar(); } else ctrStart(); }, CTR.on ? "Lưu" : "Ra màn hình đo");
}
function ctrDlg(title, html, ok, okText){
  let d = $("ctrDlg");
  if(!d){ d = document.createElement("div"); d.id = "ctrDlg"; d.className = "pvtx"; d.hidden = true;
    d.innerHTML = `<div class="pvtxc" role="dialog" aria-labelledby="ctrDlgT"><b id="ctrDlgT"></b><div id="ctrDlgB"></div><div class="pvtxb"><button id="ctrDlgOk" class="pri"></button><button id="ctrDlgNo">Huỷ</button></div></div>`;
    document.body.appendChild(d); d.addEventListener("click", e=>{ if(e.target === d) d.hidden = true; }); $("ctrDlgNo").onclick = ()=>{ d.hidden = true; }; }
  $("ctrDlgT").textContent = title; $("ctrDlgB").innerHTML = html; $("ctrDlgOk").textContent = okText || "OK"; $("ctrDlgNo").hidden = false;
  $("ctrDlgOk").onclick = ()=>{ d.hidden = true; ok(); };
  d.querySelectorAll("input").forEach(i=>i.addEventListener("keydown", e=>{ e.stopPropagation(); if(e.key === "Enter") $("ctrDlgOk").click(); }));
  d.hidden = false; if(typeof dlgGuard === "function") dlgGuard(d); setTimeout(()=>{ const i = d.querySelector("input"); if(i){ i.focus(); i.select(); } }, 30);
}
// bọc draw(): vẽ thanh nội suy mỗi lần màn hình đo vẽ lại
window.addEventListener("load", ()=>{ const d0 = window.draw; if(typeof d0 !== "function" || d0.__ctr) return;
  const w = function(){ const r = d0.apply(this, arguments); try{ ctrBar(); }catch(e){} return r; }; w.__ctr = true; window.draw = w; });
cv.addEventListener("pointerup", ()=>{ cv._up = Date.now(); });
