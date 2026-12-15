/* ---------- Nội suy tâm ống (PipeAxis Pro tích hợp – đợt 1) ----------
   Chọn chế độ › Nội suy tâm ống: mở màn hình PipeAxis (pipe/index.html) toàn màn hình trong DCP.
   DCP lo kết nối máy và nút ĐO (GSI / GeoCOM); điểm đo không vào danh sách điểm khung mà vào mặt cắt đang đo
   (tên 1A.1, 1A.2…). Điểm ống lưu trong máy (localStorage ts16_pipe) và trong job; PipeAxis tính tâm, ovality, trục, báo cáo. */
const PIPE = { on: false, sec: "1", list: [], ready: false, frame: null };
try{ const o = JSON.parse(localStorage.getItem("ts16_pipe") || "{}"); if(Array.isArray(o.list)) PIPE.list = o.list; if(o.sec) PIPE.sec = o.sec; }catch(e){}
function pipeSave(){ try{ localStorage.setItem("ts16_pipe", JSON.stringify({sec: PIPE.sec, list: PIPE.list})); }catch(e){} }
function pipeW(){ try{ return PIPE.frame && PIPE.frame.contentWindow && PIPE.frame.contentWindow.DCP ? PIPE.frame.contentWindow.DCP : null; }catch(e){ return null; } }

// lưu file từ PipeAxis (PDF, Excel, CSV, GSI, PNG) qua cầu nối của DCP
window.pipeDesktop = {
  save: async (filename, data)=>{
    let u8;
    if(typeof data === "string") u8 = new TextEncoder().encode(data);
    else if(data && ArrayBuffer.isView(data)) u8 = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    else if(data && typeof data.byteLength === "number") u8 = new Uint8Array(data);          // ArrayBuffer từ khung PipeAxis (khác realm nên không dùng instanceof)
    else u8 = new Uint8Array(0);
    let s = ""; for(let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
    if(!bridge || !bridge.saveFile){ const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([u8])); a.download = filename; a.click(); return {canceled: false}; }
    const r = await bridge.saveFile(s, filename);
    return {canceled: r === null || r === false};
  },
  onSerialList(){}, serialPick(){}
};

/* ---------- 1.61.0: ống là MỘT CHẾ ĐỘ ĐO trên màn đo DCP ----------
   Thanh viền cam (như Nội suy tâm) · ống vẽ trên bản vẽ (trục, từng mặt cắt, mũi tên lệch tâm, điểm đang bắn) ·
   thẻ "Mặt cắt mới nhất" thay "Điểm mới nhất" · tấm "Kết quả" = PipeAxis (đổi màu / chữ theo DCP): bảng, biểu đồ, dung sai, xuất PDF / Excel. */
