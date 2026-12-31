// 1.68.0: khổ trang (thay "Xoay bản vẽ")
const PDS_ORI = [{val:"h", label:"A3 ngang", sub:"như trước"}, {val:"v", label:"A3 đứng", sub:"bản vẽ cao (dọc) to hơn; mẫu chuẩn và form PTSC – trang bảng in ngang xoay trong tờ đứng"}];
"use strict";
/* =====================================================================
   Điện thoại: màn hình "Báo cáo PDF" kiểu danh sách cài đặt (giống MAGNET / TopLayout)
   ① danh sách nhóm: Mẫu báo cáo · Nội dung in · Bản vẽ trên giấy · Nhãn trên trang  → [Xem trước] [Lưu PDF]
   ② Xem trước toàn màn hình (pdfprev.js) – cột nút bên phải, nút ✋ Chỉnh nhãn bật/tắt
   ③ hộp chọn kiểu "Vui lòng chọn…" (mpick) – dùng cho chọn giá trị và hộp Xuất file
   Máy tính: giữ như cũ (nút Báo cáo PDF mở thẳng xem trước).
   ===================================================================== */

/* ---------- hộp chọn dùng chung ----------
   mpick({title, items:[{label, sub, ic, on, val}], value, onPick, menu})
   menu=true: kiểu TopLayout (tiêu đề nền đen, dòng có biểu tượng, nút Hủy) · menu=false: kiểu MAGNET (✕, đánh dấu giá trị đang chọn) */
function mpick(o){
  const M = $("mpick"); if(!M) return;
  const it = o.items.map((x, i)=>`<button type="button" class="mpi${x.val === o.value ? " on" : ""}" data-i="${i}">${x.ic ? `<span class="mpic">${x.ic}</span>` : ""}<span class="mpl">${esc(x.label)}${x.sub ? `<small>${esc(x.sub)}</small>` : ""}</span>${!o.menu && x.val === o.value ? '<span class="mpdot">●</span>' : ""}</button>`).join("");
  M.className = o.menu ? "menu" : "pick";
  M.innerHTML = `<div class="mpbox" role="dialog" aria-label="${esc(o.title)}"><div class="mph"><b>${esc(o.title)}</b>${o.menu ? "" : '<button type="button" class="mpx" aria-label="Đóng">✕</button>'}</div><div class="mpb">${it}</div>${o.menu ? '<button type="button" class="mpcancel">Hủy.</button>' : ""}</div>`;
  M.hidden = false;
  const close = ()=>{ M.hidden = true; M.innerHTML = ""; };
  M.onclick = e=>{
    if(e.target === M || e.target.closest(".mpx") || e.target.closest(".mpcancel")){ close(); return; }
    const b = e.target.closest(".mpi"); if(!b) return;
    const x = o.items[+b.dataset.i]; close(); if(o.onPick) o.onPick(x.val, x);
  };
}

/* ---------- ① màn hình Báo cáo PDF ---------- */
const PDS = { sub: null };
function pdsOn(){ return typeof isPhoneUI === "function" && isPhoneUI(); }
function pdsSave(){ if(typeof pvSaveRep === "function") pvSaveRep(); }
const PDS_PAGE = [["std", "Mặc định"], ["ptsc", "Form PTSC"]];
const PDS_ACC = [["auto", "Tự động (theo dung sai)"], ["acc", "ACC ☒"], ["rej", "REJ ☒"], ["", "Để trống"]];
function pdsScaleOpts(){ return [...$("repScale").options].map(o=>[o.value, o.textContent]); }
function pdsScaleTxt(){ const v = REP.scale || "auto", o = pdsScaleOpts().find(x=>x[0] === v); let t = o ? o[1] : v;
  if(v === "auto" && typeof PV !== "undefined" && PV.autoScale) t = "Tự động · 1:" + PV.autoScale; return t.replace(/\s*–.*$/, ""); }
