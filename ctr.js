/* ---------- Nội suy tâm (menu Chọn chế độ) ----------
   Nhập bán kính thiết kế R + dải ± (mặc định 20 mm) → ra màn hình đo, chạm chọn tâm thiết kế (trước hoặc sau khi bắn đều được).
   App lấy các điểm đo cách tâm đó trong khoảng R − dải … R + dải (mặt bằng, sàn đang xem), đủ ≥ 4 điểm thì khớp đường tròn
   (Kasa đã tâm hoá → Gauss–Newton hình học) ra tâm nội suy. "Xuất điểm" tạo một điểm có tên (TAM1, TAM2…) trong danh sách điểm:
   điểm này chọn được theo tên ở ô K của Reference Line / 4 Point (hoặc gán ngay). Các điểm bề mặt đã dùng được bỏ khỏi báo cáo. */
const CTR = { on: false, R: 200, band: 20, name: "TAM1", c: null, auto: true };
try{ Object.assign(CTR, JSON.parse(localStorage.getItem("ts16_ctr") || "{}")); }catch(e){}
CTR.on = false; CTR.c = null;
function ctrSave(){ try{ localStorage.setItem("ts16_ctr", JSON.stringify({R: CTR.R, band: CTR.band, name: CTR.name, auto: CTR.auto})); }catch(e){} }

