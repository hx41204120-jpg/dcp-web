/* ---------- Đo khoảng cách trên màn hình đo (Bản vẽ › Đo khoảng cách) ----------
   Đo thẳng: kích thước theo phương X hoặc Y (như DIMLINEAR) – tự chọn theo phương dài hơn, hoặc người dùng chọn.
   Đo xiên: khoảng cách thật trên mặt bằng giữa 2 điểm (như DIMALIGNED); 2 điểm có cao độ → thêm ΔZ và cự ly xiên 3D.
   Điểm chạm tự bắt vào điểm đo, node hình thang, đầu / mối nối ống, giao trục bản vẽ. Kích thước giữ lại trên bản vẽ,
   lưu trong máy (ts16_meas) và trong job; chọn bằng "Chọn đối tượng" để sửa chữ / xoá. */
const MEAS = { list: [] };
try{ const o = JSON.parse(localStorage.getItem("ts16_meas") || "null"); if(o && Array.isArray(o.list)) MEAS.list = o.list; }catch(e){}
function meSave(){ try{ localStorage.setItem("ts16_meas", JSON.stringify({list: MEAS.list})); }catch(e){} try{ undoMark(); }catch(e){} }
// số đo của 1 kích thước (m)
function meVal(m){ const dx = m.b.x - m.a.x, dy = m.b.y - m.a.y, L2 = Math.hypot(dx, dy), dz = m.a.H != null && m.b.H != null ? m.b.H - m.a.H : null;
  const lin = m.mode === "lin" ? (m.ax === "y" ? Math.abs(dy) : Math.abs(dx)) : null;
  return {dx, dy, L2, dz, L3: dz == null ? null : Math.hypot(L2, dz), v: m.mode === "lin" ? lin : L2}; }
