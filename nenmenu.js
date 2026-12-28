"use strict";
/* =====================================================================
   1.70.1: HÌNH NỀN MENU (điện thoại) – nền phủ kín các trang menu dạng lưới, ô menu trong suốt.
   Bật ở Cài đặt › Hình nền menu; lần đầu trên mỗi máy phải nhập key (mật khẩu dùng tạm, chỉ có dấu băm trong license.js).
   Không áp cho màn hình đo, trang danh sách, báo cáo (cần đọc rõ số liệu).
   ===================================================================== */
const BGM = {on: false, ok: false};
try{ Object.assign(BGM, JSON.parse(localStorage.getItem("ts16_bgmenu") || "{}")); }catch(e){}
function bgmSave(){ try{ localStorage.setItem("ts16_bgmenu", JSON.stringify(BGM)); }catch(e){} }
function bgmApply(){ const L = $("lp"); if(L) L.classList.toggle("bgi", !!(BGM.on && BGM.ok && LP.cur && LP.cur.grid)); }
function bgmSet(on){ BGM.on = on; bgmSave(); lpRefresh(); toast(on ? "Đã bật hình nền menu" : "Đã tắt hình nền menu", 1500); }
function bgmToggle(){
  if(BGM.on){ bgmSet(false); return; } if(BGM.ok){ bgmSet(true); return; }
  ctrDlg("Bật hình nền menu", `<div class="plset"><label>Nhập key<input id="bgK" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div class="plinf">Chỉ nhập 1 lần trên máy này.</div></div>`,
    ()=>{ if(licPassOk($("bgK").value)){ BGM.ok = true; bgmSet(true); } else toast("Sai key – chưa bật hình nền", 2200); }, "Bật"); }