function pdsAcc(){ return (REP.form && REP.form.result != null) ? REP.form.result : "auto"; }
function pdsRow(k, label, right, cls){ return `<button type="button" class="pdr${cls ? " " + cls : ""}" data-k="${k}"><span class="pdl">${label}</span>${right}</button>`; }
const PDS_CHEV = '<span class="pdch" aria-hidden="true">▶</span>';
function pdsVal(t){ return `<span class="pdv">${esc(t)} ▸</span>`; }
function pdsCb(on){ return `<span class="pdcb${on ? " on" : ""}" aria-hidden="true">${on ? "✓" : ""}</span>`; }
function pdsStep(k, v){ return `<span class="pdst" data-st="${k}"><i data-d="-1">−</i><b>${v.toFixed(1)}</b><i data-d="1">+</i></span>`; }
function pdsRender(){
  const B = $("pdsBody"); if(!B) return;
  const ptsc = REP.page1 === "ptsc", nRep = pts.filter(p=>!p.noRep).length;
  const pdx = +REP.pdx || 0, pdy = +REP.pdy || 0;
  $("pdsSub").textContent = `${(typeof jobTitle === "function" && jobTitle()) || "Chưa đặt tên job"} · ${nRep}/${pts.length} điểm`;
  B.innerHTML =
    `<section class="pdg"><h3>Mẫu báo cáo</h3>`
      + pdsRow("page1", "Trang 1", pdsVal(ufLabel()))
      + (ptsc ? pdsRow("form", "Thông tin form", PDS_CHEV) + pdsRow("acc", "Ô duyệt", pdsVal((PDS_ACC.find(x=>x[0] === pdsAcc()) || PDS_ACC[0])[1].replace(/\s*\(.*\)/, "")))
              : pdsRow("info", "Thông tin báo cáo", PDS_CHEV))
    + `</section><section class="pdg"><h3>Nội dung in</h3>`
      + pdsRow("names", "Tên điểm", pdsCb(!!REP.names))
      + (pts.some(p=>p.ctr && p.ctr.raw) ? pdsRow("ctrp", "Điểm nội suy tâm <small>chấm trên mặt bằng + trang kiểm tra</small>", pdsCb(REP.ctrPts !== false)) : "")
      + (cotHasRes() ? pdsRow("cot3", "Trang 3D cột <small>hình 3D + bảng lệch đáy, đỉnh</small>", pdsCb(REP.cot3 !== false)) : "")
      + pdsRow("onlyBad", "Chỉ in điểm vượt <small>bảng toạ độ trang 2</small>", pdsCb(!!REP.onlyBadRows))
      + ((typeof frameLevels === "function" && (frameLevels() || []).length > 1) ? pdsRow("byFloor", "Tách báo cáo theo sàn <small>mỗi sàn trang riêng</small>", pdsCb(REP.byFloor !== false)) : "")
      + pdsRow("group", "Nhóm theo trục <small>bảng toạ độ trang 2</small>", pdsCb(!!REP.groupAxis))
      + pdsRow("pick", `Chọn điểm đưa vào báo cáo <small>${nRep}/${pts.length} điểm</small>`, PDS_CHEV)
      + pdsRow("photo", "Trang ảnh hiện trường", PDS_CHEV)
    + `</section><section class="pdg"><h3>Bản vẽ trên giấy</h3>`
      + pdsRow("dim", "Bản vẽ nền <small>mờ đi để số lệch nổi bật</small>", pdsVal(dimTxt(repDim()) + (REP.dim == null ? " (theo màn hình)" : "")))
      + pdsRow("scale", "Tỉ lệ", pdsVal(pdsScaleTxt()))
      + pdsRow("ori", "Khổ trang", pdsVal(REP.orient === "v" ? "A3 đứng" : "A3 ngang"))
      + pdsRow("autok", "Auto cỡ mũi tên, số <small>theo khổ giấy và độ dày điểm</small>", pdsCb(autoOn()))
      + pdsRow("mk", "Mũi tên", pdsStep("mk", uK("mk")), "nobtn")
      + pdsRow("nk", "Cỡ chữ số", pdsStep("nk", uK("nk")), "nobtn")
      + pdsRow("pan", `Dời khung <small>${pdx || pdy ? `ngang ${pdx} · dọc ${pdy} mm` : "đang ở giữa trang"}</small>`, `<span class="pdpan"><i data-m="-5,0" aria-label="Trái">◀</i><i data-m="0,-5" aria-label="Lên">▲</i><i data-m="0,5" aria-label="Xuống">▼</i><i data-m="5,0" aria-label="Phải">▶</i><i data-m="c" class="c">Giữa</i></span>`, "nobtn")
    + `</section><section class="pdg"><h3>Nhãn trên trang</h3>`
      + pdsRow("auto", "Đặt lại vị trí tự động <small>bỏ các nhãn đã kéo tay</small>", PDS_CHEV)
      + pdsRow("show", "Hiện lại nhãn đã xoá", PDS_CHEV)
    + `</section>`;
}
function pdsOpen(){
  if(!pts.length){ toast("Chưa có điểm để xuất báo cáo"); return; }
  try{ if(!$("home").hidden) homeClose(); if(!$("fpan").hidden) fpanClose(false); }catch(e){}
  pdsRender(); $("pds").hidden = false;
}
function pdsClose(){ $("pds").hidden = true; pdsSubClose(); }
function pdsSubOpen(title, html){ PDS.sub = title; $("pdsSubT").textContent = title; $("pdsSubBody").innerHTML = html; $("pdsSubPg").hidden = false; }
function pdsSubClose(){ PDS.sub = null; const s = $("pdsSubPg"); if(s){ s.hidden = true; $("pdsSubBody").innerHTML = ""; } if(!$("pds").hidden) pdsRender(); }
function pdsAct(k){
  const kc = v=>Math.round(Math.min(3, Math.max(0.2, v))*10)/10;
  switch(k){
    case "page1": ufPick(()=>pdsRender()); break;      // 1.65.0: chọn / nạp form trang 1
    case "acc": mpick({title:"Ô duyệt (ACC / REJ)", value: pdsAcc(), items: PDS_ACC.map(([v, l])=>({val:v, label:l})),
      onPick: v=>{ REP.form = REP.form || {}; REP.form.result = v; pdsSave(); pdsRender(); } }); break;
    case "form": pdsSubOpen("Thông tin form", `<p class="pdnote">Chạm vào ô để sửa. Chữ in lên khung form trang 1.</p><div class="pdform">${formPanelHTML()}</div>`); break;
    case "info": if(typeof fpRep === "function") fpRep(); break;
    case "dim": mpick({title:"Bản vẽ nền trên giấy", value: repDimV(), items: repDimOpts().map(([v, l])=>({val:v, label:l})), onPick: v=>{ repDimSet(v); pdsSave(); pdsRender(); } }); break;
    case "names": REP.names = !REP.names; pdsSave(); if(typeof tolRender === "function") tolRender(); pdsRender(); break;
    case "ctrp": REP.ctrPts = REP.ctrPts === false; pdsSave(); pdsRender(); break;
    case "cot3": REP.cot3 = REP.cot3 === false; pdsSave(); pdsRender(); break;
    case "onlyBad": REP.onlyBadRows = !REP.onlyBadRows; pdsSave(); pdsRender(); break;
    case "byFloor": REP.byFloor = REP.byFloor === false; pdsSave(); pdsRender(); break;
    case "group": REP.groupAxis = !REP.groupAxis; pdsSave(); pdsRender(); break;
    case "pick": dataFilter = "all"; fsvOpen("data"); break;
    case "photo": if(typeof photoPanel === "function") photoPanel(); break;
    case "ori": mpick({title:"Khổ trang", value: REP.orient === "v" ? "v" : "h", items: PDS_ORI, onPick: v=>{ REP.orient = v; pdsSave(); pdsRender(); } }); break;
    case "scale": mpick({title:"Tỉ lệ in", value: REP.scale || "auto", items: pdsScaleOpts().map(([v, l])=>({val:v, label:l})),
      onPick: v=>{ REP.scale = v; $("repScale").value = v; pdsSave(); pdsRender(); } }); break;
    case "pan": pdsPan(); break;
    case "auto": pts.forEach(p=>{ delete p.labR; }); REP.labTop = []; if(REP.labC) Object.keys(REP.labC).forEach(c=>{ if(REP.labC[c] !== "hide") delete REP.labC[c]; }); save(); pdsSave(); toast("Đã đặt lại vị trí tự động cho các nhãn"); break;
    case "show": pts.forEach(p=>{ delete p.labHide; }); if(REP.labC) Object.keys(REP.labC).forEach(c=>{ if(REP.labC[c] === "hide") delete REP.labC[c]; }); save(); pdsSave(); draw(); toast("Đã hiện lại các nhãn đã xoá"); break;
    case "autok": autoSet(!autoOn()); pdsRender(); break;
    case "mk": case "nk": break;
  }
  void kc;
}
// dời khung: hộp có 4 mũi tên + Giữa, bấm nhiều lần không phải mở lại
function pdsPan(){
  const M = $("mpick"); M.className = "pick";
  const txt = ()=>{ const x = +REP.pdx || 0, y = +REP.pdy || 0; return x || y ? `Đang dời: ${x} mm ngang, ${y} mm dọc` : "Bản vẽ đang ở giữa trang"; };
  M.innerHTML = `<div class="mpbox" role="dialog" aria-label="Dời khung bản vẽ"><div class="mph"><b>Dời khung bản vẽ</b><button type="button" class="mpx" aria-label="Đóng">✕</button></div>
    <div class="mppan"><span></span><button data-m="0,-5">▲</button><span></span><button data-m="-5,0">◀</button><button data-m="c">Giữa</button><button data-m="5,0">▶</button><span></span><button data-m="0,5">▼</button><span></span></div>
    <p class="mpnote" id="mpPanT">${txt()}</p><p class="mpnote">Mỗi lần bấm dời 5 mm trên giấy. Xem kết quả ở Xem trước.</p></div>`;
  M.hidden = false;
  M.onclick = e=>{
    if(e.target === M || e.target.closest(".mpx")){ M.hidden = true; M.innerHTML = ""; pdsRender(); return; }
    const b = e.target.closest("[data-m]"); if(!b) return;
    if(b.dataset.m === "c"){ REP.pdx = 0; REP.pdy = 0; } else { const [dx, dy] = b.dataset.m.split(",").map(Number); REP.pdx = (+REP.pdx || 0) + dx; REP.pdy = (+REP.pdy || 0) + dy; }
    pdsSave(); $("mpPanT").textContent = txt();
  };
}
async function pdsSavePdf(){
  if(typeof exportPDF !== "function") return;
  toast("Đang tạo báo cáo PDF…");
  await exportPDF();
}
function pdsInit(){
  if(!$("pds")) return;
  $("pdsBack").onclick = pdsClose;
  $("pdsSubBack").onclick = pdsSubClose;
  $("pdsBody").addEventListener("click", e=>{
    const st = e.target.closest(".pdst i");
    if(st){ const k = st.parentElement.dataset.st, d = +st.dataset.d*0.1, kc = v=>Math.round(Math.min(3, Math.max(0.2, v))*10)/10;
      if(k === "mk" && !(+REP.nk > 0)) REP.nk = uK("mk");
      REP[k] = kc(uK(k) + d); pdsSave(); if(typeof pvMk === "function") pvMk(); pdsRender(); return; }
    const pm = e.target.closest(".pdpan i");          // dời khung ngay trên dòng (mỗi lần 5 mm)
    if(pm){ if(pm.dataset.m === "c"){ REP.pdx = 0; REP.pdy = 0; } else { const [dx, dy] = pm.dataset.m.split(",").map(Number); REP.pdx = (+REP.pdx || 0) + dx; REP.pdy = (+REP.pdy || 0) + dy; } pdsSave(); pdsRender(); return; }
    const r = e.target.closest(".pdr"); if(!r || r.classList.contains("nobtn")) return;
    pdsAct(r.dataset.k);
  });
  // ô thông tin form (trang con)
  let fmT = 0;
  $("pdsSubBody").addEventListener("input", e=>{ const k = e.target.dataset.fk; if(!k) return; REP.form = REP.form || {}; REP.form[k] = e.target.value; clearTimeout(fmT); fmT = setTimeout(pdsSave, 300); });
  $("pdsSubBody").addEventListener("change", e=>{ const k = e.target.dataset.fk; if(!k) return; REP.form = REP.form || {}; REP.form[k] = e.target.value; pdsSave(); });
  $("pdsSubBody").addEventListener("click", e=>{ if(e.target.id === "fmReset"){ REP.form = {}; try{ localStorage.removeItem("ts16_formLast"); }catch(e){} pdsSave(); $("pdsSubBody").querySelector(".pdform").innerHTML = formPanelHTML(); } });
  $("pdsPrev").onclick = ()=>{ if(typeof pvOpen === "function") pvOpen(); };
  $("pdsSave").onclick = pdsSavePdf;
  // xem trước: thanh trên + cột nút phải (điện thoại)
  $("pvmBack").onclick = ()=>$("pvClose").click();
  $("pvmSave").onclick = ()=>$("pvSave").click();
  $("pvmFit").onclick = ()=>$("pvZf").click();
  // 1.66.0: bỏ nút +/− (đã có chụm 2 ngón / lăn chuột) – thay bằng chọn Tỉ lệ và Xoay bản vẽ ngay trên thanh
  const pvSet = (k, v)=>{ try{ pvSnap(); }catch(e){} REP[k] = v; if(k === "scale"){ try{ $("repScale").value = v; $("pvScale").value = v; }catch(e){} } else { try{ $("pvOri").value = v; }catch(e){} }
    try{ pvSaveRep(); }catch(e){} pvRender(true); };
  $("pvmScale").onclick = ()=>mpick({title:"Tỉ lệ in", value: REP.scale || "auto", items: pdsScaleOpts().map(([v, l])=>({val:v, label:l})), onPick: v=>pvSet("scale", v)});
  $("pvmOri").onclick = ()=>mpick({title:"Khổ trang", value: REP.orient === "v" ? "v" : "h", items: PDS_ORI, onPick: v=>pvSet("orient", v)});
  $("pvmNote").onclick = pnMenu; $("pvmAutoK").onclick = ()=>{ autoSet(!autoOn()); pvmK(true); };
  $("pvmUndo").onclick = ()=>$("pvUndo").click();
  $("pvmAuto").onclick = ()=>$("pvAuto").click();
  $("pvmEdit").onclick = ()=>{ pvmTx(false); pvmEdit(!!PV.lock); };
  $("pvmTx").onclick = ()=>{ pvmTl(false); pvmK($("pvmK").hidden); };
  // 1.60.2: Đưa lên trên cùng – có đối tượng đang chọn thì đưa nó lên ngay; không thì bật chế độ: chạm đối tượng nào → nổi lên trên cùng
  $("pvmTop").onclick = ()=>{ if(PV.sel){ pvRaise(PV.sel, true); return; } PV.topMode = !PV.topMode; $("pvmTop").setAttribute("aria-pressed", String(PV.topMode));
    toast(PV.topMode ? "Chạm số / nhãn / hàng kích thước → nổi lên trên · chạm nét trục → nét trục xuống dưới" : "Tắt Đưa lên / xuống", 2600); };
  $("pvmTol").onclick = ()=>{ pvmK(false); pvmTl($("pvmTl").hidden); };
  $("pvmTl").addEventListener("change", e=>{ const rk = e.target.closest("input[data-rk]"); if(rk){ REP[rk.dataset.rk] = rk.checked; try{ localStorage.setItem("ts16_rep", JSON.stringify(REP)); }catch(err){} try{ pvRender(true); }catch(err){} pvmTl(true); return; }
    const c = e.target.closest("input[data-tk]"); if(!c) return; tolSet(c.dataset.tk, c.checked); try{ pvRender(true); }catch(err){} pvmTl(true); });
  $("pvmK").addEventListener("click", e=>{ const i = e.target.closest("i[data-k]"); if(!i) return; const k = i.dataset.k, up = +i.dataset.d > 0;
    if(k === "al"){ try{ pvSnap(); }catch(er){} REP.al = Math.round(Math.min(4, Math.max(0.5, uK("al") + (up ? 0.1 : -0.1)))*10)/10;      // 1.68.2: chiều dài mũi tên
      try{ localStorage.setItem("ts16_rep", JSON.stringify(REP)); }catch(er){} try{ pvSaveRep(); }catch(er){} pvRender(true); pvmK(true); return; }
    $(k === "mk" ? (up ? "pvMkP" : "pvMkM") : (up ? "pvNkP" : "pvNkM")).click(); pvmK(true); });
  new MutationObserver(()=>{ $("pvmUndo").disabled = $("pvUndo").disabled; }).observe($("pvUndo"), {attributes:true, attributeFilter:["disabled"]}); $("pvmUndo").disabled = $("pvUndo").disabled;
  // điện thoại: nút Báo cáo PDF → màn hình ①; máy tính: như cũ
  const bp = $("btnPdf"), old = bp.onclick;
  bp.onclick = e=>{ if(pdsOn()){ try{ closeMenu(); }catch(x){} pdsOpen(); } else if(old) old.call(bp, e); };
  // các bảng con (chọn điểm, ảnh, thông tin báo cáo) đóng lại → cập nhật số liệu trên danh sách
  ["fsv", "fpan"].forEach(id=>{ const el = $(id); if(el) new MutationObserver(()=>{ if(el.hidden && !$("pds").hidden) pdsRender(); }).observe(el, {attributes:true, attributeFilter:["hidden"]}); });
  new MutationObserver(()=>{ if($("pv").hidden){ if(!$("pds").hidden) pdsRender(); } else { pvmTx(false); pvmK(false); pvmTl(false); pvmEdit(false); } pvmStat(); }).observe($("pv"), {attributes:true, attributeFilter:["hidden"]});
}
// ✋ Chỉnh nhãn: tắt = chạm chỉ để cuộn / phóng (không chọn nhầm); bật = chạm chọn, kéo nhãn, bảng nổi ◀▲▼▶
function pvmEdit(on){
  if(typeof PV === "undefined") return;
  const ph = pdsOn();
  PV.lock = ph && !on;
  if(PV.lock && PV.sel && typeof pvSelect === "function") pvSelect(null);
  const b = $("pvmEdit"); if(b){ b.setAttribute("aria-pressed", String(!!on)); }
  $("pv").classList.toggle("pvm-edit", !!on);
  pvmStat();
}
// nút bật / tắt dung sai (dưới AA… cột phải xem trước PDF): cùng các mục của menu dung sai, áp ngay lên trang
function pvmTl(on){ const p = $("pvmTl"), b = $("pvmTol"); if(!p) return; p.hidden = !on; if(b) b.setAttribute("aria-pressed", String(!!on)); if(!on) return;
  p.innerHTML = `<b>Hiện trên báo cáo</b>` + TOL_ITEMS.map(([k, n, sub])=>`<label><input type="checkbox" data-tk="${k}"${tolGet(k) ? " checked" : ""}><span>${n}<small>${esc(sub())}</small></span></label>`).join("")
    + `<b>Trang bảng kết quả</b><label><input type="checkbox" data-rk="tabPages"${REP.tabPages !== false ? " checked" : ""}><span>Xuất trang bảng kết quả<small>bảng toạ độ + độ lệch từng điểm (trang 2 trở đi) · tắt = chỉ trang mặt bằng</small></span></label>`
    + `<div class="pvmsub${REP.tabPages === false ? " off" : ""}"><label><input type="checkbox" data-rk="showDes"${REP.showDes !== false ? " checked" : ""}><span>Toạ độ thiết kế<small>cột Thiết kế X, Y (giao trục / điểm TK)</small></span></label>`
    + `<label><input type="checkbox" data-rk="showRaw"${REP.showRaw !== false ? " checked" : ""}><span>Toạ độ máy bắn<small>cột E, N, H của máy trong bảng · trạm máy ở trang cột</small></span></label>`
    + `<label><input type="checkbox" data-rk="showSet"${REP.showSet !== false ? " checked" : ""}><span>Toạ độ sau set trục<small>cột X, Y, Z hệ bản vẽ (chưa định vị: tâm đo thực tế)</small></span></label></div>${cotHasRes() ? `<b>Cột</b><label><input type="checkbox" data-rk="cot3"${REP.cot3 !== false ? " checked" : ""}><span>Trang 3D cột<small>hình 3D theo góc đang xoay + bảng lệch đáy, đỉnh</small></span></label>` : ""}<b>Bản vẽ</b>`
    + `<label><input type="checkbox" data-rk="fullDwg"${REP.fullDwg ? " checked" : ""}><span>Toàn bộ bản vẽ<small>tắt = khung ôm vùng kết quả bắn (+ tên trục gần đó)</small></span></label>`;
  const r = b.getBoundingClientRect(), q = (p.offsetParent || $("pv")).getBoundingClientRect(); p.style.top = Math.max(8, Math.min(r.top - q.top, q.height - p.offsetHeight - 8)) + "px"; }
