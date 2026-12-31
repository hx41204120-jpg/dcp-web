"use strict";
/* ============================================================
   cotbox.js (1.83.0) – NỘI SUY TÂM CỘT HỘP: QUÉT TỰ ĐỘNG CẢ JOB (thẻ "Quét hộp" trong bảng Cột 3D) + TRANG 3D TRONG BÁO CÁO PDF
   Cột nằm chung KC.list (cot3d.js); cột do lệnh quét tự tạo có c.au = 1, c.no = 1 = bỏ tick xuất.
   KC.bx = {src: "d" hộp trong bản vẽ | "i" nhập B × H tại giao trục, b, h, z0, z1 (mm), size: "" | "BxH"}; KC.off = gương / offset (mm);
   KC.ob / KC.ot = offset cao độ đáy / đỉnh (mm), null (ô trống) = không xét cao độ. ΔZ = Z bắn + offset − Z thiết kế.
   Điểm: p.kc = {n, e, s, o} như cot3d.js; chỉnh tay thêm m: 1 (quét lại không đổi), f: mặt "x-"…"y+", oz: offset cao độ riêng (null = không xét), u: false = không dùng.
   Tâm xuất ra: điểm có p.ctr = {box: 1, n, e}, tên <cột>-DAY / <cột>-DINH; xuất lại thì thay điểm cũ. Điểm bắn giữ nguyên.
   ============================================================ */
const BX = {open: null, st: null, tm: 0};
const bxCfg = ()=>{ const b = KC.bx; if(b.src) return b; const L = typeof frameLevels === "function" ? frameLevels() : null, m = DEVSET.mem === "box", t = KC.ty;
  Object.assign(b, {src: "d", b: m && +DEVSET.bw > 0 ? +DEVSET.bw : t.b, h: m && +DEVSET.bh > 0 ? +DEVSET.bh : t.h, z0: L && L.length > 1 ? Math.round(L[0]*1000) : +t.z0 || 0, z1: L && L.length > 1 ? Math.round(L[1]*1000) : (+t.z0 || 0) + (+t.H || 6000), size: ""});
  if(!KC.off && m && +DEVSET.off > 0) KC.off = +DEVSET.off; return b; };
const bxCols = ()=>KC.list.filter(c=>c.t === "box");
const bxPts = n=>pts.filter(p=>p.kc && p.kc.n === n);
// điểm được phép quét: bỏ mốc K, điểm tâm đã xuất, điểm của kiểu đo khác
const bxCan = p=>p.E != null && p.N != null && !p.ctr && !p.tl && !p.col && !p.two && !p.pp && !(CAL.pairs || []).some(k=>k.pid === p.id);

/* ---------- tìm hộp trong bản vẽ: 2 cạnh ngang + 2 cạnh dọc cùng tâm (polyline, 4 đường rời, góc bo đều được) ---------- */
let BX_D = {k: null, L: null};
function bxFind(){
  const R = (CLN.drw || []).filter(d=>d.t === "rect" || (d.closed && d.p)), key = [DEVVER, DWG.loaded ? DWG.name : "", R.length].join("|"); if(BX_D.k === key) return BX_D.L;
  const HS = new Map(), VS = new Map(), add = (M, a, b, c)=>{ const k = Math.round((a + b)*500) + ":" + Math.round((b - a)*200); let q = M.get(k); if(!q) M.set(k, q = {a, b, C: []}); if(q.C.length < 300 && !q.C.some(v=>Math.abs(v - c) < 0.0005)) q.C.push(c); };
  const seg = (x1, y1, x2, y2)=>{ const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1); if(dy < 0.0006 && dx >= 0.04 && dx <= 2.01) add(HS, Math.min(x1, x2), Math.max(x1, x2), (y1 + y2)/2); else if(dx < 0.0006 && dy >= 0.04 && dy <= 2.01) add(VS, Math.min(y1, y2), Math.max(y1, y2), (x1 + x2)/2); };
  if(DWG.loaded){ const S = DWG.segs || []; for(let i = 0; i < S.length && i < 1600000; i += 4) seg(S[i], S[i+1], S[i+2], S[i+3]); }
  R.forEach(d=>{ const P = drPath(d, (x, y)=>[x, y]); for(let i = 1; i < P.length; i++) seg(P[i-1][0], P[i-1][1], P[i][0], P[i][1]); });
  // cặp cạnh song song → tâm; ghép cặp ngang với cặp dọc cùng tâm
  const G = new Map(), gk = (x, y)=>Math.round(x*100) + "," + Math.round(y*100);
  HS.forEach(q=>{ const C = q.C; for(let i = 0; i < C.length; i++) for(let j = i + 1; j < C.length; j++){ const h = Math.abs(C[i] - C[j]); if(h < 0.08 || h > 2) continue; const o = {x: (q.a + q.b)/2, y: (C[i] + C[j])/2, l: q.b - q.a, h}, k = gk(o.x, o.y); G.has(k) ? G.get(k).push(o) : G.set(k, [o]); } });
  const O = [];
  VS.forEach(q=>{ const C = q.C; for(let i = 0; i < C.length; i++) for(let j = i + 1; j < C.length; j++){ const b = Math.abs(C[i] - C[j]); if(b < 0.08 || b > 2) continue; const x = (C[i] + C[j])/2, y = (q.a + q.b)/2, l = q.b - q.a;
    for(let a = -1; a <= 1; a++) for(let d = -1; d <= 1; d++) (G.get((Math.round(x*100) + a) + "," + (Math.round(y*100) + d)) || []).forEach(o=>{ if(Math.abs(o.x - x) < 0.002 && Math.abs(o.y - y) < 0.002 && o.l <= b + 0.002 && o.l >= b*0.6 && l <= o.h + 0.002 && l >= o.h*0.6) O.push({x, y, b: Math.round(b*1000), h: Math.round(o.h*1000)}); }); } });
  // các hộp đồng tâm (thành trong / ngoài, bản đế) xếp chung 1 chỗ, to trước
  const L = []; O.sort((a, b)=>b.b*b.h - a.b*a.h).forEach(o=>{ const g = L.find(q=>Math.abs(q.x - o.x) < 0.01 && Math.abs(q.y - o.y) < 0.01); if(!g) L.push({x: o.x, y: o.y, S: [[o.b, o.h]]}); else if(!g.S.some(s=>s[0] === o.b && s[1] === o.h)) g.S.push([o.b, o.h]); });
  BX_D = {k: key, L}; return L; }
