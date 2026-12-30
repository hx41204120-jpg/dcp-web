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
function ppPipe(uid){ if(uid === "free") return ppFree(); return typeof PLN !== "undefined" ? PLN.list.find(l=>l.kind === "pipe" && l.uid === uid) : null; }
// 1.53.0: ỐNG KHÔNG VẼ – chỉ bắn điểm (gán ĐỈNH / HÔNG bằng thanh ống). Trục: hướng K1→K2 (Reference Line), không có K → 2 điểm xa nhất.
//   Đường tâm (CL) đi qua điểm đỉnh đầu tiên (theo chainage). Lùi đầu / cuối, tổng dài thiết kế: PP.foa / PP.fob / PP.fL.
function ppFree(){
  const C = ppCache(); if(C.has("free")) return C.get("free");
  const Q = pts.filter(p=>p.pp && p.pp.u === "free" && !p.ctrOf).map(p=>({p, q: disp(p)}));
  const l = {kind: "pipe", uid: "free", name: "Ống (không vẽ)", free: true, a: {x: 0, y: 0}, b: {x: 1, y: 0}, segs: [{d: 0, L: 1}], tol: PP.ftol, offA: PP.foa != null ? PP.foa : 0, offB: PP.fob != null ? PP.fob : 0, Ltk: PP.fL || null};
  if(Q.length){
    const T = Q.filter(o=>o.p.pp.k !== "side"), base = T.length ? T : Q; let ux = 1, uy = 0;
    const K = CAL.pairs || [], kOk = CAL.T && CAL.n === 2 && K.length >= 2 && K[0].X != null && K[1].X != null && Math.hypot(K[1].X - K[0].X, K[1].Y - K[0].Y) > 0.05;
    if(kOk){ ux = K[1].X - K[0].X; uy = K[1].Y - K[0].Y; }
    else if(Q.length >= 2){ let best = -1; for(let i = 0; i < Q.length; i++) for(let j = i + 1; j < Q.length; j++){ const d = Math.hypot(Q[j].q.x - Q[i].q.x, Q[j].q.y - Q[i].q.y); if(d > best){ best = d; ux = Q[j].q.x - Q[i].q.x; uy = Q[j].q.y - Q[i].q.y; } } }
    const L0 = Math.hypot(ux, uy) || 1; ux /= L0; uy /= L0;
    const pr = o=>o.q.x*ux + o.q.y*uy, ref = base.reduce((a, b)=>pr(b) < pr(a) ? b : a), p0 = Math.min(...Q.map(pr)), p1 = Math.max(...Q.map(pr));
    const ax = ref.q.x + ux*(p0 - pr(ref)), ay = ref.q.y + uy*(p0 - pr(ref));
    l.a = {x: ax, y: ay}; l.b = {x: ax + ux, y: ay + uy}; l.segs = [{d: 0, L: Math.max(0.01, p1 - p0)}];
  }
  C.set("free", l); return l;
}
function ppTol(l){ const t = l.tol || {}; return {abs: +t.abs > 0 ? +t.abs : 3, rate: +t.rate > 0 ? +t.rate : 1, adj: +t.adj > 0 ? +t.adj : 2}; }
const PP_NAME = {top: "ĐỈNH", side: "HÔNG"};
function ppPts(l, k){ const M = ppMembers(l); return M[k] ? M[k].map(o=>o.p) : []; }
// gắn điểm vừa đo vào lần đo đang bật (gọi trước khi thêm điểm vào danh sách)
function plTagPt(p){ if(typeof colTag === "function" && colTag(p)) return; if(!PP.on || !ppPipe(PP.uid)){ if(typeof PLN !== "undefined" && PLN.list.some(l=>l.kind === "pipe")) DEVVER++; return; } p.pp = {u: PP.uid, k: PP.uid === "free" && PP.k === "auto" ? "top" : PP.k}; if(+PP.kt > 0) p.ktd = +PP.kt; DEVVER++; setTimeout(()=>{ try{ ppOffCheck(p); }catch(e){} }, 350); setTimeout(ppBarUi, 0); }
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
  if(p.pp){ if(p.pp.u === "free") return ppFree(); const l = ppPipe(p.pp.u); if(l) return l; }
  let best = null;
  PLN.list.forEach(l=>{ if(l.kind !== "pipe" || l.auto === false) return; const o = ppLoc(l, p), L = plLen(l);
    const Rw = Math.max(o.R, ppRadius(l, o.ch - 0.3), ppRadius(l, o.ch + 0.3));      // sát mối nối đổi Ø
    if(o.ch < -0.3 || o.ch > L + 0.3 || Math.abs(o.e) > Rw + 0.15) return; const sc = Math.min(Math.abs(o.e), Math.abs(Math.abs(o.e) - o.R)); if(!best || sc < best.sc) best = {l, sc}; });
  return best ? best.l : null;
}
function ppMembers(l){
  const C = ppCache(), key = "m" + ppUid(l); if(C.has(key)) return C.get(key);
  const out = {top: [], side: []}, kp = ppKPts();
  pts.forEach(p=>{ if(kp.has(p.id) || p.ctrOf || p._ctrIn) return; if(l.free ? !(p.pp && p.pp.u === "free") : ppOwner(p) !== l) return; const o = ppLoc(l, p);
    const k = p.pp && p.pp.u === l.uid && p.pp.k !== "auto" ? p.pp.k : l.free ? "top" : (Math.abs(o.e) < o.R*0.5 ? "top" : "side"); o.k = k; out[k].push(o); });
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
  const PR = ppPair(l), over = v=>v != null && Math.abs(v)*1000 > C.lim + 1e-9;
  if(k === "top"){ const tx = C.A.q.x + C.ux*r.t, ty = C.A.q.y + C.uy*r.t, sr = PR.top.get(p);
    dev = {type: nm + " · lệch ngang (Y)" + tag, tx, ty, cx: q.x, cy: q.y, qx: q.x, qy: q.y, shift: 0, mem: null, dx: C.nx*r.lat, dy: C.ny*r.lat, d: Math.abs(r.lat), dh: null, na: alongNa};
    if(sr && sr.vert != null){ dev.ppZdh = sr.vert; dev.ppZoz = over(sr.vert); dev.ppZ = sr.p.id; }
    else { const zi = ppZAt(l, r.ch); if(zi){ dev.ppZdh = zi.v; dev.ppZoz = over(zi.v); dev.ppZi = true; } } }   // không có điểm hông cùng mặt cắt → ΔZ nội suy theo 2 điểm hông kề bên   // báo cáo: vòng ΔZ của điểm hông cùng mặt cắt đặt tại gốc mũi tên (màn đo: mỗi điểm hiện giá trị của nó)        // vòng ΔZ của điểm hông cùng mặt cắt đặt tại gốc mũi tên
  else { const fx = l.a.x + g.ux*r.ch, fy = l.a.y + g.uy*r.ch;     // điểm hông chiếu về đường tâm (CL) để thể hiện
    dev = {type: nm + " · cao độ (Z)" + tag, tx: fx, ty: fy, cx: fx, cy: fy, qx: q.x, qy: q.y, shift: 0, mem: null, dx: 0, dy: 0, d: Math.abs(r.vert || 0), dh: r.vert, na: "xy"};     // Tổng = |ΔZ| (hông chỉ đo cao độ)
    if(ppCalc(l, "top").ok) dev.ppMerged = PR.side.has(p) ? PR.side.get(p).p.id : true; }   // báo cáo: cao độ đã thể hiện tại các điểm đỉnh → ẩn điểm hông trên mặt bằng
  dev.pp = {ch: r.ch, R: r.R, adj: r.adj, k};
  dev.ox = k === "top" && !/x/.test(dev.na || "") && over(dev.dx); dev.oy = k === "top" && !/y/.test(dev.na || "") && over(dev.dy); dev.oz = over(dev.dh);
  dev.ok = !r.bad && !dev.ox && !dev.oy && !dev.oz;
  return dev;
}
// ΔZ tại 1 chainage: nội suy tuyến tính theo lệch cao độ của 2 điểm hông kề bên (ngoài khoảng → điểm hông gần nhất)
function ppZAt(l, ch){ const S = ppCalc(l, "side"); if(!S.ok) return null; const R = S.rows.filter(r=>r.vert != null); if(!R.length) return null;
  if(ch <= R[0].ch) return {v: R[0].vert}; if(ch >= R[R.length - 1].ch) return {v: R[R.length - 1].vert};
  for(let i = 1; i < R.length; i++) if(ch <= R[i].ch){ const a = R[i-1], b = R[i], t = (ch - a.ch)/((b.ch - a.ch) || 1e-9); return {v: a.vert + (b.vert - a.vert)*t}; }
  return null; }