function pipeOpen(){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  if(typeof CTR !== "undefined" && CTR.on) ctrStop();
  pipeSheetMake();
  PIPE.on = true; document.body.classList.add("pipe-on");
  const t = document.querySelector("#last .fhd b"); if(t){ PIPE._lastT = PIPE._lastT || t.textContent; t.textContent = "Mặt cắt mới nhất"; }
  if(pipeWide()) pipeSheet(true);
  pipeUi(); pipeFit();
  if(!PIPE.list.length) toast("Chế độ ống: bấm ĐO để bắn điểm vào mặt cắt đang đo (≥ 6 điểm / mặt cắt)", 3500);
}
function pipeClose(){
  PIPE.on = false; document.body.classList.remove("pipe-on"); pipeSheet(false);
  const b = $("pipeBar"); if(b) b.hidden = true;
  const t = document.querySelector("#last .fhd b"); if(t && PIPE._lastT) t.textContent = PIPE._lastT;
  try{ if(pts.length && typeof showLast === "function") showLast(pts[pts.length - 1]); else $("lastBody").innerHTML = "—"; }catch(e){}
  try{ draw(); }catch(e){}
}
// tấm Kết quả: khung PipeAxis luôn được tải (để tính), chỉ trượt vào / ra
function pipeSheetMake(){
  let V = $("pipeView"); if(V) return V;
  V = document.createElement("div"); V.id = "pipeView"; V.className = "pipev pipesh"; V.setAttribute("role", "dialog"); V.setAttribute("aria-label", "Kết quả ống");
  V.innerHTML = `<div class="pvh"><b>Kết quả ống</b><span id="pipeHdInfo" class="pipehd"></span><button type="button" id="pipeShX" aria-label="Đóng kết quả">✕</button></div>
    <iframe id="pipeFrame" title="Nội suy tâm ống – kết quả" src="pipe/index.html"></iframe>`;
  document.body.appendChild(V);
  PIPE.frame = $("pipeFrame");
  PIPE.frame.addEventListener("load", ()=>{ PIPE.ready = true; const w = pipeW(); if(!w) return; pipeTheme(); pipeInfoFill(); w.reset(PIPE.list, "Đo trực tiếp – DCP"); pipeUi(); draw(); });
  $("pipeShX").onclick = ()=>pipeSheet(false);
  return V;
}
function pipeWide(){ const W0 = $("wrap"); return (W0 ? W0.getBoundingClientRect().width : innerWidth) >= 820; }
function pipeSheet(on){
  const V = $("pipeView"); if(!V) return;
  if(on){ const W0 = $("wrap"), r = W0 ? W0.getBoundingClientRect() : {top: 100, right: innerWidth, bottom: innerHeight}, wide = pipeWide();
    V.classList.toggle("side", wide); document.body.classList.toggle("pipe-wide", wide);
    V.style.top = Math.max(0, Math.round(r.top)) + "px";
    V.style.right = wide ? Math.max(0, Math.round(innerWidth - r.right)) + "px" : "0px"; V.style.bottom = wide ? Math.max(0, Math.round(innerHeight - r.bottom)) + "px" : "0px";
    pipeTheme(); pipeInfoFill(); }
  V.classList.toggle("open", !!on); PIPE.sheet = !!on;
  const b = $("pipeBar"); if(b){ const k = b.querySelector('[data-p="res"]'); if(k) k.classList.toggle("on", !!on); }
  document.body.classList.toggle("pipe-sheet", !!on);
}
// màu / chữ PipeAxis lấy theo DCP (sáng, tối, ngoài trời)
function pipeTheme(){
  const w = pipeW(); if(!w || !w.theme) return; const cs = getComputedStyle(document.documentElement), g = k=>cs.getPropertyValue(k).trim();
  const dark = document.documentElement.getAttribute("data-theme") === "dark" || (!document.documentElement.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);
  w.theme({"--bg": g("--bg"), "--surface": g("--panel"), "--ink": g("--fg"), "--mute": g("--muted"), "--line": g("--line"), "--grid": g("--chip") || g("--line"),
    "--accent": g("--accent"), "--accent-ink": g("--on-accent"), "--ok": g("--ok"), "--bad": g("--bad"), "--warn": g("--warn"), "--warnbg": g("--warnbg"),
    "--font": g("--sans"), "--mono": g("--sans"), dark});
}
// thông tin báo cáo ống lấy từ form báo cáo DCP (nếu ô còn trống)
function pipeInfoFill(){ const w = pipeW(); if(!w || !w.info || typeof formMerged !== "function") return; try{ const v = formMerged(); w.info({proj: v.project, line: v.item, who: v.issName}); }catch(e){} }
window.pipeChanged = ()=>{ if(PIPE.on){ pipeUi(); try{ draw(); }catch(e){} } };
// đưa ống vào giữa phần bản vẽ còn thấy (trừ tấm Kết quả bên phải)
function pipeFit(){
  if(!PIPE.list.length){ draw(); return; } const W0 = $("wrap"); if(!W0){ draw(); return; } const r = W0.getBoundingClientRect();
  const Q = PIPE.list.map(o=>disp({E: o.p[0], N: o.p[1], H: o.p[2]})), x0 = Math.min(...Q.map(q=>q.x)), x1 = Math.max(...Q.map(q=>q.x)), y0 = Math.min(...Q.map(q=>q.y)), y1 = Math.max(...Q.map(q=>q.y));
  const V = $("pipeView"), sw = PIPE.sheet && V && V.classList.contains("side") ? V.getBoundingClientRect().width : 0, w = Math.max(120, r.width - sw - 60), h = Math.max(120, r.height * 0.6);
  view.s = Math.min(w / Math.max(x1 - x0 + 1.5, 0.5), h / Math.max(y1 - y0 + 1.5, 0.5), 400);
  view.cx = (x0 + x1)/2 + sw/2/view.s; view.cy = (y0 + y1)/2; draw();
}
function pipeRes(){ const w = pipeW(); return w && w.result ? w.result() : null; }
function pipeSecNext(){ const m = PIPE.sec.match(/^(.*?)(\d+)([A-Za-z]*)$/); PIPE.sec = m ? m[1] + (+m[2] + 1) + m[3] : PIPE.sec + "2"; pipeSave(); pipeUi(); draw(); toast("Mặt cắt " + PIPE.sec, 1500); }
function pipeUndo(){ const l = PIPE.list.pop(); if(!l){ toast("Chưa có điểm ống nào", 1500); return; } pipeSave(); const w = pipeW(); if(w) w.undo(); toast("Đã hoàn tác " + l.name, 1800); pipeUi(); draw(); }
function pipeMore(){
  mpick({title: "Nội suy tâm ống", items: [
    {val: "sim", label: "Giả lập 1 mặt cắt", sub: "8 điểm quanh tâm – thử khi chưa có máy"},
    {val: "gsi", label: "Lưu file GSI điểm ống", sub: `${PIPE.list.length} điểm`},
    {val: "clr", label: "Xoá toàn bộ điểm ống", sub: "bắt đầu đoạn ống mới"}],
    onPick: v=>{
      if(v === "gsi"){ const w = pipeW(); if(w) pipeDesktop.save(`ong_${new Date().toISOString().slice(0,10)}.GSI`, w.gsi()); }
      else if(v === "sim") pipeSim();
      else if(v === "clr"){ if(!PIPE.list.length) return; mpick({title: `Xoá ${PIPE.list.length} điểm ống?`, items: [{val: "y", label: "Xoá hết"}, {val: "", label: "Huỷ"}], onPick: y=>{ if(y !== "y") return; PIPE.list = []; PIPE.sec = "1"; pipeSave(); const w = pipeW(); if(w) w.reset([], "Đo trực tiếp – DCP"); pipeUi(); draw(); }}); }
    }});
}
function pipeBar(){
  let b = $("pipeBar");
  if(!PIPE.on || (typeof V3 !== "undefined" && V3.on)){ if(b) b.hidden = true; return; }
  if(!b){ const W0 = $("wrap"); if(!W0) return; b = document.createElement("div"); b.id = "pipeBar"; b.className = "flbar ctrbar pipebar2"; W0.appendChild(b);
    b.addEventListener("click", e=>{ const t = e.target.closest("[data-p]"); if(!t) return; const a = t.dataset.p;
      if(a === "sec"){ if(typeof pvTxEdit === "function") pvTxEdit("pipeSec", PIPE.sec, v=>{ v = String(v || "").trim().replace(/[\s.]/g, ""); if(v){ PIPE.sec = v; pipeSave(); pipeUi(); draw(); } }); }
      else if(a === "new") pipeSecNext(); else if(a === "undo") pipeUndo(); else if(a === "res") pipeSheet(!PIPE.sheet);
      else if(a === "more") pipeMore(); else if(a === "x") pipeClose(); }); }
  const n = PIPE.list.filter(o=>o.sec === PIPE.sec).length, R = pipeRes(), nS = new Set(PIPE.list.map(o=>o.sec)).size;
  const conn = bridge && state === "on";
  const ph = !pipeWide();
  let st = `MC <b>${esc(PIPE.sec)}</b>: ${n}/6 điểm${ph ? "" : ` · điểm tiếp ${esc(PIPE.sec)}.${n + 1}`}`;
  if(R) st += ` · ${R.secs.length} MC${ph ? "" : ` · dài ${R.L.toFixed(2)} m · phương vị ${R.az.toFixed(2)}° · dốc ${R.slope.toFixed(3)} %`} · <b class="${R.allok ? "ok" : "bad"}">${R.allok ? "ĐẠT" : "KHÔNG ĐẠT"}</b>`;
  else if(nS) st += ` · ${nS} MC${ph ? "" : " (cần ≥ 2 MC hợp lệ để dựng trục)"}`;
  if(!conn) st += ` · <span class="bad">chưa kết nối</span>`;
  b.innerHTML = `<button type="button" class="flnm" data-p="sec" title="Đổi mặt cắt đang đo">MC ${esc(PIPE.sec)} ✎</button><button type="button" data-p="new">${ph ? "MC mới" : "Mặt cắt mới"}</button><button type="button" data-p="undo" aria-label="Hoàn tác điểm cuối">↶</button>`
    + `<button type="button" data-p="res" class="${PIPE.sheet ? "on" : ""}">Kết quả</button><button type="button" data-p="more" aria-label="Thêm">⋯</button><button type="button" data-p="x" aria-label="Thoát chế độ ống">✕</button><span class="flst">${ph ? "" : "Nội suy tâm ống · "}${st}</span>`;
  b.hidden = false;
}
// thẻ "Mặt cắt mới nhất" (bảng Điểm mới nhất khi đang ở chế độ ống)
function pipeLast(){
  const B = $("lastBody"); if(!B || !PIPE.on) return;
  const R = pipeRes(), f2 = x=>x.toFixed(2), sg = x=>(x < 0 ? "−" : "+") + Math.abs(x).toFixed(2);
  const cur = PIPE.list.filter(o=>o.sec === PIPE.sec).length;
  const lastSec = PIPE.list.length ? PIPE.list[PIPE.list.length - 1].sec : null;
  const s = R ? (R.secs.find(x=>String(x.name) === String(lastSec)) || R.secs.find(x=>String(x.name) === String(PIPE.sec)) || R.secs[R.secs.length - 1]) : null;
  let h = "";
  if(s){ const pill = s.ref ? `<span class="ppill ref">MỐC</span>` : s.ok ? `<span class="ppill ok">ĐẠT</span>` : `<span class="ppill bad">KHÔNG ĐẠT</span>`;
    const cell = (k, v, bad)=>`<div><i>${k}</i><b${bad ? ' class="bad"' : ""}>${v}</b></div>`;
    h += `<div class="lh"><span class="pid">MC ${esc(s.name)}</span><span class="where">${s.nUsed}/${s.nAll} điểm dùng · cách đầu ống ${f2(s.s)} m</span>${pill}</div>
      <div class="pkv">${cell("Ø trung bình (mm)", (s.dnom*1000).toFixed(1))}${cell("Ovality (%)", f2(s.ovPct), !s.ovOk)}${cell("Ø max / min (mm)", (s.dmax*1000).toFixed(1) + " / " + (s.dmin*1000).toFixed(1))}${cell("Sai số khớp (mm)", (s.rms*1000).toFixed(2))}
      ${cell("Lệch ngang (mm)", s.ref ? "0 · mốc" : sg(s.dH), !s.ref && Math.abs(s.dH) > s.allow)}${cell("Lệch đứng (mm)", s.ref ? "0 · mốc" : sg(s.dV), !s.ref && Math.abs(s.dV) > s.allow)}${cell("Lệch tổng (mm)", s.ref ? "—" : f2(s.total))}${cell("Cho phép (mm)", s.ref ? "—" : "±" + f2(s.allow))}</div>`;
    h += `<div class="pall">Ống ${R.secs.length} MC · dài ${R.L.toFixed(2)} m · phương vị ${R.az.toFixed(2)}° · dốc ${R.slope.toFixed(3)} % · trục ${R.o.axis === "ends" ? "nối mốc MC " + esc(R.refNames.join(", ")) : "khớp nhất"} · lệch lớn nhất <b>${f2(R.maxdev)}</b> mm · ovality lớn nhất ${f2(R.ovMax.ovPct)} % (MC ${esc(R.ovMax.name)}) · <b class="${R.allok ? "ok" : "bad"}">${R.allok ? "ĐẠT" : "KHÔNG ĐẠT"}</b></div>`; }
  else h += `<div class="lh"><span class="pid">Chưa có kết quả</span></div><div class="pall">Cần ≥ 6 điểm mỗi mặt cắt và ≥ 2 mặt cắt hợp lệ để nội suy tâm và dựng trục ống.</div>`;
  h += `<div class="pall">Đang đo <b>MC ${esc(PIPE.sec)}</b>: ${cur} điểm${cur < 6 ? ` – cần thêm ${6 - cur}` : ""}.</div>`;
  B.innerHTML = h;
}
// vẽ ống trên màn đo 2D (gọi trong draw)
function pipeDraw2D(){
  if(!PIPE.on || typeof ctx === "undefined") return;
  const R = pipeRes(), s = view.s, P = q=>{ const d = disp({E: q[0], N: q[1], H: q[2]}); return toPx(d.x, d.y); };
  ctx.save();
  // điểm ống: mặt cắt đang đo (cam, to), mặt cắt khác (xám nhỏ)
  PIPE.list.forEach(o=>{ const [x, y] = P(o.p), cur = o.sec === PIPE.sec; ctx.fillStyle = cur ? "#d97706" : "#94a3b8"; ctx.beginPath(); ctx.arc(x, y, cur ? 4 : 2.2, 0, Math.PI*2); ctx.fill(); });
  if(R){
    const tt = R.secs.map(x=>{ const v = [x.ctr[0] - R.p0[0], x.ctr[1] - R.p0[1], x.ctr[2] - R.p0[2]]; return v[0]*R.d[0] + v[1]*R.d[1] + v[2]*R.d[2]; });
    const t0 = Math.min(...tt) - 0.4, t1 = Math.max(...tt) + 0.4, A = P([R.p0[0] + R.d[0]*t0, R.p0[1] + R.d[1]*t0, R.p0[2] + R.d[2]*t0]), Bq = P([R.p0[0] + R.d[0]*t1, R.p0[1] + R.d[1]*t1, R.p0[2] + R.d[2]*t1]);
    ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 1.4; ctx.setLineDash([16, 4, 3, 4]); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(Bq[0], Bq[1]); ctx.stroke(); ctx.setLineDash([]);
    const mx = Math.max(0.5, ...R.secs.filter(x=>!x.ref).map(x=>x.total)), k = Math.min(10, 46 / mx);   // px / mm – mũi tên phóng đại
    ctx.font = "bold 13px " + css("--sans"); ctx.textBaseline = "middle";
    R.secs.forEach(x=>{
      const col = x.ref ? "#2563eb" : x.ok ? "#16a34a" : "#dc2626";
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
      for(let i = 0; i <= 48; i++){ const t = i/48*Math.PI*2, c = Math.cos(t)*x.R, w = Math.sin(t)*x.R, q = P([x.ctr[0] + x.u[0]*c + x.w[0]*w, x.ctr[1] + x.u[1]*c + x.w[1]*w, x.ctr[2] + x.u[2]*c + x.w[2]*w]); if(i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
      ctx.stroke();
      const C = P(x.ctr); ctx.beginPath(); ctx.moveTo(C[0] - 6, C[1]); ctx.lineTo(C[0] + 6, C[1]); ctx.moveTo(C[0], C[1] - 6); ctx.lineTo(C[0], C[1] + 6); ctx.stroke();
      let hx = C[0], hy = C[1];
      if(!x.ref && x.total > 0.005){ const F = P(x.foot); let dx = C[0] - F[0], dy = C[1] - F[1], L = Math.hypot(dx, dy);
        if(L < 1e-6){ const hp = P([x.foot[0] + R.h[0]*0.01, x.foot[1] + R.h[1]*0.01, x.foot[2]]); dx = (hp[0] - F[0]) * Math.sign(x.dH || 1); dy = (hp[1] - F[1]) * Math.sign(x.dH || 1); L = Math.hypot(dx, dy) || 1; }
        const len = Math.max(12, x.total * k), ux = dx/L, uy = dy/L; hx = F[0] + ux*len; hy = F[1] + uy*len;
        ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(F[0], F[1]); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - ux*10 - uy*4.5, hy - uy*10 + ux*4.5); ctx.lineTo(hx - ux*10 + uy*4.5, hy - uy*10 - ux*4.5); ctx.closePath(); ctx.fill(); }
      // nhãn cạnh đầu mũi tên (hoặc cạnh tâm nếu là mốc)
      const t1 = `MC ${x.name}${x.ref ? " · mốc" : ` · ${x.total.toFixed(2)}`}`, t2 = x.ref ? `Ø ${(x.dnom*1000).toFixed(1)}` : `↔${(x.dH < 0 ? "−" : "+") + Math.abs(x.dH).toFixed(2)}  ↕${(x.dV < 0 ? "−" : "+") + Math.abs(x.dV).toFixed(2)}`;
      const lx = hx + 8, ly = hy - 9, w = Math.max(ctx.measureText(t1).width, ctx.measureText(t2).width);
      ctx.fillStyle = css("--panel") || "#fff"; ctx.globalAlpha = 0.85; ctx.fillRect(lx - 3, ly - 9, w + 6, 36); ctx.globalAlpha = 1;
      ctx.fillStyle = col; ctx.fillText(t1, lx, ly); ctx.font = "12px " + css("--sans"); ctx.fillText(t2, lx, ly + 17); ctx.font = "bold 13px " + css("--sans");
    });
    ctx.textBaseline = "alphabetic";
  }
  // nhãn mặt cắt đang đo
  const cur = PIPE.list.filter(o=>o.sec === PIPE.sec);
  if(cur.length){ let x = 0, y = 0; cur.forEach(o=>{ const q = P(o.p); x += q[0]; y += q[1]; }); x /= cur.length; y /= cur.length;
    ctx.font = "bold 13px " + css("--sans"); ctx.fillStyle = "#b45309"; ctx.fillText(`MC ${PIPE.sec} · ${cur.length}/6`, x + 10, y - 14); }
  ctx.restore();
}
function pipeUi(){
  if(!PIPE.on) return;
  pipeBar(); pipeLast();
  const R = pipeRes(), h = $("pipeHdInfo"); if(h) h.innerHTML = R ? `${R.secs.length} MC · <b class="${R.allok ? "ok" : "bad"}">${R.allok ? "ĐẠT" : "KHÔNG ĐẠT"}</b>` : `${PIPE.list.length} điểm`;
}
// điểm đo mới khi đang ở chế độ ống (gọi từ handleLine): vào mặt cắt đang đo, không vào danh sách điểm khung
function pipeAdd(p){
  const n = PIPE.list.filter(o=>o.sec === PIPE.sec).length + 1, o = {sec: PIPE.sec, name: PIPE.sec + "." + n, p: [p.E, p.N, p.H == null ? 0 : p.H], t: Date.now()};
  PIPE.list.push(o); pipeSave();
  const w = pipeW(); if(w) w.add(o);
  log(`  Ống: ${o.name}  E ${p.E.toFixed(4)}  N ${p.N.toFixed(4)}  Z ${(p.H || 0).toFixed(4)}`);
  if(typeof measSt === "function") measSt(`Đã lưu ${o.name}`, "ok", 2500);
  if(typeof beep === "function") try{ beep("rec"); }catch(e){}
  pipeUi();
}
// giả lập: 1 vòng 8 điểm quanh tâm đi dần dọc trục (để thử khi chưa có máy)
function pipeSim(){
  const k = new Set(PIPE.list.map(o=>o.sec)).size, R = 0.6 + (Math.random() - 0.5)*0.004, ch = k * 2.2, az = 0.3;
  const cx = 1000 + ch*Math.cos(az), cy = 2000 + ch*Math.sin(az), cz = 10 + ch*0.003 + (Math.random() - 0.5)*0.004;
  for(let i = 0; i < 8; i++){ const t = i/8*Math.PI*2, u = R*Math.cos(t), v = R*Math.sin(t);
    pipeAdd({E: cx - u*Math.sin(az) + (Math.random() - 0.5)*0.002, N: cy + u*Math.cos(az) + (Math.random() - 0.5)*0.002, H: cz + v}); }
  pipeSecNext();
}

/* ---------- 1.62.0: trang ống trong báo cáo DCP (cùng khung, đầu trang, chân trang, đánh số trang) ----------
   Trang 1: tổng hợp + mặt bằng (lệch ngang ↔) + mặt đứng (lệch đứng ↕) dọc trục ống, mũi tên phóng đại, số cạnh đầu mũi tên.
   Trang 2+: bảng kết quả từng mặt cắt. Tiếp theo: bảng điểm đo từng mặt cắt (toạ độ, sai lệch so với vòng khớp, dùng / loại). */
setTimeout(()=>{ try{ if(PIPE.list.length) pipeSheetMake(); }catch(e){} }, 1500);       // tải sẵn để báo cáo tính được kết quả ống
function pipeRepOn(){ return REP.pipeRep !== false && PIPE.list.length && !!pipeRes(); }
function pipeRepRows(){ const R = pipeRes(), L = []; if(!R) return L; R.secs.forEach(s=>s.names.forEach((nm, i)=>L.push({s, nm, p: s.pts[i], use: s.flags[i], res: s.resEall[i]*1000, warn: s.warn[i]}))); return L; }
const PIPE_PER = 32;
function pipeReportPageCount(){ if(!pipeRepOn()) return 0; const R = pipeRes(); return 1 + Math.max(1, Math.ceil(R.secs.length / PIPE_PER)) + Math.max(1, Math.ceil(pipeRepRows().length / PIPE_PER)); }
// một dải (mặt bằng hoặc mặt đứng): ống nằm ngang theo chiều dài, mũi tên lệch vuông góc trục
function pipeRepStrip(R, key, title, W, H){
  const secs = R.secs, Lm = Math.max(R.L, 0.01), D = Math.max(...secs.map(x=>x.dnom)), padL = 18, padR = 18, ax = H/2 + 1;
  const sc = Math.min((W - padL - padR) / Lm, (H*0.42) / D), x0 = padL + ((W - padL - padR) - Lm*sc)/2, X = t=>x0 + t*sc, r = D/2*sc;
  const mx = Math.max(0.5, ...secs.map(x=>Math.max(Math.abs(x[key]), x.allow || 0))), ka = (H*0.29) / mx;      // đơn vị vẽ / mm – lớn nhất (lệch hoặc dung sai) chạm gần 1/3 dải
  let g = `<text x="4" y="7" font-size="5" font-weight="bold" fill="#0f4c5c">${title}</text>`;
  g += `<rect x="${X(0)}" y="${ax - r}" width="${Lm*sc}" height="${2*r}" fill="#f4f7f9" stroke="#6e7378" stroke-width="0.35"/>`;
  g += `<line x1="${X(0) - 8}" y1="${ax}" x2="${X(Lm) + 8}" y2="${ax}" stroke="#d81b1b" stroke-width="0.3" stroke-dasharray="6 1.5 1 1.5"/>`;
  g += `<text x="${X(Lm) + 9}" y="${ax + 1.3}" font-size="3.6" fill="#d81b1b">CL</text>`;
  // đường giới hạn dung sai ±cho phép (cam đứt)
  const env = sgn=>secs.map((s, i)=>`${i ? "L" : "M"}${X(s.s).toFixed(2)} ${(ax - sgn*s.allow*ka).toFixed(2)}`).join(" ");
  g += `<path d="${env(1)}" fill="none" stroke="#e8862a" stroke-width="0.35" stroke-dasharray="2 1.2"/><path d="${env(-1)}" fill="none" stroke="#e8862a" stroke-width="0.35" stroke-dasharray="2 1.2"/>`;
  { const s0 = secs[0]; g += `<text x="${X(s0.s) - 2}" y="${ax - s0.allow*ka + 1}" font-size="3.2" text-anchor="end" fill="#e8862a">+${s0.allow.toFixed(1)}</text><text x="${X(s0.s) - 2}" y="${ax + s0.allow*ka + 1}" font-size="3.2" text-anchor="end" fill="#e8862a">−${s0.allow.toFixed(1)}</text>`; }
  const yl = ax + Math.max(r, ...secs.map(s=>s.allow*ka)) + 5;      // nhãn mặt cắt nằm dưới ống và đường dung sai
  secs.forEach(s=>{
    const x = X(s.s), col = s.ref ? "#1d4ed8" : (Math.abs(s[key]) <= s.allow ? "#1d7f3f" : "#c0261e");
    g += `<line x1="${x}" y1="${ax - r - 3}" x2="${x}" y2="${yl - 3.5}" stroke="#9aa6b1" stroke-width="0.25" stroke-dasharray="1.2 0.8"/>`;
    g += `<text x="${x}" y="${yl}" font-size="3.8" text-anchor="middle" font-weight="bold" fill="#33424d">MC ${esc(s.name)}</text><text x="${x}" y="${yl + 4.3}" font-size="3.2" text-anchor="middle" fill="#6b7782">${(s.s*1000).toFixed(0)}</text>`;
    if(s.ref){ g += `<circle cx="${x}" cy="${ax}" r="1.4" fill="#1d4ed8"/><text x="${x + 2.2}" y="${ax - 2.2}" font-size="3.6" fill="#1d4ed8">mốc</text>`; return; }
    const v = s[key], L = Math.max(2.5, Math.abs(v)*ka), dir = v >= 0 ? -1 : 1, y1 = ax + dir*L;   // + lên trên (trái tuyến / lên)
    g += `<line x1="${x}" y1="${ax}" x2="${x}" y2="${y1 - dir*1.8}" stroke="${col}" stroke-width="0.55"/><path d="M${x} ${y1} L${x - 1.1} ${y1 - dir*2.6} L${x + 1.1} ${y1 - dir*2.6} Z" fill="${col}"/>`;
    g += `<text x="${x + 1.6}" y="${y1 + (dir < 0 ? 1.2 : 2.2)}" font-size="4" font-weight="bold" fill="${col}">${(v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1)}</text>`;
  });
  g += `<text x="${W - 4}" y="7" font-size="3.4" text-anchor="end" fill="#6b7782">mũi tên phóng đại · ${key === "dH" ? "+ = lệch phải tuyến (nhìn theo chiều đầu → cuối ống)" : "+ = cao hơn trục"}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:${H}mm;display:block;border:0.3mm solid #8fb3bb;margin-bottom:3mm">${g}</svg>`;
}
function pipeReportPages(head, start, total){
  const R = pipeRes(); if(!R) return ""; const w = pipeW(), f1 = v=>v.toFixed(1), f2 = v=>v.toFixed(2), sg = v=>(v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);
  let pg = start, html = "";
  const kp = (l, v, c, i)=>`<div${c ? ` class="${c}"` : ""}><span>${l}</span><b${String(v).length > 14 ? ' class="sm"' : ""}>${v}</b>${i ? `<i>${i}</i>` : ""}</div>`;
  const nPts = R.secs.reduce((a, x)=>a + x.nAll, 0), nUse = R.secs.reduce((a, x)=>a + x.nUsed, 0);
  const kpi = `<div class="kpi" style="margin-bottom:3mm">${kp("Kết luận", R.allok ? "ĐẠT" : "KHÔNG ĐẠT", R.allok ? "ok" : "bad")}${kp("Mặt cắt / điểm", R.secs.length + " / " + nPts, "", nUse + " điểm dùng")}${kp("Chiều dài ống", (R.L*1000).toFixed(0) + " mm")}
    ${kp("Phương vị trục", R.az.toFixed(4) + "°", "", "độ dốc " + R.slope.toFixed(3) + " %")}${kp("Lệch tâm lớn nhất", f2(R.maxdev) + " mm", R.devAllOk ? "ok" : "bad")}${kp("Ovality lớn nhất", f2(R.ovMax.ovPct) + " %", R.ovAllOk ? "ok" : "bad", "MC " + esc(R.ovMax.name))}
    ${kp("Trục dựng theo", R.o.axis === "ends" ? "Nối mốc " + esc(R.refNames.join(", ")) : "Khớp nhất mọi tâm", "")}${kp("Dung sai lệch tâm", esc(w && w.tolTxt ? w.tolTxt() : ""), "")}</div>`;
  const note = `<div style="font-size:8.5pt;color:#33424d;margin:-1mm 0 3mm">Phương pháp nội suy tâm: <b>${esc(w && w.methTxt ? w.methTxt() : "")}</b>${R.o.ovTol > 0 ? ` · dung sai ovality ${R.o.ovTol} %` : ""} · lệch ngang ↔ đo vuông góc trục trên mặt bằng, lệch đứng ↕ đo theo phương thẳng đứng · gốc chiều dài = mặt cắt đầu tiên.</div>`;
  html += `<section class="page">${head(pg++, total)}<h2>Nội suy tâm ống – tổng hợp, mặt bằng và mặt đứng trục ống</h2>${kpi}${note}
    ${pipeRepStrip(R, "dH", "MẶT BẰNG – LỆCH NGANG ↔ (mm)", 400, 92)}${pipeRepStrip(R, "dV", "MẶT ĐỨNG – LỆCH ĐỨNG ↕ (mm)", 400, 92)}
    <div class="legend" style="grid-template-columns:repeat(4,1fr)"><div><i style="background:#1d4ed8"></i>Mặt cắt mốc (dựng trục)</div><div><i style="background:#1d7f3f"></i>Đạt dung sai</div><div><i style="background:#c0261e"></i>Vượt dung sai</div><div><span style="display:inline-block;width:7mm;border-top:0.4mm dashed #e8862a;vertical-align:middle;margin-right:1.5mm"></span>Giới hạn dung sai ±cho phép</div></div><div style="font-size:8pt;color:#6b7782;margin-top:1.5mm">Số dưới mặt cắt: khoảng cách tới đầu ống (mm). Ống vẽ theo tỉ lệ thật; mũi tên lệch và đường dung sai phóng đại cùng một tỉ lệ.</div></section>`;
  // bảng mặt cắt
  const th1 = `<tr><th rowspan="2">MC</th><th rowspan="2">Cách đầu<br>ống (mm)</th><th rowspan="2">Điểm<br>dùng/tổng</th><th colspan="4">Đường kính (mm)</th><th colspan="3">Toạ độ tâm (m)</th><th colspan="4">Lệch tâm so với trục (mm)</th><th rowspan="2">Sai số<br>khớp (mm)</th><th rowspan="2">Kết quả</th></tr>
    <tr><th>Ø TB</th><th>Ø max</th><th>Ø min</th><th>Ovality %</th><th>E</th><th>N</th><th>Z</th><th>Ngang ↔</th><th>Đứng ↕</th><th>Tổng</th><th>Cho phép</th></tr>`;
  for(let i = 0; i < R.secs.length; i += PIPE_PER){
    const trs = R.secs.slice(i, i + PIPE_PER).map(s=>`<tr${!s.ok ? ' class="bad"' : ""}><td class="l"><b>${esc(s.name)}</b>${s.ref ? ' <span class="k">· mốc</span>' : ""}</td><td>${(s.s*1000).toFixed(0)}</td><td>${s.nUsed}/${s.nAll}</td>
      <td>${f1(s.dnom*1000)}</td><td>${f1(s.dmax*1000)}</td><td>${f1(s.dmin*1000)}</td><td${s.ovOk ? "" : ' style="color:#c0261e;font-weight:bold"'}>${f2(s.ovPct)}</td>
      <td>${s.ctr[0].toFixed(4)}</td><td>${s.ctr[1].toFixed(4)}</td><td>${s.ctr[2].toFixed(4)}</td>
      <td>${s.ref ? "0 (mốc)" : sg(s.dH)}</td><td>${s.ref ? "0 (mốc)" : sg(s.dV)}</td><td><b>${s.ref ? "—" : f2(s.total)}</b></td><td>${s.ref ? "—" : "±" + f2(s.allow)}</td><td>${f2(s.rms*1000)}</td>
      <td class="${s.ok ? "ok" : "bad"}">${s.ref ? "Mốc" : s.ok ? "Đạt" : !s.devOk ? "Vượt lệch" : "Vượt ovality"}</td></tr>`).join("");
    html += `<section class="page">${head(pg++, total)}<h2>Nội suy tâm ống – kết quả từng mặt cắt${R.secs.length > PIPE_PER ? ` (${i/PIPE_PER + 1})` : ""}</h2><table><thead>${th1}</thead><tbody>${trs}</tbody></table>
      <div style="font-size:8pt;color:#6b7782;margin-top:2mm">Ø max / Ø min / ovality theo elip khớp; sai số khớp = RMS khoảng cách các điểm dùng tới đường khớp; cho phép = dung sai lệch tâm tại vị trí mặt cắt.</div></section>`;
  }
  // bảng điểm đo
  const P = pipeRepRows(), th2 = `<tr><th>MC</th><th>Điểm</th><th>E (m)</th><th>N (m)</th><th>Z (m)</th><th>Sai lệch so với đường khớp (mm)</th><th>Trạng thái</th></tr>`;
  for(let i = 0; i < Math.max(1, P.length); i += PIPE_PER){
    const trs = P.slice(i, i + PIPE_PER).map(o=>`<tr${!o.use ? ' class="bad"' : ""}><td class="l">${esc(o.s.name)}</td><td class="l">${esc(o.nm)}</td><td>${o.p[0].toFixed(4)}</td><td>${o.p[1].toFixed(4)}</td><td>${o.p[2].toFixed(4)}</td><td>${(o.res >= 0 ? "+" : "−") + Math.abs(o.res).toFixed(2)}</td>
      <td class="l">${!o.use ? "Loại (sai số thô)" : o.warn ? "Dùng · cần xem lại" : "Dùng"}</td></tr>`).join("");
    html += `<section class="page">${head(pg++, total)}<h2>Nội suy tâm ống – điểm đo từng mặt cắt${P.length > PIPE_PER ? ` (${i/PIPE_PER + 1})` : ""}</h2><table><thead>${th2}</thead><tbody>${trs}</tbody></table></section>`;
  }
  return html;
}