function meText(m){ if(m.txt != null && m.txt !== "") return String(m.txt); const v = meVal(m); return String(Math.round(v.v*1000)); }
function meNew(mode, done){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  const nm = mode === "lin" ? "Đo thẳng" : "Đo xiên";
  plPickPt(nm + ": chạm ĐIỂM 1 (bắt điểm đo / node / giao trục). Esc để huỷ.", a=>{
    plPickPt(nm + ": chạm ĐIỂM 2. Esc để huỷ.", b=>{
      const m = {mode, a, b, off: 0, txt: null, ax: Math.abs(b.y - a.y) > Math.abs(b.x - a.x) ? "y" : "x"};
      MEAS.list.push(m); meSave(); draw(); meShow(MEAS.list.length - 1, true); if(done) done(); }); });
}
// bảng kết quả: số đo, ΔX ΔY ΔZ, xiên 3D; đổi phương (đo thẳng), dời đường kích thước, sửa chữ, xoá
function meShow(i, fresh){
  const m = MEAS.list[i]; if(!m) return; const v = meVal(m), mm = x=>x == null ? "—" : Math.round(x*1000) + " mm";
  const html = `<div class="plset">
    <table class="plt"><tbody>
      <tr><th>${m.mode === "lin" ? "Đo thẳng theo " + m.ax.toUpperCase() : "Đo xiên (mặt bằng)"}</th><td><b style="font-size:1.3em">${mm(v.v)}</b></td></tr>
      <tr><th>ΔX / ΔY</th><td>${mm(v.dx)} / ${mm(v.dy)}</td></tr>
      <tr><th>ΔZ</th><td>${v.dz == null ? "— (điểm chưa có cao độ)" : mm(v.dz)}</td></tr>
      <tr><th>Cự ly xiên 3D</th><td>${mm(v.L3)}</td></tr>
      ${m.a.pid || m.b.pid ? `<tr><th>Điểm</th><td>${esc(m.a.pid || "·")} → ${esc(m.b.pid || "·")}</td></tr>` : ""}
    </tbody></table>
    ${m.mode === "lin" ? `<div class="plbt"><button type="button" id="meAx">Đổi phương đo: ${m.ax === "x" ? "X → Y" : "Y → X"}</button></div>` : ""}
    <div class="plrow"><label>Dời đường kích thước (mm, ±)<input id="meOff" type="number" inputmode="decimal" step="50" value="${Math.round((+m.off || 0)*1000)}"></label>
      <label>Chữ hiển thị (trống = số đo)<input id="meTxt" type="text" maxlength="24" value="${m.txt == null ? "" : esc(m.txt)}"></label></div>
    <div class="plbt"><button type="button" id="meDel" class="bad">Xoá kích thước này</button></div></div>`;
  ctrDlg(fresh ? "Kết quả đo khoảng cách" : "Kích thước", html, ()=>{ rd(); meSave(); draw(); }, "Giữ trên bản vẽ");
  const rd = ()=>{ m.off = (+$("meOff").value || 0)/1000; const t = $("meTxt").value.trim(); m.txt = t === "" ? null : t; };
  ["meOff", "meTxt"].forEach(id=>$(id).onchange = ()=>{ rd(); meSave(); draw(); });
  if($("meAx")) $("meAx").onclick = ()=>{ rd(); m.ax = m.ax === "x" ? "y" : "x"; meSave(); draw(); meShow(i, fresh); };
  $("meDel").onclick = ()=>{ $("ctrDlg").hidden = true; MEAS.list.splice(i, 1); meSave(); draw(); toast("Đã xoá kích thước – bấm ↶ để khôi phục", 2200); };
}
// hình học đường kích thước trên màn hình (px): 2 chân, đường kích thước, vị trí chữ
function meGeom(m){
  const A = toPx(m.a.x, m.a.y), B = toPx(m.b.x, m.b.y), off = (+m.off || 0)*view.s;
  let p1, p2, ex1, ex2;
  if(m.mode === "lin"){
    if(m.ax === "x"){ const y = Math.min(A[1], B[1]) - 28 - off; p1 = [A[0], y]; p2 = [B[0], y]; }
    else { const x = Math.max(A[0], B[0]) + 28 + off; p1 = [x, A[1]]; p2 = [x, B[1]]; }
  } else { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = dy/L, ny = -dx/L, k = 22 + off; p1 = [A[0] + nx*k, A[1] + ny*k]; p2 = [B[0] + nx*k, B[1] + ny*k]; }
  ex1 = [A, p1]; ex2 = [B, p2];
  return {A, B, p1, p2, ex1, ex2, mid: [(p1[0] + p2[0])/2, (p1[1] + p2[1])/2]};
}
function meDraw2D(){
  if(!MEAS.list.length) return;
  const col = "#7a3fd1", fg = css("--plot") || "#fff";
  ctx.save(); ctx.setLineDash([]);
  MEAS.list.forEach((m, i)=>{
    const G = meGeom(m), line = (a, b)=>{ ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.globalAlpha = 0.6; line(G.ex1[0], G.ex1[1]); line(G.ex2[0], G.ex2[1]); ctx.globalAlpha = 1;
    ctx.lineWidth = MEAS.sel === i ? 3 : 1.6; line(G.p1, G.p2);
    const a = Math.atan2(G.p2[1] - G.p1[1], G.p2[0] - G.p1[0]), h = 10, w = 0.32;
    [[G.p1, a + Math.PI], [G.p2, a]].forEach(([q, t])=>{ ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - h*Math.cos(t - w), q[1] - h*Math.sin(t - w)); ctx.lineTo(q[0] - h*Math.cos(t + w), q[1] - h*Math.sin(t + w)); ctx.closePath(); ctx.fill(); });
    [G.A, G.B].forEach(q=>{ ctx.beginPath(); ctx.arc(q[0], q[1], 3, 0, Math.PI*2); ctx.fill(); });
    let ang = a; if(ang > Math.PI/2) ang -= Math.PI; if(ang < -Math.PI/2) ang += Math.PI;
    const v = meVal(m), t = meText(m), sub = m.mode === "ali" && v.dz != null && (m.txt == null || m.txt === "") ? `ΔZ ${Math.round(v.dz*1000)} · 3D ${Math.round(v.L3*1000)}` : "";
    ctx.save(); ctx.translate(G.mid[0], G.mid[1]); ctx.rotate(ang); ctx.font = "bold 13px " + css("--mono"); ctx.textAlign = "center";
    const tw = ctx.measureText(t).width; ctx.fillStyle = fg; ctx.fillRect(-tw/2 - 3, -20, tw + 6, 16); ctx.fillStyle = col; ctx.fillText(t, 0, -7);
    if(sub){ ctx.font = "11px " + css("--mono"); const sw = ctx.measureText(sub).width; ctx.fillStyle = fg; ctx.fillRect(-sw/2 - 3, 4, sw + 6, 14); ctx.fillStyle = col; ctx.fillText(sub, 0, 15); }
    ctx.restore();
    m._hit = {mid: G.mid, p1: G.p1, p2: G.p2};
  });
  ctx.restore();
}
// kích thước gần chỗ chạm (px màn hình)
function meHit(px, py){
  let best = null;
  MEAS.list.forEach((m, i)=>{ const h = m._hit; if(!h) return; const dx = h.p2[0] - h.p1[0], dy = h.p2[1] - h.p1[1], L2 = dx*dx + dy*dy || 1;
    const t = Math.max(0, Math.min(1, ((px - h.p1[0])*dx + (py - h.p1[1])*dy)/L2)), d = Math.min(Math.hypot(px - (h.p1[0] + dx*t), py - (h.p1[1] + dy*t)), Math.hypot(px - h.mid[0], py - h.mid[1]));
    if(d < 22 && (!best || d < best.d)) best = {i, d}; });
  return best;
}
// 1.69.0: hình học kích thước theo toạ độ bản vẽ (m) cho DXF – khoảng cách đường kích thước như lúc xem ở 1:50 (28 / 22 px ≈ 0,3 m) + phần đã dời
function meWorld(m){ const A = [m.a.x, m.a.y], B = [m.b.x, m.b.y], off = 0.3 + (+m.off || 0); let a, b, ang = null;
  if(m.mode === "lin"){ if(m.ax === "x"){ const y = Math.max(A[1], B[1]) + off; a = [A[0], y]; b = [B[0], y]; ang = 0; } else { const x = Math.max(A[0], B[0]) + off; a = [x, A[1]]; b = [x, B[1]]; ang = 90; } }
  else { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L; a = [A[0] + nx*off, A[1] + ny*off]; b = [B[0] + nx*off, B[1] + ny*off]; }
  return {a, b, q: a, ang, mid: [(a[0] + b[0])/2, (a[1] + b[1])/2]}; }
