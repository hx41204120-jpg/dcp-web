/* ---------- Xem trước báo cáo PDF: thấy cả file trong khung trang giấy, dời khung bản vẽ, kéo / ẩn nhãn ngay trên trang ----------
   Kéo ở đây được lưu theo mm trên giấy: số độ lệch / vòng ΔZ → p.labR, chữ kích thước / đường chéo → REP.labC; chạm (không kéo) = ẩn. */
const PV = { z: 0, drag: null, undo: [] };
// quay lại: chụp trạng thái nhãn trước mỗi thay đổi (kéo, ẩn, dời khung, tỉ lệ, đặt lại)
function pvSnap(){ const st = {pts: pts.map(p=>[p.labR ? JSON.parse(JSON.stringify(p.labR)) : null, p.labHide ? {...p.labHide} : null, p.labTxt ? {...p.labTxt} : null]),
  labC: JSON.parse(JSON.stringify(REP.labC || {})), pdx: REP.pdx || 0, pdy: REP.pdy || 0, scale: REP.scale, orient: REP.orient, names: !!REP.names, dim: REP.dim, mk: REP.mk, nk: REP.nk, al: REP.al, page1: REP.page1, txt: JSON.parse(JSON.stringify(REP.edt || {})), txtB: {...(REP.edtB || {})}, notes: JSON.parse(JSON.stringify(REP.notes || [])), orgD: REP.orgD, orgK: REP.orgK, auto: REP.auto};
  PV.undo.push(st); if(PV.undo.length > 60) PV.undo.shift(); pvUndoUi(); }
function pvUndoUi(){ const b = $("pvUndo"); if(b){ b.disabled = !PV.undo.length; b.textContent = PV.undo.length ? `↶ Quay lại (${PV.undo.length})` : "↶ Quay lại"; } }
function pvUndo(){
  const st = PV.undo.pop(); if(!st){ toast("Không còn thao tác để quay lại"); return; }
  st.pts.forEach((v, i)=>{ const p = pts[i]; if(!p) return; if(v[0]) p.labR = v[0]; else delete p.labR; if(v[1]) p.labHide = v[1]; else delete p.labHide; if(v[2]) p.labTxt = v[2]; else delete p.labTxt; });
  REP.labC = st.labC; REP.pdx = st.pdx; REP.pdy = st.pdy; REP.scale = st.scale; REP.orient = st.orient; REP.names = st.names; if(st.dim == null) delete REP.dim; else REP.dim = st.dim; REP.mk = st.mk; REP.nk = st.nk; REP.al = st.al; REP.page1 = st.page1; REP.edt = st.txt || {}; REP.edtB = st.txtB || {}; REP.notes = st.notes || []; REP.orgD = st.orgD; REP.orgK = st.orgK; REP.auto = st.auto; autoUi(); if(PV.formUi) PV.formUi();
  try{ $("pvOri").value = REP.orient === "v" ? "v" : "h"; }catch(e){}
  try{ $("pvScale").value = REP.scale || "auto"; $("repScale").value = REP.scale || "auto"; $("pvNames").checked = !!REP.names; pvDimUi(); }catch(e){}
  pvSaveRep(); save(); pvMk(); draw(); pvUndoUi(); pvRender(true);
}
function pvSaveRep(){ try{ localStorage.setItem("ts16_rep", JSON.stringify(REP)); }catch(e){} try{ if(typeof formRemember === "function") formRemember(); }catch(e){} }
function pvHTML(){
  const css = `<style id="pvcss">html{background:#6b7480}body{margin:0;padding:0}#pvs{margin:0 auto;position:relative;overflow:hidden}#pvz{position:absolute;left:0;top:0;transform-origin:0 0;padding:18px;width:max-content}
    .page{margin:0 auto 18px;box-shadow:0 4px 18px rgba(0,0,0,.35);background:#fff}
    svg{touch-action:none}
    [data-dwg] path{pointer-events:stroke}.pvh{display:inline!important}.pnh.on,.pnf.on{display:inline!important}.pnbox{position:absolute;z-index:50;box-sizing:border-box}.pnbox textarea{display:block;width:100%;box-sizing:border-box;border:1.5px dashed #c2570c;background:#fff;padding:2px 6px;margin:0;line-height:1.35;resize:none;overflow:hidden;outline:0;border-radius:0}.pngrip{position:absolute;top:0;bottom:0;right:-14px;width:28px;cursor:ew-resize;touch-action:none}.pnbox.l .pngrip{right:auto;left:-14px}.pntb{position:absolute;top:100%;margin-top:8px;display:flex;gap:4px;background:#1f2937;border-radius:10px;padding:5px;white-space:nowrap}.pntb button{min-width:36px;height:40px;border:0;border-radius:7px;background:none;color:#fff;font:700 15px Arial;padding:0 6px;cursor:pointer}.pntb button i{display:block;width:22px;height:22px;border-radius:4px;margin:auto;border:1px solid #9ca3af;box-sizing:border-box}.pntb button.on i{border:2px solid #fff;outline:1px solid #fff}.pntb .x{color:#fca5a5}.pntb .ok{background:#c2570c}[data-lab]{cursor:grab}[data-lab]:hover{filter:drop-shadow(0 0 0.5px #f07d1a) drop-shadow(0 0 0.5px #f07d1a)}
    [data-lab].pvsel{filter:drop-shadow(0 0 0.6px #1f6fd1) drop-shadow(0 0 0.6px #1f6fd1) drop-shadow(0 0 0.6px #1f6fd1)}
    /* 1.58.0: số đã sửa tay không gạch chân (bỏ text-decoration:underline) */
    [data-tx]{cursor:text}td[data-tx]:hover,span[data-tx]:hover{outline:1px dashed #f07d1a;outline-offset:-1px}text[data-tx]:hover{fill-opacity:.7}
    body.pvdrag,body.pvdrag *{cursor:grabbing!important}body.pvpan,body.pvpan *{cursor:move!important}</style>`;
  return buildReportHTML().replace("</head>", css + "</head>");
}
// 1.51.0: phóng bằng transform: scale (thay CSS zoom) → vị trí chạm khớp đúng ô ở mọi mức phóng trên điện thoại
function pvWrap(d){ if(!d || !d.body) return null; let z = d.getElementById("pvz"); if(z) return z;
  const s = d.createElement("div"); s.id = "pvs"; z = d.createElement("div"); z.id = "pvz"; while(d.body.firstChild) z.appendChild(d.body.firstChild); s.appendChild(z); d.body.appendChild(s); return z; }
