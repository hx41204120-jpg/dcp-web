"use strict";
/* =====================================================================
   1.64.4: BÁO CÓ BẢN MỚI (Windows / Android). Bản web tự cập nhật nên không kiểm tra.
   Nguồn: version.json trên trang web công khai của app (repo dcp-web, phát hành kèm mỗi bản):
     {"version":"1.64.4","date":"2026-12-17","notes":"…","android":"<link Release APK>","windows":"<link Release Windows zip>"}
   Tự kiểm tra 1 lần / ngày khi mở app; trang "Về & kích hoạt" có dòng kiểm tra bằng tay + nút tải.
   ===================================================================== */
const UPD = { url: "https://hx41204120-jpg.github.io/dcp-web/version.json", latest: null, err: "" };
function updCur(){ const t = (document.querySelector(".brand small") || {}).textContent || ""; return t.replace(/^v/, "").trim(); }
function updCmp(a, b){ const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for(let i = 0; i < 3; i++){ const d = (x[i] || 0) - (y[i] || 0); if(d) return d; } return 0; }
function updPlat(){ return (typeof bridge !== "undefined" && bridge && bridge.platform) || "windows"; }
function updNewer(){ return !!(UPD.latest && UPD.latest.version && updCmp(UPD.latest.version, updCur()) > 0); }
async function updCheck(manual){
  if(updPlat() === "web"){ if(manual) toast("Bản web tự cập nhật khi mở lại trang.", 2500); return null; }
  try{
    const r = await fetch(UPD.url + "?t=" + Date.now(), { cache: "no-store" });
    if(!r.ok) throw new Error("máy chủ trả về " + r.status);
    UPD.latest = await r.json(); UPD.err = "";
    try{ localStorage.setItem("ts16_updLast", String(Date.now())); localStorage.setItem("ts16_updInfo", JSON.stringify(UPD.latest)); }catch(e){}
  }catch(e){ UPD.err = (e && e.message) || String(e); if(manual) toast("Không kiểm tra được bản mới: " + UPD.err + (navigator.onLine === false ? " (đang mất mạng)" : ""), 3500); return null; }
  if(updNewer()){ toast(`Có bản mới ${UPD.latest.version} (đang dùng ${updCur()})\nVào Cài đặt › Về & kích hoạt để tải.`, 6000); log(`Có bản mới ${UPD.latest.version}: ${UPD.latest.notes || ""}`); }
  else if(manual) toast(`Đang dùng bản mới nhất (${updCur()}).`, 2500);
  try{ if(typeof LP !== "undefined" && LP.cur && /Về & kích hoạt/.test(LP.cur.title || "")) lpRender(); }catch(e){}
  return UPD.latest;
}
function updLink(){ const L = UPD.latest || {}; return updPlat() === "android" ? (L.android || L.page) : (L.windows || L.page); }
function updOpen(){ const u = updLink(); if(!u){ toast("Chưa có link tải."); return; }
  try{ window.open(u, "_blank"); }catch(e){ location.href = u; }
  toast("Mở trang tải bản " + (UPD.latest && UPD.latest.version || "") + " (đăng nhập GitHub nếu được hỏi).", 3500); }
// dòng trong trang Về & kích hoạt
function updRowHtml(){
  if(updPlat() === "web") return "";
  if(updNewer()) return lpRow("updget", `Có bản mới ${esc(UPD.latest.version)}`, LP_T("Tải về", "bad"), esc((UPD.latest.notes || "").slice(0, 120)));
  return lpRow("updchk", "Kiểm tra bản mới", LP_CH, UPD.latest ? `đang dùng bản mới nhất (${esc(updCur())})` : (UPD.err ? "lần trước lỗi: " + esc(UPD.err) : "chạm để kiểm tra"));
}
try{ UPD.latest = JSON.parse(localStorage.getItem("ts16_updInfo") || "null"); }catch(e){}
setTimeout(()=>{ let last = 0; try{ last = +localStorage.getItem("ts16_updLast") || 0; }catch(e){}
  if(Date.now() - last > 20*3600*1000) updCheck(false); else if(updNewer()) toast(`Có bản mới ${UPD.latest.version} – vào Cài đặt › Về & kích hoạt để tải.`, 5000); }, 6000);