// nút cỡ chữ số & mũi tên độ lệch (dưới ✋): bảng nổi Mũi tên −/+ · Cỡ chữ số −/+ (như mục Bản vẽ trên giấy), xem ngay trên trang
function pvmK(on){ const p = $("pvmK"), b = $("pvmTx"); if(!p) return; p.hidden = !on; if(b) b.setAttribute("aria-pressed", String(!!on));
  if(on){ $("pvmKmk").textContent = uK("mk").toFixed(1); $("pvmKnk").textContent = uK("nk").toFixed(1); $("pvmKal").textContent = uK("al").toFixed(1); autoUi(); const r = b.getBoundingClientRect(), q = (p.offsetParent || $("pv")).getBoundingClientRect(); p.style.top = Math.max(8, r.top - q.top) + "px"; } }
// (1.51.0 – không dùng nút nữa) Chỉnh chữ: bật = chạm vào ô form / chữ / số là mở hộp sửa (tắt ✋ kéo nhãn)
function pvmTx(on){ if(typeof PV === "undefined") return; PV.txMode = !!on; if(on){ pvmEdit(false); if(PV.sel && typeof pvSelect === "function") pvSelect(null); }
  const b = $("pvmTx"); if(b) b.setAttribute("aria-pressed", String(!!on)); $("pv").classList.toggle("pvm-tx", !!on); pvmStat(); if(on) toast("Chỉnh chữ: chạm vào ô / chữ / số cần sửa – kéo để cuộn trang", 2500); }
