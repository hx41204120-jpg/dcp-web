"use strict";
/* =====================================================================
   HÌNH NỀN MENU (điện thoại) – nền phủ kín các trang menu dạng lưới, thanh trên cùng và ô menu trong suốt.
   1.70.2: 2 hình (nen-aodai.webp, nen-kimono.webp), chọn ở Cài đặt › Hình nền menu: Áo dài / Kimono / Tắt.
   Chưa nhập key: không có hình nào. Nhập đúng key 1 lần/máy → hiện bảng chọn, chọn hình nào mới bật hình đó (chỉ có dấu băm trong license.js).
   Không áp cho màn hình đo, trang danh sách, báo cáo (cần đọc rõ số liệu).
   1.70.3: mỗi hình 4 file: nen-<mã>.webp (điện thoại dọc 1734×3840), -rong (iPad dọc, 3:4), -ngang (màn ngang, 16:9), -mo (nền mờ 2 bên cho màn rất dài).
   Thêm hình: chép đủ 4 file + 1 dòng trong BGM_PICS + CSS #lp.bg-<mã> (4 chỗ theo tỉ lệ màn hình).
   ===================================================================== */
const BGM = {on: false, ok: false, pic: "aodai"};
const BGM_PICS = [["aodai", "Áo dài"], ["kimono", "Kimono"]];
try{ Object.assign(BGM, JSON.parse(localStorage.getItem("ts16_bgmenu") || "{}")); }catch(e){}
if(!BGM_PICS.some(p=>p[0] === BGM.pic)) BGM.pic = "aodai";
function bgmSave(){ try{ localStorage.setItem("ts16_bgmenu", JSON.stringify(BGM)); }catch(e){} }
function bgmApply(){ const L = $("lp"); if(!L) return; const on = !!(BGM.on && BGM.ok && LP.cur && LP.cur.grid);
  L.classList.toggle("bgi", on); BGM_PICS.forEach(([k])=>L.classList.toggle("bg-" + k, on && BGM.pic === k)); }
function bgmSet(k){ BGM.on = !!k; if(k) BGM.pic = k; bgmSave(); lpRefresh(); toast(k ? "Hình nền: " + BGM_PICS.find(p=>p[0] === k)[1] : "Đã tắt hình nền menu", 1500); }
function bgmPick(){ const cur = BGM.on ? BGM.pic : "";
  ctrDlg("Hình nền menu", `<div class="plset"><div class="bgpk">${BGM_PICS.concat([["", "Tắt"]]).map(([k, t])=>`<button type="button" data-bg="${k}" aria-pressed="${k === cur}"><i${k ? ` style="background-image:url(nen-${k}.webp)"` : ""}></i>${t}</button>`).join("")}</div></div>`, ()=>{}, "Đóng");
  $("ctrDlgNo").hidden = true;
  $("ctrDlgB").querySelectorAll("[data-bg]").forEach(b=>b.onclick = ()=>{ $("ctrDlg").hidden = true; bgmSet(b.dataset.bg); }); }
function bgmOpen(){
  if(BGM.ok){ bgmPick(); return; }
  ctrDlg("Hình nền menu", `<div class="plset"><label>Nhập key<input id="bgK" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div class="plinf">Nhập đúng key mới dùng được hình nền. Chỉ nhập 1 lần trên máy này.</div></div>`,
    ()=>{ if(licPassOk($("bgK").value)){ BGM.ok = true; bgmSave(); bgmPick(); } else toast("Sai key – chưa bật hình nền", 2200); }, "Tiếp"); }