// ghép điểm HÔNG với điểm ĐỈNH cùng mặt cắt (chainage cách nhau ≤ 300 mm, gần nhất, 1–1)
function ppPair(l){
  const C0 = ppCache(), key = "pr" + ppUid(l); if(C0.has(key)) return C0.get(key);
  const T = ppCalc(l, "top"), S = ppCalc(l, "side"), out = {top: new Map(), side: new Map()};
  if(T.ok && S.ok){ const cand = [];
    S.rows.forEach(s=>T.rows.forEach(t=>{ const d = Math.abs(s.ch - t.ch); if(d <= 0.3) cand.push({s, t, d}); }));
    cand.sort((a, b)=>a.d - b.d).forEach(c=>{ if(out.top.has(c.t.p) || out.side.has(c.s.p)) return; out.top.set(c.t.p, c.s); out.side.set(c.s.p, c.t); }); }
  C0.set(key, out); return out;
}
// cao độ thiết kế cho giả lập khi chọn trên ống: trên đường tâm → đỉnh (tâm + R); trên đường hông ±R → tâm
function ppSimH(x, y){
  if(typeof PLN === "undefined") return null; let best = null;
  PLN.list.forEach(l=>{ if(l.kind !== "pipe") return; const g = plGeom(l), L = plLen(l), vx = x - l.a.x, vy = y - l.a.y, ch = vx*g.ux + vy*g.uy, e = vx*g.nx + vy*g.ny;
    if(ch < -0.05 || ch > L + 0.05) return; const R = ppRadius(l, ch), zc = ppSimZc(l, ch);
    [[0, "top", zc + R], [R, "side", zc], [-R, "side", zc]].forEach(([o, k, h])=>{ const d = Math.abs(e - o); if(d < 0.03 && (!best || d < best.d)) best = {d, k, h, l}; }); });
  return best;
}
// đặt K1→K2 (Reference Line 2 điểm) ở chế độ ống: hệ UCS trục X theo K1→K2, ống xoay theo (giữ nguyên vị trí ống so với K1, K2)
function ppOrient(ready){
  if(typeof PLN === "undefined" || ready.length !== 2 || CAL.n !== 2) return false;
  const k1 = ready[0], k2 = ready[1]; if(k1 !== CAL.pairs[0]) return false;
  const dX = k2.X - k1.X, dY = k2.Y - k1.Y, Ld = Math.hypot(dX, dY), Lm = Math.hypot(k2.E - k1.E, k2.N - k1.N); if(Ld < 0.05 || Lm < 0.05) return false;
  // chỉ ống mà K1, K2 cùng nằm trên / sát trục ống (K đặt ở 2 đầu ống) – K ở chỗ khác thì không xoay
  const near = l=>{ const g = plGeom(l), L = plLen(l), lim = plMaxR(l) + 0.5;
    return [k1, k2].every(k=>{ const vx = k.X - l.a.x, vy = k.Y - l.a.y, ch = vx*g.ux + vy*g.uy, e = vx*g.nx + vy*g.ny; return Math.abs(e) <= lim && ch >= -1 && ch <= L + 1; }); };
  const P = PLN.list.filter(l=>l.kind === "pipe" && l.orient !== false && near(l));
  const freeOn = !PLN.list.some(l=>l.kind === "pipe") && ((PP.on && PP.uid === "free") || pts.some(p=>p.pp && p.pp.u === "free"));
  if(!P.length && !freeOn) return false;
  const th = -Math.atan2(dY, dX), c = Math.cos(th), s = Math.sin(th);
  if(Math.abs(th) > 1e-7 && P.length){
    const rot = pt=>{ const vx = pt.x - k1.X, vy = pt.y - k1.Y; pt.x = k1.X + vx*c - vy*s; pt.y = k1.Y + vx*s + vy*c; };
    P.forEach(l=>{ rot(l.a); rot(l.b); });
    try{ localStorage.setItem("ts16_pl", JSON.stringify({list: PLN.list})); }catch(e){}
  }
  k2.X = k1.X + (CAL.keepScale ? Lm : Ld); k2.Y = k1.Y;            // K2 trên trục X của K1
  return true;
}

