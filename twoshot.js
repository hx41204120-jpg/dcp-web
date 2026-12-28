"use strict";
/* =====================================================================
   BẮN 2 LẦN CHO 1 ĐIỂM (chuyển từ mobui.js) + 1.70.0: AUTO nhận X / Y · NỘI SUY TÂM CỘT (hộp, H) bắn 2 mặt vuông góc
   Kiểu (TWO.md):  xy   = lần 1 lấy X, lần 2 lấy Y (cố định như cũ)
                   auto = gương đặt thẳng tim cột, bắn lần nào trước cũng được
                   col  = gương áp mặt cột: tâm = điểm bắn + (nửa cạnh + gương) vuông góc với mặt cột
   Số đo gốc của cả 2 lần nằm trong p.two.x / p.two.y (E, N, H của máy), không bị sửa.
   ===================================================================== */
const TWO = { on: false, md: "auto", z: "avg", bw: 300, bh: 300, off: 85, hmax: 10, first: null };
try{ const t = JSON.parse(localStorage.getItem("ts16_two") || "{}"); TWO.on = !!t.on; TWO.z = t.z || "avg"; if(["xy", "auto", "col"].includes(t.md)) TWO.md = t.md; ["bw", "bh", "off", "hmax"].forEach(k=>{ if(isFinite(t[k]) && t[k] != null) TWO[k] = +t[k]; }); }catch(e){}
function twoSave(){ try{ localStorage.setItem("ts16_two", JSON.stringify({on: TWO.on, md: TWO.md, z: TWO.z, bw: TWO.bw, bh: TWO.bh, off: TWO.off, hmax: TWO.hmax})); }catch(e){} }
const TWO_Z = [["avg", "Trung bình 2 lần"], ["x", "Theo lần lấy X"], ["y", "Theo lần lấy Y"]];
const TWO_MD = [["auto", "Auto – gương thẳng tim cột"], ["col", "Nội suy tâm cột – bắn 2 mặt"], ["xy", "Cố định: lần 1 X, lần 2 Y"]];
const twoZTxt = z=>(TWO_Z.find(q=>q[0] === z) || TWO_Z[0])[1].replace(/^./, c=>c.toLowerCase());
const twoRaw = p=>({E: p.E, N: p.N, H: p.H});
// toạ độ bản vẽ của 1 lần bắn (chưa áp Dịch điểm bắn)
const twoD = (r, pT)=>disp(pT ? {E: r.E, N: r.N, pT} : {E: r.E, N: r.N});
// tâm khi lấy X từ lần sx, Y từ lần sy; k = {bw, bh, off} mm khi bắn mặt cột. ok = false: hai vị trí không thể là 2 mặt vuông góc của cột này
function twoCentre(sx, sy, k){
  if(!k) return {x: sx.x, y: sy.y, ok: true};
  const hx = (k.bw/2 + k.off)/1000, hy = (k.bh/2 + k.off)/1000, ux = sy.x - sx.x, uy = sx.y - sy.y;       // tâm nằm về phía lần bắn kia
  const x = sx.x + (ux < 0 ? -hx : hx), y = sy.y + (uy < 0 ? -hy : hy), t = 0.03;
  return {x, y, ok: Math.abs(ux) > k.off/2000 && Math.abs(uy) > k.off/2000 && Math.abs(sy.x - x) <= k.bw/2000 + t && Math.abs(sx.y - y) <= k.bh/2000 + t};
}
// tâm thiết kế gần nhất (điểm thiết kế, tâm / giao trục bản vẽ); null = không có trong 1 m
function twoDesign(c, col){
  let b = null; const S = a=>{ for(let i = 0; i + 1 < a.length; i += 2){ const d = Math.max(Math.abs(a[i] - c.x), Math.abs(a[i+1] - c.y)); if(d < 1 && (!b || d < b.d)) b = {x: a[i], y: a[i+1], d}; } };
  if(typeof DPT !== "undefined" && DPT.list.length) S(dpSnapPts()); if(b && b.d < 0.15) return b;
  if(DWG.loaded){ if(DWG.dvAxis) S(DWG.dvVerts || []); else { S(DWG.dvCents || DWG.cents || []); if(!b && !col) S(DWG.dvVerts || DWG.verts || []); } }      // bản vẽ không có trục: đỉnh có thể là góc cột → không dùng cho kiểu bắn mặt cột
  if(!b && !col && typeof plSnapPts === "function") S(plSnapPts());
  return b;
}
// chọn cách ghép: {pick: 1|2} (1 = lần 1 lấy X) hoặc {ask: lý do}; C = 2 phương án
function twoResolve(a, b, k){
  const da = twoD(a), db = twoD(b), C = [Object.assign(twoCentre(da, db, k), {n: 1}), Object.assign(twoCentre(db, da, k), {n: 2})];
  C.forEach(c=>{ c.t = twoDesign(c, !!k); c.d = c.t ? c.t.d : Infinity; });
  const V = C.filter(c=>c.ok); if(!V.length) return {C, ask: "Hai lần bắn không khớp 2 mặt vuông góc của cột này", bad: true};
  const s = V.slice().sort((p, q)=>p.d - q.d), lim = 0.1;
  if(V.length === 1) return V[0].d <= lim || V[0].d === Infinity ? {C, pick: V[0].n} : {C, ask: "Tâm tính ra lệch thiết kế hơn 100 mm"};
  if(s[0].d === Infinity) return {C, ask: "Chưa có tâm thiết kế ở gần để tự nhận"};
  if(s[0].d > lim) return {C, ask: "Tâm tính ra lệch thiết kế hơn 100 mm"};
  if(s[1].d - s[0].d < 0.03) return {C, ask: "Hai cách ghép cho kết quả gần nhau"};
  return {C, pick: s[0].n};
}
function twoH(X, Y, z){ return z === "x" ? X.H : z === "y" ? Y.H : (X.H != null && Y.H != null ? (X.H + Y.H)/2 : (X.H != null ? X.H : Y.H)); }
// toạ độ bản vẽ → toạ độ máy
function twoInv(x, y, T){ if(!T) return {E: x, N: y}; const k = T.a*T.a + T.b*T.b, u = x - T.c, v = y - T.d; return {E: (T.a*u + T.b*v)/k, N: (-T.b*u + T.a*v)/k}; }
function twoMemOf(k){ return k ? {type: "box", bw: k.bw, bh: k.bh, od: 0, off: k.off, ctr: true} : null; }      // ctr: toạ độ đã là tâm, chỉ để vẽ khung cột
// ghép: n = 1 → lần 1 (a) lấy X; n = 2 → lần 2 (b) lấy X
function twoMerge(a, b, n, z, k){
  n = n || 1; z = z || TWO.z; const X = n === 1 ? a : b, Y = n === 1 ? b : a, c = twoCentre(twoD(X), twoD(Y), k), I = twoInv(c.x, c.y, CAL.T);
  const p = Object.assign({}, b, {E: I.E, N: I.N, H: twoH(X, Y, z), two: {x: twoRaw(X), y: twoRaw(Y), z, n, md: k ? "col" : TWO.md}});
  if(k) p.two.k = {bw: k.bw, bh: k.bh, off: k.off};
  delete p.pol;                                     // toạ độ ghép – không còn là 1 tia ngắm
  log(`  ${k ? `Tâm cột ${k.bw}×${k.bh}, gương ${k.off}` : "Bắn 2 lần → điểm ghép"}: X lần ${n}, Y lần ${3 - n}, cao độ ${twoZTxt(z)}`);
  return p;
}
const twoK = ()=>TWO.md === "col" ? {bw: +TWO.bw, bh: +TWO.bh, off: +TWO.off} : null;
// nhận 1 lần bắn. Trả điểm để ghi tiếp, hoặc null = đang chờ (lần 2 / người dùng chọn)
function twoShot(p, r0){
  if(TWO.ask){ TWO.ask = false; const M = $("mpick"); M.hidden = true; M.innerHTML = ""; toast("Lần bắn trước chưa chọn – lấy lần bắn mới làm lần 2", 2600); }
  if(TWO.md === "col" && !CAL.T){ TWO.first = null; toast("Bắn 2 mặt cột cần định vị trước – điểm này ghi như điểm thường", 3500); return p; }
  const xy = TWO.md === "xy", col = TWO.md === "col";
  if(!TWO.first){ TWO.first = p; measPending = 0; log(`  Bắn 2 lần: đã có lần 1 – chờ lần 2`); measSt(xy ? "Lần 1 xong (lấy X) – bắn lần 2 để lấy Y" : col ? "Mặt 1 xong – bắn mặt kề vuông góc" : "Lần 1 xong – bắn lần 2", "ok", 5000); beep("rec"); twoUi(); return null; }
  const a = TWO.first, mp = measPending, k = twoK(), fin = (n, z)=>{ TWO.first = null; const q = twoMerge(a, p, n, z, k); twoUi(); try{ measSt(`Đã ghép: X lần ${n} · Y lần ${3 - n}`, "ok", 3000); }catch(e){} return q; };
  const res = xy ? {pick: 1, C: []} : twoResolve(a, p, k), dH = a.H != null && p.H != null ? Math.abs(a.H - p.H)*1000 : 0, hBad = !xy && TWO.z === "avg" && +TWO.hmax > 0 && dH > +TWO.hmax;
  if(res.pick && !hBad) return fin(res.pick);
  measPending = 0; beep("warn"); TWO.ask = true;
  const later = (n, z)=>{ TWO.ask = false; if(mp) measPending = Date.now(); ptFlow(fin(n, z), r0); };
  const again = ()=>{ TWO.ask = false; log(`  Bỏ lần 2 (E ${p.E.toFixed(4)} N ${p.N.toFixed(4)} H ${p.H == null ? "—" : p.H.toFixed(4)}) – chờ bắn lại`); toast("Giữ lần 1 – bắn lại lần 2", 2500); twoUi(); };
  const guard = ()=>{ const M = $("mpick"), ob = new MutationObserver(()=>{ if(M.hidden){ ob.disconnect(); setTimeout(()=>{ if(TWO.ask === true && M.hidden && TWO.first === a) again(); }, 60); } }); setTimeout(()=>ob.observe(M, {attributes: true, attributeFilter: ["hidden"]}), 0); };
  const mm = v=>{ const r = Math.round(v*1000); return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r); };
  const askH = n=>{ TWO.ask = true; const X = n === 1 ? a : p, Y = n === 1 ? p : a, h = v=>(v - zBase()).toFixed(3);
    mpick({menu: true, title: `Cao độ 2 lần chênh ${dH.toFixed(0)} mm (cho phép ${TWO.hmax})`, items: [{val: "avg", label: "Vẫn lấy trung bình", sub: h((a.H + p.H)/2)}, {val: "x", label: `Lấy theo lần ${n}`, sub: h(X.H)}, {val: "y", label: `Lấy theo lần ${3 - n}`, sub: h(Y.H)}, {val: "re", label: "Bắn lại lần 2"}], onPick: v=>{ if(v === "re") again(); else later(n, v); }}); guard(); };
  if(res.pick){ askH(res.pick); return null; }
  const it = c=>({val: c.n, label: `X lần ${c.n} · Y lần ${3 - c.n}`, sub: c.t ? `lệch thiết kế ΔX ${mm(c.x - c.t.x)} · ΔY ${mm(c.y - c.t.y)} mm` : `X ${rX(c.x).toFixed(3)} · Y ${rY(c.y).toFixed(3)}`});
  mpick({menu: true, title: res.ask, items: (res.bad ? [] : res.C.filter(c=>c.ok).map(it)).concat([{val: "re", label: "Bắn lại lần 2", sub: res.bad ? `kiểm tra cỡ cột ${TWO.bw}×${TWO.bh}, gương ${TWO.off} và 2 mặt đã bắn` : "giữ lần 1"}, {val: "all", label: "Huỷ cả 2 lần"}]),
    onPick: v=>{ if(v === "re") again(); else if(v === "all"){ TWO.ask = false; TWO.first = null; log("  Bắn 2 lần: đã huỷ cả 2 lần"); twoUi(); } else if(hBad) askH(v); else later(v); }}); guard();
  return null;
}
// đổi X↔Y của điểm đã ghép (app nhận nhầm)
function twoSwap(p){
  const t = p && p.two; if(!t) return; const c = twoCentre(twoD(t.y, p.pT), twoD(t.x, p.pT), t.k), I = twoInv(c.x, c.y, p.pT || CAL.T), h0 = twoH(t.x, t.y, t.z), dz = p.H != null && h0 != null ? p.H - h0 : 0;
  [t.x, t.y] = [t.y, t.x]; t.n = t.n === 2 ? 1 : 2; p.E = I.E; p.N = I.N; const h = twoH(t.x, t.y, t.z); if(h != null) p.H = h + dz;
  log(`Điểm ${p.id}: đổi X↔Y → X lần ${t.n}, Y lần ${3 - t.n}`); DEVVER++; if(!p._try) save(); renderTable(); draw(); showLast(p); if(!c.ok) toast("Cách ghép này không khớp 2 mặt vuông góc của cột", 3000); }
