"use strict";
/* =====================================================================
   Bật / tắt tính năng (lưu lại cho lần mở sau) + tuỳ chỉnh ô Trang chủ và thanh nút trái
   ===================================================================== */
const FEAT_DEF = {station:true, sight:true, gauge:true, photoMarks:true, photoReport:true, gsiNear:true, farHint:true, loupe:true, phoneRemote:true, remoteKeys:true};
const FEAT = Object.assign({}, FEAT_DEF);
try{ Object.assign(FEAT, JSON.parse(localStorage.getItem("ts16_feat") || "{}")); }catch(e){}
function featOn(k){ return FEAT[k] !== false; }
function featSave(){ try{ localStorage.setItem("ts16_feat", JSON.stringify(FEAT)); }catch(e){} }

/* danh sách công tắc: [khoá, nhãn, mô tả]; khoá "#id" = ô tick có sẵn trong app (tự lưu theo cài đặt của nó) */
const FEAT_GROUPS = [
  ["Mặt bằng", [
    ["station", "Trạm máy (hình máy toàn đạc)", "Hiện vị trí trạm máy và tên trạm trên mặt bằng"],
    ["sight", "Tia ngắm tới điểm vừa bắn", "Đường nét đứt từ trạm tới điểm mới nhất"],
    ["names", "Tên điểm", "Hiện tên điểm đo cạnh mỗi điểm"],
    ["#dwgShowToggle", "Bản vẽ nền", "Hiện bản vẽ DXF / DWG"],
    ["photoMarks", "Dấu ảnh trên điểm", "Biểu tượng máy ảnh tại điểm có ảnh hiện trường"],
    ["#snapAxes", "Gốc trục", "Hiện gốc toạ độ trục trên bản vẽ"]]],
  ["Độ lệch", [
    ["#devShow", "Độ lệch so với bản vẽ", "Tính và hiện độ lệch từng điểm"],
    ["#devLines", "Ký hiệu độ lệch trên bản vẽ", "Mũi tên ΔX/ΔY và vòng ΔZ"],
    ["#devCloud", "Mây vượt dung sai", "Khoanh mây đỏ quanh con số vượt"],
    ["#devChains", "Chuỗi kích thước + đường chéo", "Chuỗi đo/±sai [thiết kế]"],
    ["#devStr", "Kiểm tra độ thẳng", "Theo từng tuyến trục"],
    ["#devStrHl", "Tô màu đoạn gãy", "Đoạn gãy + đường chuẩn"],
    ["gauge", "Sơ đồ hướng lệch", "Vòng 5·10·15 mm trong bảng Điểm mới nhất"]]],
  ["Đo & máy", [
    ["#devSound", "Âm báo", "Bíp Đạt / Vượt / Cảnh báo"],
    ["#autoRe", "Tự kết nối lại", "Tự nối lại Bluetooth khi mất kết nối"],
    ["#autoNum", "App tự đánh số", "Tự tăng số điểm khi Đo từ app"],
    ["#pushId", "Gửi số điểm lên máy", "Đồng bộ số điểm tiếp theo lên TS09"],
    ["#snapOn", "Bắt điểm (F3)", "Bắt giao trục, đỉnh, tâm… khi chọn điểm"],
    ["loupe", "Kính lúp khi chạm", "Kính lúp góc trên trái khi rê ngón tay chọn điểm"],
    ["phoneRemote", "Bấm Đo từ điện thoại", "Nút chụp trên trang điện thoại ra lệnh máy đo và ghi điểm"],
    ["remoteKeys", "Nút remote chụp ảnh Bluetooth", "Nút tăng/giảm âm lượng của remote selfie = Đo & Ghi"]]],
  ["Dữ liệu & báo cáo", [
    ["gsiNear", "Gợi ý điểm trùng khi nạp GSI", "Bỏ chọn sẵn điểm cách nhau ≤ ngưỡng mm"],
    ["farHint", "Gợi ý điểm xa khung", "Nhắc bỏ trạm / mốc ở xa khỏi báo cáo"],
    ["photoReport", "Trang ảnh hiện trường trong PDF", "Ảnh được đánh dấu \"đưa vào báo cáo\""]]],
];
function featGet(k){
  if(k === "names") return $("labels") && $("labels").value !== "none";
  if(k[0] === "#"){ const e = $(k.slice(1)); return !!(e && e.checked); }
  return featOn(k);
}
function featToggle(k, v){
  if(k === "names"){ if(featGet("names") !== v && $("railNames")) $("railNames").click(); return; }
  if(k[0] === "#"){ const e = $(k.slice(1)); if(e && e.checked !== v){ e.checked = v; e.dispatchEvent(new Event("change")); e.dispatchEvent(new Event("input")); }
    if(k === "#dwgShowToggle"){ FEAT.dwgShow = v; featSave(); } return; }
  FEAT[k] = v; featSave();
  if(k === "gauge" && pts.length) showLast(pts[pts.length-1]);
  draw();
}
function featPanel(){
  const sw = (k, lab, d)=>`<label class="fsw"><span><b>${lab}</b><i>${d}</i></span><input type="checkbox" data-f="${k}"${featGet(k) ? " checked" : ""}><em></em></label>`;
  const top = `<div class="featp">${FEAT_GROUPS.map(([g, list])=>`<h4>${g}</h4><div class="fgrid">${list.filter(([k])=>k[0] !== "#" || $(k.slice(1))).map(a=>sw(...a)).join("")}</div>`).join("")}
    <p class="fpnote">Lựa chọn được lưu lại cho lần mở app sau, không đổi khi tạo Job mới.</p>
    <div class="gsiact"><button id="featReset">Mặc định</button><button id="featClose" class="primary">Xong</button></div></div>`;
  if(typeof homeClose === "function") homeClose();
  fpanOpen("Bật / tắt tính năng", "feat", [], {cls:"feat", top});
  document.querySelectorAll(".featp input[data-f]").forEach(c=>c.onchange = ()=>featToggle(c.dataset.f, c.checked));
  $("featClose").onclick = ()=>fpanClose();
  $("featReset").onclick = ()=>{ Object.assign(FEAT, FEAT_DEF); featSave(); draw(); fpanClose(true); featPanel(); toast("Đã trả các tính năng mới về mặc định"); };
}