// ---- bật / tắt lần đo, thanh trạng thái ----
function ppStart(li, k){
  let l;
  if(li === "free"){ l = ppFree(); PP.uid = "free"; if(k === "auto") k = "top"; }
  else { l = PLN.list[li]; if(!l || l.kind !== "pipe") return; PP.uid = ppUid(l); }
  PP.on = true; PP.k = k; PP.offMark = pts.length; PP.offMute = false; ppSaveState();
  if($("ctrDlg")) $("ctrDlg").hidden = true;
  if(typeof goMeas === "function") try{ goMeas(); }catch(e){}
  ppBarUi(); DEVVER++; draw();
  toast(`${l.name} · ${k === "auto" ? "TỰ NHẬN đỉnh / hông" : k === "top" ? "ĐỈNH (lệch Y)" : "HÔNG (cao độ Z)"} – 2 điểm xa nhất (đầu – cuối) = tham chiếu`, 3500);
}
function ppStop(){ PP.on = false; ppSaveState(); ppBarUi(); }
const PP_MODE = {auto: "TỰ NHẬN", top: "ĐỈNH · Y", side: "HÔNG · Z"};
function ppBarUi(){
  let B = $("ppBar"); const l = PP.on ? ppPipe(PP.uid) : null;
  if(!l){ if(B) B.hidden = true; document.body.classList.remove("pp-on"); return; }
  if(!B){ B = document.createElement("div"); B.id = "ppBar"; B.className = "flbar ctrbar ppbar"; document.body.appendChild(B); }
  const M = ppMembers(l), Ct = ppCalc(l, "top"), Cs = ppCalc(l, "side"), bad = [Ct, Cs].reduce((n, C)=>n + (C.ok ? C.rows.filter(r=>r.bad).length : 0), 0);
  const modes = l.free ? ["top", "side"] : ["auto", "top", "side"];
  B.innerHTML = `<b>${esc(l.name)}</b>
    <span class="ppmd">${modes.map(m=>`<button type="button" data-ppk="${m}" aria-pressed="${PP.k === m}">${PP_MODE[m]}</button>`).join("")}</span>
    <span>đỉnh ${M.top.length} · hông ${M.side.length}${bad ? ` · <i class="pw">${bad} vượt</i>` : ""}</span>
    <label class="ppkt">KT TK<input id="ppKt" type="number" inputmode="decimal" step="10" placeholder="mm" value="${+PP.kt > 0 ? PP.kt : ""}" title="Kích thước thiết kế tới điểm đỉnh trước (mm) – gán cho điểm bắn tiếp theo"></label>
    ${l.free ? `<button type="button" id="ppSet" title="Lùi đầu / cuối, tổng dài thiết kế, dung sai">⚙</button>` : `<button type="button" id="ppSim" title="Giả lập bắn đường đang chọn">Giả lập</button>`}<button type="button" id="ppEnd">Dừng</button>`;
  B.hidden = false; document.body.classList.add("pp-on");
  B.querySelectorAll("[data-ppk]").forEach(b=>b.onclick = ()=>{ PP.k = b.dataset.ppk; ppSaveState(); ppBarUi(); });
  $("ppKt").onchange = ()=>{ PP.kt = +$("ppKt").value > 0 ? +$("ppKt").value : null; ppSaveState(); };
  $("ppEnd").onclick = ppStop; if($("ppSim")) $("ppSim").onclick = ppSim; if($("ppSet")) $("ppSet").onclick = ppFreeSet;
}
// cài đặt ống không vẽ
function ppFreeSet(){
  const t = ppTol({tol: PP.ftol});
  ctrDlg("Ống (không vẽ) – cài đặt", `<div class="plset"><div class="plrow"><label>Lùi đầu (mm)<input id="pfA" type="number" inputmode="decimal" step="10" value="${PP.foa != null ? PP.foa : 0}"></label><label>Lùi cuối (mm)<input id="pfB" type="number" inputmode="decimal" step="10" value="${PP.fob != null ? PP.fob : 0}"></label><label>Tổng dài thiết kế (mm)<input id="pfL" type="number" inputmode="decimal" step="1" placeholder="trống" value="${PP.fL || ""}"></label></div>
    <div class="plrow"><label>Dung sai ± (mm)<input id="pfTa" type="number" step="0.5" value="${t.abs}"></label><label>Theo mm/m<input id="pfTr" type="number" step="0.1" value="${t.rate}"></label><label>Lệch kề ≤ (mm)<input id="pfTj" type="number" step="0.5" value="${t.adj}"></label></div>
    <div class="plinf">Chọn ĐỈNH hoặc HÔNG trên thanh ống trước khi bắn. Trục theo K1→K2 (Reference Line); chưa định vị K thì theo 2 điểm xa nhất. Giữa ống = giữa 2 điểm tham chiếu (cộng lùi đầu / cuối nếu có).</div></div>`,
    ()=>{ PP.foa = +$("pfA").value || 0; PP.fob = +$("pfB").value || 0; PP.fL = +$("pfL").value > 0 ? +$("pfL").value : null; PP.ftol = {abs: +$("pfTa").value || 3, rate: +$("pfTr").value || 1, adj: +$("pfTj").value || 2}; ppSaveState(); DEVVER++; draw(); ppBarUi(); }, "Lưu");
}
// ---- 79: cảnh báo offset (chiều cao gương / độ dày ống / Ø) khi điểm ống lệch lớn bất thường ----
function ppVal(l, p){ const M = ppMembers(l), k = M.top.some(o=>o.p === p) ? "top" : M.side.some(o=>o.p === p) ? "side" : null; if(!k) return null;
  const C = ppCalc(l, k); if(!C.ok) return {k, v: null, C}; const r = C.rows.find(o=>o.p === p); return {k, v: r ? (k === "top" ? r.lat : r.vert) : null, C, r}; }
