"use strict";
/* =====================================================================
   Giao diện điện thoại kiểu MAGNET Field / TopLayout (chỉ khi isPhoneUI(); máy tính giữ như cũ)
   · Menu chính dạng lưới ô lớn (thay Trang chủ 5 tab)     · Trang danh sách dùng chung (#lp) có ◀ quay lại
   · Cài đặt hiển thị · Cài đặt đo · Thiết bị · Chọn job · Về & kích hoạt · Danh sách điểm
   · Màn hình đo: cột nút phải, ô Tên điểm / Bắn ✎, nút ĐO tròn
   ===================================================================== */
const LP = { stack: [], cur: null };
const LP_CB = on=>`<span class="pdcb${on ? " on" : ""}" aria-hidden="true">${on ? "✓" : ""}</span>`;
const LP_CH = '<span class="pdch" aria-hidden="true">▶</span>';
const LP_V = (t, cls)=>`<span class="pdv${cls ? " " + cls : ""}">${esc(t)} ▸</span>`;
const LP_T = (t, cls)=>`<span class="pdv${cls ? " " + cls : ""}">${esc(t)}</span>`;
function lpRow(k, label, right, sub, cls){ return `<button type="button" class="pdr${cls ? " " + cls : ""}" data-k="${k}"><span class="pdl">${label}${sub ? `<small>${sub}</small>` : ""}</span>${right || ""}</button>`; }
function lpGrp(title, rows){ return `<section class="pdg">${title ? `<h3>${title}</h3>` : ""}${rows.join("")}</section>`; }

/* ---------- trang danh sách dùng chung ----------
   page = {title, sub, html(), act(k, el), grid:true/false, btm:[[k,label,primary]], onShow()} */
function lpOpen(page, replace){
  if(LP.cur && !replace) LP.stack.push(LP.cur);
  LP.cur = page; $("lp").hidden = false; lpRender();
}
function lpRender(){
  const p = LP.cur; if(!p) return;
  $("lpT").textContent = typeof p.title === "function" ? p.title() : p.title;
  $("lpS").textContent = (typeof p.sub === "function" ? p.sub() : p.sub) || "DIMENSIONAL CONTROL PRO";
  const B = $("lpBody"); B.className = "pdbody" + (p.grid ? " lpgrid" : "");
  const sy = B.dataset.page === p.title ? B.scrollTop : 0;
  B.innerHTML = p.html(); B.dataset.page = p.title; B.scrollTop = sy;
  const bt = $("lpBtm"); bt.hidden = !p.btm; bt.innerHTML = p.btm ? p.btm.map(([k, l, pr])=>`<button type="button" data-k="${k}"${pr ? ' class="primary"' : ""}>${l}</button>`).join("") : "";
  if(p.onShow) p.onShow();
}
function lpBack(){ if(LP.stack.length){ LP.cur = LP.stack.pop(); lpRender(); } else lpClose(); }
function lpClose(){ MM_ARR = null; $("lp").hidden = true; LP.stack = []; LP.cur = null; $("lpBody").innerHTML = ""; }
function lpOn(){ return !$("lp").hidden; }
function lpRefresh(){ if(lpOn()) lpRender(); }

/* ---------- menu chính (lưới) ---------- */
const tileH = (k, ic, lab, hot, badge)=>`<button type="button" class="mtile${hot ? " hot" : ""}" data-k="${k}">${ICONS[ic] || ""}<span>${esc(lab)}</span>${badge ? `<em>${badge}</em>` : ""}</button>`;
const MM_ACT = {};
function mmGrid(items){ return items.map(([k, ic, lab, fn, hot, badge])=>{ MM_ACT[k] = fn; return tileH(k, ic, lab, hot, badge); }).join(""); }
/* 1.60.3: sắp xếp lại vị trí các ô trong từng menu (Menu chính, Bản vẽ, Kết quả, Cài đặt…) – lưu theo tên menu trên máy */
let MM_ARR = null;
function mmOrdGet(){ try{ return JSON.parse(localStorage.getItem("ts16_mmOrd") || "{}") || {}; }catch(e){ return {}; } }
function mmOrdSet(o){ try{ localStorage.setItem("ts16_mmOrd", JSON.stringify(o)); }catch(e){} }
// 1.64.0: bố cục menu mới – bỏ thứ tự tự xếp cũ của các menu đã đổi (1 lần) để thấy đúng bố cục mới
try{ if(!localStorage.getItem("ts16_mm164")){ const o = mmOrdGet(); ["Menu chính", "Bản vẽ & dữ liệu", "Bản vẽ", "Cài đặt", "Chọn chế độ"].forEach(k=>delete o[k]); mmOrdSet(o); localStorage.setItem("ts16_mm164", "1"); } }catch(e){}
function mmSorted(title, items){ const o = mmOrdGet()[title]; if(!o || !o.length) return items;
  const ix = k=>{ const i = o.indexOf(k); return i < 0 ? 1e6 : i; }; return items.map((it, j)=>[it, j]).sort((a, b)=>(ix(a[0][0]) - ix(b[0][0])) || (a[1] - b[1])).map(x=>x[0]); }