function pvApplyZoom(d, z){ const w = pvWrap(d); if(!w) return; w.style.transform = `scale(${z})`; const s = d.getElementById("pvs");
  s.style.width = (w.offsetWidth*z) + "px"; s.style.height = (w.offsetHeight*z) + "px"; }
const pvBody = html=>{ const i = html.indexOf("<body"), j = html.lastIndexOf("</body>"); return i < 0 ? html : html.slice(html.indexOf(">", i) + 1, j < 0 ? undefined : j); };
function pvPortrait(){ const d = $("pvFrame").contentDocument; return !!(d && d.querySelector(".page.pv")); }
function pvFitZoom(){ const f = $("pvFrame"); return Math.max(0.25, Math.min(2, (f.clientWidth - 30) / ((pvPortrait() ? 297 : 420)*96/25.4))); }
function pvZoom(){ return PV.z || pvFitZoom(); }
// vẽ lại: lần đầu nạp cả trang; các lần sau chỉ thay nội dung (không nạp lại khung) → không chớp, giữ nguyên mức phóng và vị trí cuộn
function pvRender(keep){
  const f = $("pvFrame"), d = f.contentDocument;
  if(keep && d && d.body && d.getElementById("pvcss")){
    const w = f.contentWindow, sx = w.scrollX, sy = w.scrollY;
    // 1.68.5: đổi khổ ngang / đứng làm đổi cả CSS trang → thay luôn CSS trong khung (trước đây chỉ thay nội dung → khung đứng nằm trên giấy ngang)
    const html = buildReportHTML(), css = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1], st = d.head.querySelector("style:not(#pvcss)");
    if(css && st && st.textContent !== css) st.textContent = css;
    pvWrap(d).innerHTML = pvBody(html); pvTopApply(d); pvApplyZoom(d, pvZoom()); w.scrollTo(sx, sy); pvStat(); pvSelect(PV.sel); return;
  }
  f.onload = ()=>{ const dd = f.contentDocument; if(!dd) return; pvTopApply(dd); pvApplyZoom(dd, pvZoom()); pvBind(dd); pvStat(); };
  f.srcdoc = pvHTML();
}
/* chọn đối tượng: chạm / bấm (không kéo) = chọn; xoá hoặc sửa số bằng nút trên thanh – chạm nhầm không làm mất gì */
const PV_NM = {x:"ΔX", y:"ΔY", z:"ΔZ"};
function pvSelName(key){
  if(!key) return "";
  if(key.startsWith("g:")) return gName(key);
  if(key.startsWith("c:")) return /^(f\d+_)?d\d/.test(key.slice(2)) ? "chữ đường chéo" : "hàng kích thước";
  const [i, k] = key.split(":"), p = pts[+i]; return p ? `${PV_NM[k]} điểm ${p.id}` : "";
}
/* 1.60.2: đưa 1 đối tượng (nhãn số / hàng kích thước / chữ đường chéo) lên trên cùng – nhớ trong REP.labTop để lần vẽ lại vẫn ở trên */
function pvRaise(key, say){ const d = $("pvFrame").contentDocument, g = key && d && d.querySelector(`[data-lab="${key}"]`); if(!g || !g.parentNode) return;
  g.parentNode.appendChild(g); REP.labTop = (REP.labTop || []).filter(k=>k !== key).concat([key]).slice(-200); pvSaveRep(); if(say) toast("Đã đưa " + (pvSelName(key) || "đối tượng") + " lên trên cùng", 1500); }