function ppOffCheck(p){
  if(PP.offMute || !p.pp) return; const l = ppOwner(p); if(!l) return; const o = ppVal(l, p); if(!o || o.v == null) return;
  const lim = o.C.lim, big = Math.abs(o.v)*1000 > 3*lim;
  // 3 điểm cùng loại bắn gần nhất (theo thứ tự bắn) lệch cùng phía, độ lớn gần nhau → nghi offset sai đều
  const same = o.C.rows.filter(r=>!r.ref).map(r=>({r, i: pts.indexOf(r.p)})).sort((a, b)=>b.i - a.i).slice(0, 3).map(x=>x.r[o.k === "top" ? "lat" : "vert"]);
  const bias = same.length === 3 && same.every(v=>v != null && Math.abs(v)*1000 > lim && Math.sign(v) === Math.sign(same[0])) && Math.max(...same.map(Math.abs)) <= 2*Math.min(...same.map(Math.abs));
  if(!big && !bias) return;
  ppOffDlg(l, p, o, big ? `lệch ${(o.v*1000).toFixed(1)} mm (> 3 × dung sai ${lim.toFixed(1)} mm)` : `3 điểm liền lệch cùng phía ≈ ${(same[0]*1000).toFixed(1)} mm`);
}
function ppRecent(l){ const M = ppMembers(l), i0 = PP.offMark || 0; return M.top.concat(M.side).map(o=>o.p).filter(p=>pts.indexOf(p) >= i0); }
function ppOffDlg(l, p, o, why){
  const all = ppMembers(l), nAll = all.top.length + all.side.length, rec = ppRecent(l), c = p.oc || {};
  ctrDlg("Kiểm tra lại offset", `<div class="plset"><p class="plinf" style="font-size:16px">Điểm <b>${esc(p.id)}</b> (${o.k === "top" ? "ĐỈNH – lệch Y" : "HÔNG – cao độ Z"}): <b class="bad">${why}</b>.<br>Kiểm tra chiều cao gương, độ dày ống, offset đường kính.</p>
    <div class="plrow"><label>Chiều cao gương (mm)<input id="pfH" type="number" inputmode="decimal" step="1" value="${c.h || 0}"></label><label>Độ dày ống (mm)<input id="pfT" type="number" inputmode="decimal" step="1" value="${c.t || 0}"></label><label>Offset Ø (mm)<input id="pfD" type="number" inputmode="decimal" step="1" value="${c.d || 0}"></label></div>
    <div class="plinf">+ chiều cao gương = hạ điểm xuống (cao độ hông Z thay đổi theo). + độ dày / Ø = dời điểm vào phía tâm ống (đỉnh: hạ xuống; hông: dời ngang vào tâm). Số đo gốc của máy luôn được giữ, đặt lại 0 là trả về.</div>
    <div class="plbt"><button type="button" id="pfOne">Áp cho điểm này</button><button type="button" id="pfRec">Áp cho ${rec.length} điểm vừa bắn</button><button type="button" id="pfAll">Áp cho toàn bộ (${nAll} điểm)</button></div>
    <label class="chk"><input type="checkbox" id="pfMute"> Không hỏi lại trong lần đo này</label></div>`,
    ()=>{ if($("pfMute") && $("pfMute").checked) PP.offMute = true; }, "Tiếp tục đo");
  const go = list=>{ const h = +$("pfH").value || 0, t = +$("pfT").value || 0, d = +$("pfD").value || 0; if($("pfMute").checked) PP.offMute = true;
    ppOffApply(l, list, h, t, d); $("ctrDlg").hidden = true; toast(`Đã áp offset cho ${list.length} điểm – tính lại độ lệch`, 2200); };
  $("pfOne").onclick = ()=>go([p]); $("pfRec").onclick = ()=>go(rec); $("pfAll").onclick = ()=>go(all.top.concat(all.side).map(x=>x.p));
}
function ppOffApply(l, list, h, t, d){
  const M = ppMembers(l), side = new Set(M.side.map(o=>o.p)), g = plGeom(l), r = (t + d)/1000;
  list.forEach(p=>{ if(p.H != null && p.H0 == null) p.H0 = p.H; const isS = side.has(p);
    delete p.ocv; const o = ppLoc(l, p), sg = o.e >= 0 ? 1 : -1;
    if(p.H0 != null) p.H = p.H0 - h/1000 - (isS ? 0 : r);
    if(isS && r) p.ocv = {x: -sg*g.nx*r, y: -sg*g.ny*r};
    if(h || t || d) p.oc = {h, t, d}; else { delete p.oc; delete p.ocv; if(p.H0 != null){ p.H = p.H0; delete p.H0; } } });
  PP.offMark = pts.length; ppSaveState();
  try{ undoMark(); }catch(e){} save(); DEVVER++; draw(); if(typeof renderTable === "function") try{ renderTable(); }catch(e){} ppBarUi();
}