const MM_SORT_IC = `<svg viewBox="0 0 92 92" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="14" width="26" height="26" rx="4" fill="#fdebd9" stroke="#2f3439" stroke-width="3"/><rect x="52" y="52" width="26" height="26" rx="4" fill="#fdebd9" stroke="#2f3439" stroke-width="3"/><path d="M52 27h18l-6-6M70 27l-6 6M40 65H22l6-6M22 65l6 6" stroke="#f07d1a" stroke-width="4"/></svg>`;
function mmPage(title, sub, itemsFn){
  const p = { title, sub, grid: true,
    html: ()=>{ const L = mmSorted(title, itemsFn());
      if(MM_ARR !== title) return mmGrid(L) + `<button type="button" class="mtile msort" data-k="_sort">${MM_SORT_IC}<span>Sắp xếp</span></button>`;
      L.forEach(([k, , , fn])=>MM_ACT[k] = fn);
      // 1.62.4: kéo thả như màn hình điện thoại – giữ ô và kéo tới chỗ mới (vẫn còn ◀ ▶ nhỏ cho ai khó kéo)
      return `<p class="mmhint">Giữ và kéo ô tới vị trí mới · xong bấm ✓ Xong</p>` + L.map(([k, ic, lab], i)=>`<div class="mtile marr" data-k="_noop" data-ak="${esc(k)}">${ICONS[ic] || ""}<span>${esc(lab)}</span><span class="mvb"><button type="button" data-k="_mv:${i}:-1"${i ? "" : " disabled"} aria-label="Dời lên trước">◀</button><button type="button" data-k="_mv:${i}:1"${i < L.length - 1 ? "" : " disabled"} aria-label="Dời ra sau">▶</button></span></div>`).join(""); },
    onShow: ()=>mmDragInit(title),
    act: k=>{
      if(k === "_sort"){ MM_ARR = title; lpRender(); return; }
      if(k === "_done"){ MM_ARR = null; lpRender(); toast("Đã lưu thứ tự " + title, 1400); return; }
      if(k === "_def"){ const o = mmOrdGet(); delete o[title]; mmOrdSet(o); lpRender(); toast("Về thứ tự mặc định", 1400); return; }
      if(k === "_noop") return;
      if(k.startsWith("_mv:")){ const [, i, d] = k.split(":"), L = mmSorted(title, itemsFn()).map(x=>x[0]), a = +i, b = a + (+d); if(b < 0 || b >= L.length) return;
        [L[a], L[b]] = [L[b], L[a]]; const o = mmOrdGet(); o[title] = L; mmOrdSet(o); lpRender(); return; }
      if(MM_ARR === title) return;
      const f = MM_ACT[k]; if(f) f(); } };
  Object.defineProperty(p, "btm", { get: ()=>MM_ARR === title ? [["_done", "✓ Xong", true], ["_def", "Mặc định"]] : null });
  return p;
}
/* 1.62.4: kéo thả ô menu (chế độ Sắp xếp) + giữ lâu một ô ở menu thường để vào Sắp xếp (như điện thoại) */
let MM_LP_EAT = 0;
function mmDragInit(title){
  const B = $("lpBody"); if(!B) return;
  if(MM_ARR !== title){       // menu thường: giữ lâu 0,55 s vào chế độ sắp xếp
    B.querySelectorAll(".mtile[data-k]:not(.msort)").forEach(t=>{ let tm = null, x0 = 0, y0 = 0;
      t.addEventListener("pointerdown", e=>{ x0 = e.clientX; y0 = e.clientY; clearTimeout(tm);
        tm = setTimeout(()=>{ MM_LP_EAT = Date.now(); try{ navigator.vibrate && navigator.vibrate(30); }catch(_){ } MM_ARR = title; lpRender(); }, 550); });
      const cancel = ()=>clearTimeout(tm);
      t.addEventListener("pointermove", e=>{ if(Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
      ["pointerup", "pointercancel", "pointerleave"].forEach(ev=>t.addEventListener(ev, cancel));
      t.addEventListener("contextmenu", e=>e.preventDefault()); });
    return; }
  let drag = null;
  const save = ()=>{ const o = mmOrdGet(); o[title] = Array.from(B.querySelectorAll(".mtile.marr[data-ak]")).map(t=>t.dataset.ak); mmOrdSet(o); };
  B.querySelectorAll(".mtile.marr[data-ak]").forEach(t=>{
    t.addEventListener("pointerdown", e=>{ if(e.target.closest(".mvb") || (e.button != null && e.button > 0)) return;
      drag = {t, id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false}; });
  });
  const mv = e=>{ if(!drag || e.pointerId !== drag.id) return;
    if(!drag.on){ if(Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
      const r = drag.t.getBoundingClientRect(), g = drag.t.cloneNode(true); g.classList.add("mmghost"); g.classList.remove("marr"); g.removeAttribute("data-ak"); g.removeAttribute("data-k"); g.style.width = r.width + "px"; g.style.height = r.height + "px";
      B.appendChild(g); /* trong lpBody để giữ kiểu ô */ drag.g = g; drag.dx = drag.x0 - r.left; drag.dy = drag.y0 - r.top; drag.t.classList.add("mmhole"); drag.on = true;
      try{ drag.t.setPointerCapture && drag.t.setPointerCapture(e.pointerId); }catch(_){ } try{ navigator.vibrate && navigator.vibrate(20); }catch(_){ } }
    e.preventDefault();
    drag.g.style.transform = `translate(${e.clientX - drag.dx}px,${e.clientY - drag.dy}px) scale(1.06)`;
    // ô dưới ngón tay → đổi chỗ ngay (các ô khác tự dồn)
    drag.g.style.display = "none"; const el = document.elementFromPoint(e.clientX, e.clientY); drag.g.style.display = "";
    const o = el && el.closest && el.closest(".mtile.marr[data-ak]");
    if(o && o !== drag.t){ const T = Array.from(B.querySelectorAll(".mtile.marr[data-ak]")), a = T.indexOf(drag.t), b = T.indexOf(o);
      if(a < b) o.after(drag.t); else o.before(drag.t); }
    // cuộn khi kéo sát mép trên / dưới
    const br = B.getBoundingClientRect(); if(e.clientY < br.top + 40) B.scrollTop -= 12; else if(e.clientY > br.bottom - 40) B.scrollTop += 12; };
  const up = e=>{ if(!drag || e.pointerId !== drag.id) return; const d = drag; drag = null;
    if(d.on){ d.g.remove(); d.t.classList.remove("mmhole"); save(); MM_LP_EAT = Date.now(); lpRender(); } };
  B.onpointermove = mv; B.onpointerup = up; B.onpointercancel = up;
}
const mmGo = fn=>()=>{ lpClose(); setTimeout(fn, 0); };          // đóng menu rồi chạy (về màn hình đo)
const mmKeep = fn=>()=>fn();                                       // giữ menu bên dưới (bảng mở đè lên, đóng là quay lại menu)
// 1.64.0: bố cục menu mới (đề xuất 16/12): Menu chính 9 ô theo thứ tự công việc · Định vị / Chế độ đo tách riêng · Bản vẽ chỉ còn việc bản vẽ
function mmMain(){
  const nBad = pts.map(p=>deviation(p)).filter(d=>d && !d.ok).length, ls = typeof licState === "function" && LIC.st ? licState() : null;
  const modeOn = (typeof CTR !== "undefined" && CTR.on) || (typeof PIPE !== "undefined" && PIPE.on);
  return mmPage("Menu chính", ()=>`Job: ${(typeof jobTitle === "function" && document.getElementById("jobName").textContent) || "—"} · ${pts.length} điểm`, ()=>[
    ["job", "projset", "Quản lý dự án", mmKeep(jobPage), true],
    ["dev", "tsconn", "Kết nối thiết bị", mmKeep(devPage), false, state === "on" ? "●" : ""],
    ["dwg", "dwg", "Bản vẽ", mmKeep(()=>lpOpen(mmDwg()))],
    ["pos", "cal4", "Định vị", mmKeep(()=>lpOpen(mmPos())), false, CAL.T ? (+CAL.part > 1 ? "P" + CAL.part : "✓") : ""],
    ["mode", "ctr", "Chế độ đo", mmKeep(()=>lpOpen(mmMode())), false, modeOn ? "●" : ""],
    ["plist", "pdata", "Dữ liệu điểm", mmKeep(plistPage), false, pts.length ? String(pts.length) : ""],
    ["res", "plan", "Kết quả", mmKeep(()=>lpOpen(mmRes())), false, nBad ? nBad + " vượt" : ""],
    ["out", "pdf", "Báo cáo & Xuất", mmKeep(()=>lpOpen(mmOut()))],
    ["set", "menu", "Cài đặt", mmKeep(()=>lpOpen(mmSet())), false, ls && !ls.on ? "!" : ""]]);
}
function mmPos(){ return mmPage("Định vị", "đưa máy về hệ bản vẽ – làm đầu ca / mỗi lần đặt máy", ()=>[
  ["ref", "refline", "Reference Line", mmGo(()=>$("btnCal2").click()), true], ["c4", "cal4", "4 Point", mmGo(()=>$("btnCal4").click())],
  ["res", "resect", "Giao hội nghịch", mmGo(()=>$("btnResPanel").click())], ["st", "station", "Trạm máy", mmKeep(()=>fpStation())],
  ["mem", "member", "Gương, offset & cấu kiện", mmGo(()=>$("btnMemPanel").click())]]); }
function mmMode(){ return mmPage("Chế độ đo", "chọn kiểu đo theo cấu kiện", ()=>[
  ["ctr", "ctr", "Nội suy tâm", mmKeep(()=>ctrPage()), false, CTR.on ? "●" : ""],
  // nhóm ỐNG đứng liền nhau
  ["pipe", "pipeAx", "Nội suy tâm ống", mmGo(()=>pipeOpen()), false, PIPE.list.length ? String(PIPE.list.length) : ""],
  ["pdraw", "pdraw", "Vẽ ống · độ thẳng ống", mmGo(()=>plNew("pipe"))], ["pfree", "pfree", "Bắn ống không vẽ", mmGo(()=>ppStart("free", "top"))],
  ["colv", "colv", "Độ thẳng cột", mmKeep(()=>colStart())],
  ["mlin", "mlin", "Đo thẳng", mmGo(()=>meNew("lin"))], ["mali", "mali", "Đo xiên", mmGo(()=>meNew("ali"))],
  ["dpt", "dpt", "Điểm thiết kế", mmKeep(()=>dpPage()), false, DPT.list.length ? String(DPT.list.length) : ""],
  ["try", "trys", "Đo không lưu", mmGo(()=>tryToggle()), false, TRY.on ? "●" : ""], ["stk", "stk", "Bố trí điểm", mmGo(()=>stkPage()), false, STK.on ? "●" : ""], ["area", "area", "Đo diện tích", mmGo(()=>fsvOpen("area")), false, AREA.list.length ? String(AREA.list.length) : ""]]); }
// giữ tên cũ cho chỗ khác còn gọi
function mmCal(){ return mmPos(); }
function mmDwg(){ return mmPage("Bản vẽ", DWG.loaded ? DWG.name : "chưa mở bản vẽ", ()=>[
  ["dwg", "dwg", "Mở DXF / DWG", mmGo(()=>$("btnDwgOpen").click()), true], ["grid", "grid", "Khung lưới trục", mmKeep(()=>fpGrid())],
  ["ctool", "ctool", "Công cụ vẽ", mmGo(()=>ctOpen())], ["ptrap", "ptrap", "Vẽ hình thang", mmGo(()=>plNew("trap"))],
  ["pdel", "pdel", "Chọn đối tượng", mmGo(()=>pickDelete())], ["oed", "ctool", "Kéo thả DIM, ghi chú", mmGo(()=>labEdit(true))], ["trim", "trim", "Cắt trục (Trim)", mmGo(()=>trimStart())],
  ["unit", "dwgscale", "Tỉ lệ bản vẽ", mmKeep(dwgUnitPick), false, DWG.loaded ? (({"0.001": "mm", "0.01": "cm", "1": "m"})[dwgUnitVal()] || (DWG.unitName || "tự")) : ""]]); }
function mmOut(){ const c = id=>()=>{ const b = $(id); if(b) b.click(); };
  return mmPage("Báo cáo & Xuất", "báo cáo PDF và các file xuất", ()=>[
  ["pdf", "pdf", "Báo cáo PDF", mmKeep(()=>{ if(typeof pdsOpen === "function") pdsOpen(); }), true],
  ["dxf", "csv", "DXF hoàn công", mmGo(c("btnDxfOut"))], ["xlsx", "xlsx", "Excel (.xlsx)", mmGo(()=>exportXlsx())],
  ["csv", "data", "CSV toạ độ", mmGo(c("btnCsv"))], ["gsi", "gsi", "GSI (Leica)", mmGo(c("btnGsiOut"))],
  ["dir", "folder", "Thư mục dữ liệu", mmGo(c("btnFolder"))]]); }
function mmRes(){ return mmPage("Kết quả", "độ lệch, độ thẳng, kích thước", ()=>[
  ["plan", "plan", "Mặt bằng sai số", mmGo(()=>planFull(true)), true], ["v3", "frame", "Xem 3D", mmGo(()=>{ if(typeof v3Toggle === "function") v3Toggle(true); })],
  ["str", "straight", "Độ thẳng trục", mmKeep(()=>fsvOpen("straight"))], ["diag", "diag", "Đường chéo", mmKeep(diagPage)],
  ["lab", "devShow", "Chỉnh sửa trên màn đo", mmGo(()=>labEdit(true))], ["last", "lastCard", "Điểm mới nhất", mmGo(()=>mobLastOpen())], ["map", "gmap", "Bản đồ vệ tinh", mmGo(()=>fsvOpen("map"))]]); }
// 1.60.0: Tỉ lệ (đơn vị) bản vẽ – chuyển từ Cài đặt hiển thị sang Cài đặt
function dwgUnitPick(){ const sel = $("dwgUnit"); sel.value = dwgUnitVal(); mpick({title: "Tỉ lệ bản vẽ" + (DWG.loaded ? " – " + DWG.name : ""), value: sel.value, items: [...sel.options].map(o=>({val: o.value, label: o.textContent})), onPick: v=>{ sel.value = v; sel.dispatchEvent(new Event("change")); lpRefresh(); }}); }
function mmSet(){ return mmPage("Cài đặt", "", ()=>[
  ["map", "devShow", "Cài đặt hiển thị", mmKeep(mapSetPage)], ["meas", "meas", "Cài đặt đo", mmKeep(measSetPage)],
  ["tol", "tol", "Dung sai & độ thẳng", mmKeep(()=>fpTol())],
  ["snap", "snap", "Bắt điểm & kính lúp", mmKeep(()=>fpSnap())],
  ["ui", "phone", "Giao diện điện thoại / máy tính", mmKeep(()=>uiPick())],
  // Nâng cao
  ["adm", "adm", "Admin & bảo mật", mmKeep(()=>admPage()), false, admOn() ? "●" : ""],
  ["feat", "feat", "Bật / tắt tính năng", mmKeep(()=>featPanel())], ["sim", "sim", "Giả lập bắn", mmGo(()=>$("btnSimPanel").click())],
  ["about", "guide", "Về & kích hoạt", mmKeep(()=>aboutOpen()), false, typeof licState === "function" && LIC.st && !licState().on ? "!" : ""]]); }
function mmOpen(){ lpClose(); lpOpen(mmMain()); }

/* ---------- Cài đặt hiển thị (trước: Cài đặt bản đồ) ---------- */
function chkToggle(id){ const e = $(id); if(!e) return; e.checked = !e.checked; e.dispatchEvent(new Event("change", {bubbles:true})); }
function chkOn(id){ const e = $(id); return !!(e && e.checked); }
const THEMES = [["light", "Sáng"], ["outdoor", "Ngoài trời (nắng)"], ["dark", "Tối"]];
function themeSet(t){ document.documentElement.dataset.theme = t; try{ localStorage.setItem("ts16_theme", t); }catch(e){} applyTheme(); draw(); lpRefresh(); try{ zThemeIcon(); }catch(e){} }
// icon nút giao diện: mặt trời to (ngoài trời) · mặt trời (sáng) · trăng (tối)
function zThemeIcon(){ const b = $("zMap"); if(!b) return; const t = themeNow();
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>';
  const ic = t === "dark" ? '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/>' : t === "outdoor" ? sun.replace('r="4"', 'r="5" fill="currentColor"') : sun;
  const nm = t === "dark" ? "Tối" : t === "outdoor" ? "Ngoài trời" : "Sáng";
  b.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`;
  b.title = b.ariaLabel = `Giao diện: ${nm} – chạm để đổi Ngoài trời / Sáng / Tối`; b.setAttribute("aria-label", b.title); }
function themePick(){ mpick({title:"Giao diện", value: themeNow(), items: THEMES.map(([v, l])=>({val:v, label:l})), onPick: themeSet}); }
const LABELS = [["id", "Tên điểm"], ["idh", "Tên + cao độ"], ["none", "Ẩn (ẩn luôn mốc K)"]];
// màu đường tâm (center line): "" = theo file (đỏ)
const CL_COLS = [["", "Theo file (đỏ)"], ["#ff3b30", "Đỏ tươi"], ["#f5c400", "Vàng"], ["#22c55e", "Xanh lá"], ["#06b6d4", "Xanh ngọc"], ["#3b82f6", "Xanh dương"], ["#a855f7", "Tím"], ["#f97316", "Cam"], ["#ec4899", "Hồng"], ["#ffffff", "Trắng"]];
function dwgUnitVal(){ const m = DWG.name && typeof dwgUnitMap === "function" ? dwgUnitMap()[DWG.name] : null; return m ? String(m) : (DWG.unitMode || "auto"); }
function mapSetPage(){
  lpOpen({ title: "Cài đặt hiển thị", sub: "Màn hình đo", html: ()=>{
    const lb = $("labels").value, th = (THEMES.find(x=>x[0] === themeNow()) || THEMES[0])[1];
    return lpGrp("Nền", [
        lpRow("dwgOpen", "Bản vẽ", LP_CH, DWG.loaded ? esc(DWG.name) : "chưa mở – chạm để mở DXF / DWG"),
        lpRow("dwgShow", "Hiện bản vẽ", LP_CB(chkOn("dwgShowToggle"))),
        lpRow("clCol", "Màu đường tâm (center line)", `<span class="pdv"><span style="display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin-right:6px;border:1px solid #888;background:${DEVSET.clCol || "#d32f2f"}"></span>${esc((CL_COLS.find(c=>c[0] === (DEVSET.clCol || "")) || ["", "Theo file"])[1])} ▸</span>`),
        lpRow("clColRep", "Dùng màu đường tâm cho báo cáo", LP_CB(!!DEVSET.clColRep), "tắt = báo cáo giữ đỏ"),
        lpRow("cadCol", "Màu gốc của bản vẽ", LP_CB(!chkOn("cadMono")), "tắt = vẽ một màu"),
        lpRow("cadLw", "Độ dày nét theo file", LP_CB(chkOn("cadLw"))),
        lpRow("theme", "Giao diện", LP_V(th)),
        lpRow("outk", "Nét & chữ ngoài trời", LP_CH)])
      + lpGrp("Các điểm", [
        lpRow("labels", "Tên điểm", LP_V((LABELS.find(x=>x[0] === lb) || LABELS[0])[1])),
        lpRow("flnm", "Tên sàn (Sàn 1, Sàn 2…)", LP_CB(flNmOn()), "2D & 3D; báo cáo vẫn in tên sàn"),
        lpRow("plfill", "Tô màu các đoạn ống", LP_CB(plFillOn()), "2D & 3D; tắt = chỉ còn viền"),
        lpRow("tol:bad", "Chỉ hiện điểm vượt", LP_CB(tolGet("bad")))])
      + lpGrp("Độ lệch", [
        lpRow("tol:pos", "Mũi tên ΔX / ΔY", LP_CB(tolGet("pos")), `dung sai ±${+DEVSET.tol || 0} mm`),
        lpRow("tol:z", "Cao độ ΔZ (vòng)", LP_CB(tolGet("z"))),
        lpRow("tol:span", "Kích thước nhịp", LP_CB(tolGet("span"))),
        lpRow("diag", "Đường chéo", LP_V(DEVSET.diagOn === false ? "Tắt" : (DEVSET.diagMode || "k") === "k" ? "4 mốc K" : DEVSET.diagMode === "grid" ? "4 góc lưới" : "chỉ tuỳ chọn"), (DEVSET.diagX || []).length ? `+ ${(DEVSET.diagX || []).length} đường chéo tuỳ chọn` : "thêm đường chéo 2 điểm bất kỳ"),
        lpRow("tol:str", "Độ thẳng trục", LP_CB(tolGet("str"))),
        lpRow("tol:cloud", "Mây bao số vượt", LP_CB(tolGet("cloud"))),
        lpRow("devp", "Kiểu & cỡ mũi tên, chữ số", LP_CH)])
      + lpGrp("Thao tác", [
        lpRow("v3", "Xem 3D", LP_CH, "xoay, phóng đại ΔZ")]);
  }, act: k=>{
    if(k.startsWith("tol:")){ const t = k.slice(4); tolSet(t, !tolGet(t)); lpRefresh(); return; }
    ({ dwgOpen: ()=>{ lpClose(); $("btnDwgOpen").click(); }, dwgShow: ()=>{ chkToggle("dwgShowToggle"); lpRefresh(); },
       cadCol: ()=>{ chkToggle("cadMono"); lpRefresh(); },
       clCol: ()=>mpick({title: "Màu đường tâm", value: DEVSET.clCol || "", items: CL_COLS.map(([v, n])=>({val: v, label: n, ic: `<span style="display:inline-block;width:22px;height:22px;border-radius:5px;border:1px solid #888;background:${v || "#d32f2f"}"></span>`})), onPick: v=>{ DEVSET.clCol = v; devSave(); draw(); try{ if(typeof v3Draw === "function") v3Draw(); }catch(e){} lpRefresh(); }}),
       clColRep: ()=>{ DEVSET.clColRep = !DEVSET.clColRep; devSave(); lpRefresh(); }, cadLw: ()=>{ chkToggle("cadLw"); lpRefresh(); },
       dwgUnit: ()=>{ const sel = $("dwgUnit"); sel.value = dwgUnitVal(); mpick({title: "Đơn vị bản vẽ" + (DWG.loaded ? " – " + DWG.name : ""), value: sel.value, items: [...sel.options].map(o=>({val: o.value, label: o.textContent})), onPick: v=>{ sel.value = v; sel.dispatchEvent(new Event("change")); lpRefresh(); }}); }, flnm: ()=>{ flNmSet(!flNmOn()); lpRefresh(); }, plfill: ()=>{ plFillSet(!plFillOn()); lpRefresh(); }, theme: themePick, outk: ()=>fpOutdoor(),
       labels: ()=>mpick({title:"Tên điểm trên bản vẽ", value: $("labels").value, items: LABELS.map(([v, l])=>({val:v, label:l})),
         onPick: v=>{ const el = $("labels"); if(v === "none" && el.value !== "none") el.dataset.prev = el.value; el.value = v; try{ localStorage.setItem("ts16_labels", v); }catch(e){} draw(); if(typeof namesUi === "function") namesUi(); if(typeof tolRender === "function") tolRender(); lpRefresh(); } }),
       diag: diagPage, tolp: ()=>fpTol(), devp: ()=>fpDev(), snap: ()=>fpSnap(), v3: ()=>{ lpClose(); v3Toggle(true); } }[k] || (()=>{}))();
  }});
}

