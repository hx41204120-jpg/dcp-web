/* ---------- Offset thiết kế cho điểm đã chọn (1.56.0) ----------
   Chọn nhiều điểm (gõ tên: 1,14,15,6,7,18 hoặc chạm trên bản vẽ), nhập khoảng offset (mm) theo X hoặc Y,
   chiều "ra ngoài" (xa tâm khu vực đo) / "vào trong" / + / −. 1.57.4: ĐIỂM ĐO được dời đi (bù gương bắn lùi) →
   độ lệch, kích thước tính từ vị trí đã dời. Số đo gốc giữ nguyên; bỏ offset bất cứ lúc nào. Lưu trong điểm (p.doff, mm, hệ bản vẽ). */
function deviation(p){ const d = deviationT(p); return typeof skipDev === "function" ? skipDev(p, d) : d; }   // 1.69.0: thành phần "không xét"
function deviationT(p){
  const d = deviationD(p), t = d && typeof devPartTag === "function" ? devPartTag(p) : "";
  if(!t) return d;
  if(p._ptS !== d || p._ptT !== t){ p._ptS = d; p._ptT = t; p._ptD = Object.assign({}, d, {type: d.type + t}); }   // 1.63.0: "· phần k"
  return p._ptD;
}
function deviationD(p){
  if(!p.doff || (!p.doff.x && !p.doff.y && !p.doff.z)) return deviation0(p);
  const ox = (+p.doff.x || 0)/1000, oy = (+p.doff.y || 0)/1000, key = DEVVER + "|" + ox + "|" + oy + "|" + (+p.doff.z || 0) + "|" + p.E + "|" + p.N + "|" + p.H;
  if(p._dfk === key) return p._dfd;
  // 1.57.4: offset = DỜI ĐIỂM ĐO (gương bắn lùi vào trong 100 → offset ra ngoài 100 đưa điểm về đúng vị trí cấu kiện),
  // rồi tìm giao trục / điểm TK và tính độ lệch, kích thước như điểm thường
  const sh = p.sh || {}, c = Object.assign({}, p, {sh: {x: (+sh.x || 0) + ox, y: (+sh.y || 0) + oy}, _dv: undefined, _dev: undefined, doff: undefined, H: p.H == null ? null : p.H + (+p.doff.z || 0)/1000});
  const d = deviation0(c); let r = null;
  if(d){ r = Object.assign({}, d);
    r.type = d.type + ` · dời điểm ${p.doff.x ? "X" + (p.doff.x > 0 ? "+" : "") + p.doff.x : ""}${p.doff.x && p.doff.y ? " " : ""}${p.doff.y ? "Y" + (p.doff.y > 0 ? "+" : "") + p.doff.y : ""}${p.doff.z ? " Z" + (p.doff.z > 0 ? "+" : "") + p.doff.z : ""}`;
    r.doff = p.doff; }
  p._dfk = key; p._dfd = r; return r;
}
function doffParse(s){ const ids = String(s || "").split(/[\s,;]+/).map(t=>t.trim()).filter(Boolean); const out = [], miss = [];
  ids.forEach(id=>{ const p = pts.find(q=>String(q.id) === id); if(p){ if(!out.includes(p)) out.push(p); } else miss.push(id); }); return {P: out, miss}; }