// giả lập: 1 điểm / 1 m dọc ống trên đường đỉnh hoặc hông (điểm đầu – cuối sát 2 đầu ống làm tham chiếu)
function ppSim(){
  const l = ppPipe(PP.uid); if(!l || l.free || typeof simRunAll !== "function") return;
  const g = plGeom(l), L = plLen(l), sg = (l.sideDir || "R") === "R" ? -1 : 1;
  const zc0 = ch=>ppSimZc(l, ch);
  const one = (k, ch)=>{ const R = ppRadius(l, ch), x = l.a.x + g.ux*ch, y = l.a.y + g.uy*ch, zc = zc0(ch);
    return k === "top" ? {x, y, h: zc + R} : {x: x + g.nx*R*sg, y: y + g.ny*R*sg, h: zc}; };
  const oA = (l.offA != null ? +l.offA : 200)/1000, oB = (l.offB != null ? +l.offB : 200)/1000;
  const chs = [oA]; for(let c = Math.ceil(oA + 0.5); c < L - oB - 0.3; c += 1) chs.push(c); chs.push(L - oB);
  const ks = PP.k === "auto" ? ["top", "side"] : [PP.k], list = [];
  ks.forEach(k=>chs.forEach((c, i)=>list.push(Object.assign(one(k, c), {dev: i === 0 || i === chs.length - 1 ? {dx: 0, dy: 0, dh: 0} : undefined}))));
  simRunAll(list, `Giả lập ${l.name} ${PP.k === "auto" ? "ĐỈNH + HÔNG" : PP_NAME[PP.k]}`);
}