// 1.61.1: chạm nhãn → nổi lên trên cùng; chạm nét trục / nét bản vẽ → nét bản vẽ xuống dưới (bóng tên trục nền trắng, chữ viền trắng) – chạm lần nữa để trả lại
function pvTopTap(doc, labAt, x, y){
  const e0 = doc.elementFromPoint(x, y), gd = e0 && e0.closest && e0.closest("[data-lab]");
  let near = false; if(!gd) for(let dx = -8; dx <= 8 && !near; dx += 2) for(let dy = -8; dy <= 8 && !near; dy += 2){ const el = doc.elementFromPoint(x + dx, y + dy); if(el && el.closest && el.closest("[data-dwg],[data-dwgko]")) near = true; }
  const g = gd || (near ? null : labAt(x, y, 22));
  if(g){ pvRaise(g.dataset.lab, true); doc.querySelectorAll(".pvsel").forEach(e=>e.classList.remove("pvsel")); g.classList.add("pvsel"); setTimeout(()=>g.classList.remove("pvsel"), 900); return; }
  let hit = near;
  for(let dx = -14; dx <= 14 && !hit; dx += 2) for(let dy = -14; dy <= 14 && !hit; dy += 2){ const el = doc.elementFromPoint(x + dx, y + dy); if(el && el.closest && el.closest("[data-dwg],[data-dwgko]")) hit = true; }
  if(!hit){ toast("Chạm đúng vào nét trục, hoặc số / nhãn cần đưa lên", 1800); return; }
  REP.axUnder = !REP.axUnder; pvSaveRep(); try{ pvRender(true); }catch(e){}
  toast(REP.axUnder ? "Đã đưa nét trục xuống dưới – tên trục, chữ nổi lên có nền trắng" : "Trả nét trục về như cũ", 2200);
}
function pvTopApply(d){ (REP.labTop || []).forEach(k=>{ const g = d && d.querySelector(`[data-lab="${k}"]`); if(g && g.parentNode) g.parentNode.appendChild(g); }); }
function pvSelect(key){
  key = pnBase(key); PV.sel = key || null;
  const d = $("pvFrame").contentDocument;
  if(d) d.querySelectorAll(".pvsel").forEach(e=>e.classList.remove("pvsel"));
  const g = d && key ? d.querySelector(`[data-lab="${key}"]`) : null;
  if(key && !g) PV.sel = null;
  if(d) pnMarkSel(d);
  if(g && !g.closest("[data-note]")) g.classList.add("pvsel");
  if(g && PV.topMode) pvRaise(key, true);
  const box = $("pvSelBox"); box.classList.toggle("off", !PV.sel); if($("pvPad")) $("pvPad").hidden = !PV.sel; if(!PV.sel) return;
  if($("pvPadName")){ $("pvPadName").textContent = pvSelName(PV.sel); const ax = g.dataset.ax || "";
    $("pvNL").disabled = $("pvNR").disabled = ax === "y"; $("pvNU").disabled = $("pvNDn").disabled = ax === "x";
    const isP0 = !/^[cg]:/.test(PV.sel); $("pvPadVal").hidden = $("pvPadOk").hidden = !isP0; if(isP0) $("pvPadVal").value = g.dataset.val || ""; }     // giữ chỗ cố định → thanh công cụ không nhảy dòng khi chọn
  $("pvSelName").textContent = pvSelName(PV.sel);
  const isP = !/^[cg]:/.test(PV.sel); $("pvSelVal").hidden = $("pvSelOk").hidden = $("pvSelRst").hidden = !isP;
  if(isP){ $("pvSelVal").value = g.dataset.val || ""; $("pvSelRst").disabled = !g.dataset.ed; }
}
/* Dời đối tượng đang chọn từng bước (mm giấy) – nút mũi tên trên bảng nổi, phím mũi tên (Shift = 2 mm) */
function pvStep(){ return +(($("pvStep") && $("pvStep").value) || 0.5); }
let PV_NT = 0;
function pvNudge(dx, dy){
  const key = PV.sel, d = $("pvFrame").contentDocument, g = key && d && d.querySelector(`[data-lab="${key}"]`); if(!g) return;
  if(Date.now() - PV_NT > 1200) pvSnap(); PV_NT = Date.now();       // bấm liên tục = một bước Quay lại
  if(key.startsWith("g:")){ gMove(key, dx, dy); pvRender(true); return; }
  if(key.startsWith("c:")){ const k = key.slice(2), ax = g.dataset.ax || "", out = +g.dataset.out || 1, u = (g.dataset.u || "0,0").split(",").map(Number), rel = +g.dataset.rel || 0;
    const dv = ax === "y" ? dy*out : ax === "x" ? dx*out : (dx*u[0] + dy*u[1]); if(!dv) return;
    REP.labC = REP.labC || {}; REP.labC[k] = +(rel + dv).toFixed(2); pvSaveRep(); }
  else { const [i, k] = key.split(":"), p = pts[+i]; if(!p) return; const rel = (g.dataset.rel || "0,0").split(",").map(Number);
    p.labR = p.labR || {}; p.labR[k] = [+(rel[0] + dx).toFixed(2), +(rel[1] + dy).toFixed(2)]; save(); draw(); }
  pvRender(true);
}
// trả đối tượng đang chọn về vị trí tự động
function pvPosReset(){
  const key = PV.sel; if(!key) return; pvSnap();
  if(key.startsWith("g:")) gReset(key);
  else if(key.startsWith("c:")){ const k = key.slice(2); if(REP.labC && typeof REP.labC[k] === "number"){ delete REP.labC[k]; pvSaveRep(); } }
  else { const [i, k] = key.split(":"), p = pts[+i]; if(p && p.labR){ delete p.labR[k]; if(!Object.keys(p.labR).length) delete p.labR; save(); draw(); } }
  pvRender(true); toast("Đã trả " + pvSelName(key) + " về vị trí tự động", 2000);
}
function pvDel(){
  const key = PV.sel; if(!key){ toast("Chọn một số / vòng / hàng kích thước trước rồi bấm Xoá"); return; }
  pvSnap();
  if(key.startsWith("g:")) gDel(key);
  else if(key.startsWith("c:")){ REP.labC = REP.labC || {}; REP.labC[key.slice(2)] = "hide"; pvSaveRep(); }
  else { const [i, k] = key.split(":"), p = pts[+i]; if(p){ p.labHide = p.labHide || {}; p.labHide[k] = true; save(); draw(); } }
  toast("Đã xoá " + pvSelName(key) + " (↶ Quay lại để lấy lại)", 2500);
  PV.sel = null; pvRender(true);
}
function pvSetVal(reset){
  const key = PV.sel; if(!key || /^[cg]:/.test(key)) return;
  const [i, k] = key.split(":"), p = pts[+i]; if(!p) return;
  const v = $("pvSelVal").value.trim();
  pvSnap();
  if(reset || v === ""){ if(p.labTxt){ delete p.labTxt[k]; if(!Object.keys(p.labTxt).length) delete p.labTxt; } }
  else { p.labTxt = p.labTxt || {}; p.labTxt[k] = v.slice(0, 12); }
  save(); pvRender(true);
  toast(reset || v === "" ? `Đã trả ${PV_NM[k]} điểm ${p.id} về số đo` : `Đã sửa ${PV_NM[k]} điểm ${p.id} → ${v}`, 2500);
}
/* Chạm để sửa chữ trên trang xem trước: tên sàn, toạ độ / độ lệch trong bảng, chữ kích thước, số độ lệch trên mặt bằng */
const PV_COL = {tx:"X thiết kế", ty:"Y thiết kế", E:"E máy", N:"N máy", H:"H máy", x:"X thực tế", y:"Y thực tế", z:"Z thực tế", dx:"ΔX", dy:"ΔY", dh:"ΔH"};
function pvTxName(key){
  if(key.startsWith("lab:")) return "Sửa số " + pvSelName(key.slice(4));
  if(key.startsWith("form:")) return "Form PTSC · " + (PV_FORM[key.slice(5)] || key.slice(5));
  if(key.startsWith("fl:")) return "Tên sàn " + (+key.slice(3) + 1);
  if(key.startsWith("co:")){ const [, i, c] = key.split(":"), p = pts[+i]; return `Điểm ${p ? p.id : "?"} · ${PV_COL[c] || c}`; }
  if(key.startsWith("dm:")) return "Chữ kích thước (thực tế/chênh)";
  if(key.startsWith("dd:")) return "Chữ kích thước [thiết kế]";
  return "Sửa chữ";
}
const PV_FORM = {client:"CLIENT", project:"PROJECT", contract:"CONTRACT NO", dwg:"DWG NO", rev:"REV", location:"LOCATION", item:"ITEM CHECK", status:"STATUS", date:"SURVEY DATE", checkloc:"CHECKING LOCATION",
  refer:"Refer to", ambient:"Ambient Condition (°C)", equip:"Measuring Equipment", title1:"Tiêu đề dòng 1", title2:"Tiêu đề dòng 2", title3:"Tiêu đề dòng 3",
  issCompany:"Issued by – Company", issName:"Issued by – Name", issSign:"Issued by – Sign", issDate:"Issued by – Date", appCompany:"Approved by – Company", rv1Company:"Reviewed/Approved (1) – Company", rv1Name:"Reviewed/Approved (1) – Name", rv1Sign:"Reviewed/Approved (1) – Sign", rv1Date:"Reviewed/Approved (1) – Date", rv2Company:"Reviewed/Approved (2) – Company", rv2Name:"Reviewed/Approved (2) – Name", rv2Sign:"Reviewed/Approved (2) – Sign", rv2Date:"Reviewed/Approved (2) – Date", appName:"Approved by – Name", appSign:"Approved by – Sign", appDate:"Approved by – Date"};