/* ---------- Cài đặt đo ---------- */
function measCmdTxt(){ const s = $("measCmd"); const t = s && s.selectedOptions[0] ? s.selectedOptions[0].textContent : "—"; return t.length > 24 ? t.slice(0, 23) + "…" : t; }
function measSetPage(){
  lpOpen({ title: "Cài đặt đo", sub: "Báo khi bắn · ghi điểm", html: ()=>
      lpGrp("Báo khi bắn", [
        lpRow("sound", "Âm báo", LP_CB(DEVSET.sound !== false)),
        lpRow("vib", "Rung khi điểm vượt", LP_CB(DEVSET.vib !== false), "điện thoại rung 2 lần"),
        lpRow("flash", "Nhấp nháy đỏ khi vượt", LP_CB(!!DEVSET.flash), "dễ thấy ngoài trời")])
    + lpGrp("Ghi điểm", [
        lpRow("next", "Tên điểm tiếp theo", LP_V($("nextId").value || "1")),
        lpRow("shot", "Bắn", LP_V(memTxt())),
        lpRow("two", "Bắn 2 lần cho 1 điểm", LP_V(TWO.on ? "Bật" : "Tắt"), "lần 1 lấy X, lần 2 lấy Y"),
        lpRow("cmd", "Lệnh Đo", LP_V(measCmdTxt()), "gửi xuống máy khi bấm ĐO"),
        lpRow("push", "Gửi tên điểm tiếp lên máy", LP_CB(chkOn("pushId"))),
        lpRow("station", "Trạm máy & nguồn toạ độ", LP_CH),
        lpRow("prism", "Gương & offset, cấu kiện", LP_CH)]),
    act: k=>{ ({
      sound: ()=>{ chkToggle("devSound"); },
      vib: ()=>{ DEVSET.vib = DEVSET.vib === false; devSave(); if(DEVSET.vib && navigator.vibrate) navigator.vibrate([60, 60, 60]); },
      flash: ()=>{ DEVSET.flash = !DEVSET.flash; devSave(); },
      next: nextIdEdit, shot: shotPick, two: twoPage,
      cmd: ()=>{ const s = $("measCmd"); mpick({title:"Lệnh Đo", value: s.value, items:[...s.options].map(o=>({val:o.value, label:o.textContent})), onPick: v=>{ s.value = v; s.dispatchEvent(new Event("change", {bubbles:true})); lpRefresh(); }}); },
      push: ()=>chkToggle("pushId"), station: ()=>fpStation(), prism: ()=>{ lpClose(); $("btnMemPanel").click(); }
    }[k] || (()=>{}))(); lpRefresh(); }});
}
function memTxt(){ const s = $("memQuick"); return s && s.selectedOptions[0] ? s.selectedOptions[0].textContent.replace(/\s*\(.*$/, "") : "Tâm"; }
function shotPick(){ const s = $("memQuick"); if(!s) return;
  mpick({title:"Bắn điểm", value: s.value, items:[...s.options].map(o=>({val:o.value, label:o.textContent})).concat([{val:"__two", label: TWO.on ? "✓ Bắn 2 lần (X rồi Y) – chạm để tắt" : "Bắn 2 lần: lần 1 lấy X, lần 2 lấy Y", sub:"cao độ: " + (TWO_Z.find(z=>z[0] === TWO.z) || TWO_Z[0])[1].toLowerCase()}, {val:"__twoset", label:"Tuỳ chọn bắn 2 lần…"}]),
    onPick: v=>{ if(v === "__two"){ twoSet(!TWO.on); return; } if(v === "__twoset"){ twoPage(); return; } s.value = v; s.dispatchEvent(new Event("change", {bubbles:true})); mfldRender(); lpRefresh(); }}); }
function nextIdEdit(){
  const M = $("mpick"); M.className = "pick";
  M.innerHTML = `<div class="mpbox" role="dialog"><div class="mph"><b>Tên điểm tiếp theo</b><button type="button" class="mpx" aria-label="Đóng">✕</button></div>
    <div class="mpin"><input id="mpNext" value="${esc($("nextId").value)}" autocomplete="off" inputmode="text"></div><div class="mp2"><button type="button" class="mpok primary">OK</button><button type="button" class="mpcancel">Hủy.</button></div></div>`;
  M.hidden = false; const inp = $("mpNext"); setTimeout(()=>{ inp.focus(); inp.select(); }, 30);
  const done = ok=>{ if(ok){ const v = inp.value.trim(); if(v){ setNextId(v); if($("pushId").checked && typeof pushIdToInstrument === "function") pushIdToInstrument(v); } } M.hidden = true; M.innerHTML = ""; mfldRender(); lpRefresh(); };
  M.onclick = e=>{ if(e.target === M || e.target.closest(".mpx") || e.target.closest(".mpcancel")) done(false); else if(e.target.closest(".mpok")) done(true); };
  inp.onkeydown = e=>{ e.stopPropagation(); if(e.key === "Enter") done(true); };
}

/* ---------- Thiết bị ---------- */
function autoConnOn(){ try{ return localStorage.getItem("ts16_autoconn") === "1"; }catch(e){ return false; } }
function devPage(){
  lpOpen({ title: "Kết nối thiết bị", sub: "Máy toàn đạc Leica (Bluetooth)", html: ()=>{
    const on = state === "on", rt = state === "retry", port = savedPort();
    return `<section class="pdg"><div class="devconn"><span class="dvic">${ICONS.phone}</span><button type="button" class="dvsl${on ? " on" : rt ? " rt" : ""}" data-k="conn" aria-label="Kết nối / ngắt"><i></i></button><span class="dvic">${ICONS.conn}</span></div>
      <div class="dvst ${on ? "ok" : rt ? "rt" : "off"}">${esc($("stText").textContent)}</div>`
      + lpRow("conn", on || rt ? "Ngắt kết nối" : "Kết nối máy", LP_CH, port ? "máy lần trước: " + esc(port) : "chọn máy Bluetooth đã ghép đôi")
      + lpRow("auto", "Tự kết nối khi mở app", LP_CB(autoConnOn()), "dùng máy lần trước") + `</section>`
      + lpGrp("Máy đang dùng", [
        lpRow("cmd", "Lệnh Đo", LP_V(measCmdTxt())),
        lpRow("push", "Gửi tên điểm tiếp lên máy", LP_CB(chkOn("pushId"))),
        lpRow("prism", "Gương & offset", LP_CH, `offset gương ${+DEVSET.off || 0} mm`),
        lpRow("station", "Trạm máy", LP_CH)])
      + lpGrp("Điện thoại", [lpRow("qr", "Điện thoại (QR)", LP_CH, "điện thoại xem / bấm đo qua Wi-Fi")]);
  }, act: k=>{ ({
      conn: ()=>{ lpClose(); connect(); },
      auto: ()=>{ try{ localStorage.setItem("ts16_autoconn", autoConnOn() ? "0" : "1"); }catch(e){} lpRefresh(); },
      cmd: ()=>{ const s = $("measCmd"); mpick({title:"Lệnh Đo", value: s.value, items:[...s.options].map(o=>({val:o.value, label:o.textContent})), onPick: v=>{ s.value = v; s.dispatchEvent(new Event("change", {bubbles:true})); lpRefresh(); }}); },
      push: ()=>{ chkToggle("pushId"); lpRefresh(); }, qr: ()=>fpQr(), prism: ()=>{ lpClose(); $("btnMemPanel").click(); }, station: ()=>fpStation()
    }[k] || (()=>{}))(); }});
}

/* ---------- Chọn job + nhập dữ liệu ---------- */
/* 1.62.6: Quản lý dự án = 3 ô: Tạo mới (form thông tin job) · Job đã lưu · Google Drive */
const fmtJobT = t=>{ const d = new Date(t); return isNaN(d) ? (t || "") : d.toLocaleString("vi-VN", {day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit"}); };
function jobPage(){
  lpOpen({ title: "Quản lý dự án", sub: ()=>"Đang mở: " + ($("jobName").textContent || "—"), grid: true, html: ()=>
      `<div class="jcur">` + lpRow("cur", "Job hiện tại: " + esc($("jobName").textContent || "—"), LP_CH, `${pts.length} điểm · ${DWG.loaded ? esc(DWG.name) : "chưa có bản vẽ"} · chạm để nhập dữ liệu`) + `</div>`
      + tileH("new", "jobnew", "Tạo mới", true) + tileH("saved", "jobs", "Job đã lưu") + tileH("drive", "cloud", "Google Drive", false, typeof CLOUD !== "undefined" && CLOUD.url ? (CLOUD.on ? "tự động" : "") : "")
      + `<div class="mmgh">Nhập dữ liệu vào job</div>` + tileH("gsi", "gsi", "Nhập GSI") + tileH("rxf", "rxf", "Nhận file từ máy") + tileH("photo", "photo", "Dữ liệu ảnh")
      + (typeof webStorageNote === "function" && webStorageNote() ? `<div class="mmgh mmst">${webStorageNote()}</div>` : ""),
    act: k=>{
      if(k === "new"){ lpClose(); jobNew(); return; }
      if(k === "cur"){ importMenu(); return; }
      if(k === "saved"){ jobSavedPage(); return; }
      if(k === "drive"){ jobDrivePage(); return; }
      if(k === "gsi"){ lpClose(); gsiImportOpen(); return; }
      if(k === "rxf"){ rxfPage(); return; }
      if(k === "photo"){ photoPanel(); return; }
    }});
}
async function jobSavedPage(){
  let list = null;
  const page = { title: "Job đã lưu", sub: ()=>list ? `${list.filter(j=>!j.auto).length} job` : "Đang đọc…", html: ()=>{
      const L = (list || []).filter(j=>!j.auto);
      return `<section class="pdg">` + (list == null ? `<p class="pdnote">Đang đọc danh sách…</p>`
          : L.length ? L.map(j=>lpRow("open:" + list.indexOf(j), `<b>${esc(j.proj || "(chưa đặt tên)")}</b>${j.item ? " – " + esc(j.item) : ""}`, LP_CH, `${j.npts} điểm · ${fmtJobT(j.time)}${j.drawing ? " · " + esc(j.drawing) : ""}`)).join("")
          : `<p class="pdnote">Chưa có job nào được lưu.</p>`) + lpRow("file", "Mở file job khác…", LP_CH) + `</section>`; },
    act: k=>{
      if(k === "file"){ lpClose(); jobOpen(); return; }
      if(k.startsWith("open:")){ const j = list[+k.slice(5)]; if(!j) return;
        mpick({menu:true, title:`Mở job "${j.proj || j.name}"?`, items:[{val:"y", label:"Mở job này", sub: pts.length ? "job hiện tại được sao lưu tự động" : ""}], onPick: async ()=>{ lpClose(); await jobOpen(j.file); }}); }
    }};
  lpOpen(page);
  if(bridge && bridge.jobList){ try{ list = await bridge.jobList(); }catch(e){ list = []; } } else list = [];
  if(LP.cur === page) lpRender();
}
async function jobDrivePage(){
  let cl = null;
  const page = { title: "Google Drive", sub: ()=>cl && cl.list ? `${cl.list.length} bản sao lưu · DCP-SaoLuu` : "Bản sao lưu trên Drive", html: ()=>
      `<section class="pdg">` + (cl == null ? `<p class="pdnote">Đang đọc Google Drive…</p>`
        : cl.need ? `<p class="pdnote">${esc(cl.msg)}</p>` + (cl.need === "offline" ? lpRow("clre", "Thử lại", LP_CH) : "")
        : cl.list.length ? cl.list.slice(0, 80).map((it, i)=>{ const f = cloudFmt(it); return lpRow("cl:" + i, `<b>${esc(f.nm)}</b>`, LP_CH, `${f.t} · ${esc(it.day)}${f.kb ? " · " + f.kb : ""}`); }).join("")
        : `<p class="pdnote">Chưa có bản sao lưu nào trên Drive.</p>`)
      + lpRow("clnow", "Sao lưu job hiện tại ngay", LP_CH, CLOUD.url ? "gửi lên Drive bây giờ" : "chưa thiết lập") + lpRow("clset", "Cài đặt sao lưu Google Drive", LP_CH) + `</section>`,
    act: async k=>{
      if(k === "clset"){ cloudPage(); return; }
      if(k === "clnow"){ if(await cloudUpload(true)){ cl = null; lpRender(); cl = await cloudList(); if(LP.cur === page) lpRender(); } return; }
      if(k === "clre"){ cl = null; CLOUD_V = null; lpRender(); cl = await cloudList(); if(LP.cur === page) lpRender(); return; }
      if(k.startsWith("cl:")){ const it = cl && cl.list && cl.list[+k.slice(3)]; if(!it) return; const f = cloudFmt(it);
        mpick({menu:true, title:`Mở bản sao lưu "${f.nm}"?`, items:[{val:"y", label:"Mở từ Google Drive", sub: `${f.t}${pts.length ? " · job hiện tại được sao lưu tự động" : ""}`}], onPick: async ()=>{ lpClose(); await cloudOpen(it); }}); }
    }};
  lpOpen(page);
  if(typeof cloudList === "function"){ cl = await cloudList(); if(LP.cur === page) lpRender(); }
}
function importMenu(){
  mpick({menu:true, title:"Vui lòng chọn phương thức nhập dữ liệu.", items:[
    {val:"dwg", ic: ICONS.dwg, label:"Bản vẽ DXF / DWG", sub:"khung, trục thiết kế"},
    {val:"grid", ic: ICONS.grid, label:"Tạo khung lưới trục", sub:"nhập số nhịp, khoảng cách"},
    {val:"gsi", ic: ICONS.gsi, label:"File GSI của máy", sub:"điểm đã đo trên máy toàn đạc"},
    {val:"photo", ic: ICONS.photo, label:"Ảnh hiện trường"}],
    onPick: v=>{ lpClose(); ({dwg: ()=>$("btnDwgOpen").click(), grid: ()=>fpGrid(), gsi: ()=>gsiImportOpen(), photo: ()=>photoPanel()})[v](); } });
}

/* ---------- Về & kích hoạt ---------- */
let ABOUT_RK = false;     // 1.62.4: đã kích hoạt → ẩn QR ID + ô nhập key; bấm "Đổi / gia hạn key…" mới hiện
function aboutOpen(fromGate){
  ABOUT_RK = false;
  const ver = (document.querySelector(".brand small") || {}).textContent || "";
  const page = { title: "Về & kích hoạt", sub: "DIMENSIONAL CONTROL PRO", html: ()=>{
      const s = licState(), inf = LIC.info || {};
      return `<section class="pdg"><h3 class="abt"><img src="logo.png" alt="" width="18" height="28"> DIMENSIONAL CONTROL PRO ${esc(ver)}</h3>`
        + lpRow("x", "Thiết bị", LP_T(inf.model || "—"), esc(inf.os || ""), "nobtn")
        + lpRow("copy", "ID thiết bị", `<span class="pdv mono idv">${esc(LIC.id)}</span>`, "chạm để sao chép")
        + ((LIC.info || {}).platform === "web" && s.on ? lpRow("weblink", "Link kích hoạt (bản web)", LP_CH, "mở bằng link này là tự kích hoạt – lưu vào Zalo Cloud / dấu trang") : "")
        + (LIC.id && typeof qrSvg === "function" && (!s.on || ABOUT_RK) ? `<div class="licqr">${qrSvg("DCP-ID:" + LIC.id, 150)}<span>Mã QR của ID – quét bằng công cụ cấp key</span></div>` : "")
        + lpRow("x", "Giấy phép", LP_T(s.on ? "Đã kích hoạt" : "Chưa kích hoạt", s.on ? "ok" : "bad"), esc(s.txt), "nobtn")
        + (typeof updRowHtml === "function" ? updRowHtml() : "")
        + (s.on && !ABOUT_RK ? lpRow("rekey", "Đổi / gia hạn key…", LP_CH, "hiện mã QR ID và ô nhập key mới") + `</section>` : `</section><section class="pdg"><h3>Nhập key kích hoạt</h3><div class="lickey"><input id="licIn" placeholder="DCP-XXXXX-XXXXX-XXXXX-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" value="">${typeof qrCanScan === "function" && qrCanScan() ? `<button type="button" id="licScan">📷 QR</button>` : ""}<button type="button" class="primary" id="licGo">KÍCH HOẠT</button></div><p class="pdnote" id="licMsg">${fromGate && !s.on ? "Hết hạn dùng thử – nhập key để tiếp tục lưu báo cáo và xuất file." : "Gửi ID thiết bị cho tác giả để nhận key (có hạn hoặc vĩnh viễn)."}</p></section>`)
        + lpGrp("Liên hệ", [lpRow("share", "Gửi ID thiết bị cho tác giả", LP_CH, "Zalo / tin nhắn"), lpRow("x", "Tác giả", LP_T("P.Q. Tuan"), "", "nobtn"), lpRow("call", "Hotline", LP_T("0898 679 769"), "chạm để gọi"), lpRow("guide", "Hướng dẫn sử dụng", LP_CH)]);
    }, act: k=>{ ({
      copy: async ()=>{ try{ await navigator.clipboard.writeText(LIC.id); toast("Đã sao chép ID thiết bị: " + LIC.id); }catch(e){ toast("ID thiết bị: " + LIC.id, 5000); } },
      share: async ()=>{ const t = `DIMENSIONAL CONTROL PRO ${ver}\nID thiết bị: ${LIC.id}\nMáy: ${(LIC.info || {}).model || ""}`; try{ if(navigator.share){ await navigator.share({title:"ID thiết bị", text:t}); return; } }catch(e){} try{ await navigator.clipboard.writeText(t); toast("Đã sao chép – dán vào Zalo gửi tác giả"); }catch(e){ toast(t, 6000); } },
      call: ()=>{ location.href = "tel:0898679769"; },
      guide: ()=>guideView(),
      rekey: ()=>{ ABOUT_RK = true; lpRender(); },
      weblink: ()=>licWebLinkShare(),
      updchk: ()=>updCheck(true), updget: ()=>updOpen()
    }[k] || (()=>{}))(); },
    onShow: ()=>{ if(!$("licGo")) return; const go = ()=>{
        // 1.62.4: máy đã kích hoạt mà key mới hạn NGẮN hơn (hoặc thay key vĩnh viễn) → hỏi trước khi thay
        const cur = LIC.st && LIC.st.key ? licCheck(LIC.id, LIC.st.key) : null, nw = licCheck(LIC.id, $("licIn").value);
        if(cur && cur.ok && nw.ok && licNorm(LIC.st.key) !== licNorm($("licIn").value) && (cur.exp === 0 ? nw.exp !== 0 : nw.exp !== 0 && nw.exp < cur.exp) && !go._ok){
          const f = e=>e ? new Date(e).toLocaleDateString("vi-VN") : "vĩnh viễn";
          mpick({menu: true, title: `Key mới (${f(nw.exp)}) ngắn hạn hơn key đang dùng (${f(cur.exp)})`, items: [{val: "y", label: "Vẫn thay key", sub: "key cũ sẽ bị bỏ"}, {val: "", label: "Giữ key cũ"}],
            onPick: v=>{ if(v === "y"){ go._ok = true; go(); go._ok = false; } else { $("licIn").value = ""; toast("Giữ nguyên key đang dùng", 1800); } } }); return; }
        const r = licActivate($("licIn").value); if(r.ok){ toast("Đã kích hoạt bản quyền"); ABOUT_RK = false; lpRender(); } else { $("licMsg").textContent = "⚠ " + r.why; $("licMsg").classList.add("bad"); } };
      $("licGo").onclick = go;
      if($("licScan")) $("licScan").onclick = ()=>qrScan("Quét QR key kích hoạt", t=>{ const k = licQrKey(t); if(!k){ toast("Mã QR không chứa key DCP", 2500); return; } $("licIn").value = k; go(); }); $("licIn").onkeydown = e=>{ e.stopPropagation(); if(e.key === "Enter") go(); }; } };
  if(lpOn()) lpOpen(page); else { lpClose(); lpOpen(page); }
}

/* ---------- Dữ liệu điểm (trước: Danh sách điểm) ---------- */
const PL_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
const PL = { q: "", f: "all", full: localStorage.getItem("ts16_plFull") === "1" };
function plistPage(){
  const mm = v=>v == null ? "—" : (v > 0 ? "+" : "") + Math.round(v*1000);
  const kset = ()=>new Set((CAL.pairs || []).map(q=>q.pid).filter(Boolean));
  lpOpen({ title: "Dữ liệu điểm", sub: ()=>{ const b = pts.map(p=>deviation(p)).filter(d=>d && !d.ok).length; return `${pts.length} điểm · ${b} vượt`; }, html: ()=>{
      const K = kset(), rows = pts.map((p, i)=>({p, i, d: deviation(p), k: K.has(p.id)}));
      const cnt = {all: rows.length, ok: rows.filter(r=>r.d && r.d.ok).length, bad: rows.filter(r=>r.d && !r.d.ok).length, k: rows.filter(r=>r.k).length};
      const q = PL.q.trim().toLowerCase();
      const L = rows.filter(r=>(PL.f === "all" || (PL.f === "ok" && r.d && r.d.ok) || (PL.f === "bad" && r.d && !r.d.ok) || (PL.f === "k" && r.k)) && (!q || String(r.p.id).toLowerCase().includes(q))).reverse();
      return `<div class="plsrch"><input id="plQ" type="search" placeholder="🔍 Tìm tên điểm…" value="${esc(PL.q)}" autocomplete="off"><button type="button" class="pldoff" id="plDoff" title="Dời điểm đo (offset)">Dời điểm${pts.some(p=>p.doff) ? " (" + pts.filter(p=>p.doff).length + ")" : ""}</button></div>
        <div class="plflt">${[["all","Tất cả"],["ok","Đạt"],["bad","Vượt"],["k","Mốc K"]].map(([f, l])=>`<button type="button" class="${PL.f === f ? "on" : ""}${f === "bad" ? " b" : ""}" data-f="${f}">${l} ${cnt[f]}</button>`).join("")}<button type="button" class="plfull${PL.full ? " on" : ""}" id="plFull" title="Hiện đủ toạ độ bắn, sau set trục, tim thiết kế và độ lệch">☰ Đầy đủ</button></div>
        ${PL.full ? plFullTable(L, K) : `<div class="plt"><div class="plh"><b>Điểm</b><span>ΔX</span><span>ΔY</span><span>ΔZ</span><em>mm</em><i></i></div>`
        + (L.length ? L.map(r=>`<button type="button" class="plr${r.d && !r.d.ok ? " bad" : ""}${r.p.noRep ? " norep" : ""}" data-i="${r.i}"><b>${esc(r.p.id)}${skipOn(r.p) ? "*" : ""}${r.k ? '<i class="kt">K</i>' : ""}${ofsTxt(r.p) ? `<small class="ofs">${ofsTxt(r.p)}</small>` : ""}</b><span>${r.d && !/x/.test(r.d.na||"") ? mm(r.d.dx) : "—"}</span><span>${r.d && !/y/.test(r.d.na||"") ? mm(r.d.dy) : "—"}</span><span>${r.d ? mm(r.d.dh) : "—"}</span><em>${r.d ? (r.d.ok ? "Đạt" : "Vượt") : ""}${r.p.noRep ? "<small>không BC</small>" : ""}</em><i class="pldel" role="button" aria-label="Xoá điểm ${esc(r.p.id)}" title="Xoá điểm">${PL_TRASH}</i></button>`).join("")
          : `<p class="pdnote">Không có điểm nào.</p>`) + `</div>`}<p class="pdnote">${PL.full ? "Bảng đầy đủ: vuốt ngang để xem hết cột · " : ""}Chạm 1 điểm: phóng tới trên bản vẽ · Thùng rác: xoá điểm (Hoàn tác được) · Giữ: Đổi tên / Bỏ khỏi báo cáo. Điểm giả lập bắn vẫn có trong file GSI xuất.</p>`;
    }, act: ()=>{}, onShow: ()=>{
      const B = $("lpBody");
      const inp = $("plQ"); inp.oninput = ()=>{ PL.q = inp.value; const pos = inp.selectionStart; lpRender(); const n = $("plQ"); n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} };
      inp.onkeydown = e=>e.stopPropagation();
      if($("plDoff")) $("plDoff").onclick = ()=>doffDlg();
      B.querySelectorAll(".plflt button[data-f]").forEach(b=>b.onclick = ()=>{ PL.f = b.dataset.f; lpRender(); });
      $("plFull").onclick = ()=>{ PL.full = !PL.full; try{ localStorage.setItem("ts16_plFull", PL.full ? "1" : "0"); }catch(e){} lpRender(); };
      B.querySelectorAll(".plr,.plfr").forEach(b=>{ let t = 0, long = false;
        b.addEventListener("pointerdown", ()=>{ long = false; t = setTimeout(()=>{ long = true; plMenu(+b.dataset.i); }, 550); });
        ["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev, ()=>clearTimeout(t)));
        b.addEventListener("click", e=>{ if(long) return; if(e.target.closest(".pldel")){ plDel(+b.dataset.i); return; } if(e.target.closest("[data-of]")){ ofsDlg(+b.dataset.i, lpRefresh); return; } plZoom(+b.dataset.i); });
        b.addEventListener("contextmenu", e=>{ e.preventDefault(); plMenu(+b.dataset.i); }); });
    }});
}
/* 1.62.5: bảng ĐẦY ĐỦ – toạ độ bắn (máy), sau set trục (hệ bản vẽ), tim thiết kế, độ lệch; cuộn ngang, cột Điểm dính bên trái */
function plFullTable(L, K){
  const f3 = v=>v == null || !isFinite(v) ? "—" : (Math.abs(v) < 0.0005 ? 0 : +v).toFixed(3), mm = v=>v == null ? "—" : (v > 0 ? "+" : "") + Math.round(v*1000);
  const T = !!CAL.T, z0 = T && typeof zBase === "function" ? zBase() : null;
  const head = `<thead><tr><th rowspan="2" class="pfst">Điểm</th><th colspan="3">Toạ độ bắn (máy)</th><th colspan="3">Sau set trục${T ? "" : " <small>(chưa định vị)</small>"}</th><th colspan="2">Tim thiết kế</th><th colspan="3">Độ lệch (mm)</th><th rowspan="2">Offset</th><th rowspan="2">KQ</th><th rowspan="2"></th></tr>
    <tr><th>E</th><th>N</th><th>H</th><th>X</th><th>Y</th><th>Z</th><th>X</th><th>Y</th><th>ΔX</th><th>ΔY</th><th>ΔZ</th></tr></thead>`;
  const body = L.map(r=>{ const p = r.p, d = r.d, q = T || p.pT ? ofsPos(p) : null, Z = q && p.H != null && (z0 != null || p.pZ != null) ? zU(p) : null;   // 1.63: điểm phần cũ dùng hệ / cao độ chuẩn của phần
    return `<tr class="plfr${d && !d.ok ? " bad" : ""}${p.noRep ? " norep" : ""}" data-i="${r.i}"><th class="pfst">${esc(p.id)}${r.k ? '<i class="kt">K</i>' : ""}</th>
      <td>${f3(p.E)}</td><td>${f3(p.N)}</td><td>${f3(p.H)}</td>
      <td class="g2">${q ? f3(q.x) : "—"}</td><td class="g2">${q ? f3(q.y) : "—"}</td><td class="g2">${f3(Z)}</td>
      <td>${d ? f3(d.tx) : "—"}</td><td>${d ? f3(d.ty) : "—"}</td>
      <td class="g3${d && d.ox ? " ov" : ""}">${d && !/x/.test(d.na||"") ? mm(d.dx) : "—"}</td><td class="g3${d && d.oy ? " ov" : ""}">${d && !/y/.test(d.na||"") ? mm(d.dy) : "—"}</td><td class="g3${d && d.oz ? " ov" : ""}">${d ? mm(d.dh) : "—"}</td>
      <td>${ofsCell(p)}</td><td class="kq">${d ? (d.ok ? "Đạt" : "Vượt") : ""}${p.noRep ? "<small>không BC</small>" : ""}</td><td><i class="pldel" role="button" aria-label="Xoá điểm ${esc(p.id)}" title="Xoá điểm">${PL_TRASH}</i></td></tr>`; }).join("");
  return `<div class="plfw"><table class="plft">${head}<tbody>${body || `<tr><td colspan="15">Không có điểm nào.</td></tr>`}</tbody></table></div>`
    + (T ? `<p class="pdnote">Sau set trục: toạ độ hệ bản vẽ (m) sau định vị${CAL.T.zRef ? ` · Z = H − H chuẩn (${CAL.T.zRef})` : ""}. Tim thiết kế: giao trục / điểm thiết kế dùng để tính độ lệch.</p>` : "");
}
function plZoom(i){
  const p = pts[i]; if(!p) return; const q = disp(p);
  lpClose(); if(typeof v3Toggle === "function" && V3.on) v3Toggle(false);
  view.cx = q.x; view.cy = q.y; view.s = Math.max(view.s, Math.min(W(), H()) / 3); draw(); showLast(p); toast("Điểm " + p.id);
}
function plMenu(i){
  const p = pts[i]; if(!p) return;
  mpick({menu:true, title:"Điểm " + p.id, items:[
    {val:"zoom", ic: ICONS.plan, label:"Phóng tới trên bản vẽ"},
    {val:"edit", ic: ICONS.data, label:"Đổi tên / sửa toạ độ"},
    {val:"ofs", ic: ICONS.doff, label:"Offset / không xét ΔX ΔY ΔH", sub: ofsTxt(p) + (skipOn(p) ? " bỏ " + skipTxt(p) : "")},
    {val:"rep", ic: ICONS.pdf, label: p.noRep ? "Đưa lại vào báo cáo" : "Bỏ khỏi báo cáo"},
    {val:"del", ic: ICONS.trim, label:"Xoá điểm"}],
    onPick: v=>{
      if(v === "zoom") plZoom(i);
      else if(v === "edit") pointEdit(i);
      else if(v === "ofs") ofsDlg(i, lpRefresh);
      else if(v === "rep"){ if(p.noRep) delete p.noRep; else p.noRep = true; save(); DEVVER++; renderTable(); draw(); lpRefresh(); toast(p.noRep ? `Đã bỏ ${p.id} khỏi báo cáo` : `Đã đưa ${p.id} vào báo cáo`); }
      else if(v === "del") plDel(i);
    }});
}
// xoá 1 điểm (hỏi lại, Hoàn tác được) – dùng cho nút thùng rác trên dòng và menu giữ
function plDel(i){
  const p = pts[i]; if(!p) return;
  mpick({menu:true, title:`Xoá điểm ${p.id}?`, items:[{val:"y", label:"Xoá – có thể Hoàn tác"}], onPick: ()=>adminGate("Xoá điểm " + p.id, ()=>{   // hoàn tác: save() tự ghi bước (undoMark)
    pts.splice(i, 1); save(); DEVVER++; renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); lpRefresh(); toast("Đã xoá điểm " + p.id); })});
}

/* ---------- Màn hình đo (điện thoại): ô Tên điểm / Bắn ✎ + nút ĐO ---------- */
function mfldRender(){
  const F = $("mFlds"); if(!F) return;
  F.innerHTML = `<button type="button" class="mfld" data-k="next">Tên điểm <b>${esc($("nextId").value || "1")}</b> ✎</button><button type="button" class="mfld" data-k="shot">Bắn <b>${esc(memTxt())}${typeof TWO !== "undefined" && TWO.on ? " · 2 lần" : ""}</b>${typeof TWO !== "undefined" && TWO.first ? ' <em class="mtwo">chờ lần 2 (Y)</em>' : ""} ✎</button>`;
}
// báo khi điểm vượt: rung + nhấp nháy đỏ (điện thoại)
function shotAlert(dv){
  if(!dv || dv.ok || dv.warn) return;
  if(DEVSET.vib !== false && navigator.vibrate) try{ navigator.vibrate([90, 70, 90]); }catch(e){}
  if(DEVSET.flash){ const f = $("mFlash"); if(f){ f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); } }
}

function mobUiInit(){
  if(!$("lp")) return;
  $("lpBack").onclick = lpBack;
  $("lpBody").addEventListener("click", e=>{ if(Date.now() - MM_LP_EAT < 400){ e.stopPropagation(); return; } const r = e.target.closest("[data-k]"); if(!r || r.classList.contains("nobtn") || !LP.cur) return; if(r.closest(".plt") || r.closest(".plflt")) return; LP.cur.act && LP.cur.act(r.dataset.k, r); });
  $("lpBtm").addEventListener("click", e=>{ const r = e.target.closest("[data-k]"); if(r && LP.cur && LP.cur.act) LP.cur.act(r.dataset.k, r); });
  // điện thoại: nút Trang chủ / ☰ → menu chính dạng lưới
  const ho = homeOpen;
  window.homeOpen = function(){ if(isPhoneUI()){ mmOpen(); return; } return ho.apply(this, arguments); };
  $("btnFs").onclick = fsToggle;
  $("btnMM").onclick = ()=>{ if(lpOn()) lpClose(); else mmOpen(); };
  $("mMeas").onclick = ()=>{ const b = $("btnMeas"); if(b && !b.disabled) b.click(); else measure(); };
  $("mFlds").addEventListener("click", e=>{ const b = e.target.closest("[data-k]"); if(!b) return; if(b.dataset.k === "next") nextIdEdit(); else shotPick(); });
  // nút trên cùng cột phải màn hình đo: đổi giao diện Ngoài trời → Sáng → Tối (cài đặt hiển thị đầy đủ ở menu Cài đặt)
  $("zMap").onclick = ()=>{ const order = ["outdoor", "light", "dark"], i = order.indexOf(themeNow()), t = order[(i + 1) % order.length]; themeSet(t); zThemeIcon(); toast("Giao diện: " + (THEMES.find(x=>x[0] === t) || [, t])[1], 1500); };
  zThemeIcon(); $("zNames").onclick = ()=>$("railNames").click(); $("zUndo").onclick = ()=>$("railUndo").click(); $("zPick").onclick = ()=>pickDelete();
  // tên điểm / bắn đổi ở nơi khác → cập nhật ô
  ["nextId", "memQuick"].forEach(id=>{ const el = $(id); if(el){ el.addEventListener("change", mfldRender); el.addEventListener("input", mfldRender); } });
  const sn = window.setNextId; if(typeof sn === "function") window.setNextId = function(){ const r = sn.apply(this, arguments); mfldRender(); return r; };
  mfldRender();
  // job mới xong (điện thoại) → hỏi nhập dữ liệu như TopLayout
  const jw = window.jobWelcome; if(typeof jw === "function") window.jobWelcome = function(){ const r = jw.apply(this, arguments); if(isPhoneUI()) setTimeout(importMenu, 300); return r; };
  // bản mới kiểu MAGNET: lần đầu trên điện thoại ẩn thanh bắn điểm (đã có ô Tên điểm / Bắn ✎ và nút ĐO)
  try{ if(isPhoneUI() && !localStorage.getItem("ts16_mob3")){ localStorage.setItem("ts16_mob3", "1"); if(typeof MOB !== "undefined"){ MOB.barOff = true; mobSave(); mobApply(); } } }catch(e){}
  // tự kết nối máy lần trước
  if(autoConnOn() && bridge && savedPort()) setTimeout(()=>{ if(state === "off") try{ doOpen(savedPort()); }catch(e){} }, 1500);
  // trạng thái kết nối đổi → cập nhật trang Thiết bị / menu
  new MutationObserver(()=>{ if(lpOn() && LP.cur && /Thiết bị|Menu chính/.test(LP.cur.title)) lpRender(); }).observe($("stText"), {childList:true, characterData:true, subtree:true});
}

/* ---------- Bắn 2 lần cho 1 điểm (offset): lần 1 lấy X, lần 2 lấy Y; cao độ theo lần X / lần Y / trung bình ---------- */
const TWO = { on:false, z:"avg", first:null };
try{ const t = JSON.parse(localStorage.getItem("ts16_two") || "{}"); TWO.on = !!t.on; TWO.z = t.z || "avg"; }catch(e){}
function twoSave(){ try{ localStorage.setItem("ts16_two", JSON.stringify({on:TWO.on, z:TWO.z})); }catch(e){} }
const TWO_Z = [["avg", "Trung bình 2 lần"], ["x", "Theo lần 1 (lần lấy X)"], ["y", "Theo lần 2 (lần lấy Y)"]];
function twoMerge(a, b){
  const da = disp(a), db = disp(b), X = da.x, Y = db.y;
  let E = X, N = Y; const T = CAL.T;
  if(T){ const k = T.a*T.a + T.b*T.b, u = X - T.c, v = Y - T.d; E = (T.a*u + T.b*v)/k; N = (-T.b*u + T.a*v)/k; }    // đổi ngược hệ bản vẽ → toạ độ máy
  const Ha = a.H, Hb = b.H, H = TWO.z === "x" ? Ha : TWO.z === "y" ? Hb : (Ha != null && Hb != null ? (Ha + Hb)/2 : (Ha != null ? Ha : Hb));
  const p = Object.assign({}, b, {E, N, H, two: {x: {E:a.E, N:a.N, H:a.H}, y: {E:b.E, N:b.N, H:b.H}, z: TWO.z}});
  delete p.pol;                                     // toạ độ ghép – không còn là 1 tia ngắm
  log(`  Bắn 2 lần → điểm ghép: X lần 1, Y lần 2, cao độ ${(TWO_Z.find(z=>z[0] === TWO.z) || TWO_Z[0])[1].toLowerCase()}`);
  return p;
}
function twoUi(){ mfldRender(); lpRefresh(); try{ draw(); if(pts.length) showLast(pts[pts.length-1]); }catch(e){} }
function twoSet(on){ TWO.on = !!on; TWO.first = null; twoSave(); twoUi(); toast(TWO.on ? "Bắn 2 lần: lần 1 lấy X, lần 2 lấy Y" : "Đã tắt bắn 2 lần"); }
function twoPage(){
  lpOpen({ title: "Bắn 2 lần cho 1 điểm", sub: "lấy X lần 1 · lấy Y lần 2", html: ()=>
      lpGrp("", [
        lpRow("on", "Bật bắn 2 lần", LP_CB(TWO.on), "mỗi điểm cần bắn 2 lần rồi mới ghi"),
        lpRow("z", "Cao độ điểm ghép", LP_V((TWO_Z.find(z=>z[0] === TWO.z) || TWO_Z[0])[1])),
        TWO.first ? lpRow("cancel", "Huỷ lần 1 đang chờ", LP_CH, `đã bắn lần 1 (điểm ${esc(TWO.first.id)}) – chưa bắn lần 2`) : ""])
      + `<p class="pdnote">Dùng khi không đặt được gương đúng tâm: lần 1 đặt gương thẳng hàng theo trục X để lấy giá trị X, lần 2 đặt thẳng hàng theo trục Y để lấy giá trị Y. App ghép thành 1 điểm (X lần 1, Y lần 2) theo hệ bản vẽ đã định vị. Khi đang bắn mốc K (định vị) thì không ghép.</p>`,
    act: k=>{ if(k === "on") twoSet(!TWO.on);
      else if(k === "z") mpick({title:"Cao độ điểm ghép", value: TWO.z, items: TWO_Z.map(([v, l])=>({val:v, label:l})), onPick: v=>{ TWO.z = v; twoSave(); twoUi(); }});
      else if(k === "cancel"){ TWO.first = null; twoUi(); } } });
}

/* ---------- Đường chéo kiểm tra: 4 mốc K / 4 góc lưới / tuỳ chọn 2 điểm bất kỳ ---------- */
const DIAG_M = [["k", "Nối 4 mốc K (định vị 4 Point)"], ["grid", "4 góc lưới ngoài cùng"], ["none", "Không vẽ chéo tự động"]];
function diagPage(){
  const tx = s=>{ const r = abRound(s); return `${r.m}/${r.df >= 0 ? "+" : "-"}${Math.abs(r.df)} [${r.d}]`; };
  lpOpen({ title: "Đường chéo", sub: "kích thước chéo: thực tế / chênh [thiết kế]", html: ()=>{
      const ab = typeof asBuilt === "function" ? asBuilt() : null, X = DEVSET.diagX || [];
      const cus = ab ? ab.diags.filter(d=>d.custom) : [];
      return lpGrp("Đường chéo tự động", [
          lpRow("on", "Hiện đường chéo", LP_CB(DEVSET.diagOn !== false)),
          lpRow("mode", "Kiểu", LP_V((DIAG_M.find(m=>m[0] === (DEVSET.diagMode || "k")) || DIAG_M[0])[1]), kDevs().length >= 4 ? "đang có đủ 4 mốc K" : "chưa đủ 4 mốc K → dùng 4 góc lưới")])
        + lpGrp("Đường chéo tuỳ chọn (2 điểm bất kỳ)", X.map(([a, b], i)=>{ const s = cus.find(d=>String(d.a.pid) === String(a) && String(d.b.pid) === String(b));
            return lpRow("del:" + i, `${esc(a)} ↔ ${esc(b)}`, '<span class="pdv bad">Xoá</span>', s ? tx(s) : "chưa tính được (điểm chưa có / chưa gán thiết kế)"); }).concat([lpRow("add", "＋ Thêm đường chéo", LP_CH, "chọn 2 tên điểm đã bắn")]))
        + `<p class="pdnote">Đường chéo hiện trên màn hình đo, báo cáo PDF và DXF.</p>`;
    }, act: k=>{
      if(k === "on"){ DEVSET.diagOn = DEVSET.diagOn === false; diagApply(); }
      else if(k === "mode") mpick({title:"Đường chéo tự động", value: DEVSET.diagMode || "k", items: DIAG_M.map(([v, l])=>({val:v, label:l})), onPick: v=>{ DEVSET.diagMode = v; diagApply(); }});
      else if(k === "add") diagAdd();
      else if(k.startsWith("del:")){ const i = +k.slice(4), X = DEVSET.diagX || [];
        mpick({menu:true, title:`Xoá đường chéo ${X[i][0]} ↔ ${X[i][1]}?`, items:[{val:"y", label:"Xoá"}], onPick: ()=>{ X.splice(i, 1); DEVSET.diagX = X; diagApply(); }}); }
    }});
}
function diagApply(){ DEVVER++; if(typeof AB_MEMO !== "undefined") AB_MEMO.key = null; devSave(); renderTable(); draw(); if(typeof tolRender === "function") tolRender(); lpRefresh(); }
function diagAdd(){
  const ids = [...new Set(pts.filter(p=>deviation(p)).map(p=>String(p.id)))];
  const M = $("mpick"); M.className = "pick";
  M.innerHTML = `<div class="mpbox" role="dialog"><div class="mph"><b>Thêm đường chéo</b><button type="button" class="mpx" aria-label="Đóng">✕</button></div>
    <datalist id="mpIds">${ids.map(i=>`<option value="${esc(i)}">`).join("")}</datalist>
    <div class="mpin" style="display:flex;gap:8px;align-items:center"><input id="mpA" list="mpIds" placeholder="Điểm A" autocomplete="off"><b>↔</b><input id="mpB" list="mpIds" placeholder="Điểm B" autocomplete="off"></div>
    <p class="mpnote" id="mpMsg">Gõ hoặc chọn tên 2 điểm đã bắn (có độ lệch so với thiết kế).</p>
    <div class="mp2"><button type="button" class="mpok primary">Thêm</button><button type="button" class="mpcancel">Hủy.</button></div></div>`;
  M.hidden = false; setTimeout(()=>$("mpA").focus(), 30);
  const close = ()=>{ M.hidden = true; M.innerHTML = ""; };
  M.onclick = e=>{ if(e.target === M || e.target.closest(".mpx") || e.target.closest(".mpcancel")){ close(); return; }
    if(!e.target.closest(".mpok")) return;
    const a = $("mpA").value.trim(), b = $("mpB").value.trim();
    if(!a || !b || a === b){ $("mpMsg").textContent = "Chọn 2 điểm khác nhau."; return; }
    if(!devById(a) || !devById(b)){ $("mpMsg").textContent = "Không thấy điểm (hoặc điểm chưa gán thiết kế)."; return; }
    DEVSET.diagX = (DEVSET.diagX || []).concat([[a, b]]); close(); diagApply(); };
  ["mpA", "mpB"].forEach(id=>$(id).onkeydown = e=>e.stopPropagation());
}

/* ---------- Nút "Màn đo": ở mọi menu / bảng / thao tác – về thẳng màn hình đo ---------- */
function goMeas(){
  try{ if(typeof endPick === "function" && typeof pickCb !== "undefined" && pickCb) endPick(); }catch(e){}
  try{ lpClose(); }catch(e){} try{ if(typeof fpanClose === "function") fpanClose(true); }catch(e){} try{ if(typeof homeClose === "function") homeClose(); }catch(e){}
  try{ if(typeof pvClose === "function" && $("pv") && !$("pv").hidden) pvClose(); }catch(e){}
  try{ if($("ctrDlg")) $("ctrDlg").hidden = true; if($("pvTx")) $("pvTx").hidden = true; }catch(e){}
  document.querySelectorAll(".fhd").forEach(h=>{ const f = h.parentElement; if(f && !f.closest("#last") && f.id !== "simPanel" && !f.hidden) f.hidden = true; });
  try{ if(typeof V3 !== "undefined" && V3.on) v3Toggle(false); }catch(e){}
  try{ draw(); }catch(e){}
}
const GM_ICO = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`;
function gmButtons(){
  const add = (hd, before)=>{ if(!hd || hd.querySelector(".gomeas")) return; const b = document.createElement("button"); b.type = "button"; b.className = "gomeas"; b.title = "Về màn hình đo"; b.innerHTML = GM_ICO + "<span>Màn đo</span>"; b.onclick = e=>{ e.stopPropagation(); goMeas(); };
    const ref = before ? hd.querySelector(before) : null; if(ref) hd.insertBefore(b, ref); else hd.appendChild(b); };
  add(document.querySelector("#lp .pdhd"));
  add(document.querySelector("#fpan .fphd"), "#fpClose");
  document.querySelectorAll(".fhd").forEach(h=>{ if(!h.closest("#last")) add(h, ".fx"); });
  add(document.querySelector("#home .ohd"));
  const pvb = document.querySelector("#pvClose"); if(pvb && pvb.parentNode) add(pvb.parentNode, "#pvClose");
}
setTimeout(gmButtons, 300);

/* ---------- Hướng dẫn sử dụng: chỉ xem trong app, khi đã kích hoạt bản quyền (không tải / in / chép file ra ngoài) ---------- */
function guideView(){
  const ls = typeof licState === "function" ? licState() : {on: false};
  if(!ls.on){ mpick({title: "Hướng dẫn sử dụng", items: [{val: "a", label: "Cần kích hoạt bản quyền để xem hướng dẫn", sub: ls.txt || "Chưa kích hoạt"}], onPick: ()=>{ if(typeof aboutOpen === "function") aboutOpen(); }}); return; }
  let V = $("guideV");
  if(!V){ V = document.createElement("div"); V.id = "guideV"; V.className = "guidev"; V.setAttribute("role", "dialog"); V.setAttribute("aria-label", "Hướng dẫn sử dụng");
    V.innerHTML = `<div class="pdhd"><button class="pdbk" id="guideBack" aria-label="Đóng">◀</button><div class="pdtt"><b>Hướng dẫn sử dụng</b><small>chỉ xem trong ứng dụng</small></div></div><iframe id="guideF" title="Hướng dẫn sử dụng" sandbox="allow-same-origin"></iframe>`;
    document.body.appendChild(V); $("guideBack").onclick = ()=>{ V.hidden = true; };
    const f = $("guideF");
    f.addEventListener("load", ()=>{ try{ const d = f.contentDocument; const st = d.createElement("style"); st.textContent = "*{-webkit-user-select:none;user-select:none}@media print{body{display:none!important}}"; d.head.appendChild(st);
      ["contextmenu", "copy", "cut", "dragstart", "selectstart"].forEach(ev=>d.addEventListener(ev, e=>e.preventDefault()));
      d.addEventListener("keydown", e=>{ if((e.ctrlKey || e.metaKey) && /^[psac]$/i.test(e.key)){ e.preventDefault(); } if(e.key === "Escape") V.hidden = true; });
      d.querySelectorAll("a[href]").forEach(a=>{ if(!/^#/.test(a.getAttribute("href"))) a.removeAttribute("href"); }); }catch(e){} });
    f.src = "guide.html"; if(typeof gmButtons === "function") setTimeout(gmButtons, 50); }
  V.hidden = false;
}
document.addEventListener("keydown", e=>{ const V = $("guideV"); if(V && !V.hidden && (e.ctrlKey || e.metaKey) && /^[ps]$/i.test(e.key)) e.preventDefault(); }, true);