function doffCentre(){ let sx = 0, sy = 0, n = 0; pts.forEach(p=>{ const q = disp(p); if(isFinite(q.x) && isFinite(q.y)){ sx += q.x; sy += q.y; n++; } }); return n ? {x: sx/n, y: sy/n} : {x: 0, y: 0}; }
function doffDlg(pre){
  if(typeof closeMenu === "function") try{ closeMenu(); }catch(e){}
  const S = doffDlg.st = Object.assign({ids: "", v: 100, ax: "y", dir: "out"}, doffDlg.st || {}); if(pre != null) S.ids = pre;
  const list = pts.filter(p=>p.doff && (p.doff.x || p.doff.y || p.doff.z));
  ctrDlg("Offset điểm đo", `<div class="plset">
    <div class="plrow"><label style="flex:2">Các điểm (tên, cách nhau dấu phẩy)<input id="dfI" type="text" value="${esc(S.ids)}" placeholder="vd 1,14,15,6,7,18"></label></div>
    <div class="plbt"><button type="button" id="dfTap">＋ Chạm chọn trên bản vẽ</button></div>
    <div class="plrow"><label>Offset (mm)<input id="dfV" type="number" inputmode="decimal" step="10" value="${S.v}"></label>
      <label>Theo trục<select id="dfA"><option value="y"${S.ax === "y" ? " selected" : ""}>Y</option><option value="x"${S.ax === "x" ? " selected" : ""}>X</option></select></label>
      <label>Chiều<select id="dfD"><option value="out"${S.dir === "out" ? " selected" : ""}>Ra ngoài</option><option value="in"${S.dir === "in" ? " selected" : ""}>Vào trong</option><option value="pos"${S.dir === "pos" ? " selected" : ""}>+ (dương)</option><option value="neg"${S.dir === "neg" ? " selected" : ""}>− (âm)</option></select></label></div>
    <div class="plinf">Ra ngoài = xa tâm khu vực đo: hàng phía dưới dời −Y, hàng phía trên dời +Y (tự tính cho từng điểm). Điểm đo được dời theo offset (vd gương bắn lùi vào trong 100 → chọn Ra ngoài 100) rồi mới tính độ lệch và kích thước; số đo gốc không đổi.</div>
    <label class="chk"><input type="checkbox" id="dfNoH"${S.noH !== false ? " checked" : ""}> Không xét ΔH cho các điểm này (hiện "—", chưa có cao độ chuẩn)</label>
    ${list.length ? `<div class="plinf"><b>Đang có offset:</b> ${list.map(p=>`${esc(p.id)} (${p.doff.x ? "X" + (p.doff.x > 0 ? "+" : "") + p.doff.x : ""}${p.doff.y ? "Y" + (p.doff.y > 0 ? "+" : "") + p.doff.y : ""})`).join(", ")}</div>
      <div class="plbt"><button type="button" id="dfClrSel">Bỏ offset các điểm đã nhập</button><button type="button" id="dfClrAll" class="bad">Bỏ offset tất cả (${list.length})</button></div>` : ""}</div>`,
    ()=>{ doffRead(); const {P, miss} = doffParse(S.ids); if(!P.length){ alertBox("Chưa có điểm nào – nhập tên điểm hoặc chạm chọn trên bản vẽ."); return; }
      const c = doffCentre(), v = Math.abs(+S.v || 0);
      try{ undoMark(); }catch(e){}
      P.forEach(p=>{ const q = disp(p), side = S.ax === "y" ? Math.sign(q.y - c.y) || 1 : Math.sign(q.x - c.x) || 1;
        const sg = S.dir === "out" ? side : S.dir === "in" ? -side : S.dir === "pos" ? 1 : -1;
        p.doff = Object.assign({x: 0, y: 0}, p.doff || {}); p.doff[S.ax] = sg*v; if(!p.doff.x && !p.doff.y && !p.doff.z) delete p.doff;
        if(p.doff){ if(S.noH !== false && !p.doff.z) p.skip = Object.assign({}, p.skip, {h: true}); else if(p.skip) delete p.skip.h; } });
      save(); DEVVER++; renderTable(); draw(); if(pts.length) showLast(pts[pts.length - 1]);
      log(`Offset thiết kế ${S.ax.toUpperCase()} ${v} mm (${({out: "ra ngoài", in: "vào trong", pos: "+", neg: "−"})[S.dir]}) cho ${P.length} điểm: ${P.map(p=>p.id + " " + S.ax.toUpperCase() + (p.doff && p.doff[S.ax] > 0 ? "+" : "") + (p.doff ? p.doff[S.ax] : 0)).join(", ")}`);
      toast(`Đã offset ${P.length} điểm${miss.length ? ` – không tìm thấy: ${miss.join(", ")}` : ""}`, 3000); }, "Áp dụng");
  const rd = doffRead;
  $("dfTap").onclick = ()=>{ rd(); $("ctrDlg").hidden = true; doffTap(); };
  if($("dfClrSel")) $("dfClrSel").onclick = ()=>{ rd(); const {P} = doffParse(S.ids); doffClear(P); };
  if($("dfClrAll")) $("dfClrAll").onclick = ()=>doffClear(pts.filter(p=>p.doff));
}
function doffRead(){ const S = doffDlg.st; if(!$("dfI")) return; S.ids = $("dfI").value; S.v = +$("dfV").value || 0; S.ax = $("dfA").value; S.dir = $("dfD").value; S.noH = $("dfNoH").checked; }
function doffClear(P){ if(!P.length) return; try{ undoMark(); }catch(e){} P.forEach(p=>delete p.doff); save(); DEVVER++; renderTable(); draw(); toast(`Đã bỏ offset ${P.length} điểm`, 2000); doffDlg(); }
// chạm liên tục để thêm điểm gần nhất vào danh sách; bấm "Xong" để quay lại hộp thoại
function doffTap(){
  let B = $("dfBar"); if(!B){ B = document.createElement("div"); B.id = "dfBar"; B.className = "flbar ctrbar ppbar"; document.body.appendChild(B); }
  const S = doffDlg.st, up = ()=>{ B.innerHTML = `<b>Chọn điểm offset</b><span>${esc(S.ids || "chưa chọn")}</span><button type="button" id="dfOk" class="pri">Xong</button>`; B.hidden = false;
    $("dfOk").onclick = ()=>{ B.hidden = true; endPick(); doffDlg(); }; };
  up();
  startPick((x, y)=>{ let best = null, bd = Infinity; pts.forEach(p=>{ const q = disp(p), d = Math.hypot(q.x - x, q.y - y); if(d < bd){ bd = d; best = p; } });
    if(best && bd < 1.5){ const L = S.ids.split(/[\s,;]+/).filter(Boolean), id = String(best.id), k = L.indexOf(id); if(k < 0) L.push(id); else L.splice(k, 1); S.ids = L.join(","); }
    up(); endPick(); setTimeout(doffTap, 30); }, "Chạm vào các điểm cần offset (chạm lại để bỏ chọn) – bấm Xong khi chọn đủ.", false);
}
