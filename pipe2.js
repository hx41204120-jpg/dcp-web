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
function plTagPt(p){ if(!PP.on || !ppPipe(PP.uid)) return; p.pp = {u: PP.uid, k: PP.k}; setTimeout(ppBarUi, 0); }
function ppRadius(l, ch){ const s = plSegAt(l, Math.max(0, Math.min(plLen(l) - 1e-9, ch))); return s ? s.d/2000 : plMaxR(l); }

// số liệu 1 lần đo: đường Ref + từng điểm (chainage, Ø, lệch ngang, lệch đứng)
function ppCalc(l, k){
  const T = ppPts(l, k); if(T.length < 2) return {T, ok: false};
  const g = plGeom(l), sg = (l.sideDir || "R") === "R" ? -1 : 1;          // hông phải: điểm = tâm − n·R
  const loc = p=>{ const q = disp(p), ch = (q.x - l.a.x)*g.ux + (q.y - l.a.y)*g.uy, R = ppRadius(l, ch);
    const c = k === "side" ? {x: q.x - g.nx*R*sg, y: q.y - g.ny*R*sg} : {x: q.x, y: q.y};
    return {p, q, ch, R, c, zc: p.H == null ? null : (k === "top" ? p.H - R : p.H)}; };
  const A = loc(T[0]), B = loc(T[1]), dx = B.c.x - A.c.x, dy = B.c.y - A.c.y, L = Math.hypot(dx, dy) || 1e-9, ux = dx/L, uy = dy/L;
  // cao độ chuẩn: ĐỈNH → đường tâm qua 2 điểm Ref đỉnh; HÔNG → đường tâm của lần ĐỈNH nếu có, không thì qua 2 điểm Ref hông
  const top = k === "side" ? ppCalc(l, "top") : null;
  const zLine = (k === "side" && top && top.ok) ? top.zAt : (A.zc != null && B.zc != null ? ch=>A.zc + (B.zc - A.zc)*(ch - A.ch)/((B.ch - A.ch) || 1e-9) : null);
  // điểm sát mối nối 2 đoạn khác Ø (≤ 100 mm): thử R của cả 2 đoạn, lấy R cho lệch nhỏ hơn
  const evalR = (o, R)=>{ const q = o.q, c = k === "side" ? {x: q.x - g.nx*R*sg, y: q.y - g.ny*R*sg} : {x: q.x, y: q.y}, zc = o.p.H == null ? null : (k === "top" ? o.p.H - R : o.p.H);
    const vx = c.x - A.c.x, vy = c.y - A.c.y, t = vx*ux + vy*uy, e = -vx*uy + vy*ux, vert = zLine && zc != null ? zc - zLine(o.ch) : null; return {R, c, zc, t, lat: e, vert}; };
  const rows = T.map((p, i)=>{ const o = loc(p), Rs = [...new Set([ppRadius(l, o.ch - 0.1), o.R, ppRadius(l, o.ch + 0.1)])];
    const cand = Rs.map(R=>evalR(o, R)), m = v=>Math.abs((k === "top" ? v.vert : v.lat) || 0), best = i < 2 ? evalR(o, o.R) : cand.reduce((x, y)=>m(y) < m(x) ? y : x);
    return Object.assign(o, best, {i, ref: i < 2}); });
  rows.sort((a, b)=>a.ch - b.ch);
  const tol = ppTol(l), Lp = plLen(l), lim = Math.min(tol.abs, tol.rate*Lp);
  const key = k === "top" ? "vert" : "lat";
  rows.forEach((r, j)=>{ const v = r[key], pv = j ? rows[j-1][key] : null; r.adj = v != null && pv != null ? v - pv : null;
    r.bad = (v != null && Math.abs(v)*1000 > lim + 1e-9) || (r.adj != null && Math.abs(r.adj)*1000 > tol.adj + 1e-9); });
  return {T, ok: true, A, B, ux, uy, nx: -uy, ny: ux, rows, zAt: zLine, lim, tol, key, Lp};
}
// độ lệch hiển thị trên màn hình cho điểm thuộc lần đo đỉnh / hông
function ppDev(p){
  const l = ppPipe(p.pp.u); if(!l) return null;
  const C = ppCalc(l, p.pp.k), nm = `ống ${PP_NAME[p.pp.k]}`;
  if(!C.ok){ const q = disp(p); return {type: nm + " · Ref 1", tx: q.x, ty: q.y, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null, dx: 0, dy: 0, d: 0, dh: null, ok: true, k: "Ref"}; }
  const r = C.rows.find(o=>o.p === p); if(!r) return null;
  const tx = C.A.c.x + C.ux*r.t, ty = C.A.c.y + C.uy*r.t;
  const dev = {type: nm + (r.ref ? " · Ref " + (r.i + 1) : ""), tx, ty, cx: r.c.x, cy: r.c.y, qx: r.q.x, qy: r.q.y, shift: 0, mem: null,
    dx: C.nx*r.lat, dy: C.ny*r.lat, d: Math.abs(r.lat), dh: r.vert, pp: {ch: r.ch, R: r.R, adj: r.adj, k: p.pp.k}};
  if(Math.abs(C.ux) > 0.985) dev.na = "x"; else if(Math.abs(C.uy) > 0.985) dev.na = "y";
  const over = v=>v != null && Math.abs(v)*1000 > C.lim + 1e-9;
  dev.ox = dev.na !== "x" && over(dev.dx); dev.oy = dev.na !== "y" && over(dev.dy); dev.oz = over(dev.dh); dev.ok = !r.bad && !dev.ox && !dev.oy && !dev.oz;
  return dev;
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
    <span>${n < 2 ? `bắn Ref ${n + 1}/2 (${n ? "cuối" : "đầu"} ống)` : `${n} điểm · ${bad ? `<i class="pw">${bad} vượt</i>` : "đạt"} · dung sai ${C.lim.toFixed(1)} mm`}</span>
    <button type="button" id="ppSw">${PP.k === "top" ? "② HÔNG" : "① ĐỈNH"}</button><button type="button" id="ppSim" title="Giả lập bắn đường này (thử khi chưa có máy)">Giả lập</button><button type="button" id="ppEnd">Dừng</button>`;
  B.hidden = false; document.body.classList.add("pp-on");
  $("ppSw").onclick = ()=>{ PP.k = PP.k === "top" ? "side" : "top"; ppSaveState(); ppBarUi(); };
  $("ppEnd").onclick = ppStop; $("ppSim").onclick = ppSim;
}
// giả lập: 2 điểm Ref ở 2 đầu, rồi 1 điểm / 1 m dọc ống trên đường đỉnh hoặc hông
function ppSim(){
  const l = ppPipe(PP.uid); if(!l || typeof simRunAll !== "function") return;
  const g = plGeom(l), L = plLen(l), sg = (l.sideDir || "R") === "R" ? -1 : 1, h0 = typeof designH === "function" ? designH() : 0;
  const pt = ch=>{ const R = ppRadius(l, ch), x = l.a.x + g.ux*ch, y = l.a.y + g.uy*ch, zc = plHasZ(l) ? plZabs(l, ch) : h0;
    return PP.k === "top" ? {x, y, h: zc + R} : {x: x + g.nx*R*sg, y: y + g.ny*R*sg, h: zc}; };
  const chs = [0.15, L - 0.15]; for(let c = 1; c < L - 0.5; c += 1) chs.push(c);
  const list = chs.map((c, i)=>Object.assign(pt(c), {dev: i < 2 ? {dx: 0, dy: 0, dh: 0} : undefined}));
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
  s += `<text x="10" y="6" font-size="3.2" fill="#0f4c5c">${k === "top" ? "Lệch ĐỨNG của tâm ống (mm) theo chainage" : "Lệch NGANG của tâm ống (mm) theo chainage"}</text></svg>`;
  return s;
}
function ppReportPages(head, start, total){
  let html = "", pg = start;
  ppReportList().forEach(o=>{
    const {l, k, C} = o, per = 26, n = Math.max(1, Math.ceil(C.rows.length/per)), f = v=>v == null ? "" : (v*1000 >= 0 ? "+" : "") + (v*1000).toFixed(1), z = v=>v == null ? "" : v.toFixed(3);
    const bad = C.rows.filter(r=>r.bad).length, mx = Math.max(0, ...C.rows.map(r=>r[C.key] == null ? 0 : Math.abs(r[C.key])*1000));
    for(let i = 0; i < n; i++){
      const trs = C.rows.slice(i*per, (i + 1)*per).map(r=>`<tr${r.bad ? ' class="bad"' : ""}><td class="l">${esc(r.p.id)}${r.ref ? " (Ref " + (r.i + 1) + ")" : ""}</td><td>${Math.round(r.ch*1000)}</td><td>${Math.round(r.R*2000)}</td>`
        + (k === "top" ? `<td>${z(r.p.H)}</td><td>${z(r.zc)}</td><td><b>${f(r.vert)}</b></td><td>${f(r.lat)}</td>` : `<td>${f(r.lat + 0)}</td><td>${z(r.p.H)}</td><td>${f(r.vert)}</td>`)
        + `<td>${f(r.adj)}</td><td class="${r.bad ? "bad" : "ok"}">${r.bad ? "Vượt" : "Đạt"}</td></tr>`).join("");
      const th = k === "top" ? "<th>Điểm</th><th>Chainage (mm)</th><th>Ø (mm)</th><th>Cao độ đỉnh (m)</th><th>Cao độ tâm (m)</th><th>Lệch đứng (mm)</th><th>Lệch ngang (mm)</th><th>Lệch kề (mm)</th><th>KQ</th>"
        : "<th>Điểm</th><th>Chainage (mm)</th><th>Ø (mm)</th><th>Lệch ngang tâm (mm)</th><th>Cao độ hông (m)</th><th>Hông − tâm (mm)</th><th>Lệch kề (mm)</th><th>KQ</th>";
      html += `<section class="page">${head(pg, total)}<h2>${esc(l.name)} – Độ thẳng ống · ${k === "top" ? "đường ĐỈNH (lệch đứng, cao độ tâm = đỉnh − R)" : "đường HÔNG " + ((l.sideDir || "R") === "R" ? "phải" : "trái") + " (lệch ngang, tâm = hông ∓ R)"}${n > 1 ? ` (${i + 1}/${n})` : ""}</h2>
        ${i === 0 ? `<div style="font-size:9pt;margin:0 0 2mm">Ref line: ${esc(C.A.p.id)} → ${esc(C.B.p.id)} · chiều dài ống ${Math.round(C.Lp*1000)} mm · dung sai ±${C.tol.abs} mm, ${C.tol.rate} mm/m (→ ${C.lim.toFixed(1)} mm), lệch kề ≤ ${C.tol.adj} mm · lớn nhất <b>${mx.toFixed(1)} mm</b> · <b style="color:${bad ? "#c0261e" : "#1d7f3f"}">${bad ? bad + " điểm vượt – KHÔNG ĐẠT" : "ĐẠT"}</b></div>${ppChartSVG(o)}` : ""}
        <table style="margin-top:3mm"><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table></section>`;
      pg++;
    }
  });
  return html;
}
setTimeout(ppBarUi, 500);
