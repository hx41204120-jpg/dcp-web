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
// 1.65.1: Android dùng mục "apk" {version, url} (file .apk công khai, chỉ ghi sau khi GitHub build xong) → không báo bản mới khi APK chưa có
function updVer(){ const L = UPD.latest || {}; return updPlat() === "android" && L.apk && L.apk.version ? L.apk.version : L.version; }
function updNewer(){ const v = updVer(); return !!(v && updCmp(v, updCur()) > 0); }
async function updCheck(manual){
  if(updPlat() === "web"){ if(manual) toast("Bản web tự cập nhật khi mở lại trang.", 2500); return null; }
  try{
    const r = await fetch(UPD.url + "?t=" + Date.now(), { cache: "no-store" });
    if(!r.ok) throw new Error("máy chủ trả về " + r.status);
    UPD.latest = await r.json(); UPD.err = "";
    try{ localStorage.setItem("ts16_updLast", String(Date.now())); localStorage.setItem("ts16_updInfo", JSON.stringify(UPD.latest)); }catch(e){}
  }catch(e){ UPD.err = (e && e.message) || String(e); if(manual) toast("Không kiểm tra được bản mới: " + UPD.err + (navigator.onLine === false ? " (đang mất mạng)" : ""), 3500); return null; }
  if(updNewer()){ toast(`Có bản mới ${updVer()} (đang dùng ${updCur()})\nVào Cài đặt › Về & kích hoạt để tải.`, 6000); log(`Có bản mới ${updVer()}: ${UPD.latest.notes || ""}`); }
  else if(manual) toast(`Đang dùng bản mới nhất (${updCur()}).`, 2500);
  try{ if(typeof LP !== "undefined" && LP.cur && /Về & kích hoạt/.test(LP.cur.title || "")) lpRender(); }catch(e){}
  return UPD.latest;
}
function updLink(){ const L = UPD.latest || {}; return updPlat() === "android" ? (L.android || L.page) : (L.windows || L.page); }
const UPD_BUSY = {on: false};
async function updOpen(){
  const L = UPD.latest || {}, api = typeof bridge !== "undefined" && bridge;
  if(updPlat() === "android" && L.apk && L.apk.url && api && api.appUpdate){
    if(UPD_BUSY.on) return; UPD_BUSY.on = true;
    try{ toast("Đang tải bản " + L.apk.version + "…", 2500);
      const r = await api.appUpdate(L.apk.url, p=>{ if(p >= 0 && p % 10 === 0) toast(`Đang tải bản ${L.apk.version}: ${p}%`, 1500); });
      if(r && r.perm) alertBox("Lần đầu cập nhật: trong màn hình vừa mở, bật \"Cho phép từ nguồn này\" cho Dimensional Control Pro, quay lại app rồi bấm Tải về lần nữa.");
      else toast("Bấm \"Cập nhật\" / \"Cài đặt\" trên màn hình Android để cài bản " + L.apk.version + ". Dữ liệu giữ nguyên.", 6000);
    }catch(e){ alertBox(String(e && e.message || e).replace(/^Error:\s*/, "")); }
    finally{ UPD_BUSY.on = false; }
    return;
  }
  const u = updLink(); if(!u){ toast("Chưa có link tải."); return; }
  let ok = false;
  if(typeof bridge !== "undefined" && bridge && bridge.openUrl){ try{ ok = await bridge.openUrl(u); }catch(e){} }    // 1.68.1: Android – mở bằng trình duyệt của máy
  if(!ok){ try{ window.open(u, "_blank"); }catch(e){ location.href = u; } }
  toast("Mở trang tải bản " + (UPD.latest && UPD.latest.version || "") + " (đăng nhập GitHub nếu được hỏi).", 3500); }
// dòng trong trang Về & kích hoạt
function updRowHtml(){
  if(updPlat() === "web") return "";
  if(updNewer()) return lpRow("updget", `Có bản mới ${esc(updVer())}`, LP_T(updPlat() === "android" && UPD.latest.apk && bridge.appUpdate ? "Cập nhật" : "Tải về", "bad"), esc((UPD.latest.notes || "").slice(0, 120)));
  return lpRow("updchk", "Kiểm tra bản mới", LP_CH, UPD.latest ? `đang dùng bản mới nhất (${esc(updCur())})` : (UPD.err ? "lần trước lỗi: " + esc(UPD.err) : "chạm để kiểm tra"));
}
try{ UPD.latest = JSON.parse(localStorage.getItem("ts16_updInfo") || "null"); }catch(e){}
setTimeout(()=>{ let last = 0; try{ last = +localStorage.getItem("ts16_updLast") || 0; }catch(e){}
  if(Date.now() - last > 20*3600*1000) updCheck(false); else if(updNewer()) toast(`Có bản mới ${updVer()} – vào Cài đặt › Về & kích hoạt để tải.`, 5000); }, 6000);