function pvmStat(){
  const s = $("pvmStat"); if(!s || typeof PV === "undefined") return;
  s.innerHTML = `<span>A3 ${REP.orient === "v" ? "đứng" : "ngang"} · ${esc(pdsScaleTxt())} · ${esc(ufLabel())}</span><b>${PV.txMode ? "✎ Chỉnh chữ: BẬT" : PV.lock ? "✋ Chỉnh nhãn: TẮT" : "✋ Chỉnh nhãn: BẬT"}</b>`;
}

/* ---------- Trang chủ (điện thoại): một ô "Xuất file…" mở hộp chọn kiểu TopLayout ---------- */
function exportMenu(){
  const I = k=>(typeof ICONS !== "undefined" && ICONS[k]) || "";
  mpick({menu:true, title:"Vui lòng chọn file để Xuất", items:[
    {val:"dxf",  ic:I("csv"),    label:"DXF hoàn công", sub:"mở bằng AutoCAD"},
    {val:"xlsx", ic:I("xlsx"),   label:"Excel (.xlsx)"},
    {val:"csv",  ic:I("csv"),    label:"CSV toạ độ"},
    {val:"gsi",  ic:I("gsi"),    label:"GSI (Leica)"},
    {val:"dir",  ic:I("folder"), label:"Thư mục dữ liệu"}],
    onPick: v=>{ const c = id=>{ const b = $(id); if(b) b.click(); };
      if(v === "pdf") c("btnPdf"); else if(v === "dxf") c("btnDxfOut"); else if(v === "xlsx") exportXlsx(); else if(v === "csv") c("btnCsv"); else if(v === "gsi") c("btnGsiOut"); else c("btnFolder"); } });
}
