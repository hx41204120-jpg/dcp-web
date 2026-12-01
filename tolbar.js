"use strict";
/* =====================================================================
   Menu dung sai nổi (trên cùng, giữa màn hình đo)
   · 8 nút bật/tắt, mỗi nút có dòng phụ · ô nhập nhanh Vị trí ± / Thẳng max
   · kéo để dời, × để thu gọn · nhớ vị trí + lựa chọn
   · áp dụng đồng thời cho màn hình, báo cáo PDF và DXF
   ===================================================================== */
const TOLB = { x:null, y:null, min:false };
const TOL_ITEMS = [
  ["pos",   "Vị trí",          ()=>`±${+DEVSET.tol || 0} mm`],
  ["str",   "Độ thẳng",        ()=>{ const pm = DEVSET.strPerM != null ? +DEVSET.strPerM : 1, mn = DEVSET.strMin != null ? +DEVSET.strMin : 3; return `${mn}mm/${pm ? +(mn/pm).toFixed(1) : 0}m · max ${+DEVSET.strMax || 10}`; }],
  ["z",     "Cao độ ΔZ",       ()=>`vòng ΔZ ±${+DEVSET.tol || 0}`],
  ["span",  "Kích thước nhịp", ()=>"thực tế/chênh [TK]"],
  ["diag",  "Đường chéo",      ()=>(DEVSET.diagMode || "k") === "k" ? "4 mốc K" : DEVSET.diagMode === "grid" ? "4 góc lưới" : "tuỳ chọn"],
  ["cloud", "Mây vượt",        ()=>"bao số vượt"],
  ["bad",   "Chỉ điểm vượt",   ()=>"ẩn điểm đạt"],
  ["names", "Tên điểm",        ()=>"số hiệu điểm"]];
