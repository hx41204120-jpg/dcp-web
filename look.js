"use strict";
/* ============================================================
   look.js (1.80.0) – tuỳ chọn GIAO DIỆN màn đo + TOÀN MÀN HÌNH
   · LOOK (ts16_look): cỡ chữ số trên bản vẽ, độ đậm nét, lưới nền, cỡ nút, nền nút. Nhân thêm vào "Ngoài trời" (OUTK) trong applyTheme().
     Bảng nổi lookOpen(): chỉnh là thấy ngay trên bản vẽ. Chỉ là hiển thị màn đo – báo cáo PDF / DXF không đổi.
   · Toàn màn hình (body.fs-app): ẩn thanh đầu, còn ☰ và × nhỏ. Bấm × mới thoát.
     iPad: vuốt xuống làm Safari / Chrome tự thoát, trang web không chặn được → coi là lỡ tay, chạm tiếp vào màn hình là vào lại.
     Nút ✕ xám to ở góc trái là của iPad (không chỉnh được); mở app từ biểu tượng ngoài Màn hình chính thì không có.
   ============================================================ */
const LOOK_OPT = {
  fs: ["Chữ số", [[0.85, "Nhỏ"], [1, "Vừa"], [1.25, "To"], [1.5, "Rất to"]]],
  lw: ["Nét vẽ", [[0.7, "Mảnh"], [1, "Vừa"], [1.5, "Đậm"], [2.1, "Rất đậm"]]],
  grid: ["Lưới nền", [["on", "Hiện"], ["dim", "Thưa"], ["off", "Tắt"]]],
  btn: ["Cỡ nút", [["s", "Nhỏ"], ["m", "Vừa"], ["l", "To"]]],
  tr: ["Nền nút", [["solid", "Đặc"], ["half", "Mờ vừa"], ["clear", "Trong"]]]};
const lookVal = k=>LOOK_OPT[k][1].some(o=>o[0] === LOOK[k]) ? LOOK[k] : LOOK_DEF[k];
function lookApply(){ const B = document.body.classList; ["s", "l"].forEach(v=>B.toggle("lk-b" + v, lookVal("btn") === v)); ["half", "clear"].forEach(v=>B.toggle("lk-" + v, lookVal("tr") === v)); applyTheme(); BGL.key = ""; draw(); }
function lookSet(k, v){ LOOK[k] = v; try{ localStorage.setItem("ts16_look", JSON.stringify(LOOK)); }catch(e){} lookApply(); }
function lookOpen(){
  try{ lpClose(); }catch(e){}
  let P = $("lookP");
  if(!P){ P = document.createElement("div"); P.id = "lookP"; P.setAttribute("role", "dialog"); P.setAttribute("aria-label", "Giao diện"); P.innerHTML = '<div class="fhd"><span class="grip" aria-hidden="true">⋮⋮</span><b>Giao diện</b><button type="button" class="fx" aria-label="Đóng">×</button></div><div id="lookB"></div>'; document.body.appendChild(P); floatify(P, "look");
    $("lookB").onclick = e=>{ const b = e.target.closest("button"); if(!b) return;
      if(b.dataset.t) themeSet(b.dataset.t); else if(b.dataset.k){ const o = LOOK_OPT[b.dataset.k][1][+b.dataset.i]; lookSet(b.dataset.k, o[0]); } else if(b.id === "lookD"){ Object.assign(LOOK, LOOK_DEF); lookSet("fs", LOOK_DEF.fs); } else if(b.id === "lookM"){ P.hidden = true; if(isPhoneUI()) mapSetPage(); return; }
      lookPaint(); }; }
  P.hidden = false; lookPaint(); P._place(); }
function lookPaint(){ const E = $("lookB"); if(!E) return; const seg = (t, bs)=>`<div class="lkr"><span>${t}</span><div class="lks">${bs}</div></div>`;
  E.innerHTML = seg("Màu nền", THEMES.map(([v, l])=>`<button type="button" data-t="${v}" aria-pressed="${themeNow() === v}">${esc(l.replace(/ \(.*/, ""))}</button>`).join(""))
    + Object.entries(LOOK_OPT).map(([k, [t, O]])=>seg(t, O.map((o, i)=>`<button type="button" data-k="${k}" data-i="${i}" aria-pressed="${lookVal(k) === o[0]}">${o[1]}</button>`).join(""))).join("")
    + `<div class="lkf"><button type="button" id="lookD">Về mặc định</button><button type="button" id="lookM">Cài đặt hiển thị…</button></div>`; }

/* ---------- toàn màn hình ---------- */
const FSA = {on: false, tY: 0, t0: 0, dn: 0, arm: false};
const fsAlone = ()=>!!(navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches));
function fsNative(){ const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen; if(!rq || fsOn() || fsAlone()) return; FSA.arm = false; try{ const r = rq.call(el); if(r && r.catch) r.catch(()=>{}); }catch(e){} }
function fsSet(on){ if(FSA.on === on) return; FSA.on = on; FSA.arm = false; document.body.classList.toggle("fs-app", on);
  if(on){ fsNative(); let k = 0; try{ k = +localStorage.getItem("ts16_fsh") || 0; localStorage.setItem("ts16_fsh", String(k + 1)); }catch(e){}
    if(IS_IOS && !fsAlone() && k < 2) toast("Bấm × nhỏ để thoát. Muốn không còn nút ✕ to của iPad: Chia sẻ → Thêm vào MH chính, rồi mở app từ biểu tượng.", 6000); }
  else if(fsOn()){ const d = document; try{ const r = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if(r && r.catch) r.catch(()=>{}); }catch(e){} }
  fsSync(); setTimeout(fsSync, 500); }
// trình duyệt vừa vào / ra toàn màn hình: ra do VUỐT XUỐNG → giữ chế độ, chạm tiếp là vào lại; ra do nút ✕ của iPad / phím Esc → thoát hẳn
function fsChanged(){ if(!FSA.on || fsOn()) return; if(IS_IOS && Date.now() - FSA.dn < 1500){ FSA.arm = true; toast("Chạm màn hình để về toàn màn hình · bấm × để thoát", 2500); } else fsSet(false); }
["fullscreenchange", "webkitfullscreenchange"].forEach(ev=>document.addEventListener(ev, fsChanged));
document.addEventListener("touchstart", e=>{ FSA.tY = e.touches[0].clientY; }, {passive: true, capture: true});
document.addEventListener("touchmove", e=>{ if(FSA.on && e.touches[0].clientY - FSA.tY > 24) FSA.dn = Date.now(); }, {passive: true, capture: true});
document.addEventListener("click", e=>{ if(FSA.arm && FSA.on && !e.target.closest("#fsX")) fsNative(); }, true);
{ const d = document.createElement("div"); d.id = "fsMini"; d.innerHTML = '<button type="button" id="fsM" aria-label="Menu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><button type="button" id="fsX" aria-label="Thoát toàn màn hình">×</button>'; document.body.appendChild(d);
  $("fsX").onclick = ()=>fsSet(false); $("fsM").onclick = ()=>$("btnMM").click(); }
/* biểu tượng vẽ (SVG) thay ký tự ↶ ◎ ▤ ⛶: iPad hiện ký tự rất mảnh, khó nhìn */
{ const I = {zUndo: '<path d="M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H8"/>', zLast: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.500" fill="currentColor"/>', zCard: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.500h16M8 13.500h8M8 16.500h5"/>', zFit: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'};
  Object.entries(I).forEach(([id, p])=>{ const b = $(id); if(b) b.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`; }); }
lookApply();
