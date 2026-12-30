/* ---------- Độ thẳng cột – kiểu máy kinh vĩ (1.54.0) ----------
   Bắn tâm hông cột ở nhiều cao độ (chân → đỉnh). Mỗi trạm máy cho 1 phương: lệch NGANG (trái / phải) so mặt phẳng đứng
   qua máy và điểm chân cột – như chiếu đứng bằng máy kinh vĩ. Không cần Ø: đổi cỡ ống chỉ dời điểm theo hướng ngắm.
   Muốn đủ 2 phương: bắn thêm từ trạm thứ 2 lệch ~90°. Dung sai: H/1000 (mm/m) và tối đa (mm). */
const COLV = {on: false, name: "C1", tol: {rate: 1, max: 10}};
try{ const o = JSON.parse(localStorage.getItem("ts16_colv") || "null"); if(o){ Object.assign(COLV, o); COLV.tol = Object.assign({rate: 1, max: 10}, o.tol || {}); } }catch(e){}
function colSave(){ try{ localStorage.setItem("ts16_colv", JSON.stringify(COLV)); }catch(e){} }
// gán điểm vừa bắn vào cột đang đo (gọi trước khi điểm vào danh sách)
function colTag(p){ if(!COLV.on) return false; p.col = {n: COLV.name, s: [+$("stE").value || 0, +$("stN").value || 0]}; if(typeof DEVVER !== "undefined") DEVVER++; setTimeout(colBarUi, 0); return true; }
// toạ độ trạm máy (hệ máy) lúc bắn điểm: có số đo cực thì suy ngược, không thì lấy trạm đang đặt
function colStation(p){
  if(p.pol && p.pol.sd != null && p.pol.hz != null){ const hd = p.pol.sd*Math.sin(p.pol.v != null ? p.pol.v : Math.PI/2); return [p.E - hd*Math.sin(p.pol.hz), p.N - hd*Math.cos(p.pol.hz)]; }
  return p.col && p.col.s ? p.col.s : [0, 0];
}
const COLC = {ver: -1, n: -1, g: null};
// nhóm theo cột + trạm (mỗi trạm 1 phương); chân cột = điểm thấp nhất của nhóm
function colGroups(){
  if(COLC.ver === DEVVER && COLC.n === pts.length && COLC.g) return COLC.g;
  const G = new Map(), st = [];
  pts.forEach(p=>{ if(!p.col || p.E == null || p.H == null) return; const S = colStation(p);
    let si = st.findIndex(s=>Math.hypot(s[0] - S[0], s[1] - S[1]) < 0.05); if(si < 0){ st.push(S); si = st.length - 1; }
    const key = p.col.n + "|" + si; if(!G.has(key)) G.set(key, {n: p.col.n, si, S: st[si], P: []}); G.get(key).P.push(p); });
  const out = [];
  G.forEach(g=>{
    const B = g.P.reduce((a, b)=>b.H < a.H ? b : a), ux0 = B.E - g.S[0], uy0 = B.N - g.S[1], L = Math.hypot(ux0, uy0) || 1, ux = ux0/L, uy = uy0/L, rx = uy, ry = -ux;   // phải = quay -90°
    const eB = (B.E - g.S[0])*rx + (B.N - g.S[1])*ry, t = COLV.tol;
    g.B = B; g.dist = L; g.rx = rx; g.ry = ry;
    g.rows = g.P.slice().sort((a, b)=>a.H - b.H).map(p=>{ const e = (p.E - g.S[0])*rx + (p.N - g.S[1])*ry - eB, h = p.H - B.H, allow = Math.min(t.max, t.rate*Math.max(0, h));
      return {p, h, e, allow, base: p === B, bad: p !== B && Math.abs(e)*1000 > allow + 1e-6}; });
    g.no = out.filter(o=>o.n === g.n).length + 1;          // trạm thứ mấy của cột này
    out.push(g); });
  COLC.ver = DEVVER; COLC.n = pts.length; COLC.g = out; return out;
}
function colDev(p){
  if(!p.col) return null; const g = colGroups().find(o=>o.P.includes(p)); if(!g) return null; const r = g.rows.find(o=>o.p === p); if(!r) return null;
  // vectơ "phải" sang hệ bản vẽ
  const q = disp(p), q2 = disp({E: p.E + g.rx, N: p.N + g.ry, H: p.H}); let dx = q2.x - q.x, dy = q2.y - q.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  // như máy kinh vĩ: chỉ 1 số lệch ngang (trái / phải) – không tách ΔX / ΔY; hướng ngắm trùng trục bản vẽ thì hiện mũi tên theo trục đó
  const na = Math.abs(dx) > 0.985 ? "y" : Math.abs(dy) > 0.985 ? "x" : "xy";
  const dev = {type: `cột ${g.n} · trạm ${g.no} · ${r.base ? "chân cột (mốc)" : `h ${r.h.toFixed(3)} m · lệch ${r.e >= 0 ? "phải" : "trái"} ${(Math.abs(r.e)*1000).toFixed(1)} mm (cho phép ±${r.allow.toFixed(1)})`}`, tx: q.x - dx*r.e, ty: q.y - dy*r.e, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null,
    dx: dx*r.e, dy: dy*r.e, d: Math.abs(r.e), dh: null, na, col: {h: r.h, e: r.e, allow: r.allow}};
  dev.ox = r.bad && !/x/.test(na); dev.oy = r.bad && !/y/.test(na); dev.ok = !r.bad; return dev;
}
// ---- thanh chế độ ----
function colStart(){
  if(typeof PP !== "undefined" && PP.on && typeof ppStop === "function") ppStop();
  const used = [...new Set(pts.filter(p=>p.col).map(p=>p.col.n))]; let k = used.length + 1; while(used.includes("C" + k)) k++;
  ctrDlg("Độ thẳng cột", `<div class="plset"><div class="plrow"><label>Tên cột<input id="cvN" type="text" maxlength="16" value="${esc(COLV.on ? COLV.name : "C" + k)}"></label><label>Dung sai (mm/m)<input id="cvR" type="number" step="0.1" value="${COLV.tol.rate}"></label><label>Tối đa (mm)<input id="cvM" type="number" step="0.5" value="${COLV.tol.max}"></label></div>
    <div class="plinf">Như máy kinh vĩ: bắn <b>tâm hông cột</b> từ chân lên đỉnh. App tính lệch <b>ngang (trái / phải)</b> của từng điểm so với điểm thấp nhất (chân cột) theo hướng nhìn từ máy – không cần Ø, cột đổi cỡ ống vẫn đúng. Muốn đủ 2 phương: chuyển máy sang trạm lệch ~90° rồi bắn tiếp cùng tên cột. Dung sai mặc định H/1000 (1 mm/m), tối đa 10 mm.</div>${used.length ? `<div class="plinf">Cột đã đo: ${used.map(esc).join(", ")}</div>` : ""}</div>`,
    ()=>{ COLV.name = $("cvN").value.trim() || "C" + k; COLV.tol = {rate: +$("cvR").value || 1, max: +$("cvM").value || 10}; COLV.on = true; colSave(); DEVVER++;
      if(typeof goMeas === "function") try{ goMeas(); }catch(e){} colBarUi(); draw(); toast(`Độ thẳng cột ${COLV.name}: bắn tâm hông từ chân lên đỉnh`, 3000); }, "Bắt đầu đo");
}
function colStop(){ COLV.on = false; colSave(); colBarUi(); }
function colBarUi(){
  let B = $("colBar");
  if(!COLV.on){ if(B) B.hidden = true; return; }
  if(!B){ B = document.createElement("div"); B.id = "colBar"; B.className = "flbar ctrbar ppbar"; document.body.appendChild(B); }
  const G = colGroups().filter(g=>g.n === COLV.name), n = G.reduce((a, g)=>a + g.P.length, 0), bad = G.reduce((a, g)=>a + g.rows.filter(r=>r.bad).length, 0);
  B.innerHTML = `<b>Cột ${esc(COLV.name)}</b><span>${n} điểm${G.length > 1 ? ` · ${G.length} trạm` : ""}${bad ? ` · <i class="pw">${bad} vượt</i>` : ""}</span><span>H/${Math.round(1000/COLV.tol.rate)} · ≤${COLV.tol.max} mm</span><button type="button" id="colNew">Cột khác</button><button type="button" id="colEnd">Dừng</button>`;
  B.hidden = false; $("colNew").onclick = colStart; $("colEnd").onclick = colStop;
}
window.addEventListener("load", ()=>setTimeout(colBarUi, 600));
// ---- báo cáo: mỗi cột × trạm 1 trang (biểu đồ + bảng) ----
function colReportPageCount(){ return colGroups().filter(g=>g.rows.length >= 2).length; }
// 1.54.1: hình 3D (trục đo) – trạm máy, tia ngắm, trục cột lý tưởng (đỏ) và tâm hông đo được (xanh, lệch phóng đại)
function colIsoSVG(g){
  const W = 165, H = 200, hm = Math.max(1, ...g.rows.map(r=>r.h)), L = g.dist, em = Math.max(...g.rows.map(r=>Math.abs(r.e)), 0.001);
  const K = Math.round(Math.max(20, Math.min(500, (hm*0.18)/em))/10)*10;          // phóng đại lệch cho dễ nhìn
  // hệ cục bộ: phải (r), tới (u, từ máy tới chân cột), lên (z); máy ở (0, −L, hS)
  const P = (rt, fw, up)=>[rt*0.9 + fw*0.55, -up + fw*0.32];
  const hS = 1.5, S = P(0, -L, hS - 1.5), pts3 = g.rows.map(r=>P(r.e*K, 0, r.h));
  const all = [S, P(0, 0, 0), P(0, 0, hm), P(-1.5, -L, 0), P(1.5, 0.8, 0), ...pts3];
  const x0 = Math.min(...all.map(a=>a[0])), x1 = Math.max(...all.map(a=>a[0])), y0 = Math.min(...all.map(a=>a[1])), y1 = Math.max(...all.map(a=>a[1]));
  const sc = Math.min((W - 24)/(x1 - x0 || 1), (H - 22)/(y1 - y0 || 1)), T = a=>[(12 + (a[0] - x0)*sc).toFixed(2), (12 + (a[1] - y0)*sc).toFixed(2)];
  const ln = (a, b, st)=>{ const [ax, ay] = T(a), [bx, by] = T(b); return `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" ${st}/>`; };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm" font-family="Arial">`;
  // mặt đất (lưới nhạt)
  for(let k = -1; k <= 1; k++){ s += ln(P(k*1.5, -L, 0), P(k*1.5, 0.8, 0), 'stroke="#d5dbe1" stroke-width="0.2"'); }
  [-L, -L/2, 0, 0.8].forEach(f=>s += ln(P(-1.5, f, 0), P(1.5, f, 0), 'stroke="#d5dbe1" stroke-width="0.2"'));
  // cột (bóng mờ) + trục lý tưởng
  [[-0.35, "#c9d6e6"], [0.35, "#c9d6e6"]].forEach(([o, c])=>s += ln(P(o, 0, 0), P(o, 0, hm), `stroke="${c}" stroke-width="0.35"`));
  s += ln(P(0, 0, -0.3), P(0, 0, hm + 0.4), 'stroke="#d81b1b" stroke-width="0.35" stroke-dasharray="4 0.8 0.8 0.8"');
  // tia ngắm máy → chân, máy → đỉnh
  const top = g.rows[g.rows.length - 1];
  s += ln(S, P(0, 0, 0), 'stroke="#d97706" stroke-width="0.3" stroke-dasharray="1.5 1"') + ln(S, P(top.e*K, 0, top.h), 'stroke="#d97706" stroke-width="0.3" stroke-dasharray="1.5 1"');
  // trạm máy: chân ba càng + máy
  { const [sx, sy] = T(S).map(Number), tr = P(0, -L, 0), [gx, gy] = T(tr).map(Number);
    s += `<path d="M${sx} ${sy}L${gx - 3} ${gy}M${sx} ${sy}L${gx + 3} ${gy}M${sx} ${sy}L${gx} ${gy + 1.5}" stroke="#444" stroke-width="0.4"/><rect x="${sx - 1.6}" y="${sy - 3.2}" width="3.2" height="3.2" rx="0.6" fill="#f2b632" stroke="#444" stroke-width="0.3"/>`;
    const raw = REP.showRaw !== false;
    s += `<text x="${sx - 2}" y="${gy + 5}" font-size="3.2" font-weight="bold">Trạm máy ${g.no}</text>` + (raw ? `<text x="${sx - 2}" y="${gy + 9}" font-size="2.8">E ${g.S[0].toFixed(3)} · N ${g.S[1].toFixed(3)}</text>` : "") + `<text x="${sx - 2}" y="${gy + (raw ? 13 : 9)}" font-size="2.8">cách cột ${L.toFixed(2)} m</text>`; }
  // tâm hông đo được: đường xanh + mũi tên lệch ngang + số
  s += `<polyline points="${pts3.map(a=>T(a).join(",")).join(" ")}" fill="none" stroke="#1f5fbf" stroke-width="0.5"/>`;
  g.rows.forEach((r, i)=>{ const [ax, ay] = T(P(0, 0, r.h)).map(Number), [px, py] = T(pts3[i]).map(Number);
    s += `<line x1="${ax}" y1="${ay}" x2="${px}" y2="${py}" stroke="#1F6E4A" stroke-width="0.35"/><circle cx="${px}" cy="${py}" r="0.8" fill="#1f5fbf"/>`;
    const tx = px + (r.e >= 0 ? 2 : -2), t = r.base ? "0" : (r.e >= 0 ? "+" : "") + (r.e*1000).toFixed(1);
    s += `<text x="${tx}" y="${py + 1}" font-size="2.8" fill="#1F6E4A" text-anchor="${r.e >= 0 ? "start" : "end"}">${t}</text><text x="${ax - 1.5}" y="${ay + 1}" font-size="2.2" fill="#666" text-anchor="end">${r.h.toFixed(1)}</text>`;
    if(r.bad && typeof cloudSVG === "function") s += cloudSVG(tx + (r.e >= 0 ? 3.5 : -3.5), py, 3.8, "#C0392B", 0.25).replace("<path ", '<path stroke-dasharray="0.9 0.6" '); });
  s += `<text x="4" y="${H - 3}" font-size="2.8" fill="#555">Đỏ: trục lý tưởng · xanh: tâm hông đo · lệch phóng đại ×${K} · mm, + phải / − trái</text>`;
  return s + `</svg>`;
}
function colChartSVG(g){
  const W = 95, H = 200, hm = Math.max(1, ...g.rows.map(r=>r.h)), em = Math.max(COLV.tol.max, 5, ...g.rows.map(r=>Math.abs(r.e)*1000))*1.15;
  const X = e=>W/2 + e/em*(W/2 - 8), Y = h=>H - 10 - h/hm*(H - 22);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm" font-family="Arial">`;
  s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(hm)}" stroke="#888" stroke-width="0.3"/>`;
  const cone = sg=>{ const k = Math.min(hm, COLV.tol.max/COLV.tol.rate); return `<polyline points="${X(0)},${Y(0)} ${X(sg*COLV.tol.rate*k)},${Y(k)} ${X(sg*COLV.tol.max)},${Y(hm)}" fill="none" stroke="#c0392b" stroke-width="0.3" stroke-dasharray="1.5 1"/>`; };
  s += cone(1) + cone(-1);
  s += `<polyline points="${g.rows.map(r=>`${X(r.e*1000).toFixed(2)},${Y(r.h).toFixed(2)}`).join(" ")}" fill="none" stroke="#1f5fbf" stroke-width="0.6"/>`;
  g.rows.forEach(r=>{ const x = X(r.e*1000), y = Y(r.h); s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="0.9" fill="#1f5fbf"/><text x="${(x + 2).toFixed(2)}" y="${(y + 1).toFixed(2)}" font-size="3" fill="#1F6E4A">${r.base ? "0" : (r.e >= 0 ? "+" : "") + (r.e*1000).toFixed(1)}</text>`;
    if(r.bad && typeof cloudSVG === "function") s += cloudSVG(x + 5, y, 4.2, "#C0392B", 0.25).replace("<path ", '<path stroke-dasharray="0.9 0.6" '); });
  s += `<text x="${X(-em*0.95)}" y="${H - 2}" font-size="3.2">← trái</text><text x="${X(em*0.95)}" y="${H - 2}" font-size="3.2" text-anchor="end">phải →</text><text x="${X(0) + 1}" y="${Y(hm) - 2}" font-size="3.2">h ${hm.toFixed(2)} m</text>`;
  return s + `</svg>`;
}
function colReportPages(head, start, total){
  let html = "", pg = start;
  colGroups().filter(g=>g.rows.length >= 2).forEach(g=>{
    const f = v=>(v*1000 >= 0 ? "+" : "") + (v*1000).toFixed(1), bad = g.rows.filter(r=>r.bad).length;
    const trs = g.rows.map(r=>`<tr${r.bad ? ' class="bad"' : ""}><td class="l">${esc(r.p.id)}${r.base ? " (chân)" : ""}</td>${REP.showRaw !== false ? `<td>${r.p.E.toFixed(3)}</td><td>${r.p.N.toFixed(3)}</td>` : ""}<td>${r.p.H.toFixed(3)}</td><td>${r.h.toFixed(3)}</td><td><b>${r.base ? "0.0" : f(r.e)}</b></td><td>${r.base ? "" : r.e >= 0 ? "phải" : "trái"}</td><td>${r.base ? "" : "±" + r.allow.toFixed(1)}</td><td class="${r.bad ? "bad" : "ok"}">${r.base ? "Mốc" : r.bad ? "Vượt" : "Đạt"}</td></tr>`).join("");
    html += `<section class="page">${head(pg, total)}<h2>Cột ${esc(g.n)} – Độ thẳng đứng · trạm ${g.no}</h2>
      <div style="font-size:9pt;margin:0 0 2mm">Bắn tâm hông cột, so với chân cột ${esc(g.B.id)} (H ${g.B.H.toFixed(3)}) theo hướng nhìn từ trạm máy (cách ${g.dist.toFixed(2)} m) – lệch ngang: + phải / − trái. Dung sai H/${Math.round(1000/COLV.tol.rate)}, tối đa ${COLV.tol.max} mm · ${g.rows.length} điểm · ${bad ? bad + " vượt" : "tất cả đạt"}.</div>
      <div style="display:flex;gap:4mm;align-items:flex-start">${colIsoSVG(g)}${colChartSVG(g)}<table style="flex:1"><thead><tr><th>Điểm</th>${REP.showRaw !== false ? "<th>E máy (m)</th><th>N máy (m)</th>" : ""}<th>Cao độ H (m)</th><th>Chiều cao h (m)</th><th>Lệch ngang (mm)</th><th>Phía</th><th>Cho phép (mm)</th><th>KQ</th></tr></thead><tbody>${trs}</tbody></table></div></section>`;
    pg++;
  });
  return html;
}
// ---- trang 1 (mặt bằng): vị trí cột, trạm máy, tia ngắm + tóm tắt kết quả từng cột / trạm ----
// (các điểm hông xếp chồng tại 1 chỗ trên mặt bằng nên không vẽ từng điểm – thay bằng ô tóm tắt)
function colPlanPts(){ const o = []; colGroups().forEach(g=>{ const s = disp({E: g.S[0], N: g.S[1], H: g.B.H}), b = disp(g.B); o.push([s.x, s.y], [b.x, b.y]); }); return o; }
function colPlanSVG(X, Y){
  const G = colGroups(); if(!G.length) return "";
  const NK = typeof repNK === "function" ? repNK() : 1, fs = 3.2*NK, f2 = v=>(+v).toFixed(2); let s = "", done = new Set();
  G.forEach(g=>{
    const sd = disp({E: g.S[0], N: g.S[1], H: g.B.H}), bd = disp(g.B), sx = +X(sd.x), sy = +Y(sd.y), bx = +X(bd.x), by = +Y(bd.y);
    s += `<line x1="${f2(sx)}" y1="${f2(sy)}" x2="${f2(bx)}" y2="${f2(by)}" stroke="#d97706" stroke-width="0.3" stroke-dasharray="2 1"/>`;
    // trạm máy
    const sk = f2(sx) + "," + f2(sy);
    if(!done.has(sk)){ done.add(sk);
      s += `<path d="M${f2(sx - 2.4)} ${f2(sy + 2)}L${f2(sx + 2.4)} ${f2(sy + 2)}L${f2(sx)} ${f2(sy - 2.2)}Z" fill="#d97706" stroke="#7a4a00" stroke-width="0.2"/>`
        + `<text x="${f2(sx + 3.5)}" y="${f2(sy + 1)}" font-family="Arial" font-size="${f2(fs)}" font-weight="bold" fill="#7a4a00">Trạm máy ${g.no > 1 ? g.no : ""}</text>`
        + `<text x="${f2(sx + 3.5)}" y="${f2(sy + 1 + fs*1.2)}" font-family="Arial" font-size="${f2(fs*0.85)}" fill="#555">E ${g.S[0].toFixed(3)} · N ${g.S[1].toFixed(3)}</text>`; }
    // cột
    const ck = g.n + "@" + f2(bx) + "," + f2(by);
    if(!done.has(ck)){ done.add(ck); s += `<circle cx="${f2(bx)}" cy="${f2(by)}" r="2.6" fill="#eef3f9" stroke="#1f5fbf" stroke-width="0.35"/><circle cx="${f2(bx)}" cy="${f2(by)}" r="0.5" fill="#111"/>`; }
    // ô tóm tắt kết quả (đặt lệch khỏi tia ngắm)
    const R = g.rows.filter(r=>!r.base), mx = R.reduce((a, r)=>Math.abs(r.e) > Math.abs(a ? a.e : 0) ? r : a, null), nb = R.filter(r=>r.bad).length;
    const ux = bx - sx, uy = by - sy, L = Math.hypot(ux, uy) || 1, nx = -uy/L, ny = ux/L, off = 8 + (g.no - 1)*16, tx = bx + nx*off, ty = by + ny*off;
    const l1 = `Cột ${g.n} · trạm ${g.no} · ${g.rows.length} điểm · cao ${Math.max(...g.rows.map(r=>r.h)).toFixed(2)} m`;
    const l2 = mx ? `Lệch lớn nhất ${(mx.e >= 0 ? "+" : "") + (mx.e*1000).toFixed(1)} mm (${mx.e >= 0 ? "phải" : "trái"}) tại h ${mx.h.toFixed(2)} m` : "Chưa có điểm trên chân cột";
    const l3 = nb ? `${nb} điểm vượt dung sai (H/${Math.round(1000/COLV.tol.rate)}, ≤${COLV.tol.max} mm)` : `Tất cả đạt (H/${Math.round(1000/COLV.tol.rate)}, ≤${COLV.tol.max} mm)`;
    const w = Math.max(l1.length, l2.length, l3.length)*fs*0.5 + 4, h = fs*4.4;
    s += `<line x1="${f2(bx)}" y1="${f2(by)}" x2="${f2(tx)}" y2="${f2(ty)}" stroke="#1f5fbf" stroke-width="0.2"/>`
      + `<rect x="${f2(tx)}" y="${f2(ty - fs*1.3)}" width="${f2(w)}" height="${f2(h)}" rx="1" fill="#fff" stroke="#1f5fbf" stroke-width="0.3"/>`
      + `<text x="${f2(tx + 2)}" y="${f2(ty)}" font-family="Arial" font-size="${f2(fs)}" font-weight="bold" fill="#1f5fbf">${esc(l1)}</text>`
      + `<text x="${f2(tx + 2)}" y="${f2(ty + fs*1.3)}" font-family="Arial" font-size="${f2(fs)}" fill="#1F6E4A">${esc(l2)}</text>`
      + `<text x="${f2(tx + 2)}" y="${f2(ty + fs*2.6)}" font-family="Arial" font-size="${f2(fs)}" fill="${nb ? "#C0392B" : "#1F6E4A"}">${esc(l3)}</text>`;
    if(nb) s += `<rect x="${f2(tx - 1.2)}" y="${f2(ty - fs*1.3 - 1.2)}" width="${f2(w + 2.4)}" height="${f2(h + 2.4)}" rx="2.5" fill="none" stroke="#C0392B" stroke-width="0.3" stroke-dasharray="0.9 0.6"/>`;   // vượt: viền mây đứt
  });
  return s;
}