// chạm mở hộp thoại: cú "click" giả lập ngay sau khi nhấc ngón rơi vào nút của hộp vừa mở (vd "Mặc định") → bỏ qua click trong 450 ms đầu
function dlgGuard(box){ box._t0 = Date.now(); if(box._gd) return; box._gd = true;
  ["click", "mouseup", "mousedown"].forEach(t=>box.addEventListener(t, e=>{ if(Date.now() - box._t0 < 450 && e.isTrusted){ e.stopPropagation(); e.preventDefault(); } }, true)); }
function pvTxEdit(key, cur, onSave){
  // ô của form PTSC: sửa thẳng giá trị form (không lấy chữ nhãn làm giá trị)
  // ô ACC / REJ: chạm = đánh dấu / bỏ dấu ngay (không mở hộp sửa)
  if(key === "form:resacc" || key === "form:resrej"){ const want = key === "form:resacc" ? "acc" : "rej", cur0 = typeof formVals === "function" ? formVals(null).result : "";
    pvSnap(); REP.form = REP.form || {}; REP.form.result = cur0 === want ? "" : want; pvSaveRep(); pvRender(true);
    toast(REP.form.result ? "Đã đánh dấu " + want.toUpperCase() : "Đã bỏ dấu " + want.toUpperCase(), 1500); return; }
  if(!onSave && /^pp(kt|oa|ob|L):/.test(key) && typeof ppTxEdit === "function" && ppTxEdit(key)) return;     // kích thước ống
  // ô Sign: mở khung ký điện tử / nạp ảnh chữ ký
  if(/^form:(iss|app|rv1|rv2)Sign$/.test(key) && typeof signDlg === "function"){ signDlg(key.slice(5, 8)); return; }
  if(key.startsWith("form:")){ const k = key.slice(5), F = (REP.form || {}); cur = typeof formMerged === "function" ? (formMerged()[k] ?? "") : (F[k] != null ? F[k] : (FORM_DEF[k] ?? ""));
    if(!onSave) onSave = v=>{ pvSnap(); REP.form = REP.form || {}; REP.form[k] = v == null ? "" : v.slice(0, 120); pvSaveRep(); pvRender(true); toast(v ? "Đã sửa " + (PV_FORM[k] || k) : "Đã trả về mặc định", 1800); }; }
  let box = $("pvTx");
  if(!box){ box = document.createElement("div"); box.id = "pvTx"; box.className = "pvtx"; box.hidden = true;
    box.innerHTML = `<div class="pvtxc" role="dialog" aria-label="Sửa chữ"><b id="pvTxT"></b><input id="pvTxV" autocomplete="off"><div class="pvtxb"><button id="pvTxOk" class="pri">Lưu</button><button id="pvTxRs">Mặc định</button><button id="pvTxNo">Huỷ</button></div><small>Chỉ đổi chữ in trên báo cáo, không đổi số đo gốc.</small></div>`;
    document.body.appendChild(box);
    box.addEventListener("click", e=>{ if(e.target === box) box.hidden = true; });
    $("pvTxNo").onclick = ()=>{ box.hidden = true; };
    $("pvTxV").addEventListener("keydown", e=>{ e.stopPropagation(); if(e.key === "Enter") $("pvTxOk").click(); else if(e.key === "Escape") box.hidden = true; }); }
  $("pvTxT").textContent = pvTxName(key); $("pvTxV").value = cur || "";
  const set = onSave || (v=>pvTxSet(key, v));
  $("pvTxOk").onclick = ()=>{ box.hidden = true; set($("pvTxV").value.trim()); };
  $("pvTxRs").onclick = ()=>{ box.hidden = true; set(null); };
  box.hidden = false; dlgGuard(box); setTimeout(()=>{ try{ $("pvTxV").focus(); $("pvTxV").select(); }catch(e){} }, 30);
}
function pvTxSet(key, v){
  if(key.startsWith("lab:")){ pvSelect(key.slice(4)); if(!PV.sel) return; $("pvSelVal").value = v == null ? "" : v; pvSetVal(v == null); return; }
  pvSnap(); REP.edt = REP.edt || {};
  REP.edtB = REP.edtB || {}; delete REP.edtB[key];
  if(v == null || v === "") delete REP.edt[key]; else { REP.edt[key] = v.slice(0, 60); if(REP_AUTO[key] != null) REP.edtB[key] = REP_AUTO[key]; }      // nhớ số đo lúc sửa
  pvSaveRep(); pvRender(true); if(key.startsWith("fl:")) try{ draw(); }catch(e){}
  toast(v == null || v === "" ? "Đã trả về chữ mặc định" : "Đã sửa: " + v, 2000);
}
function pvStat(){
  const nP = pts.filter(p=>p.labR && Object.keys(p.labR).length).length, nH = pts.filter(p=>p.labHide && Object.keys(p.labHide).length).length;
  const C = Object.values(REP.labC || {}), nC = C.filter(v=>typeof v === "number" && v).length, nCH = C.filter(v=>v === "hide").length;
  try{ const sd = $("pvFrame").contentDocument, sc = sd && sd.querySelector(".scale"), n = sc && (sc.textContent.match(/1:(\d+)/) || [])[1];      // 1.66.0: nút Tỉ lệ / Xoay trên thanh
    if(n){ PV.autoScale = +n; $("pvmScaleT").textContent = "1:" + n; } $("pvmOri").setAttribute("aria-pressed", String(REP.orient === "v")); if(typeof pvmStat === "function") pvmStat(); }catch(e){}
  $("pvStat").textContent = `Đã dời ${nP} điểm, ${nC} hàng kích thước · đã ẩn ${nH} điểm, ${nCH} hàng kích thước`;
  $("pvScaleTxt").textContent = "";
}
// phóng to / thu nhỏ quanh một điểm (toạ độ trong khung xem) – giữ điểm đó đứng yên dưới ngón tay / con trỏ
function pvZoomAt(z, cx, cy){
  const f = $("pvFrame"), d = f.contentDocument, w = f.contentWindow; if(!d || !d.body) return;
  const z0 = pvZoom(); z = Math.max(0.25, Math.min(4, z)); if(Math.abs(z - z0) < 1e-4) return;
  const px = (w.scrollX + cx)/z0, py = (w.scrollY + cy)/z0;
  PV.z = z; pvApplyZoom(d, z); w.scrollTo(px*z - cx, py*z - cy);
}
function pvBind(doc){
  const win = doc.defaultView, P = new Map();     // các ngón đang chạm
  // ô sửa được ở chỗ chạm; trượt ngón ≤ R px vẫn bắt ô gần nhất (ô nhỏ khi thu nhỏ trang)
  const txAt = (x, y, R)=>{ const el = doc.elementFromPoint(x, y), t = el && el.closest ? el.closest("[data-tx]") : null; if(t || !R) return t;
    let best = null, bd = R; doc.querySelectorAll("[data-tx]").forEach(g=>{ const r = g.getBoundingClientRect(); if(!r.width && !r.height) return; const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), dd = Math.hypot(dx, dy); if(dd < bd){ bd = dd; best = g; } }); return best; };
  const labAt = (x, y, R)=>{          // trúng nhãn, hoặc nhãn gần nhất trong 14 px (ngón tay: 26 px) – chữ nhỏ vẫn bắt được
    const el = doc.elementFromPoint(x, y), g0 = el && el.closest && el.closest("[data-lab]"); if(g0) return g0;
    let best = null, bd = R || 14;
    doc.querySelectorAll("[data-lab]").forEach(g=>{ const r = g.getBoundingClientRect(); if(!r.width && !r.height) return; const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), dd = Math.hypot(dx, dy); if(dd < bd){ bd = dd; best = g; } });
    return best;
  };
  doc.addEventListener("pointerdown", e=>{
    if(PNI.on){ if(!(e.target.closest && e.target.closest(".pnbox"))){ e.preventDefault(); pnCommit(); } return; }      // đang gõ ghi chú: chạm ra ngoài = xong
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if(P.size === 2){ if(PNA.d) pnDrop(doc, true);                                  // 2 ngón: huỷ kéo, chuyển sang phóng / cuộn
      if(PV.drag){ PV.drag.g.removeAttribute("transform"); PV.drag.g.classList.remove("pvsel"); PV.drag = null; doc.body.classList.remove("pvdrag"); }
      const [a, b] = [...P.values()]; PV.pinch = {d: Math.hypot(a[0]-b[0], a[1]-b[1]), z: pvZoom(), c: [(a[0]+b[0])/2, (a[1]+b[1])/2]}; PV.pan = null; return;
    }
    if(P.size > 2) return;
    if(PNA.k){ e.preventDefault(); try{ doc.body.setPointerCapture(e.pointerId); }catch(err){} pnDown(doc, e); return; }
    // Máy tính bảng (ngón tay / bút): chạm = chọn; chỉ kéo được đối tượng ĐÃ chọn; kéo chỗ khác = cuộn trang → không còn dời nhầm khi cuộn
    const touch = e.pointerType !== "mouse";
    // điện thoại, ✋ Chỉnh nhãn đang TẮT (PV.lock): chạm chỉ để cuộn / phóng, không chọn / kéo nhầm nhãn
    // ✎ Chỉnh chữ: chạm = mở hộp sửa chữ / số / ô form ngay; kéo = cuộn trang (không dời nhãn)
    if(PV.txMode){ try{ doc.body.setPointerCapture && doc.body.setPointerCapture(e.pointerId); }catch(err){} PV.pan = {p0: [e.clientX, e.clientY], s0: [win.scrollX, win.scrollY], moved: false, tx: true, th: touch ? 10 : 4}; doc.body.classList.add("pvpan"); e.preventDefault(); return; }
    const g0 = PV.lock ? null : labAt(e.clientX, e.clientY, touch ? 26 : 14), g = touch && g0 && pnBase(g0.dataset.lab) !== PV.sel ? null : g0;
    try{ doc.body.setPointerCapture ? doc.body.setPointerCapture(e.pointerId) : null; }catch(err){}
    if(!g){ PV.pan = {p0: [e.clientX, e.clientY], s0: [win.scrollX, win.scrollY], moved: false, tap: touch ? g0 : null, th: touch ? 10 : 4}; doc.body.classList.add("pvpan"); e.preventDefault(); return; }
    const svg = g.ownerSVGElement; if(!svg) return;
    e.preventDefault();
    const vb = svg.viewBox.baseVal, rc = svg.getBoundingClientRect(), mmPx = vb.width / rc.width;
    const isC = g.dataset.lab.startsWith("c:"), ax = g.dataset.ax || "", rel = isC ? +g.dataset.rel || 0 : (g.dataset.rel || "0,0").split(",").map(Number);
    PV.drag = {g, sel0: PV.sel, mmPx, p0: [e.clientX, e.clientY], rel, isC, ax, u: (g.dataset.u || "0,0").split(",").map(Number), out: +g.dataset.out || 1, moved: false, d: [0, 0], raf: 0, th: touch ? 8 : 4};
    if(!g.closest("[data-note]")) g.classList.add("pvsel"); doc.body.classList.add("pvdrag");
  }, {passive: false});
  doc.addEventListener("pointermove", e=>{
    if(!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]);
    if(PV.pinch && P.size === 2){ const [a, b] = [...P.values()], dd = Math.hypot(a[0]-b[0], a[1]-b[1]), c = [(a[0]+b[0])/2, (a[1]+b[1])/2];
      pvZoomAt(PV.pinch.z * dd / Math.max(1, PV.pinch.d), c[0], c[1]); win.scrollBy(PV.pinch.c[0] - c[0], PV.pinch.c[1] - c[1]); PV.pinch.c = c; return; }
    if(PNA.d){ pnMoveTo(doc, e); return; }
    if(PV.pan){ if(Math.hypot(e.clientX - PV.pan.p0[0], e.clientY - PV.pan.p0[1]) > PV.pan.th) PV.pan.moved = true; if(!PV.pan.moved) return; win.scrollTo(PV.pan.s0[0] - (e.clientX - PV.pan.p0[0]), PV.pan.s0[1] - (e.clientY - PV.pan.p0[1])); return; }
    const D = PV.drag; if(!D) return;
    let dx = (e.clientX - D.p0[0])*D.mmPx, dy = (e.clientY - D.p0[1])*D.mmPx;
    if(typeof RPROT_LAST !== "undefined" && RPROT_LAST){ const t = dx; dx = -dy; dy = t; }     // 1.66.0: mặt bằng xoay 90° → đổi về khung chưa xoay
    if(!D.moved && Math.hypot(e.clientX - D.p0[0], e.clientY - D.p0[1]) < D.th) return;
    D.moved = true; D.d = [dx, dy];
    if(D.raf) return;
    D.raf = win.requestAnimationFrame(()=>{ D.raf = 0;
      let tx = D.d[0], ty = D.d[1]; if(/^g:[nabkw]\d/.test(D.g.dataset.lab)){ pnLiveDrag(doc, D.g.dataset.lab, tx, ty); return; }
      if(D.ax === "y"){ tx = 0; } else if(D.ax === "x"){ ty = 0; }                       // hàng kích thước: chỉ dời vuông góc với hàng
      else if(D.ax === "d"){ const t = D.d[0]*D.u[0] + D.d[1]*D.u[1]; tx = D.u[0]*t; ty = D.u[1]*t; }   // đường chéo: dọc theo mũi dẫn
      D.g.setAttribute("transform", `translate(${tx.toFixed(2)} ${ty.toFixed(2)})`); });
  });
  const end = (e, cancel)=>{
    P.delete(e.pointerId);
    if(PV.pinch){ if(P.size < 2) PV.pinch = null; return; }
    if(PNA.d){ pnDrop(doc, cancel); return; }
    if(PV.pan){ const pp = PV.pan; PV.pan = null; doc.body.classList.remove("pvpan");
      if(pp.moved || cancel) return;
      if(pp.tx){ const t = txAt(pp.p0[0], pp.p0[1], 22); if(t){ pvTxEdit(t.dataset.tx, t.textContent.trim()); return; }
        const g = labAt(pp.p0[0], pp.p0[1], 22); if(g && g.dataset.lab.startsWith("g:")){ gEdit(g.dataset.lab); return; } if(g && !g.dataset.lab.startsWith("c:")){ pvTxEdit("lab:" + g.dataset.lab, g.dataset.val || ""); return; }
        toast("Chạm đúng vào chữ / số / ô cần sửa", 1500); return; }
      if(PV.topMode){ pvTopTap(doc, labAt, pp.p0[0], pp.p0[1]); return; }      // 1.61.1: chế độ Đưa lên / xuống – chạy cả khi ✋ Chỉnh nhãn đang tắt
      // chạm vào nhãn kéo được (số độ lệch, chữ kích thước…): lần 1 = CHỌN (rồi kéo để dời), chạm lại nhãn đang chọn = sửa chữ
      if(pp.tap){ const lab = pp.tap.dataset.lab; pvSelect(lab); toast("Đã chọn – kéo để dời; chạm lần nữa để sửa chữ", 1800); return; }
      const t = txAt(pp.p0[0], pp.p0[1], e.pointerType === "mouse" ? 0 : 16); if(t){ pvTxEdit(t.dataset.tx, t.textContent.trim()); return; }      // ô bảng / ô form: sửa ngay
      pvSelect(null); return; }
    const D = PV.drag; if(!D) return; PV.drag = null; doc.body.classList.remove("pvdrag"); D.g.classList.remove("pvsel");
    if(cancel){ D.g.removeAttribute("transform"); if(D.g.dataset.lab.startsWith("g:")) pvRender(true); return; }
    const key = D.g.dataset.lab;
    if(!D.moved){ const was = D.sel0 === pnBase(key); pvSelect(key);       // bấm lần 1 = chọn (kéo để dời); bấm lại nhãn đang chọn = hộp sửa chữ
      if(!was){ toast("Đã chọn – kéo để dời; bấm lần nữa để sửa chữ", 1800); return; }
      if(key.startsWith("g:")){ gEdit(pnBase(key)); return; }
      const t = txAt(D.p0[0], D.p0[1]); if(t) pvTxEdit(t.dataset.tx, t.textContent.trim()); else if(!key.startsWith("c:")) pvTxEdit("lab:" + key, D.g.dataset.val || ""); return; }
    if(D.raf){ win.cancelAnimationFrame(D.raf); D.raf = 0; } pvSnap(); PV.sel = pnBase(key);
    if(key.startsWith("g:")) gMove(key, D.d[0], D.d[1]);
    else if(D.isC){ const k = key.slice(2); REP.labC = REP.labC || {};
      { const dv = D.ax === "y" ? D.d[1]*D.out : D.ax === "x" ? D.d[0]*D.out : (D.d[0]*D.u[0] + D.d[1]*D.u[1]);
        REP.labC[k] = +((typeof D.rel === "number" ? D.rel : 0) + dv).toFixed(2); }
      pvSaveRep(); }
    else { const [i, k] = key.split(":"), p = pts[+i]; if(!p) return;
      p.labR = p.labR || {}; p.labR[k] = [+(D.rel[0] + D.d[0]).toFixed(2), +(D.rel[1] + D.d[1]).toFixed(2)];
      save(); draw(); }
    pvRender(true);
  };
  doc.addEventListener("pointerup", e=>end(e, false));
  doc.addEventListener("pointercancel", e=>end(e, true));
  doc.addEventListener("keydown", e=>{ const ar = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[e.key];
    if(ar && PV.sel){ e.preventDefault(); const st = e.shiftKey ? 2 : pvStep(); pvNudge(ar[0]*st, ar[1]*st); return; }
    if(e.key === "Delete" && PV.sel){ e.preventDefault(); pvDel(); return; } if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z"){ e.preventDefault(); pvUndo(); } else if(e.key === "Escape") pvClose(); });
  // Ctrl + lăn chuột (hoặc chụm 2 ngón trên touchpad) = phóng quanh con trỏ; lăn thường = cuộn trang
  doc.addEventListener("wheel", e=>{ if(!e.ctrlKey) return; e.preventDefault(); pvZoomAt(pvZoom()*Math.exp(-e.deltaY*0.0022), e.clientX, e.clientY); }, {passive: false});
}
function pvOpen(){
  if(!pts.length){ toast("Chưa có điểm để xuất báo cáo"); return; }
  try{ if(!$("home").hidden) homeClose(); if(!$("fpan").hidden) fpanClose(false); }catch(e){}
  const sel = $("pvScale"); sel.innerHTML = $("repScale").innerHTML; sel.value = REP.scale || "auto";
  $("pvNames").checked = !!REP.names; $("pvCtr").checked = REP.ctrPts !== false; pvDimUi(); if(PV.formUi) PV.formUi();
  $("pv").hidden = false; document.body.classList.add("pvOn");
  PV.z = 0; PV.undo = []; PV.sel = null; $("pvSelBox").classList.add("off"); pvUndoUi(); pvMk(); requestAnimationFrame(()=>pvRender(false));
}
function pvClose(){ pnCommit(); pnArm(null); $("pv").hidden = true; document.body.classList.remove("pvOn"); PV.drag = null; $("pvFrame").srcdoc = ""; draw(); }
function pvMk(){ $("pvMk").textContent = uK("mk").toFixed(1); $("pvNk").textContent = uK("nk").toFixed(1); $("pvAl").textContent = uK("al").toFixed(1); }
function pvDimUi(){ const e = $("pvDim"); if(!e) return; e.innerHTML = repDimOpts().map(([v, l])=>`<option value="${v}">${l}</option>`).join(""); e.value = repDimV(); }
function pvInit(){
  if(!$("pv")) return;
  const kc = v=>Math.round(Math.min(3, Math.max(0.2, v))*10)/10;
  // tỉ lệ mũi tên / chữ số của BÁO CÁO (REP.mk / REP.nk) – không đụng tới màn hình đo
  const setK = (k, v)=>{ pvSnap(); if(k === "mk" && !(+REP.nk > 0)) REP.nk = uK("mk"); REP[k] = kc(v); pvSaveRep(); pvMk(); pvRender(true); };
  $("pvMkM").onclick = ()=>setK("mk", uK("mk") - 0.1); $("pvMkP").onclick = ()=>setK("mk", uK("mk") + 0.1);
  $("pvAlM").onclick = ()=>setK("al", uK("al") - 0.1); $("pvAlP").onclick = ()=>setK("al", uK("al") + 0.1); $("pvAutoK").onclick = ()=>autoSet(!autoOn()); $("pvNote").onclick = pnMenu; autoUi();
  $("pvNkM").onclick = ()=>setK("nk", uK("nk") - 0.1); $("pvNkP").onclick = ()=>setK("nk", uK("nk") + 0.1);
  $("pvOri").value = REP.orient === "v" ? "v" : "h";
  $("pvOri").onchange = ()=>{ pvSnap(); REP.orient = $("pvOri").value; pvSaveRep(); pvRender(true); };       // 1.68.0: khổ A3 ngang / đứng (thay xoay mặt bằng)
  $("pvScale").onchange = ()=>{ pvSnap(); REP.scale = $("pvScale").value; $("repScale").value = REP.scale; pvSaveRep(); pvRender(true); };
  const mv = (dx, dy)=>{ pvSnap(); REP.pdx = (+REP.pdx || 0) + dx; REP.pdy = (+REP.pdy || 0) + dy; pvSaveRep(); pvRender(true); };
  $("pvL").onclick = ()=>mv(-5, 0); $("pvR").onclick = ()=>mv(5, 0); $("pvU").onclick = ()=>mv(0, -5); $("pvD").onclick = ()=>mv(0, 5);
  $("pvC").onclick = ()=>{ pvSnap(); REP.pdx = 0; REP.pdy = 0; pvSaveRep(); pvRender(true); };
  $("pvShow").onclick = ()=>{ pvSnap(); pts.forEach(p=>{ delete p.labHide; }); if(REP.labC) Object.keys(REP.labC).forEach(k=>{ if(REP.labC[k] === "hide") delete REP.labC[k]; }); save(); pvSaveRep(); draw(); pvRender(true); };
  $("pvAuto").onclick = ()=>{ pvSnap(); delete REP.orgD; delete REP.orgK; pts.forEach(p=>{ delete p.labR; }); REP.labTop = []; if(REP.labC) Object.keys(REP.labC).forEach(k=>{ if(REP.labC[k] !== "hide") delete REP.labC[k]; }); save(); pvSaveRep(); pvRender(true); };
  const zm = f=>{ const fr = $("pvFrame"); pvZoomAt(pvZoom()*f, fr.clientWidth/2, fr.clientHeight/2); };
  $("pvZm").onclick = ()=>zm(1/1.25); $("pvZp").onclick = ()=>zm(1.25); $("pvZf").onclick = ()=>{ PV.z = 0; const d = $("pvFrame").contentDocument; if(d && d.body) pvApplyZoom(d, pvFitZoom()); };
  $("pvNames").checked = !!REP.names;
  pvDimUi(); $("pvDim").onchange = ()=>{ pvSnap(); repDimSet($("pvDim").value); pvSaveRep(); pvRender(true); };
  $("pvNames").onchange = ()=>{ pvSnap(); REP.names = $("pvNames").checked; pvSaveRep(); pvRender(true); if(typeof tolRender === "function") tolRender(); };
  if($("pvOnlyBad")){ $("pvOnlyBad").checked = !!REP.onlyBadRows; $("pvOnlyBad").onchange = ()=>{ REP.onlyBadRows = $("pvOnlyBad").checked; pvSaveRep(); pvRender(true); }; }
  if($("pvCtr")){ $("pvCtr").checked = REP.ctrPts !== false; $("pvCtr").onchange = ()=>{ REP.ctrPts = $("pvCtr").checked; pvSaveRep(); pvRender(true); }; }
  if($("pvGroup")){ $("pvGroup").checked = !!REP.groupAxis; $("pvGroup").onchange = ()=>{ REP.groupAxis = $("pvGroup").checked; pvSaveRep(); pvRender(true); }; }
  $("pvSave").onclick = async ()=>{ await exportPDF(); };
  $("pvClose").onclick = pvClose;
  $("pvUndo").onclick = pvUndo;
  // trang 1: mặc định / form PTSC + bảng nhập thông tin form
  const formUi = ()=>{ const sp = $("pvPage1"), UL = typeof ufList === "function" ? ufList() : [];      // 1.65.0: + form đã nạp, nạp / quản lý form
    sp.innerHTML = `<option value="std">Mặc định</option><option value="ptsc">Form PTSC</option>` + UL.map(f=>`<option value="u:${f.id}">${ufEsc(f.name)}</option>`).join("") + (UL.length || typeof ufPick === "function" ? `<option value="#more">＋ Nạp / quản lý form…</option>` : "");
    sp.value = REP.page1 === "ptsc" || (typeof ufCur === "function" && ufCur()) ? REP.page1 : "std"; $("pvForm").hidden = REP.page1 !== "ptsc";
    $("pvAccBox").hidden = REP.page1 !== "ptsc"; $("pvAcc").value = (REP.form && REP.form.result != null) ? REP.form.result : "auto"; if(REP.page1 !== "ptsc") $("pvFormPan").hidden = true; };
  PV.formUi = formUi;
  $("pvPage1").onchange = ()=>{ if($("pvPage1").value === "#more"){ formUi(); ufPick(); return; } pvSnap(); REP.page1 = $("pvPage1").value; pvSaveRep(); formUi(); if(REP.page1 === "ptsc"){ $("pvFormBody").innerHTML = formPanelHTML(); $("pvFormPan").hidden = false; } pvRender(true); };
  $("pvForm").onclick = ()=>{ const o = $("pvFormPan").hidden; if(o) $("pvFormBody").innerHTML = formPanelHTML(); $("pvFormPan").hidden = !o; };
  $("pvAcc").onchange = ()=>{ pvSnap(); REP.form = REP.form || {}; REP.form.result = $("pvAcc").value; pvSaveRep(); if(!$("pvFormPan").hidden) $("pvFormBody").innerHTML = formPanelHTML(); pvRender(true); };
  $("pvFormX").onclick = ()=>{ $("pvFormPan").hidden = true; };
  let fmT = 0;
  $("pvFormBody").addEventListener("input", e=>{ const k = e.target.dataset.fk; if(!k) return; REP.form = REP.form || {}; REP.form[k] = e.target.value; pvSaveRep(); clearTimeout(fmT); fmT = setTimeout(()=>pvRender(true), 350); });
  $("pvFormBody").addEventListener("change", e=>{ if(e.target.dataset.fk === "result") $("pvAcc").value = e.target.value; if(e.target.dataset.fk){ clearTimeout(fmT); pvRender(true); } });
  $("pvFormBody").addEventListener("click", e=>{ if(e.target.id === "fmReset"){ REP.form = {}; try{ localStorage.removeItem("ts16_formLast"); }catch(e){} pvSaveRep(); $("pvFormBody").innerHTML = formPanelHTML(); pvRender(true); } });
  $("pvFormBody").addEventListener("keydown", e=>e.stopPropagation());
  if($("pvPad")){
    const rpt = (id, dx, dy)=>{ const b = $(id); let t = 0, iv = 0; const go = ()=>{ const s = pvStep(); pvNudge(dx*s, dy*s); };
      const stop = ()=>{ clearTimeout(t); clearInterval(iv); t = iv = 0; };
      b.addEventListener("pointerdown", e=>{ e.preventDefault(); go(); t = setTimeout(()=>{ iv = setInterval(go, 110); }, 420); });   // giữ nút = dời liên tục
      ["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev, stop)); };
    rpt("pvNL", -1, 0); rpt("pvNR", 1, 0); rpt("pvNU", 0, -1); rpt("pvNDn", 0, 1);
    $("pvPadRst").onclick = pvPosReset; $("pvPadDel").onclick = pvDel; $("pvPadX").onclick = ()=>pvSelect(null);
    $("pvPadOk").onclick = ()=>{ $("pvSelVal").value = $("pvPadVal").value; pvSetVal(false); };
    $("pvPadVal").onkeydown = e=>{ e.stopPropagation(); if(e.key === "Enter") $("pvPadOk").click(); };
    try{ $("pvStep").value = localStorage.getItem("ts16_pvstep") || "0.5"; }catch(e){}
    $("pvStep").onchange = ()=>{ try{ localStorage.setItem("ts16_pvstep", $("pvStep").value); }catch(e){} };
    // kéo bảng nổi bằng tay nắm
    let pd = null; const pad = $("pvPad");
    $("pvPadGrip").addEventListener("pointerdown", e=>{ const r = pad.getBoundingClientRect(), pr = pad.parentElement.getBoundingClientRect(); pd = {dx:e.clientX - r.left, dy:e.clientY - r.top, pr}; $("pvPadGrip").setPointerCapture(e.pointerId); e.preventDefault(); });
    $("pvPadGrip").addEventListener("pointermove", e=>{ if(!pd) return; pad.style.left = Math.max(0, Math.min(pd.pr.width - pad.offsetWidth, e.clientX - pd.pr.left - pd.dx)) + "px"; pad.style.top = Math.max(0, Math.min(pd.pr.height - pad.offsetHeight, e.clientY - pd.pr.top - pd.dy)) + "px"; pad.style.bottom = "auto"; pad.style.transform = "none"; });
    $("pvPadGrip").addEventListener("pointerup", ()=>{ pd = null; });
  }
  $("pvDel").onclick = pvDel; $("pvSelOk").onclick = ()=>pvSetVal(false); $("pvSelRst").onclick = ()=>pvSetVal(true);
  $("pvSelVal").onkeydown = e=>{ e.stopPropagation(); if(e.key === "Enter") pvSetVal(false); };
  document.addEventListener("keydown", e=>{ if($("pv").hidden) return; if(e.target && e.target.id === "pvSelVal") return; if(e.key === "Delete" && PV.sel){ e.preventDefault(); pvDel(); return; } if(e.key === "Escape") pvClose(); else if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z"){ e.preventDefault(); pvUndo(); } });
  window.addEventListener("resize", ()=>{ if(!$("pv").hidden && !PV.z){ const d = $("pvFrame").contentDocument; if(d && d.body) pvApplyZoom(d, pvFitZoom()); } });
}
