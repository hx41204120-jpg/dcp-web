/* ---------- Độ thẳng ống: bắn 2 lần Reference Line (đỉnh + hông) ----------
   Vẽ ống xong (Bản vẽ › Vẽ ống) → bảng sửa ống › ① Đo đường ĐỈNH / ② Đo đường HÔNG.
   Mỗi lần đo: 2 điểm bắn đầu tiên = Ref line (đầu – cuối), các điểm sau 1–2 m/điểm.
   - ĐỈNH: cao độ tâm = cao độ đỉnh − R của đoạn chứa điểm (tự trừ theo Ø từng đoạn) → độ thẳng đứng (ΔZ) so đường tâm qua 2 điểm Ref;
           lệch ngang = khoảng cách tới đường Ref trên mặt bằng.
   - HÔNG: tâm = điểm hông dời vào trong R (theo phía bắn Trái / Phải) → độ thẳng ngang so đường tâm qua 2 điểm Ref;
           cao độ hông so cao độ tâm của lần ĐỈNH (chưa có lần đỉnh → so đường nối 2 điểm Ref hông).
   - Dung sai: tuyệt đối ±mm, theo mm/m × chiều dài ống, lệch 2 điểm liền kề. Báo cáo có trang ĐỈNH và trang HÔNG. */
const PP = { on: false, uid: null, k: "top" };
try{ Object.assign(PP, JSON.parse(localStorage.getItem("ts16_pp") || "{}")); }catch(e){}
function ppSaveState(){ try{ localStorage.setItem("ts16_pp", JSON.stringify(PP)); }catch(e){} }
function ppUid(l){ if(!l.uid){ l.uid = "o" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); try{ localStorage.setItem("ts16_pl", JSON.stringify({list: PLN.list})); }catch(e){} } return l.uid; }
function ppPipe(uid){ return typeof PLN !== "undefined" ? PLN.list.find(l=>l.kind === "pipe" && l.uid === uid) : null; }
function ppTol(l){ const t = l.tol || {}; return {abs: +t.abs > 0 ? +t.abs : 3, rate: +t.rate > 0 ? +t.rate : 1, adj: +t.adj > 0 ? +t.adj : 2}; }
const PP_NAME = {top: "ĐỈNH", side: "HÔNG"};
function ppPts(l, k){ return pts.filter(q=>q.pp && q.pp.u === l.uid && q.pp.k === k); }
// gắn điểm vừa đo vào lần đo đang bật (gọi trước khi thêm điểm vào danh sách)
function plTagPt(p){ if(!PP.on || !ppPipe(PP.uid)){ if(typeof PLN !== "undefined" && PLN.list.some(l=>l.kind === "pipe")) DEVVER++; return; } p.pp = {u: PP.uid, k: PP.k}; DEVVER++; setTimeout(ppBarUi, 0); }
function ppRadius(l, ch){ const s = plSegAt(l, Math.max(0, Math.min(plLen(l) - 1e-9, ch))); return s ? s.d/2000 : plMaxR(l); }