// ---- báo cáo: trang ĐỈNH và trang HÔNG cho mỗi ống có ≥ 2 điểm ----
function ppPipesUsed(){ const L = typeof PLN === "undefined" ? [] : PLN.list.filter(l=>l.kind === "pipe" && l.uid); if(pts.some(p=>p.pp && p.pp.u === "free")) L.push(ppFree()); return L; }
function ppReportList(){ const out = [];
  ppPipesUsed().forEach(l=>{ ["top", "side"].forEach(k=>{ const C = ppCalc(l, k); if(C.ok) out.push({l, k, C}); }); });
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
window.addEventListener("load", ()=>setTimeout(ppBarUi, 500));

// ---- 78: mặt bằng báo cáo ống – đường tâm (CL), viền ống, kích thước chia từ GIỮA ống ra 2 bên ----
// vị trí tính theo mm dọc ống, gốc = ĐẦU ỐNG. Ống vẽ: đầu ống theo bản vẽ (K1 ở đầu ống), giữa = L/2.
// Ống không vẽ: đầu ống = điểm đầu − lùi đầu, giữa = giữa 2 đầu.
function ppDims(l){
  const C = ppCalc(l, "top"); if(!C.ok) return null;
  const rows = C.rows, N = rows.length - 1;
  const oA = l.offA != null ? +l.offA : (l.free ? 0 : 200), oB = l.offB != null ? +l.offB : (l.free ? 0 : 200);
  const base = l.free ? rows[0].ch - oA/1000 : 0;                         // chainage của đầu ống
  const pos = rows.map(r=>(r.ch - base)*1000);
  const dpos = [oA]; for(let i = 1; i <= N; i++) dpos[i] = dpos[i-1] != null && +rows[i].p.ktd > 0 ? dpos[i-1] + (+rows[i].p.ktd) : null;
  const end = l.free ? pos[N] + oB : plLen(l)*1000;
  const Ldes = l.Ltk ? +l.Ltk : !l.free ? Math.round(plLen(l)*1000) : dpos[N] != null ? dpos[N] + oB : null;
  // tổng thực tế: ống vẽ có K1, K2 ở 2 đầu ống → khoảng cách K1–K2 đo được
  let tot = end;
  if(!l.free && CAL.T && (CAL.pairs || []).length >= 2){ const K = CAL.pairs, Lm = Math.hypot(K[1].E - K[0].E, K[1].N - K[0].N), g = plGeom(l);
    const chK = K.slice(0, 2).map(k=>(k.X - l.a.x)*g.ux + (k.Y - l.a.y)*g.uy); if(Math.abs(Math.min(...chK)) < 0.3 && Math.abs(Math.max(...chK) - plLen(l)) < 0.3) tot = Lm*1000; }
  const mid = end/2, dmid = Ldes ? Ldes/2 : null;
  const dims = [];
  // hàng 1: nối tiếp các điểm đỉnh, chia tại GIỮA
  const seq = rows.map((r, i)=>({a: pos[i], d: dpos[i], id: r.p.id})); seq.push({a: mid, d: dmid, mid: true}); seq.sort((u, v)=>u.a - v.a);
  for(let i = 1; i < seq.length; i++){ const u = seq[i-1], v = seq[i]; if(v.a - u.a < 1) continue;
    dims.push({row: 0, a: u.a, b: v.a, act: v.a - u.a, des: u.d != null && v.d != null ? v.d - u.d : null, key: !u.mid && !v.mid ? "ppkt:" + v.id : null}); }
  // hàng 2: đầu ống → điểm đầu (lùi đầu) · → GIỮA · GIỮA → điểm cuối · điểm cuối → cuối ống (lùi cuối)
  if(pos[0] > 0.5) dims.push({row: 1, a: 0, b: pos[0], act: pos[0], des: l.free ? null : oA, key: "ppoa:" + l.uid});
  dims.push({row: 1, a: pos[0], b: mid, act: mid - pos[0], des: dmid != null ? dmid - oA : null});
  dims.push({row: 1, a: mid, b: pos[N], act: pos[N] - mid, des: dmid != null ? dmid - oB : null});
  if(end - pos[N] > 0.5) dims.push({row: 1, a: pos[N], b: end, act: end - pos[N], des: l.free ? null : oB, key: "ppob:" + l.uid});
  // hàng 3: tổng chiều dài ống
  dims.push({row: 2, a: 0, b: end, act: tot, des: Ldes, key: "ppL:" + l.uid});
  return {rows, pos, N, base, end, mid, dims, tol: C.tol, oA, oB};
}
function ppExtents(){ let b = null; ppPipesUsed().forEach(l=>{ const D = ppDims(l); if(!D) return; const g = plGeom(l), R = l.free ? 0 : plMaxR(l);
    const c0 = D.base, c1 = D.base + D.end/1000;
    [[c0, -R], [c0, R], [c1, -R], [c1, R]].forEach(([c, e])=>{ const x = l.a.x + g.ux*c + g.nx*e, y = l.a.y + g.uy*c + g.ny*e; b = b ? {x0: Math.min(b.x0, x), x1: Math.max(b.x1, x), y0: Math.min(b.y0, y), y1: Math.max(b.y1, y)} : {x0: x, x1: x, y0: y, y1: y}; }); });
  return b; }
function ppPlanSVG(X, Y, k){
  let s = ""; const NK = typeof repNK === "function" ? repNK() : 1, fs = 2.0*NK;
  ppPipesUsed().forEach(l=>{
    const D = ppDims(l); if(!D) return;
    const g = plGeom(l), R = l.free ? 0 : plMaxR(l);
    const W = (c, e)=>[+X(l.a.x + g.ux*c + g.nx*(e || 0)), +Y(l.a.y + g.uy*c + g.ny*(e || 0))];
    const p0 = W(0), p1 = W(1); let pu = [p1[0] - p0[0], p1[1] - p0[1]]; const pl = Math.hypot(pu[0], pu[1]) || 1; pu = [pu[0]/pl, pu[1]/pl];
    const pn = [-pu[1], pu[0]];                                   // pháp tuyến trên giấy (xuống dưới khi ống nằm ngang)
    let ang = Math.atan2(pu[1], pu[0])*180/Math.PI; const flip = ang > 90 || ang < -90; if(flip) ang += 180;
    const P = (c, off)=>{ const w = W(c); return [w[0] + pn[0]*off, w[1] + pn[1]*off]; };
    const f2 = v=>v.toFixed(2);
    // viền ống (ống có vẽ) – nét mảnh xám, ghi Ø phía trên
    if(!l.free) plSegs(l).forEach(sg=>{ const r = sg.d/2000; if(!(r > 0)) return; const A = W(sg.c0, -r), B = W(sg.c1, -r), C = W(sg.c1, r), E = W(sg.c0, r);
      s += `<path d="M${f2(A[0])} ${f2(A[1])}L${f2(B[0])} ${f2(B[1])}L${f2(C[0])} ${f2(C[1])}L${f2(E[0])} ${f2(E[1])}Z" fill="none" stroke="#9aa1a8" stroke-width="0.18"/>`;
      const m = W((sg.c0 + sg.c1)/2, 0), up = [m[0] - pn[0]*(r*k + 1.6), m[1] - pn[1]*(r*k + 1.6)];
      s += `<text x="${f2(up[0])}" y="${f2(up[1])}" font-family="Arial" font-size="${f2(fs*0.85)}" fill="#8a929b" text-anchor="middle" transform="rotate(${f2(ang)} ${f2(up[0])} ${f2(up[1])})">Ø${sg.d}</text>`; });
    // đường tâm CL: đỏ nét gạch chấm như CAD
    const e0 = Math.min(D.base, D.base + D.pos[0]/1000), e1 = Math.max(D.base + D.end/1000, D.base + D.pos[D.N]/1000);
    const L0 = W(e0 - 3/k), L1 = W(e1 + 3/k);
    s += `<line x1="${f2(L0[0])}" y1="${f2(L0[1])}" x2="${f2(L1[0])}" y2="${f2(L1[1])}" stroke="${DEVSET.clColRep && DEVSET.clCol ? DEVSET.clCol : "#d81b1b"}" stroke-width="0.25" stroke-dasharray="7 1.2 1.2 1.2"/>`;
    const lt = W(e1 + 4/k); s += `<text x="${f2(lt[0])}" y="${f2(lt[1] + 0.7)}" font-family="Arial" font-size="${f2(fs)}" fill="#d81b1b">CL</text>`;
    // kích thước
    const base = R*k + 7, rowY = [base, base + 6.5*NK, base + 13*NK], tolA = D.tol.abs;
    const chW = v=>D.base + v/1000;                              // mm từ đầu ống → chainage ống
    const dim = (va, vb, row, act, des, key)=>{
      const A = P(chW(va), rowY[row]), B = P(chW(vb), rowY[row]), m = [(A[0] + B[0])/2, (A[1] + B[1])/2];
      let t = `<line x1="${f2(A[0])}" y1="${f2(A[1])}" x2="${f2(B[0])}" y2="${f2(B[1])}" stroke="#222" stroke-width="0.15"/>`;
      [A, B].forEach(Q=>{ t += `<path d="M${f2(Q[0] - pu[0]*0.7 + pn[0]*0.7)} ${f2(Q[1] - pu[1]*0.7 + pn[1]*0.7)}L${f2(Q[0] + pu[0]*0.7 - pn[0]*0.7)} ${f2(Q[1] + pu[1]*0.7 - pn[1]*0.7)}" stroke="#222" stroke-width="0.25"/>`; });
      const am = Math.round(act), hasD = des != null && isFinite(des), dv = hasD ? am - Math.round(des) : 0, bad = hasD && Math.abs(dv) > tolA;
      const tp = [m[0] - pn[0]*(hasD ? 2.6*NK : 0.7), m[1] - pn[1]*(hasD ? 2.6*NK : 0.7)], tp2 = [m[0] - pn[0]*0.6, m[1] - pn[1]*0.6], rot = `rotate(${f2(ang)} ${f2(tp[0])} ${f2(tp[1])})`;
      const txt = `<text x="${f2(tp[0])}" y="${f2(tp[1])}" font-family="Arial" font-size="${f2(fs)}" text-anchor="middle" fill="#222" transform="${rot}">${am}${hasD ? `/${dv > 0 ? "+" : ""}${dv}` : ""}</text>`
        + (hasD ? `<text x="${f2(tp2[0])}" y="${f2(tp2[1])}" font-family="Arial" font-size="${f2(fs*0.9)}" text-anchor="middle" fill="#444" transform="rotate(${f2(ang)} ${f2(tp2[0])} ${f2(tp2[1])})">[${Math.round(des)}]</text>` : "");
      // vượt dung sai: chỉ thêm mây quanh số kích thước
      const cl = bad && typeof cloudSVG === "function" ? cloudSVG(tp[0], (tp[1] + tp2[1])/2 - fs*0.35, Math.max(3.2, String(am).length*fs*0.42 + 1.2), "#C0392B", 0.25).replace("<path ", '<path stroke-dasharray="0.9 0.6" ') : "";
      const hit = `<rect x="${f2(m[0] - 7)}" y="${f2(m[1] - 5)}" width="14" height="5.5" fill="#fff" fill-opacity="0"/>`;
      return t + cl + (key ? `<g data-tx="${key}">${hit}${txt}</g>` : txt); };
    const ext = (va, toRow)=>{ const A = P(chW(va), Math.max(1, R*k + 1)), B = P(chW(va), rowY[toRow] + 1); return `<line x1="${f2(A[0])}" y1="${f2(A[1])}" x2="${f2(B[0])}" y2="${f2(B[1])}" stroke="#9aa1a8" stroke-width="0.1" stroke-dasharray="0.6 0.5"/>`; };
    D.pos.forEach((v, i)=>s += ext(v, i === 0 || i === D.N ? 1 : 0)); s += ext(0, 2) + ext(D.end, 2);
    // vạch GIỮA ống
    const M0 = P(chW(D.mid), -(R*k + 3)), M1 = P(chW(D.mid), rowY[2] + 1.5);
    s += `<line x1="${f2(M0[0])}" y1="${f2(M0[1])}" x2="${f2(M1[0])}" y2="${f2(M1[1])}" stroke="#7a3fb0" stroke-width="0.2" stroke-dasharray="2 1"/>`;
    const ml = P(chW(D.mid), -(R*k + 4)); s += `<text x="${f2(ml[0])}" y="${f2(ml[1])}" font-family="Arial" font-size="${f2(fs*0.9)}" fill="#7a3fb0" text-anchor="middle" font-weight="bold" transform="rotate(${f2(ang)} ${f2(ml[0])} ${f2(ml[1])})">GIỮA</text>`;
    D.dims.forEach(d=>s += dim(d.a, d.b, d.row, d.act, d.des, d.key));
  });
  return s;
}
// bấm vào số kích thước trong xem trước PDF → nhập kích thước thiết kế
function ppTxEdit(key){
  const [kk, id] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)];
  const L = id === "free" ? null : (typeof PLN !== "undefined" ? PLN.list.find(l=>l.uid === id) : null);
  let cur = "", title = "", set;
  if(kk === "ppkt"){ const p = pts.find(q=>q.id === id); if(!p) return false; cur = p.ktd || ""; title = `Kích thước thiết kế tới điểm ${p.id} (mm)`; set = v=>{ if(v > 0) p.ktd = v; else delete p.ktd; }; }
  else if(kk === "ppoa" || kk === "ppob"){ const f = kk === "ppoa" ? "A" : "B"; cur = L ? (L["off" + f] != null ? L["off" + f] : 200) : (PP["fo" + f.toLowerCase()] || 0); title = f === "A" ? "Lùi đầu (mm)" : "Lùi cuối (mm)";
    set = v=>{ if(L) L["off" + f] = v || 0; else PP["fo" + f.toLowerCase()] = v || 0; }; }
  else if(kk === "ppL"){ cur = L ? (L.Ltk || Math.round(plLen(L)*1000)) : (PP.fL || ""); title = "Tổng chiều dài thiết kế (mm)"; set = v=>{ if(L) L.Ltk = v > 0 ? v : null; else PP.fL = v > 0 ? v : null; }; }
  else return false;
  pvTxEdit(key, String(cur), v=>{ set(+String(v).replace(",", ".") || 0); try{ localStorage.setItem("ts16_pl", JSON.stringify({list: PLN.list})); }catch(e){} ppSaveState(); save(); DEVVER++; pvRender(true); toast("Đã lưu " + title, 1600); });
  const t = $("pvTxT"); if(t) t.textContent = title;
  return true;
}
// mốc K nằm sát 1 ống (dùng để bỏ qua đánh giá K ở chế độ ống)
function ppOwnerK(p){ if(typeof PLN === "undefined") return null; const q = disp(p);
  return PLN.list.find(l=>{ if(l.kind !== "pipe") return false; const g = plGeom(l), vx = q.x - l.a.x, vy = q.y - l.a.y, ch = vx*g.ux + vy*g.uy, e = vx*g.nx + vy*g.ny; return ch >= -1 && ch <= plLen(l) + 1 && Math.abs(e) <= plMaxR(l) + 0.5; }) || null; }