document.addEventListener("click", e=>{ const b = e.target.closest && e.target.closest("[data-twosw]"); if(b && typeof LAST_P !== "undefined" && LAST_P) twoSwap(LAST_P); });
// dòng trong bảng Điểm mới nhất
function twoInfo(p){
  if(p.two){ const t = p.two, n = t.n || 1, fx = q=>{ const d = twoD(q, p.pT); return `${d.x.toFixed(3)}, ${d.y.toFixed(3)}`; };
    return `<div class="twoinfo"><b>${t.k ? `Tâm cột ${t.k.bw}×${t.k.bh} · gương ${t.k.off}` : "Bắn 2 lần"}:</b> X lần ${n} (${fx(t.x)}) · Y lần ${3 - n} (${fx(t.y)}) · cao độ ${twoZTxt(t.z)} <button type="button" data-twosw="1">Đổi X↔Y</button></div>`; }
  if(TWO.first) return `<div class="twoinfo wait"><b>${TWO.md === "col" ? "Tâm cột" : "Bắn 2 lần"}:</b> đã có lần 1 – ${TWO.md === "xy" ? "bắn lần 2 để lấy Y" : TWO.md === "col" ? "bắn tiếp mặt kề vuông góc" : "bắn lần 2"}</div>`;
  return ""; }