// 1.52.0: TỰ NHẬN DIỆN điểm ĐỈNH / HÔNG cho mọi điểm bắn sát ống (không cần bật lần đo):
//   điểm cách tâm (mặt bằng) < R/2 → ĐỈNH; còn lại (≈ ±R) → HÔNG. (Bật ① ĐỈNH / ② HÔNG trên thanh ống = gán cứng.)
//   ĐỈNH → lệch NGANG (Y) so đường tham chiếu nối 2 điểm đỉnh XA NHẤT (đầu – cuối ống);
//   HÔNG → lệch CAO ĐỘ (Z) so đường cao độ nối 2 điểm hông xa nhất. Không dùng R / Ø → ống đổi cỡ vẫn tính chung 1 đường.
//   K1, K2 (Reference Line) chỉ để định hướng hệ toạ độ, không phải đường tham chiếu độ lệch.
const PPC = {ver: -1, n: -1, m: new Map()};
function ppCache(){ if(PPC.ver !== DEVVER || PPC.n !== pts.length){ PPC.ver = DEVVER; PPC.n = pts.length; PPC.m.clear(); } return PPC.m; }
function ppKPts(){ return new Set((CAL.pairs || []).map(k=>k.pid).filter(v=>v != null)); }
function ppLoc(l, p){ const g = plGeom(l), q = disp(p), vx = q.x - l.a.x, vy = q.y - l.a.y, ch = vx*g.ux + vy*g.uy, e = vx*g.nx + vy*g.ny; return {p, q, ch, e, R: ppRadius(l, ch)}; }
// ống mà điểm thuộc về (tự nhận) – null nếu không sát ống nào
function ppOwner(p){
  if(typeof PLN === "undefined" || p.ctrOf || p._ctrIn) return null;
  if(p.pp){ const l = ppPipe(p.pp.u); if(l) return l; }
  let best = null;
  PLN.list.forEach(l=>{ if(l.kind !== "pipe" || l.auto === false) return; const o = ppLoc(l, p), L = plLen(l);
    if(o.ch < -0.3 || o.ch > L + 0.3 || Math.abs(o.e) > o.R + 0.15) return; const sc = Math.min(Math.abs(o.e), Math.abs(Math.abs(o.e) - o.R)); if(!best || sc < best.sc) best = {l, sc}; });
  return best ? best.l : null;
}
function ppMembers(l){
  const C = ppCache(), key = "m" + ppUid(l); if(C.has(key)) return C.get(key);
  const out = {top: [], side: []}, kp = ppKPts();
  pts.forEach(p=>{ if(kp.has(p.id) || p.ctrOf || p._ctrIn) return; if(ppOwner(p) !== l) return; const o = ppLoc(l, p);
    const k = p.pp && p.pp.u === l.uid ? p.pp.k : (Math.abs(o.e) < o.R*0.5 ? "top" : "side"); o.k = k; out[k].push(o); });
  C.set(key, out); return out;
}
function ppCalc(l, k){
  const C0 = ppCache(), key = ppUid(l) + k; if(C0.has(key)) return C0.get(key);
  const T = ppMembers(l)[k].slice().sort((a, b)=>a.ch - b.ch);
  let res;
  if(T.length < 2) res = {T: T.map(o=>o.p), ok: false};
  else {
    const g = plGeom(l), A = T[0], B = T[T.length - 1];          // 2 điểm XA NHẤT dọc ống = đường tham chiếu
    let ux = B.q.x - A.q.x, uy = B.q.y - A.q.y; const Lr = Math.hypot(ux, uy) || 1e-9; ux /= Lr; uy /= Lr;
    let nx = -uy, ny = ux; if(nx*g.nx + ny*g.ny < 0){ nx = -nx; ny = -ny; }
    const zAt = A.p.H != null && B.p.H != null ? ch=>A.p.H + (B.p.H - A.p.H)*(ch - A.ch)/((B.ch - A.ch) || 1e-9) : null;
    const rows = T.map((o, i)=>{ const vx = o.q.x - A.q.x, vy = o.q.y - A.q.y, t = vx*ux + vy*uy;
      const lat = k === "top" ? vx*nx + vy*ny : null, zc = k === "side" && zAt ? zAt(o.ch) : null, vert = k === "side" && zc != null && o.p.H != null ? o.p.H - zc : null;
      return Object.assign(o, {i, t, lat, vert, zc, ref: o === A || o === B, end: o === A ? "đầu" : o === B ? "cuối" : ""}); });
    const tol = ppTol(l), Lp = plLen(l), lim = Math.min(tol.abs, tol.rate*Lp), kk = k === "top" ? "lat" : "vert";
    rows.forEach((r, j)=>{ const v = r[kk], pv = j ? rows[j-1][kk] : null; r.adj = v != null && pv != null ? v - pv : null;
      r.bad = (v != null && Math.abs(v)*1000 > lim + 1e-9) || (r.adj != null && Math.abs(r.adj)*1000 > tol.adj + 1e-9); });
    res = {T: T.map(o=>o.p), ok: true, A, B, ux, uy, nx, ny, rows, zAt, lim, tol, key: kk, Lp};
  }
  C0.set(key, res); return res;
}
// độ lệch hiển thị: ĐỈNH → chỉ ΔY (ngang ống); HÔNG → chỉ ΔZ (cao độ)
function ppDev(p){
  const l = ppOwner(p); if(!l) return null;
  const M = ppMembers(l), k = M.top.some(o=>o.p === p) ? "top" : M.side.some(o=>o.p === p) ? "side" : null; if(!k) return null;
  const C = ppCalc(l, k), nm = `ống ${PP_NAME[k]}`, q = disp(p), g = plGeom(l);
  const alongNa = Math.abs(g.ux) > 0.985 ? "x" : Math.abs(g.uy) > 0.985 ? "y" : null;
  if(!C.ok){ return {type: nm + " · tham chiếu (cần 2 điểm " + PP_NAME[k].toLowerCase() + " đầu – cuối)", tx: q.x, ty: q.y, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null, dx: 0, dy: 0, d: 0, dh: null, ok: true, k: "Ref", na: k === "side" ? "xy" : alongNa}; }
  const r = C.rows.find(o=>o.p === p); if(!r) return null;
  const tag = r.ref ? ` · tham chiếu ${r.end}` : "";
  let dev;
  if(k === "top"){ const tx = C.A.q.x + C.ux*r.t, ty = C.A.q.y + C.uy*r.t;
    dev = {type: nm + " · lệch ngang (Y)" + tag, tx, ty, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null, dx: C.nx*r.lat, dy: C.ny*r.lat, d: Math.abs(r.lat), dh: null, na: alongNa}; }
  else dev = {type: nm + " · cao độ (Z)" + tag, tx: q.x, ty: q.y, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null, dx: 0, dy: 0, d: 0, dh: r.vert, na: "xy"};
  dev.pp = {ch: r.ch, R: r.R, adj: r.adj, k};
  const over = v=>v != null && Math.abs(v)*1000 > C.lim + 1e-9;
  dev.ox = k === "top" && !/x/.test(dev.na || "") && over(dev.dx); dev.oy = k === "top" && !/y/.test(dev.na || "") && over(dev.dy); dev.oz = k === "side" && over(dev.dh);
  dev.ok = !r.bad && !dev.ox && !dev.oy && !dev.oz;
  return dev;
}
// cao độ thiết kế cho giả lập khi chọn trên ống: trên đường tâm → đỉnh (tâm + R); trên đường hông ±R → tâm
function ppSimH(x, y){
  if(typeof PLN === "undefined") return null; let best = null;
  PLN.list.forEach(l=>{ if(l.kind !== "pipe") return; const g = plGeom(l), L = plLen(l), vx = x - l.a.x, vy = y - l.a.y, ch = vx*g.ux + vy*g.uy, e = vx*g.nx + vy*g.ny;
    if(ch < -0.05 || ch > L + 0.05) return; const R = ppRadius(l, ch), zc = plHasZ(l) ? plZabs(l, ch) : (typeof designH === "function" ? designH() : 0);
    [[0, "top", zc + R], [R, "side", zc], [-R, "side", zc]].forEach(([o, k, h])=>{ const d = Math.abs(e - o); if(d < 0.03 && (!best || d < best.d)) best = {d, k, h, l}; }); });
  return best;
}
// đặt K1→K2 (Reference Line 2 điểm) ở chế độ ống: hệ UCS trục X theo K1→K2, ống xoay theo (giữ nguyên vị trí ống so với K1, K2)
function ppOrient(ready){
  if(typeof PLN === "undefined" || ready.length !== 2 || CAL.n !== 2) return false;
  const P = PLN.list.filter(l=>l.kind === "pipe" && l.orient !== false); if(!P.length) return false;
  const k1 = ready[0], k2 = ready[1]; if(k1 !== CAL.pairs[0]) return false;
  const dX = k2.X - k1.X, dY = k2.Y - k1.Y, Ld = Math.hypot(dX, dY), Lm = Math.hypot(k2.E - k1.E, k2.N - k1.N); if(Ld < 0.05 || Lm < 0.05) return false;
  const th = -Math.atan2(dY, dX), c = Math.cos(th), s = Math.sin(th);
  if(Math.abs(th) > 1e-7){
    const rot = pt=>{ const vx = pt.x - k1.X, vy = pt.y - k1.Y; pt.x = k1.X + vx*c - vy*s; pt.y = k1.Y + vx*s + vy*c; };
    // chỉ xoay ống sát đường K1–K2 (≤ 2 m)
    P.forEach(l=>{ const vx = l.a.x - k1.X, vy = l.a.y - k1.Y, e = Math.abs((vx*dY - vy*dX)/Ld); if(e > 2 + plMaxR(l)) return; rot(l.a); rot(l.b); });
    try{ localStorage.setItem("ts16_pl", JSON.stringify({list: PLN.list})); }catch(e){}
  }
  k2.X = k1.X + (CAL.keepScale ? Lm : Ld); k2.Y = k1.Y;            // K2 trên trục X của K1
  return true;
}