// cỡ cột tại 1 chỗ: đã chọn cỡ → đúng cỡ đó; tự chọn → bỏ bản đế (cách thành > 50 mm), giữ thành ngoài
function bxSize(o, size){ if(size) return o.S.find(s=>s.join("x") === size) || null; let i = 0; while(i + 1 < o.S.length && Math.min(o.S[i][0] - o.S[i+1][0], o.S[i][1] - o.S[i+1][1])/2 > 50) i++; return o.S[i]; }
const bxSizes = ()=>{ const M = {}; bxFind().forEach(o=>o.S.forEach(s=>{ const k = s.join("x"); M[k] = (M[k] || 0) + 1; })); return Object.entries(M).sort((a, b)=>b[1] - a[1]); };

/* ---------- quét ---------- */
function bxBad(){ const b = bxCfg(); if(b.src === "i" && !(+b.b > 0 && +b.h > 0)) return "Nhập B và H của hộp"; if(!(+b.z1 > +b.z0)) return "Cao độ thiết kế đỉnh phải cao hơn đáy"; return ""; }
function bxScan(quiet){
  const e0 = bxBad(); if(e0){ if(!quiet) toast(e0, 3000); return false; }
  const b = bxCfg(), PT = pts.filter(bxCan), W = PT.map(p=>disp(p)), z0 = b.z0/1000, H = b.z1 - b.z0, LIM = 0.1, dim = {t: "box", z0, H};
  const near = (x, y, w, h)=>{ const c = {t: "box", x, y, b: w, h}, r = Math.max(w, h)/1000 + 0.6; return W.some(q=>Math.abs(q.x - x) < r && Math.abs(q.y - y) < r && Math.abs(cotSurf(c, q.x, q.y, 0, KC.off)) <= LIM); };
  let F = [], tot = 0;
  if(b.src === "d"){ const A = bxFind().map(o=>({o, s: bxSize(o, b.size)})).filter(q=>q.s); tot = A.length; A.forEach(({o, s})=>{ if(tot <= 100 || near(o.x, o.y, s[0], s[1])) F.push({x: o.x, y: o.y, b: s[0], h: s[1]}); }); }
  else { const I = v3Ints(); tot = I.length/2; for(let i = 0; i < I.length && i < 40000; i += 2) if(near(I[i], I[i+1], +b.b, +b.h)) F.push({x: I[i], y: I[i+1], b: +b.b, h: +b.h}); }
  // cột tự tạo lần trước mà nay không còn → bỏ (trừ cột có điểm chỉnh tay); bản vẽ chưa nạp (vừa mở lại app) → giữ hết cột cũ
  if(b.src === "d" ? bxFind().length : tot) KC.list.filter(c=>c.au && !F.some(f=>Math.hypot(f.x - c.x, f.y - c.y) < 0.3) && !bxPts(c.id).some(p=>p.kc.m)).forEach(c=>cotDel(c.id));
  let keep = 0; F.forEach(f=>{ const c = KC.list.find(k=>Math.hypot(k.x - f.x, k.y - f.y) < 0.3); if(c){ if(c.au) Object.assign(c, dim, f); else if(c.t !== "box" || c.b !== f.b || c.h !== f.h) keep++; return; }
    let id = cotName(f.x, f.y); if(cotBy(id)){ let n = 2; while(cotBy(id + "." + n)) n++; id += "." + n; } KC.list.push(Object.assign({id, au: 1}, dim, f)); });
  KC.list.forEach(c=>{ if(c.au) Object.assign(c, dim); });
  // gán điểm: điểm chỉnh tay giữ nguyên, điểm khác xếp lại vào mặt cột gần nhất
  const B = bxCols(), BS = new Set(B.map(c=>c.id)); let n = 0, zo = 0;
  PT.forEach((p, i)=>{ const was = p.kc; if(was && (was.m || (!BS.has(was.n) && cotBy(was.n)))) return; delete p.kc; const q = W[i], z = zU(p), lim = was ? 0.3 : LIM; let c = null, d = lim, zx = false;
    B.forEach(k=>{ if(Math.abs(q.x - k.x) > 2 || Math.abs(q.y - k.y) > 2) return; const s = Math.abs(cotSurf(k, q.x, q.y, 0, KC.off)); if(s > d) return; if(!cotNz(k) && z != null && !cotInZ(k, z)){ zx = true; return; } d = s; c = k; });
    if(c){ p.kc = {n: c.id, e: cotSecOf(c, z), s: was ? was.s : cotStn(p), o: KC.off}; n++; } else if(zx) zo++; });
  if(B.length && cotNz(B[0])) B.forEach(c=>cotReSec(c, pts));
  BX.st = {n, zo, tot, keep, f: F.length}; cotDone(); try{ if(LAST_P && pts.includes(LAST_P)) showLast(LAST_P); }catch(e){}
  if(!quiet){ const s = bxStat(); toast(!B.length ? bxNone() : `Đã quét ${pts.length} điểm: ${s.on} cột có điểm, ${s.full} cột đủ tâm` + (zo ? ` · ${zo} điểm đúng mặt cột nhưng ngoài cao độ cột` : "") + (!CAL.T && !n ? ". Chưa định vị – hãy định vị bản vẽ trước." : ""), 4500); }
  return true; }