const twoTag = ()=>!TWO.on ? "" : TWO.md === "col" ? `Tâm cột ${TWO.bw}×${TWO.bh}` : TWO.md === "auto" ? "2 lần Auto" : "2 lần";
const twoWait = ()=>!TWO.first ? "" : TWO.md === "xy" ? "chờ lần 2 (Y)" : TWO.md === "col" ? "chờ mặt 2" : "chờ lần 2";
function twoUi(){ mfldRender(); lpRefresh(); try{ draw(); if(pts.length) showLast(pts[pts.length-1]); }catch(e){} }
function twoSet(on, md){ TWO.on = !!on; if(md) TWO.md = md; TWO.first = null; twoSave(); twoUi(); toast(TWO.on ? {xy: "Bắn 2 lần: lần 1 lấy X, lần 2 lấy Y", auto: "Bắn 2 lần Auto: bắn 2 hướng, lần nào trước cũng được", col: `Nội suy tâm cột ${TWO.bw}×${TWO.bh}, gương ${TWO.off}: bắn 2 mặt vuông góc`}[TWO.md] : "Đã tắt bắn 2 lần", 2600); }
// Nội suy tâm cột: nhập cỡ cột + gương
function colcDlg(){
  const on = TWO.on && TWO.md === "col";
  ctrDlg("Nội suy tâm cột", `<div class="plset"><div class="plrow"><label>B theo trục X (mm)<input id="tcB" type="number" inputmode="decimal" min="1" step="1" value="${TWO.bw}"></label><label>H theo trục Y (mm)<input id="tcH" type="number" inputmode="decimal" min="1" step="1" value="${TWO.bh}"></label></div>
    <div class="plrow"><label>Gương: tâm gương đến mặt cột (mm)<input id="tcO" type="number" inputmode="decimal" min="0" step="1" value="${TWO.off}"></label><label>Chênh cao cho phép (mm)<input id="tcM" type="number" inputmode="decimal" min="0" step="1" value="${TWO.hmax}"></label></div>
    <div class="plinf">Bắn 2 mặt vuông góc, mặt nào trước cũng được. App cộng vuông góc nửa cột + gương ra X, Y của tâm; cao độ lấy ${twoZTxt(TWO.z)}. Đặt gương gần giữa mặt cột.<br>Cột H: đặt gương vào mặt cánh hoặc mép cánh, không đặt vào bụng.<br>Không nhập hằng số gương của máy ở đây.</div>${on ? `<div class="plbt"><button type="button" id="tcOff">Tắt nội suy tâm cột</button></div>` : ""}</div>`, ()=>{
      const B = +$("tcB").value, H = +$("tcH").value, O = +$("tcO").value, M = +$("tcM").value; if(!(B > 0 && H > 0) || !(O >= 0)){ toast("Cỡ cột phải lớn hơn 0 và gương không âm – chưa bật.", 3500); return; }
      Object.assign(TWO, {bw: B, bh: H, off: O, hmax: M >= 0 ? M : 10}); if(!CAL.T) toast("Chưa định vị – hãy định vị trước khi bắn cột", 3000); if(typeof homeClose === "function") try{ homeClose(); }catch(e){} try{ lpClose(); }catch(e){} twoSet(true, "col"); }, "Ra màn hình đo");
  if($("tcOff")) $("tcOff").onclick = ()=>{ $("ctrDlg").hidden = true; twoSet(false); }; }