// ---- bật / tắt lần đo, thanh trạng thái ----
function ppStart(li, k){
  const l = PLN.list[li]; if(!l || l.kind !== "pipe") return;
  PP.on = true; PP.uid = ppUid(l); PP.k = k; ppSaveState();
  if($("ctrDlg")) $("ctrDlg").hidden = true;
  ppBarUi(); DEVVER++; draw();
  toast(`${l.name} · ${k === "top" ? "① ĐỈNH" : "② HÔNG"}: 2 điểm đầu = Ref line (đầu – cuối), sau đó bắn các điểm giữa 1–2 m/điểm`, 4000);
}
function ppStop(){ PP.on = false; ppSaveState(); ppBarUi(); }
function ppBarUi(){
  let B = $("ppBar"); const l = PP.on ? ppPipe(PP.uid) : null;
  if(!l){ if(B) B.hidden = true; document.body.classList.remove("pp-on"); return; }
  if(!B){ B = document.createElement("div"); B.id = "ppBar"; B.className = "flbar ctrbar ppbar"; document.body.appendChild(B); }
  const n = ppPts(l, PP.k).length, C = ppCalc(l, PP.k), bad = C.ok ? C.rows.filter(r=>r.bad).length : 0;
  B.innerHTML = `<b>${esc(l.name)} · ${PP.k === "top" ? "① ĐỈNH" : "② HÔNG " + ((l.sideDir || "R") === "R" ? "phải" : "trái")}</b>
    <span>${n < 2 ? `cần ${2 - n} điểm nữa (2 điểm xa nhất đầu – cuối = tham chiếu)` : `${n} điểm · ${bad ? `<i class="pw">${bad} vượt</i>` : "đạt"} · dung sai ${C.lim.toFixed(1)} mm`}</span>
    <button type="button" id="ppSw">${PP.k === "top" ? "② HÔNG" : "① ĐỈNH"}</button><button type="button" id="ppSim" title="Giả lập bắn đường này (thử khi chưa có máy)">Giả lập</button><button type="button" id="ppEnd">Dừng</button>`;
  B.hidden = false; document.body.classList.add("pp-on");
  $("ppSw").onclick = ()=>{ PP.k = PP.k === "top" ? "side" : "top"; ppSaveState(); ppBarUi(); };
  $("ppEnd").onclick = ppStop; $("ppSim").onclick = ppSim;
}
// giả lập: 1 điểm / 1 m dọc ống trên đường đỉnh hoặc hông (điểm đầu – cuối sát 2 đầu ống làm tham chiếu)
function ppSim(){
  const l = ppPipe(PP.uid); if(!l || typeof simRunAll !== "function") return;
  const g = plGeom(l), L = plLen(l), sg = (l.sideDir || "R") === "R" ? -1 : 1, h0 = typeof designH === "function" ? designH() : 0;
  const pt = ch=>{ const R = ppRadius(l, ch), x = l.a.x + g.ux*ch, y = l.a.y + g.uy*ch, zc = plHasZ(l) ? plZabs(l, ch) : h0;
    return PP.k === "top" ? {x, y, h: zc + R} : {x: x + g.nx*R*sg, y: y + g.ny*R*sg, h: zc}; };
  const chs = [0.15]; for(let c = 1; c < L - 0.5; c += 1) chs.push(c); chs.push(L - 0.15);
  const list = chs.map((c, i)=>Object.assign(pt(c), {dev: i === 0 || i === chs.length - 1 ? {dx: 0, dy: 0, dh: 0} : undefined}));
  simRunAll(list, `Giả lập ${l.name} ${PP_NAME[PP.k]}`);
}