function bxNone(){ const b = bxCfg(); if(b.src === "d") return bxFind().length ? "Không có hộp nào đúng cỡ đã chọn." : "Không thấy hộp trong bản vẽ. Chọn Nhập B × H để dùng giao trục."; return v3Ints().length ? (CAL.T ? "Không có điểm nào nằm trên mặt cột ở các giao trục." : "Không có điểm nào nằm trên mặt cột. Chưa định vị – hãy định vị bản vẽ trước.") : "Chưa có giao trục – mở bản vẽ hoặc tạo Khung lưới trục trước."; }
function bxStat(){ const R = cotRes(), s = {on: 0, full: 0, ex: 0}; bxCols().forEach(c=>{ const S = ["b", "t"].filter(cotSh).map(e=>R[c.id][e]).filter(Boolean), k = S.filter(q=>q.dx != null && q.dy != null).length; if(S.length) s.on++; if(k) s.full++; if(!c.no) s.ex += k; }); return s; }

/* ---------- bảng ---------- */
const bxVal = v=>v == null ? "" : v;
const BX_F = [["x-", "X −"], ["x+", "X +"], ["y-", "Y −"], ["y+", "Y +"]];
function bxPaint(E){ const b = bxCfg(), C = bxCols(), set = BX.open == null ? !C.length : BX.open, R = cotRes(), S = bxStat();
  const inp = (k, v, l, ph)=>`<label>${l}<input data-q="${k}" type="number" step="any" inputmode="text" value="${bxVal(v)}" placeholder="${ph || ""}"></label>`;
  let s = `<button type="button" class="bxset" data-x="set" aria-expanded="${set}">${set ? "▾" : "▸"} Cài đặt<small>${b.src === "d" ? "hộp trong bản vẽ" : `hộp ${b.b}×${b.h}`} · gương ${KC.off || 0} · offset Z đáy ${KC.ob == null ? "trống" : KC.ob}, đỉnh ${KC.ot == null ? "trống" : KC.ot}</small></button>`;
  if(set){ const Z = b.src === "d" ? bxSizes() : [];
    s += `<div class="lks"><button type="button" data-src="d" aria-pressed="${b.src === "d"}">Hộp trong bản vẽ</button><button type="button" data-src="i" aria-pressed="${b.src !== "d"}">Nhập B × H</button></div>`
      + (b.src === "d" ? `<div class="ctg"><label>Cỡ hộp (mm)<select data-q="size"><option value="">${Z.length ? "Tự chọn" : "Không thấy hộp trong bản vẽ"}</option>${Z.map(([k, n])=>`<option value="${k}"${b.size === k ? " selected" : ""}>${k.replace("x", " × ")} (${n} chỗ)</option>`).join("")}</select></label>${inp("off", KC.off || "", "Gương / offset (mm)", "0")}</div>`
        : `<div class="ctg">${inp("b", b.b, "B theo X (mm)")}${inp("h", b.h, "H theo Y (mm)")}${inp("off", KC.off || "", "Gương / offset (mm)", "0")}</div>`)
      + `<div class="bxz"><span></span><i>Cao độ thiết kế</i><i>Offset cao độ</i><b>Đáy</b><input data-q="z0" aria-label="Cao độ thiết kế đáy (mm)" type="number" step="any" inputmode="text" value="${b.z0}"><input data-q="ob" aria-label="Offset cao độ đáy (mm)" type="number" step="any" inputmode="text" value="${bxVal(KC.ob)}" placeholder="không xét"><b>Đỉnh</b><input data-q="z1" aria-label="Cao độ thiết kế đỉnh (mm)" type="number" step="any" inputmode="text" value="${b.z1}"><input data-q="ot" aria-label="Offset cao độ đỉnh (mm)" type="number" step="any" inputmode="text" value="${bxVal(KC.ot)}" placeholder="không xét"></div>
      <p class="ctn">mm. ΔZ = Z bắn + offset − Z thiết kế. Bắn cao hơn 500 thì nhập −500. Để trống = không xét cao độ, 0 = so thẳng.</p>`; }
  s += `<div class="ctf"><button type="button" data-x="scan"${C.length ? "" : ' class="primary"'}>${C.length ? "Quét lại" : "Quét tự động cả job"}</button>${C.length ? `<button type="button" data-x="3d">${V3.on ? "Xem 2D" : "Xem 3D"}</button><button type="button" class="primary" data-x="exp"${S.ex ? "" : " disabled"}>Xuất ${S.ex} tâm</button>` : ""}</div>`;
  if(C.length){ const secs = ["b", "t"].filter(cotSh), dz = {}; secs.forEach(e=>{ dz[e] = C.some(c=>R[c.id][e] && R[c.id][e].dz != null); });
    const td = (q, k, w)=>`<td class="${w}${q[k === "dz" ? "oz" : "o" + k[1]] ? " bad" : q[k] == null ? " na" : " ok"}">${q[k] == null ? (k === "dz" ? "—" : "thiếu") : cMm(q[k])}</td>`;
    s += `<div class="lks">${[["b", "Đáy"], ["t", "Đỉnh"], ["a", "Cả hai"]].map(([k, l])=>`<button type="button" data-sec="${k}" aria-pressed="${KC.sec === k}">${l}</button>`).join("")}</div>
    <div class="ctn">${C.length} cột · ${S.on} có điểm · ${S.full} đủ tâm${BX.st && BX.st.zo ? ` · <b class="bad">${BX.st.zo} điểm ngoài cao độ cột</b>` : ""}</div>
    <div class="ctscr bxl"><table class="ctt ctr"><thead>${secs.length > 1 ? `<tr><th rowspan="2"></th><th rowspan="2">Cột</th>${secs.map((e, i)=>`<th colspan="${dz[e] ? 3 : 2}"${i ? ' class="bl"' : ""}>${e === "b" ? "Đáy" : "Đỉnh"} (mm)</th>`).join("")}</tr><tr>` : "<tr><th></th><th>Cột</th><th>Điểm</th>"}${secs.map((e, i)=>`<th${i ? ' class="bl"' : ""}>ΔX</th><th>ΔY</th>${dz[e] ? "<th>ΔZ</th>" : ""}`).join("")}</tr></thead><tbody>${C.map(c=>`<tr data-c="${esc(c.id)}" class="${c.id === KC.sel ? "on" : ""}"><td><input type="checkbox" data-ck="${esc(c.id)}" aria-label="Xuất tâm cột ${esc(c.id)}"${c.no ? "" : " checked"}></td><td>${esc(c.id)}</td>${secs.length > 1 ? "" : `<td class="na">${bxPts(c.id).filter(p=>cotSh(p.kc.e) && p.kc.u !== false).map(p=>esc(p.id)).join(", ") || "—"}</td>`}${secs.map((e, i)=>{ const q = R[c.id][e], w = i ? "bl" : ""; return q ? td(q, "dx", w) + td(q, "dy", "") + (dz[e] ? td(q, "dz", "") : "") : `<td class="na ${w}" colspan="${dz[e] ? 3 : 2}">chưa bắn</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
    const c = KC.sel && C.find(k=>k.id === KC.sel);
    if(c){ const P = bxPts(c.id).sort((a, d)=>(a.kc.e === d.kc.e ? 0 : a.kc.e === "b" ? -1 : 1));
      s += `<div class="ctc" id="bxE"><b>${esc(c.id)}</b> · ${cotStr(c)} · đáy ${Math.round(c.z0*1000)}, đỉnh ${Math.round((c.z0 + cotLen(c))*1000)}
      ${P.length ? `<div class="bxscr"><table class="ctt bxe"><thead><tr><th>Điểm</th><th>Mục</th><th>Mặt</th><th>Gương</th><th>Offset Z</th><th>ΔZ</th><th>Dùng</th></tr></thead><tbody>${P.map(p=>{ const k = p.kc, i = pts.indexOf(p), z = zU(p), d = cotDz(p, k.e === "b" ? c.z0 : c.z0 + cotLen(c)), ov = d != null && tolZ() && Math.round(Math.abs(d)*1000) > (+DEVSET.tol || 0), oz = cotOz(p);
        return `<tr data-i="${i}" class="${k.u === false ? "off" : ""}"><td>${esc(p.id)}<small>Z ${z == null ? "—" : Math.round(z*1000)}</small></td><td><select data-e="e" class="${k.me ? "man" : ""}" aria-label="Đáy hay đỉnh"><option value="b"${k.e === "b" ? " selected" : ""}>Đáy</option><option value="t"${k.e === "t" ? " selected" : ""}>Đỉnh</option></select></td><td><select data-e="f" class="${k.f ? "man" : ""}" aria-label="Mặt cột">${BX_F.map(([v, l])=>`<option value="${v}"${cotFace(c, p) === v ? " selected" : ""}>${l}</option>`).join("")}</select></td><td><input data-e="o" class="${k.mo ? "man" : ""}" aria-label="Gương (mm)" type="number" step="any" inputmode="text" value="${k.o || 0}"></td><td><input data-e="oz" class="${k.oz !== undefined ? "man" : ""}" aria-label="Offset cao độ (mm)" type="number" step="any" inputmode="text" value="${bxVal(oz)}" placeholder="trống"></td><td class="${d == null ? "na" : ov ? "bad" : "ok"}">${d == null ? "—" : cMm(d)}</td><td><input type="checkbox" data-e="u" aria-label="Dùng điểm ${esc(p.id)}"${k.u === false ? "" : " checked"}></td></tr>`; }).join("")}</tbody></table></div>` : `<p class="ctn">Cột này chưa có điểm.</p>`}
      <div class="ctf"><button type="button" data-x="add">＋ Thêm điểm</button><button type="button" data-x="auto"${P.some(p=>p.kc.m) ? "" : " disabled"}>Trả về tự động</button></div></div>`; } }
  else if(BX.st) s += `<p class="ctn"><b class="bad">${bxNone()}</b></p>`;
  E.innerHTML = s; }
// vẽ lại bảng nhưng giữ ô đang gõ + chỗ cuộn
function bxRe(){ clearTimeout(BX.tm); BX.tm = 0; const E = $("cotB"); if(!E || $("cotP").hidden || KC.tab !== "q") return; const a = document.activeElement, r = a && E.contains(a) ? a.closest("tr[data-i]") : null, k = a && E.contains(a) ? (a.dataset.q ? `[data-q="${a.dataset.q}"]` : a.dataset.e && r ? `tr[data-i="${r.dataset.i}"] [data-e="${a.dataset.e}"]` : "") : "", L = E.querySelector(".bxl"), t0 = E.scrollTop, t1 = L ? L.scrollTop : 0;
  cotPaint(); E.scrollTop = t0; const L2 = E.querySelector(".bxl"); if(L2) L2.scrollTop = t1; const n = k && E.querySelector(k); if(n){ n.focus({preventScroll: true}); if(n.select && n.type === "number") n.select(); } }
// sau khi gõ: tính ngay, vẽ lại bảng chậm 1 nhịp để không nuốt cú chạm nút kế tiếp
const bxLater = ()=>{ clearTimeout(BX.tm); BX.tm = setTimeout(bxRe, 350); };
function bxChange(e){ const i = e.target, d = i.dataset, num = v=>v === "" || !isFinite(+v) ? null : +v;
  if(d.ck != null){ const c = cotBy(d.ck); if(c){ if(i.checked) delete c.no; else c.no = 1; cotSave(); bxLater(); } return; }
  if(d.q){ const b = bxCfg(), v = num(i.value); if(d.q === "size") b.size = i.value; else if(d.q === "off") KC.off = v || 0; else if(d.q === "ob" || d.q === "ot") KC[d.q] = v; else if(v != null) b[d.q] = d.q === "b" || d.q === "h" ? Math.max(0, v) : v; cotSave(); if(bxCols().some(c=>c.au) || BX.st) bxScan(true); bxLater(); return; }
  const tr = i.closest("tr[data-i]"), p = tr && pts[+tr.dataset.i]; if(!p || !p.kc || !d.e) return; const k = p.kc; k.m = 1;
  if(d.e === "e"){ k.e = i.value; k.me = 1; } else if(d.e === "f") k.f = i.value; else if(d.e === "o"){ k.o = num(i.value) || 0; k.mo = 1; } else if(d.e === "oz") k.oz = num(i.value); else if(d.e === "u"){ if(i.checked) delete k.u; else k.u = false; }
  DEVVER++; cotDone(); try{ if(LAST_P) showLast(LAST_P); }catch(err){} bxLater(); }
function bxClick(e){ if(e.target.closest("input,select")) return; const B = e.target.closest("button"), tr = e.target.closest("tr[data-c]");
  if(tr){ KC.sel = KC.sel === tr.dataset.c ? null : tr.dataset.c; if(KC.sel && !V3.on) bxGo(cotBy(KC.sel)); bxRe(); const E = $("bxE"); if(E) E.scrollIntoView({block: "nearest"}); draw(); if(V3.on) v3Draw(); return; }
  if(!B || B.disabled) return; const x = B.dataset.x;
  if(B.dataset.src){ bxCfg().src = B.dataset.src; cotSave(); if(bxCols().some(c=>c.au)) bxScan(true); } else if(B.dataset.sec){ KC.sec = B.dataset.sec; cotSave(); draw(); if(V3.on) v3Draw(); }
  else if(x === "set") BX.open = !(BX.open == null ? !bxCols().length : BX.open);
  else if(x === "scan"){ if(bxScan()) BX.open = !bxCols().length; } else if(x === "3d") v3Toggle(!V3.on); else if(x === "exp") bxExport(); else if(x === "add"){ bxAdd(); return; }
  else if(x === "auto"){ bxPts(KC.sel).forEach(p=>{ p.kc = {n: p.kc.n, e: p.kc.e, s: p.kc.s, o: KC.off}; }); bxScan(true); toast("Đã bỏ phần chỉnh tay của cột " + KC.sel, 2000); }
  bxRe(); }
// đưa cột ra giữa màn hình 2D, đủ to để thấy số
function bxGo(c){ if(!c || !$("cotP")) return; const P = $("cotP").getBoundingClientRect(), W0 = cv.getBoundingClientRect(), s = Math.max(view.s, Math.min(W0.width, W0.height)/5); view.s = s; const q = toPx(c.x, c.y), free = P.width > W0.width*0.7 ? [W0.width/2, Math.max(70, (P.top - W0.top)/2)] : [(P.right - W0.left + W0.width)/2, W0.height/2]; bxPan(free[0] - q[0], free[1] - q[1]); }
function bxPan(dx, dy){ view.cx -= dx/view.s; view.cy += dy/view.s; }
// thêm điểm bằng tay: danh sách điểm chưa thuộc cột nào, gần nhất trước
function bxAdd(){ const c = cotBy(KC.sel); if(!c) return; const L = pts.filter(p=>bxCan(p) && !p.kc).map(p=>{ const q = disp(p); return {p, q, d: Math.hypot(q.x - c.x, q.y - c.y)}; }).filter(o=>o.d < 3).sort((a, b)=>a.d - b.d).slice(0, 40);
  if(!L.length){ toast(`Không còn điểm trống nào trong 3 m quanh cột ${c.id}`, 3000); return; }
  mpick({menu: true, title: `Thêm điểm vào cột ${c.id}`, items: L.map(o=>({val: String(pts.indexOf(o.p)), label: o.p.id, sub: `cách tâm ${Math.round((o.q.x - c.x)*1000)}, ${Math.round((o.q.y - c.y)*1000)} mm · Z ${zU(o.p) == null ? "—" : Math.round(zU(o.p)*1000)}`})), onPick: v=>{ const p = pts[+v]; if(!p) return; p.kc = {n: c.id, e: cotSecOf(c, zU(p)), s: cotStn(p), o: KC.off, m: 1}; DEVVER++; cotDone(); bxRe(); }}); }

/* ---------- xuất điểm tâm ---------- */
function bxExport(){ const R = cotRes(), T0 = CAL.T; let n = 0, up = 0; const N = [];
  bxCols().forEach(c=>{ if(c.no) return; ["b", "t"].filter(cotSh).forEach(e=>{ const r = R[c.id][e]; if(!r || r.dx == null || r.dy == null) return; const p0 = r.P[0], I = twoInv(r.x, r.y, p0.pT || T0), i = pts.findIndex(p=>p.ctr && p.ctr.box && p.ctr.n === c.id && p.ctr.e === e);
    let id = i >= 0 ? pts[i].id : c.id + (e === "b" ? "-DAY" : "-DINH"); while(i < 0 && pts.some(p=>p.id === id)) id += "_";
    const q = {id, E: I.E, N: I.N, H: r.dz == null ? null : r.zd + r.dz + zBP(p0), t: Date.now(), ctr: {box: 1, n: c.id, e, from: r.P.map(p=>p.id)}}; if(p0.pT){ q.pT = p0.pT; q.pZ = p0.pZ; q.part = p0.part; }
    if(i >= 0){ pts[i] = q; up++; } else pts.push(q); n++; N.push({q, r}); }); });
  if(!n){ toast("Chưa có cột nào đủ 2 mặt để xuất tâm", 3000); return; }
  // tâm so với giao trục / tầng gần nhất trong bảng chung mà khác hộp thiết kế (cột lệch trục, đỉnh cột không có tầng) → không xét, kết quả xem ở trang cột
  DEVVER++; N.forEach(({q, r})=>{ const d = deviation(q); if(!d) return; const k = {}, na = d.na || ""; if(!/x/.test(na) && Math.abs(d.dx - r.dx) > 0.0015) k.x = true; if(!/y/.test(na) && Math.abs(d.dy - r.dy) > 0.0015) k.y = true; if(d.dh != null && (r.dz == null || Math.abs(d.dh - r.dz) > 0.0015)) k.h = true; if(k.x || k.y || k.h) q.skip = Object.assign(k, {why: "xem kết quả cột"}); });
  log(`  Nội suy tâm cột hộp: xuất ${n} tâm (${N.map(o=>o.q.id).join(", ")})`); cotDone(); if(typeof refreshChips === "function") refreshChips(); toast(`Đã xuất ${n} điểm tâm${up ? ` (thay ${up} điểm cũ)` : ""} – điểm bắn vẫn giữ`, 3500); }

/* ---------- mở từ menu ---------- */
function bxOpen(){ bxCfg(); BX.open = null; if(bxCols().length || pts.some(p=>p.kc)){ if(!bxBad()) bxScan(true); } cotOpen("q"); }
function bxMenu(){ mpick({menu: true, title: "Nội suy tâm cột", items: [{val: "q", label: "Quét tự động cả job (cột hộp)", sub: "mọi điểm đã bắn → danh sách cột, đáy / đỉnh, ΔX ΔY ΔZ"}, {val: "2", label: (TWO.on && TWO.md === "col" ? "✓ " : "") + "Bắn 2 mặt liên tiếp", sub: "từng cột một, ghép ngay khi bắn"}], onPick: v=>setTimeout(v === "q" ? bxOpen : colcDlg, 0)}); }

/* ---------- trang 3D trong báo cáo PDF ---------- */
const cotAll0 = ()=>(typeof REP_ALL !== "undefined" && REP_ALL) || pts;
function cotHasRes(){ return KC.list.length > 0 && cotAll0().some(p=>p.kc && p.kc.u !== false && cotBy(p.kc.n)); }
// job nhiều sàn: báo cáo dựng từng sàn → trang cột chỉ nằm ở sàn chứa điểm cột đầu tiên
function cotRepOn(){ if(REP.cot3 === false || !cotHasRes()) return false; if(REP_FLI == null) return true; const f = cotAll0().find(p=>p.kc && p.kc.u !== false && cotBy(p.kc.n)); return pts.includes(f); }
const COT_R1 = 9, COT_RN = 28;
const cotRepN = ()=>!cotRepOn() ? 0 : 1 + Math.ceil(Math.max(0, KC.list.length - COT_R1)/COT_RN);
let V3_S = {k: null, u: ""};
// chụp hình 3D đúng góc đang xoay, tự thu phóng vừa khung; trả về data URL
function v3Shot(w, h){ const all = cotAll0(), key = [DEVVER, V3.az, V3.el, KC.al, KC.sec, all.length, w, h, REP.edt ? JSON.stringify(REP.edt) : "", typeof LOOK !== "undefined" ? LOOK.fs : 1].join("|"); if(V3_S.k === key) return V3_S.u;
  const o = {zoom: V3.zoom, panX: V3.panX, panY: V3.panY, ex: V3.ex, nodes: V3.nodes, giz: V3.giz, toO: V3.toO}, s0 = KC.sel, sc0 = KC.scr, p0 = pts, a0 = KC.all, T = {cv: document.createElement("canvas"), w, h, dpr: 2}; let u = "";
  try{ pts = all; KC.all = null; KC.sel = null; KC.rep = true; Object.assign(V3, {zoom: 1, panX: 0, panY: 0, ex: false}); T.tags = []; v3Draw(T);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; const ex = (x, y)=>{ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    KC.scr.forEach(q=>q.h.forEach(v=>ex(v[0], v[1]))); if(v3GridAx()) V3.nodes.forEach(n=>ex(n.sx, n.sy));
    const z = Math.max(0.2, Math.min(6, Math.min((w - 300)/Math.max(x1 - x0, 1), (h - 190)/Math.max(y1 - y0, 1)))); V3.zoom = z; V3.panX = -((x0 + x1)/2 - w/2)*z; V3.panY = -((y0 + y1)/2 - h/2 - 10)*z - 10 + 4; v3Draw(T); u = T.cv.toDataURL("image/png"); }
  catch(e){ console.warn("v3Shot", e); u = ""; }
  finally{ KC.rep = false; Object.assign(V3, o); KC.sel = s0; KC.scr = sc0; pts = p0; KC.all = a0; }
  if(u) V3_S = {k: key, u}; return u; }
function cotRepPages(head, pg, total){ if(!cotRepOn()) return ""; const a0 = KC.all; KC.all = cotAll0(); let R; try{ R = cotRes(); } finally { KC.all = a0; }
  const secs = ["b", "t"].filter(cotSh), dz = {}, L = KC.list, N = cotRepN(), tilt = secs.length > 1 && L.some(c=>R[c.id].tilt), sm = L.length > 1; secs.forEach(e=>{ dz[e] = L.some(c=>R[c.id][e] && R[c.id][e].dz != null); }); const anyZ = secs.some(e=>dz[e]);
  const nm = e=>e === "b" ? "Đáy" : "Đỉnh", td = (v, o)=>`<td${o ? ' class="r"' : ""}>${v == null ? "—" : cMm(v)}</td>`;
  const row = c=>{ const r = R[c.id], S = secs.map(e=>r[e]), st = cotSt(r), miss = []; secs.forEach(e=>{ const s = r[e]; if(!s) miss.push("chưa bắn " + nm(e).toLowerCase()); else if(c.t === "box" && (s.dx == null || s.dy == null)) miss.push(`thiếu mặt ${s.dx == null ? "X" : "Y"} ${secs.length > 1 ? nm(e).toLowerCase() : ""}`.trim()); });
    const none = !S.some(Boolean), res = none ? ["z", "Chưa bắn"] : st === "bad" ? ["b", "Vượt dung sai" + (miss.length ? "<small>" + miss.join(", ") + "</small>" : "")] : miss.length ? ["o", miss.join(", ").replace(/^./, m=>m.toUpperCase())] : ["k", "Đạt"];
    return `<tr${st === "bad" ? ' class="bad"' : ""}><td><b>${esc(c.id)}</b></td><td>${c.t === "box" ? `${c.b} × ${c.h}` : cotStr(c)}</td>${secs.map((e, i)=>S[i] ? td(S[i].dx, S[i].ox) + td(S[i].dy, S[i].oy) + (dz[e] ? td(S[i].dz, S[i].oz) : "") : "<td>—</td>".repeat(dz[e] ? 3 : 2)).join("")}${tilt ? `<td${r.tilt && !r.tilt.ok ? ' class="r"' : ""}>${r.tilt ? cotT1(r.tilt.d*1000) + (r.tilt.full ? "" : "*") + " / " + cotT1(r.tilt.al) : "—"}</td>` : ""}<td class="${res[0]}">${res[1]}</td></tr>`; };
  const th = `<thead><tr><th rowspan="2">Cột</th><th rowspan="2">Cỡ (mm)</th>${secs.map(e=>`<th colspan="${dz[e] ? 3 : 2}">${nm(e)}</th>`).join("")}${tilt ? '<th rowspan="2">Nghiêng / cho phép</th>' : ""}<th rowspan="2">Kết quả</th></tr><tr>${secs.map(e=>`<th>ΔX</th><th>ΔY</th>${dz[e] ? "<th>ΔZ</th>" : ""}`).join("")}</tr></thead>`;
  const css3 = `<style>.k3{border:.4mm solid #6f9aa4;height:160mm;width:400mm;position:relative;overflow:hidden;background:#fff}.k3 img{width:100%;height:100%;display:block}.k3 .k3t{position:absolute;left:4mm;top:3mm;background:#0f4c5c;color:#fff;font-size:10pt;padding:1.2mm 3mm;border-radius:1mm}.k3w{display:grid;grid-template-columns:270mm 1fr;gap:6mm;margin-top:4mm}table.k3b td{font-family:Arial,sans-serif;text-align:center;font-size:11pt;padding:1.4mm 1mm}table.k3b td small{display:block;font-size:7.5pt;font-weight:normal}table.k3b th{font-size:9.5pt}table.k3b td.r,table.k3b td.b{color:#C0392B;font-weight:bold}table.k3b td.k{color:#1F6E4A;font-weight:bold}table.k3b td.o{color:#b06a00;font-weight:bold;font-size:9.5pt}table.k3b td.z{color:#7a8590}.k3l{border:.3mm solid #8fb3bb;border-top:1mm solid #e8862a;background:#fffaf4;padding:2mm 3mm;font-size:9.5pt;line-height:1.5}</style>`;
  const sg = REP.page1 === "ptsc" ? "" : `<div class="sign"><div><span>Người đo</span><b>${esc(REP.user || "")}</b></div><div><span>Người kiểm tra</span><b>${esc(REP.check || "")}</b></div></div>`;
  const u = v3Shot(1600, 640), tb = A=>`<table class="k3b">${th}<tbody>${A.map(row).join("")}</tbody></table>`, wh = secs.length > 1 ? "đáy, đỉnh" : nm(secs[0]).toLowerCase(); let html = "";
  for(let i = 0; i < N; i++){ const last = i === N - 1, A = i ? L.slice(COT_R1 + (i - 1)*COT_RN, COT_R1 + i*COT_RN) : L.slice(0, COT_R1);
    html += `<section class="page">${head(pg + i, total)}${i ? `<h2>Kết quả từng cột (mm) – tiếp</h2><div style="width:270mm">${tb(A)}</div>`
      : `${css3}<div class="k3">${u ? `<img src="${u}" alt="Hình 3D cột">` : ""}<div class="k3t">Hình 3D cột: lệch tâm ${wh} (mm)</div></div><div class="k3w"><div><h2>Kết quả từng cột (mm)</h2>${tb(A)}</div><div><div class="k3l"><b>Chú giải</b><br>Mũi tên: hướng lệch tâm X, Y so với thiết kế<br>${anyZ ? "Vòng tròn: ΔZ, lệch cao độ<br>" : ""}Xanh: đạt. Đỏ: vượt dung sai ±${DEVSET.tol} mm<br>${L.length > COT_MANY ? "Nhiều cột: hình chỉ ghi số chỗ vượt, đủ số ở bảng<br>" : ""}${L.some(c=>cotSt(R[c.id]) === "part") ? "Cam: thiếu 1 mặt, chưa đủ tâm<br>" : ""}Chấm vàng: điểm bắn${tilt && L.some(c=>R[c.id].tilt && !R[c.id].tilt.full) ? "<br>* nghiêng mới có 1 phương" : ""}</div></div></div>`}${last ? sg : ""}</section>`; }
  return html; }
const _bxPgN = colReportPageCount; colReportPageCount = function(){ return _bxPgN() + cotRepN(); };
const _bxPg = colReportPages; colReportPages = function(head, start, total){ return _bxPg(head, start, total) + cotRepPages(head, start + _bxPgN(), total); };