function tolGet(k){
  switch(k){
    case "pos": return DEVSET.posOn !== false;      case "str": return DEVSET.strOn !== false;
    case "z": return DEVSET.zOn !== false;          case "span": return DEVSET.chains !== false;
    case "diag": return DEVSET.diagOn !== false;    case "cloud": return DEVSET.cloud !== false;
    case "bad": return !!DEVSET.onlyBad;            case "names": return !!(typeof REP !== "undefined" && REP.names) && !hideNames();
  }
}
function tolSet(k, on){
  switch(k){
    case "pos": DEVSET.posOn = on; break;   case "str": DEVSET.strOn = on; break;
    case "z": DEVSET.zOn = on; break;       case "span": DEVSET.chains = on; break;
    case "diag": DEVSET.diagOn = on; break; case "cloud": DEVSET.cloud = on; break;
    case "bad": DEVSET.onlyBad = on; break;
    case "names": { const el = $("labels"); if(el){ if(on){ if(el.value === "none") el.value = el.dataset.prev || "id"; } else { if(el.value !== "none") el.dataset.prev = el.value; el.value = "none"; }
        try{ localStorage.setItem("ts16_labels", el.value); }catch(e){} if(typeof namesUi === "function") namesUi(); }
      REP.names = on; try{ localStorage.setItem("ts16_rep", JSON.stringify(REP)); }catch(e){} break; }
  }
  tolApply();
}
// "Dung sai đang áp dụng" (chú giải báo cáo + màn hình)
function tolActiveLines(){
  const t = +DEVSET.tol || 0, out = [];
  if(tolGet("pos")) out.push(`Vị trí ΔX, ΔY: ±${t} mm`);
  if(tolGet("z")) out.push(`Cao độ ΔZ: ±${t} mm`);
  if(tolGet("str")) out.push(`Độ thẳng: ${strRuleTxt()}`);
  if(tolGet("span")) out.push(`Kích thước nhịp: ±${t} mm`);
  return out;
}
function tolActiveTxt(){ const l = tolActiveLines(); return l.length ? l.join(" · ") : "Không kiểm tra dung sai nào"; }
function tolApply(){
  DEVVER++; if(typeof devSave === "function") devSave(); if(typeof devUiFill === "function") devUiFill();
  if(typeof AB_MEMO !== "undefined") AB_MEMO.key = null;
  renderTable(); draw(); if(pts.length && typeof showLast === "function") showLast(pts[pts.length-1]);
  tolRender();
  if(typeof pvRender === "function" && $("pv") && !$("pv").hidden) pvRender(true);
}
function tolSave(){ try{ localStorage.setItem("ts16_tolbar", JSON.stringify(TOLB)); }catch(e){} }
function tolRender(){
  const B = $("tolBar"); if(!B) return;
  B.classList.toggle("min", !!TOLB.min);
  $("tolBtns").innerHTML = TOL_ITEMS.map(([k, n, sub])=>`<button type="button" class="tb${tolGet(k) ? " on" : ""}" data-k="${k}" aria-pressed="${tolGet(k)}"><b>${n}</b><small>${esc(sub())}</small></button>`).join("");
  if(document.activeElement !== $("tolPosIn")) $("tolPosIn").value = +DEVSET.tol || 0;
  if(document.activeElement !== $("tolStrIn")) $("tolStrIn").value = +DEVSET.strMax || 10;
  $("tolSum").textContent = tolActiveTxt();
  tolPlace();
}
function tolPlace(){
  const B = $("tolBar"), W0 = $("wrap"); if(!B || !W0) return;
  const ww = W0.clientWidth, wh = W0.clientHeight, bw = B.offsetWidth, bh = B.offsetHeight;
  let x = TOLB.x == null ? (ww - bw)/2 : TOLB.x, y = TOLB.y == null ? 8 : TOLB.y;
  // thanh hướng dẫn (chọn mốc K…) đang hiện ở trên cùng → menu ở vị trí mặc định tự lùi xuống dưới nó
  const cb = $("calBar"); if(TOLB.y == null && cb && !cb.hidden && cb.offsetHeight){ const r = cb.getBoundingClientRect(), wr = W0.getBoundingClientRect(); if(r.bottom > wr.top) y = Math.max(y, r.bottom - wr.top + 6); }
  x = Math.max(4, Math.min(ww - bw - 4, x)); y = Math.max(4, Math.min(wh - bh - 4, y));
  B.style.left = x + "px"; B.style.top = y + "px";
}
function tolInit(){
  let saved = null; try{ saved = localStorage.getItem("ts16_tolbar"); Object.assign(TOLB, JSON.parse(saved || "{}")); }catch(e){}
  if(!saved && (typeof isPhoneUI === "function" ? isPhoneUI() : (innerWidth <= 760 || innerHeight <= 500))) TOLB.min = true;      // điện thoại: lần đầu thu gọn thành nút "Dung sai" cho đỡ che bản vẽ
  const B = $("tolBar"); if(!B) return;
  $("tolBtns").addEventListener("click", e=>{ const b = e.target.closest("button[data-k]"); if(!b) return; tolSet(b.dataset.k, !tolGet(b.dataset.k)); });
  const num = (id, fn)=>{ const el = $(id); el.addEventListener("input", ()=>{ const v = +el.value; if(!(v >= 0) || el.value === "") return; fn(v); DEVVER++; tolApply(); });
    el.addEventListener("keydown", e=>{ if(e.key === "Enter") el.blur(); e.stopPropagation(); }); };
  num("tolPosIn", v=>{ DEVSET.tol = v; });
  num("tolStrIn", v=>{ DEVSET.strMax = v; });
  $("tolMin").onclick = ()=>{ TOLB.min = true; tolSave(); tolRender(); };
  $("tolOpen").onclick = ()=>{ TOLB.min = false; tolSave(); tolRender(); };
  // kéo để dời (tay nắm bên trái, hoặc nút thu gọn khi đang thu)
  let drag = null;
  const down = e=>{ if(e.target.closest("button:not(.tbgrip)") && !e.target.closest("#tolOpen")) return; if(e.target.closest("input")) return;
    const r = B.getBoundingClientRect(), wr = $("wrap").getBoundingClientRect(); drag = {dx:e.clientX - r.left, dy:e.clientY - r.top, wr, sx:e.clientX, sy:e.clientY, moved:false};
    B.setPointerCapture(e.pointerId); };
  B.addEventListener("pointerdown", e=>{ if(e.target.closest(".tbgrip") || e.target.closest("#tolOpen") || e.target === B || e.target.closest(".tbsum")) down(e); });
  B.addEventListener("pointermove", e=>{ if(!drag) return; if(Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) drag.moved = true; if(!drag.moved) return;
    TOLB.x = e.clientX - drag.wr.left - drag.dx; TOLB.y = e.clientY - drag.wr.top - drag.dy; tolPlace(); });
  const up = ()=>{ if(!drag) return; const m = drag.moved; drag = null; if(m){ const r = B.getBoundingClientRect(), wr = $("wrap").getBoundingClientRect(); TOLB.x = r.left - wr.left; TOLB.y = r.top - wr.top; tolSave(); $("tolOpen").dataset.dragged = "1"; setTimeout(()=>{ delete $("tolOpen").dataset.dragged; }, 50); } };
  B.addEventListener("pointerup", up); B.addEventListener("pointercancel", up);
  $("tolOpen").addEventListener("click", e=>{ if($("tolOpen").dataset.dragged){ e.stopImmediatePropagation(); } }, true);
  B.addEventListener("dblclick", e=>{ if(e.target.closest(".tbgrip")){ TOLB.x = TOLB.y = null; tolSave(); tolPlace(); } });
  window.addEventListener("resize", tolPlace);
  if($("calBar") && window.MutationObserver) new MutationObserver(tolPlace).observe($("calBar"), {attributes:true, childList:true, subtree:true});
  tolRender();
}