// ---- báo cáo: trang ĐỈNH và trang HÔNG cho mỗi ống có ≥ 2 điểm ----
function ppReportList(){ const out = []; if(typeof PLN === "undefined") return out;
  PLN.list.forEach(l=>{ if(l.kind !== "pipe" || !l.uid) return; ["top", "side"].forEach(k=>{ const C = ppCalc(l, k); if(C.ok) out.push({l, k, C}); }); });
  return out; }
function ppReportPageCount(){ return ppReportList().reduce((n, o)=>n + Math.max(1, Math.ceil(o.C.rows.length/26)), 0); }
function ppChartSVG(o){
  const {C, k} = o, rows = C.rows.filter(r=>r[C.key] != null), W = 390, H = 70, L = Math.max(C.Lp, ...rows.map(r=>r.ch), 0.1);
  const vmax = Math.max(C.lim*1.6, ...rows.map(r=>Math.abs(r[C.key])*1000), 1);
  const X = ch=>10 + ch/L*(W - 20), Y = v=>H/2 - v/vmax*(H/2 - 6);
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:400mm;height:72mm"><rect x="0" y="0" width="${W}" height="${H}" fill="#fbfcfd" stroke="#c3ccd4" stroke-width=".3"/>`;
  s += `<rect x="10" y="${Y(C.lim)}" width="${W - 20}" height="${Y(-C.lim) - Y(C.lim)}" fill="#e7f5ec"/>`;
  s += `<path d="M10 ${H/2}H${W - 10}" stroke="#d81b1b" stroke-width=".4" stroke-dasharray="3 .8 .8 .8"/>`;
  [C.lim, -C.lim].forEach(v=>{ s += `<path d="M10 ${Y(v)}H${W - 10}" stroke="#1d7f3f" stroke-width=".25" stroke-dasharray="1.5 1"/><text x="${W - 9}" y="${Y(v) + 1}" font-size="3" fill="#1d7f3f">${v > 0 ? "+" : ""}${v.toFixed(1)}</text>`; });
  plSegs(o.l).forEach(sg=>{ s += `<path d="M${X(sg.c1)} 4V${H - 4}" stroke="#9aa4ae" stroke-width=".2" stroke-dasharray="1 1"/><text x="${(X(sg.c0) + X(sg.c1))/2}" y="${H - 2}" font-size="3" text-anchor="middle" fill="#6b7782">Ø${sg.d}</text>`; });
  s += `<path d="${rows.map((r, i)=>(i ? "L" : "M") + X(r.ch).toFixed(1) + " " + Y(r[C.key]*1000).toFixed(1)).join("")}" fill="none" stroke="#1d6fd1" stroke-width=".6"/>`;
  rows.forEach(r=>{ const v = r[C.key]*1000; s += `<circle cx="${X(r.ch).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="1.2" fill="${r.bad ? "#c0261e" : "#1d6fd1"}"/><text x="${X(r.ch).toFixed(1)}" y="${(Y(v) - 2.2).toFixed(1)}" font-size="2.8" text-anchor="middle" fill="${r.bad ? "#c0261e" : "#1d4f8a"}">${v > 0 ? "+" : ""}${v.toFixed(1)}</text>`; });
  s += `<text x="10" y="6" font-size="3.2" fill="#0f4c5c">${k === "top" ? "Lệch NGANG Y – đường đỉnh (mm) theo chainage" : "Lệch CAO ĐỘ Z – đường hông (mm) theo chainage"}</text></svg>`;
  return s;
}
function ppReportPages(head, start, total){
  let html = "", pg = start;
  ppReportList().forEach(o=>{
    const {l, k, C} = o, per = 26, n = Math.max(1, Math.ceil(C.rows.length/per)), f = v=>v == null ? "" : (v*1000 >= 0 ? "+" : "") + (v*1000).toFixed(1), z = v=>v == null ? "" : v.toFixed(3);
    const bad = C.rows.filter(r=>r.bad).length, mx = Math.max(0, ...C.rows.map(r=>r[C.key] == null ? 0 : Math.abs(r[C.key])*1000));
    for(let i = 0; i < n; i++){
      const trs = C.rows.slice(i*per, (i + 1)*per).map(r=>`<tr${r.bad ? ' class="bad"' : ""}><td class="l">${esc(r.p.id)}${r.ref ? " (TC " + r.end + ")" : ""}</td><td>${Math.round(r.ch*1000)}</td><td>${Math.round(r.R*2000)}</td>`
        + (k === "top" ? `<td>${z(r.q.x)}</td><td>${z(r.q.y)}</td><td><b>${f(r.lat)}</b></td>` : `<td>${z(r.p.H)}</td><td>${z(r.zc)}</td><td><b>${f(r.vert)}</b></td>`)
        + `<td>${f(r.adj)}</td><td class="${r.bad ? "bad" : "ok"}">${r.bad ? "Vượt" : "Đạt"}</td></tr>`).join("");
      const th = k === "top" ? "<th>Điểm</th><th>Chainage (mm)</th><th>Ø (mm)</th><th>X (m)</th><th>Y (m)</th><th>Lệch ngang Y (mm)</th><th>Lệch kề (mm)</th><th>KQ</th>"
        : "<th>Điểm</th><th>Chainage (mm)</th><th>Ø (mm)</th><th>Cao độ hông (m)</th><th>Cao độ tham chiếu (m)</th><th>Lệch cao độ Z (mm)</th><th>Lệch kề (mm)</th><th>KQ</th>";
      html += `<section class="page">${head(pg, total)}<h2>${esc(l.name)} – Độ thẳng ống · ${k === "top" ? "đường ĐỈNH – lệch ngang (Y)" : "đường HÔNG – lệch cao độ (Z)"}${n > 1 ? ` (${i + 1}/${n})` : ""}</h2>
        ${i === 0 ? `<div style="font-size:9pt;margin:0 0 2mm">Đường tham chiếu: ${esc(C.A.p.id)} (đầu) → ${esc(C.B.p.id)} (cuối) · chiều dài ống ${Math.round(C.Lp*1000)} mm · dung sai ±${C.tol.abs} mm, ${C.tol.rate} mm/m (→ ${C.lim.toFixed(1)} mm), lệch kề ≤ ${C.tol.adj} mm · lớn nhất <b>${mx.toFixed(1)} mm</b> · <b style="color:${bad ? "#c0261e" : "#1d7f3f"}">${bad ? bad + " điểm vượt – KHÔNG ĐẠT" : "ĐẠT"}</b></div>${ppChartSVG(o)}` : ""}
        <table style="margin-top:3mm"><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table></section>`;
      pg++;
    }
  });
  return html;
}
setTimeout(ppBarUi, 500);