// các điểm dùng để nội suy: trong dải quanh tâm thiết kế (theo toạ độ đang hiển thị), không phải điểm tâm đã xuất, cùng sàn đang xem
function ctrPts(){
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

// vẽ trên màn hình đo 2D: tâm thiết kế, 2 vòng dải quét, điểm được dùng, vòng khớp + tâm nội suy
function ctrDraw2D(){
  if(!CTR.on || !CTR.c) return;
  const [cx, cy] = toPx(CTR.c.x, CTR.c.y), s = view.s, r0 = (CTR.R - CTR.band)/1000*s, r1 = (CTR.R + CTR.band)/1000*s, rd = CTR.R/1000*s;
  ctx.save(); ctx.lineWidth = 1.2; ctx.strokeStyle = "#d97706"; ctx.setLineDash([5, 4]);
  [r0, r1].forEach(r=>{ if(r > 0){ ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke(); } });
  ctx.setLineDash([]); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(cx, cy, rd, 0, Math.PI*2); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 9, cy); ctx.lineTo(cx + 9, cy); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 9); ctx.stroke();
  const {P, f} = ctrResult();
  if(ctrMark(P)) setTimeout(()=>draw(), 0);       // điểm vào / ra dải → vẽ lại để bỏ ký hiệu độ lệch của điểm bề mặt
  ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2; P.forEach(p=>{ const q = disp(p), [x, y] = toPx(q.x, q.y); ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI*2); ctx.stroke(); });
  if(f){ const q = disp({E: f.E, N: f.N}), [x, y] = toPx(q.x, q.y);
    ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, f.r*s, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = "#16a34a"; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 12); ctx.stroke();
    ctx.font = "bold 13px " + css("--sans"); ctx.fillText(`${CTR.name} (nội suy)`, x + 10, y - 10); }
  ctx.restore();
}
// thanh dưới màn hình đo khi đang nội suy tâm
function ctrBar(){
  let b = $("ctrBar");
  if(!CTR.on || (typeof V3 !== "undefined" && V3.on)){ if(b) b.hidden = true; return; }
  if(!b){ const W0 = $("wrap"); if(!W0) return; b = document.createElement("div"); b.id = "ctrBar"; b.className = "flbar ctrbar"; W0.appendChild(b);
    b.addEventListener("click", e=>{ const t = e.target.closest("[data-c]"); if(!t) return; const a = t.dataset.c;
      if(a === "pick") ctrPickCentre(); else if(a === "out") ctrExport(); else if(a === "set") ctrPage(); else if(a === "x") ctrStop(); }); }
  const {P, f} = ctrResult();
  let st;
  if(!CTR.c) st = "Chạm <b>Chọn tâm</b> rồi chạm vào tâm thiết kế trên bản vẽ (bắn trước hay sau đều được)";
  else if(!f) st = `${P.length}/4 điểm trong dải R ${CTR.R} ± ${CTR.band} mm`;
  else { const q = disp({E: f.E, N: f.N}), dx = (q.x - CTR.c.x)*1000, dy = (q.y - CTR.c.y)*1000, bad = f.max*1000 > CTR.band;
    st = `<b class="ok">${f.n} điểm</b> · Ø đo ${(f.r*2000).toFixed(1)} (TK ${CTR.R*2}) · lệch tâm ${dx >= 0 ? "+" : ""}${dx.toFixed(1)} / ${dy >= 0 ? "+" : ""}${dy.toFixed(1)} mm · sai số <b class="${bad ? "bad" : "ok"}">${(f.rms*1000).toFixed(1)}</b> mm`; }
  b.innerHTML = `<button type="button" data-c="pick">${CTR.c ? "Chọn lại tâm" : "Chọn tâm"}</button><button type="button" class="flnm" data-c="out"${f ? "" : " disabled"}>Xuất điểm ${esc(CTR.name)}</button>`
    + `<button type="button" data-c="set" aria-label="Cài đặt nội suy tâm">R ${CTR.R} ±${CTR.band}</button><button type="button" data-c="x" aria-label="Thoát nội suy tâm">✕</button><span class="flst">Nội suy tâm · ${st}</span>`;
  b.hidden = false;
}
function ctrPickCentre(){
  if(typeof startPick !== "function") return;
  startPick((x, y)=>{ CTR.c = {x, y}; endPick(); draw(); ctrBar();
    const {P} = ctrResult(); toast(P.length >= 4 ? `Đã chọn tâm – ${P.length} điểm trong dải, xem tâm nội suy` : `Đã chọn tâm – bắn quanh ống (cần ≥ 4 điểm trong dải R ± ${CTR.band} mm)`, 3000); },
    "Chạm vào TÂM THIẾT KẾ của ống trên bản vẽ (tự bắt tâm / đỉnh gần nhất). Esc để huỷ.", true);
}
function ctrStart(){ CTR.on = true; if(typeof homeClose === "function") try{ homeClose(); }catch(e){} if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  draw(); ctrBar(); ctrPickCentre(); }
function ctrStop(){ CTR.on = false; CTR.c = null; ctrMark([]); if(typeof endPick === "function" && typeof pickCb !== "undefined" && pickCb) endPick(); draw(); ctrBar(); }
function ctrExport(){
  const {P, f} = ctrResult(); if(!f){ toast("Chưa đủ 4 điểm trong dải để nội suy tâm", 2500); return; }
  let id = CTR.name || "TAM1"; while(pts.some(p=>p.id === id)) id = typeof incId === "function" ? incId(id) : id + "_";
  const p = { id, E: f.E, N: f.N, H: f.H, t: Date.now(), ctr: { n: f.n, r: f.r, rms: f.rms, max: f.max, R: CTR.R, band: CTR.band, from: P.map(q=>q.id) } };
  P.forEach(q=>{ q.noRep = true; q.ctrOf = id; });          // điểm bề mặt ống đã dùng: bỏ khỏi báo cáo (bật lại được ở danh sách điểm)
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
    <label>Tên điểm tâm tiếp theo<input id="ctrN" type="text" value="${esc(CTR.name)}" maxlength="16"></label>
    <p>App lấy các điểm cách tâm thiết kế từ R − dải đến R + dải, đủ <b>4 điểm</b> trở lên thì nội suy tâm. Chọn tâm trước hay bắn trước đều được.</p></div>`;
  ctrDlg("Nội suy tâm", html, ()=>{ const R = +$("ctrR").value, B = +$("ctrB").value, N = $("ctrN").value.trim();
    if(R > 0) CTR.R = R; if(B > 0) CTR.band = B; if(N) CTR.name = N; ctrSave(); if(CTR.on){ draw(); ctrBar(); } else ctrStart(); }, CTR.on ? "Lưu" : "Ra màn hình đo");
}
function ctrDlg(title, html, ok, okText){
  let d = $("ctrDlg");
  if(!d){ d = document.createElement("div"); d.id = "ctrDlg"; d.className = "pvtx"; d.hidden = true;
    d.innerHTML = `<div class="pvtxc" role="dialog" aria-labelledby="ctrDlgT"><b id="ctrDlgT"></b><div id="ctrDlgB"></div><div class="pvtxb"><button id="ctrDlgOk" class="pri"></button><button id="ctrDlgNo">Huỷ</button></div></div>`;
    document.body.appendChild(d); d.addEventListener("click", e=>{ if(e.target === d) d.hidden = true; }); $("ctrDlgNo").onclick = ()=>{ d.hidden = true; }; }
  $("ctrDlgT").textContent = title; $("ctrDlgB").innerHTML = html; $("ctrDlgOk").textContent = okText || "OK";
  $("ctrDlgOk").onclick = ()=>{ d.hidden = true; ok(); };
  d.querySelectorAll("input").forEach(i=>i.addEventListener("keydown", e=>{ e.stopPropagation(); if(e.key === "Enter") $("ctrDlgOk").click(); }));
  d.hidden = false; setTimeout(()=>{ const i = d.querySelector("input"); if(i){ i.focus(); i.select(); } }, 30);
}
// bọc draw(): vẽ thanh nội suy mỗi lần màn hình đo vẽ lại
window.addEventListener("load", ()=>{ const d0 = window.draw; if(typeof d0 !== "function" || d0.__ctr) return;
  const w = function(){ const r = d0.apply(this, arguments); try{ ctrBar(); }catch(e){} return r; }; w.__ctr = true; window.draw = w; });