/* ---------- Tuỳ chỉnh ô Trang chủ + thanh nút trái ---------- */
let TILE_HIDE = new Set();
try{ TILE_HIDE = new Set(JSON.parse(localStorage.getItem("ts16_tileHide") || "[]")); }catch(e){}
const RAIL_DEF = ["railHome","railMeas","railUndo","railReset","btnFit","railPlan","railNames","railDraw","px:btnPdf","railTheme"];
let RAIL_ON = RAIL_DEF.slice();
try{ const r = JSON.parse(localStorage.getItem("ts16_rail") || "null"); if(Array.isArray(r) && r.length) RAIL_ON = r; }catch(e){}
// 1.27: nút PDF hiện sẵn trên thanh trái (thêm một lần cho máy đã lưu cấu hình cũ; sau đó vẫn tắt được trong Tuỳ chỉnh)
try{ if(!localStorage.getItem("ts16_rail_pdf")){ localStorage.setItem("ts16_rail_pdf", "1"); if(!RAIL_ON.includes("px:btnPdf")){ RAIL_ON.push("px:btnPdf"); localStorage.setItem("ts16_rail", JSON.stringify(RAIL_ON)); } } }catch(e){}
// 1.46: nút Chọn đối tượng hiện sẵn (thêm một lần cho máy đã lưu cấu hình cũ)
try{ if(!localStorage.getItem("ts16_rail_pick")){ localStorage.setItem("ts16_rail_pick", "1"); if(!RAIL_ON.includes("railPick")){ const k = RAIL_ON.indexOf("railUndo"); RAIL_ON.splice(k < 0 ? RAIL_ON.length : k + 1, 0, "railPick"); localStorage.setItem("ts16_rail", JSON.stringify(RAIL_ON)); } } }catch(e){}
// 1.57.0: nút Làm trắng hiện sẵn sau Hoàn tác (thêm một lần cho máy đã lưu cấu hình cũ)
try{ if(!localStorage.getItem("ts16_rail_reset")){ localStorage.setItem("ts16_rail_reset", "1"); if(!RAIL_ON.includes("railReset")){ const k = RAIL_ON.indexOf("railUndo"); RAIL_ON.splice(k < 0 ? RAIL_ON.length : k + 1, 0, "railReset"); localStorage.setItem("ts16_rail", JSON.stringify(RAIL_ON)); } } }catch(e){}
// 1.65.1: nút Vẽ (công cụ vẽ) ở thanh trái ngay dưới Ẩn tên (thêm một lần cho máy đã lưu cấu hình cũ)
try{ if(!localStorage.getItem("ts16_rail_draw")){ localStorage.setItem("ts16_rail_draw", "1"); if(!RAIL_ON.includes("railDraw")){ const k = RAIL_ON.indexOf("railNames"); RAIL_ON.splice(k < 0 ? RAIL_ON.length : k + 1, 0, "railDraw"); localStorage.setItem("ts16_rail", JSON.stringify(RAIL_ON)); } } }catch(e){}
function tileKey(tab, lab){ return tab + "|" + lab; }
function railApply(){
  document.querySelectorAll(".rail>.tile").forEach(b=>{
    const id = b.id || (b.dataset.proxy ? "px:" + b.dataset.proxy : "");
    b.classList.toggle("railHide", id !== "railHome" && !RAIL_ON.includes(id));
  });
}
function railTiles(){
  return [...document.querySelectorAll(".rail>.tile")].map(b=>({id: b.id || (b.dataset.proxy ? "px:" + b.dataset.proxy : ""), lab: (b.querySelector("span") || b).textContent.trim() || b.title}))
    .filter(t=>t.id && t.id !== "railHome");
}
function tilePanel(){
  const top = `<div class="featp">
    <h4>Thanh nút bên trái <small>(Trang chủ luôn hiện)</small></h4>
    <div class="tchips">${railTiles().map(t=>`<label class="tchip"><input type="checkbox" data-r="${esc(t.id)}"${RAIL_ON.includes(t.id) ? " checked" : ""}><span>${esc(t.lab)}</span></label>`).join("")}</div>
    ${HOME_TABS.map(tab=>`<h4>Trang chủ – ${tab.name}</h4><div class="tchips">${tab.tiles.filter(t=>t[0] !== "#").map(t=>{ const k = tileKey(tab.id, t[1]);
      return `<label class="tchip"><input type="checkbox" data-t="${esc(k)}"${TILE_HIDE.has(k) ? "" : " checked"}>${ICONS[t[0]] || ""}<span>${esc(t[1])}</span></label>`; }).join("")}</div>`).join("")}
    <p class="fpnote">Bỏ dấu để ẩn ô. Ô "Tuỳ chỉnh Trang chủ" và "Bật / tắt tính năng" luôn hiện để mở lại bảng này.</p>
    <div class="gsiact"><button id="tileReset">Mặc định</button><button id="tileClose" class="primary">Xong</button></div></div>`;
  if(typeof homeClose === "function") homeClose();
  fpanOpen("Tuỳ chỉnh Trang chủ & thanh nút", "tiles", [], {cls:"feat", top});
  const save = ()=>{ try{ localStorage.setItem("ts16_tileHide", JSON.stringify([...TILE_HIDE])); localStorage.setItem("ts16_rail", JSON.stringify(RAIL_ON)); }catch(e){} };
  document.querySelectorAll(".featp input[data-t]").forEach(c=>c.onchange = ()=>{ if(c.checked) TILE_HIDE.delete(c.dataset.t); else TILE_HIDE.add(c.dataset.t); save(); });
  document.querySelectorAll(".featp input[data-r]").forEach(c=>c.onchange = ()=>{ const id = c.dataset.r; RAIL_ON = RAIL_ON.filter(x=>x !== id); if(c.checked) RAIL_ON.push(id); save(); railApply(); });
  $("tileClose").onclick = ()=>fpanClose();
  $("tileReset").onclick = ()=>{ TILE_HIDE = new Set(); RAIL_ON = RAIL_DEF.slice(); save(); railApply(); fpanClose(true); tilePanel(); };
}
function featInit(){
  railApply();
  // bản vẽ nền: ô tick không tự lưu → khôi phục theo lần trước
  if(FEAT.dwgShow === false && $("dwgShowToggle") && $("dwgShowToggle").checked){ $("dwgShowToggle").checked = false; $("dwgShowToggle").dispatchEvent(new Event("change")); }
}