function twoPage(){
  lpOpen({ title: "Bắn 2 lần cho 1 điểm", sub: "app ghép X, Y và cao độ", html: ()=>
      lpGrp("", [
        lpRow("on", "Bật bắn 2 lần", LP_CB(TWO.on), "mỗi điểm cần bắn 2 lần rồi mới ghi"),
        lpRow("md", "Kiểu", LP_V((TWO_MD.find(m=>m[0] === TWO.md) || TWO_MD[0])[1])),
        TWO.md === "col" ? lpRow("col", "Cỡ cột, gương", LP_V(`${TWO.bw}×${TWO.bh} · ${TWO.off}`)) : "",
        lpRow("z", "Cao độ điểm ghép", LP_V((TWO_Z.find(z=>z[0] === TWO.z) || TWO_Z[0])[1])),
        TWO.md !== "xy" && TWO.z === "avg" ? lpRow("hm", "Chênh cao cho phép", LP_V(TWO.hmax + " mm"), "vượt thì app hỏi lại") : "",
        TWO.first ? lpRow("cancel", "Huỷ lần 1 đang chờ", LP_CH, "đã bắn lần 1 – chưa bắn lần 2") : ""])
      + `<p class="pdnote"><b>Auto:</b> gương đặt thẳng tim cột theo từng trục, bắn lần nào trước cũng được; app so với tâm thiết kế để nhận lần nào lấy X, lần nào lấy Y.<br><b>Nội suy tâm cột:</b> gương áp 2 mặt vuông góc của cột hộp / H, app cộng nửa cột + gương.<br><b>Cố định:</b> lần 1 lấy X, lần 2 lấy Y.<br>Không chắc thì app hỏi, không tự đoán. Khi bắn mốc K (định vị) thì không ghép.</p>`,
    act: k=>{ if(k === "on") twoSet(!TWO.on);
      else if(k === "md") mpick({title: "Kiểu bắn 2 lần", value: TWO.md, items: TWO_MD.map(([v, l])=>({val: v, label: l})), onPick: v=>{ if(v === "col") colcDlg(); else twoSet(true, v); }});
      else if(k === "col") colcDlg();
      else if(k === "z") mpick({title:"Cao độ điểm ghép", value: TWO.z, items: TWO_Z.map(([v, l])=>({val:v, label:l})), onPick: v=>{ TWO.z = v; twoSave(); twoUi(); }});
      else if(k === "hm") ctrDlg("Chênh cao cho phép", `<div class="plset"><label>Chênh cao 2 lần bắn (mm), 0 = không hỏi<input id="twHm" type="number" inputmode="decimal" min="0" step="1" value="${TWO.hmax}"></label></div>`, ()=>{ TWO.hmax = Math.max(0, +$("twHm").value || 0); twoSave(); twoUi(); }, "Lưu");
      else if(k === "cancel"){ TWO.first = null; twoUi(); } } });
}
// vẽ 2 lần bắn + đường vuông góc về tâm trên màn hình đo
function twoDraw2D(acc){
  const mk = (q, lab, col)=>{ const [x, y] = toPx(q.x, q.y); ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2; ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI*2); ctx.stroke(); ctx.font = "bold 12px " + css("--sans"); ctx.fillText(lab, x + 9, y - 8); ctx.restore(); return [x, y]; };
  if(TWO.first) mk(twoD(TWO.first), TWO.md === "xy" ? "Lần 1 (X) – chờ lần 2" : "Lần 1 – chờ lần 2", "#d97706");
  const last = typeof TRY !== "undefined" && TRY.p ? TRY.p : pts.length ? pts[pts.length-1] : null; if(!last || !last.two) return;
  const D = twoD(last, last.pT), m = toPx(D.x, D.y), ln = (s, lab, col, vx)=>{ const q = twoD(s, last.pT), a = mk(q, lab, col), e = toPx(vx ? D.x : q.x, vx ? q.y : D.y); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(m[0], m[1]); ctx.stroke(); ctx.restore(); };
  ln(last.two.x, "X", "#d97706", true); ln(last.two.y, "Y", "#2563eb", false);
}