// ống chưa nhập cao độ: ước cao độ TÂM từ số đo (hông: đường tham chiếu hông; chỉ có đỉnh: đỉnh − R) → 3D / giả lập thể hiện đúng
// cao độ tâm dùng cho giả lập: có Z ống → Z ống; chưa có → ước từ số đo; chưa có số đo → Cao độ TK (không lấy ô H giả lập để khỏi cộng dồn R)
function ppSimZc(l, ch){ if(plHasZ(l)) return plZabs(l, ch); return DEVSET.htk !== "" && DEVSET.htk != null && isFinite(+DEVSET.htk) ? +DEVSET.htk : 0; }
function ppZcEst(l, ch){
  if(!l.uid || typeof pts === "undefined") return null;
  const C = ppCache(), key = "zc" + l.uid; let f = C.get(key);
  if(f === undefined){ f = null;
    const S = ppCalc(l, "side"), T = ppCalc(l, "top");
    if(S.ok && S.zAt) f = c=>S.zAt(c);
    else if(T.ok && T.A.p.H != null && T.B.p.H != null){ const za = T.A.p.H - T.A.R, zb = T.B.p.H - T.B.R; f = c=>za + (zb - za)*(c - T.A.ch)/((T.B.ch - T.A.ch) || 1e-9); }
    else { const M = ppMembers(l), s = M.side.find(o=>o.p.H != null), t = M.top.find(o=>o.p.H != null);
      if(s) f = ()=>s.p.H; else if(t) f = c=>t.p.H - ppRadius(l, c); }
    C.set(key, f); }
  return f ? f(ch) : null;
}
