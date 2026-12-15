"use strict";
/* =====================================================================
   1.62.0: SAO LƯU JOB LÊN GOOGLE DRIVE (tự động)
   Không cần đăng ký ứng dụng Google: người dùng dán 1 đoạn Google Apps Script vào tài khoản của mình
   (script.google.com → Triển khai → Ứng dụng web), app gửi job (kèm bản vẽ) tới địa chỉ đó.
   Drive: thư mục DCP-SaoLuu / <ngày> / <dự án_hạng mục>.json – mỗi job 1 file mỗi ngày, ghi đè bản mới nhất.
   Khôi phục: tải file .json từ Drive → Quản lý dự án → Mở job.
   ===================================================================== */
// 1.62.1: chỗ sao lưu MẶC ĐỊNH (Google Drive của chủ app) – máy mới cài tự sao lưu ngay; ai tự sửa ở Cài đặt thì dùng cài đặt riêng (userSet)
const CLOUD_DEF = { url: "https://script.google.com/macros/s/AKfycbwxq7G0E71kv4lHXQVeJF0hIZJC1juo-btP9fG8GzSy7VX19rfB5lsZlvkExa61-k-Z/exec", key: "54d4603e87cb4a28ddbfbe41" };
const CLOUD = Object.assign({ on: true, url: "", key: "", min: 5, last: 0, lastSig: "", lastPath: "", lastErr: "", userSet: false },
  (()=>{ try{ return JSON.parse(localStorage.getItem("ts16_cloud") || "{}"); }catch(e){ return {}; } })());
if(!CLOUD.userSet){ CLOUD.url = CLOUD_DEF.url; CLOUD.key = CLOUD_DEF.key; CLOUD.on = true; }
if(!CLOUD.key) CLOUD.key = Array.from(crypto.getRandomValues(new Uint8Array(12)), b=>b.toString(16).padStart(2, "0")).join("");
function cloudSave(){ try{ localStorage.setItem("ts16_cloud", JSON.stringify(CLOUD)); }catch(e){} }
cloudSave();
let CLOUD_BUSY = false;

function cloudScript(){ return `// DIMENSIONAL CONTROL PRO – sao lưu job lên Google Drive của bạn
var KEY = "${CLOUD.key}";          // mã riêng của app – không chia sẻ
var ROOT = "DCP-SaoLuu";
function doPost(e){
  try{
    var d = JSON.parse(e.postData.contents);
    if(d.key !== KEY) return out({ok:false, error:"Sai mã sao lưu"});
    var day = folder(folder(DriveApp.getRootFolder(), ROOT), String(d.day || "khac"));
    var name = String(d.name || "Job").replace(/[\\\\/:*?"<>|]/g, "_") + ".json";
    var it = day.getFilesByName(name); while(it.hasNext()) it.next().setTrashed(true);
    day.createFile(Utilities.newBlob(d.job, "application/json", name));
    return out({ok:true, path: ROOT + "/" + d.day + "/" + name});
  }catch(err){ return out({ok:false, error:String(err)}); }
}
function doGet(){ return out({ok:true, app:"DCP-SaoLuu"}); }
function folder(p, n){ var it = p.getFoldersByName(n); return it.hasNext() ? it.next() : p.createFolder(n); }
function out(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
`; }

// tên file trên Drive: Dự án_Hạng mục (không dấu) – hoặc Job
function cloudName(){
  const r = typeof REP !== "undefined" ? REP : {}, s = [r.proj, r.item].filter(Boolean).join("_") || "Job";
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, c=>c === "đ" ? "d" : "D").replace(/[^\w\- ]+/g, "_").replace(/\s+/g, "_").slice(0, 80);
}
// dấu hiệu job thay đổi (điểm, định vị, ống, bản vẽ, thông tin báo cáo)
function cloudSig(){
  const L = pts.length ? pts[pts.length - 1] : null, J = k=>{ try{ return (localStorage.getItem(k) || "").length; }catch(e){ return 0; } };
  return [pts.length, L ? L.id + "@" + (L.t || "") + ":" + (+L.E).toFixed(4) + "," + (+L.N).toFixed(4) : "", J("ts16_cal"), J("ts16_pipe"), J("ts16_rep"), J("ts16_cl"), J("ts16_dpt"), DWG.loaded ? DWG.name : ""].join("|");
}
async function cloudPack(){
  const job = jobSnapshot();
  if(bridge && bridge.jobPack){ try{ const s = await bridge.jobPack(JSON.stringify(job)); if(s) return s; }catch(e){} }
  return JSON.stringify(job);
}
// gửi 1 lần; manual = bấm tay (báo kết quả)
async function cloudUpload(manual){
  if(!CLOUD.url){ if(manual) toast("Chưa có địa chỉ Apps Script – mở Cài đặt → Sao lưu Google Drive", 3000); return false; }
  if(CLOUD_BUSY) return false;
  if(!pts.length && !DWG.loaded && !(typeof PIPE !== "undefined" && PIPE.list.length)){ if(manual) toast("Job đang trống – chưa có gì để sao lưu", 2200); return false; }
  CLOUD_BUSY = true; const sig = cloudSig();
  try{
    const d = new Date(), z = n=>String(n).padStart(2, "0"), day = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
    const body = JSON.stringify({ key: CLOUD.key, day, name: cloudName(), job: await cloudPack() });
    const r = await fetch(CLOUD.url.trim(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, redirect: "follow" });
    let j = null; try{ j = await r.json(); }catch(e){}
    if(!j || !j.ok) throw new Error(j && j.error ? j.error : "Máy chủ trả về " + r.status);
    Object.assign(CLOUD, { last: Date.now(), lastSig: sig, lastPath: j.path || "", lastErr: "" }); cloudSave();
    log("Đã sao lưu lên Google Drive: " + (j.path || "")); if(manual) toast("Đã sao lưu lên Google Drive ✓\n" + (j.path || ""), 3000);
    cloudChip(); return true;
  }catch(e){
    CLOUD.lastErr = (e && e.message) || String(e); cloudSave(); cloudChip();
    if(manual) toast("Không gửi được: " + CLOUD.lastErr + (navigator.onLine === false ? " (đang mất mạng)" : ""), 4000);
    else log("Sao lưu Google Drive chưa được (" + CLOUD.lastErr + ") – sẽ thử lại.");
    return false;
  }finally{ CLOUD_BUSY = false; }
}
// tự động: kiểm tra mỗi phút – job đổi và đã qua ≥ CLOUD.min phút từ lần gửi trước → gửi
function cloudTick(force){
  if(!CLOUD.on || !CLOUD.url || navigator.onLine === false) return;
  const sig = cloudSig(); if(sig === CLOUD.lastSig) return;
  if(!force && Date.now() - (CLOUD.last || 0) < Math.max(1, +CLOUD.min || 5) * 60000) return;
  cloudUpload(false);
}
setInterval(()=>cloudTick(false), 60000);
setTimeout(()=>cloudTick(true), 15000);
document.addEventListener("visibilitychange", ()=>{ if(document.hidden) cloudTick(true); });   // tắt màn hình / chuyển app → gửi ngay phần chưa lưu
window.addEventListener("online", ()=>cloudTick(true));
// chấm trạng thái trên chip (nếu có chỗ hiển thị)
function cloudChip(){ const e = $("cloudSt"); if(e) e.innerHTML = cloudStatusTxt(); }
function cloudStatusTxt(){
  if(!CLOUD.url) return "Chưa thiết lập";
  const t = CLOUD.last ? new Date(CLOUD.last).toLocaleString("vi-VN", {hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit"}) : "chưa gửi lần nào";
  return `${CLOUD.on ? "Tự động: <b class=\"ok\">BẬT</b>" : "Tự động: <b>TẮT</b>"} · lần gửi gần nhất ${t}${CLOUD.lastPath ? ` · <span>${esc(CLOUD.lastPath)}</span>` : ""}${CLOUD.lastErr ? `<br><b class="bad">Lỗi gần nhất: ${esc(CLOUD.lastErr)}</b>` : ""}`;
}
// trang cài đặt
function cloudPage(){
  const top = `<div class="cldp">
    <p class="fpnote">Job (điểm đo, định vị, ống, thông tin báo cáo và bản vẽ) được gửi lên <b>Google Drive của bạn</b>, thư mục <b>DCP-SaoLuu / ngày / dự án.json</b>. Mất máy vẫn còn dữ liệu: tải file .json từ Drive rồi <b>Quản lý dự án → Mở job</b>.</p>
    <div class="cldst" id="cloudSt">${cloudStatusTxt()}</div>
    <label class="chk"><input type="checkbox" id="cldOn"${CLOUD.on ? " checked" : ""}> Tự động sao lưu khi job thay đổi</label>
    <label class="cldrow"><span>Gửi lại sau ít nhất (phút)</span><input id="cldMin" type="number" min="1" max="120" step="1" value="${CLOUD.min}"></label>
    <label class="cldrow cldurl"><span>Địa chỉ ứng dụng web (Apps Script)</span><input id="cldUrl" type="url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(CLOUD.url)}" autocomplete="off"></label>
    <div class="cldsync"><b>Dùng chung cho máy khác</b> (điện thoại, máy tính, iPad): bấm <b>Chép mã thiết lập</b> / <b>Gửi mã thiết lập</b> ở máy này → trên máy kia mở Cài đặt → Sao lưu Google Drive → dán vào ô địa chỉ → <b>Lưu</b>.
      <div class="gsiact"><button id="cldSyncCopy">Chép mã thiết lập</button><button id="cldSyncShare">Gửi mã thiết lập…</button></div></div>
    <div class="gsiact"><button id="cldTest">Gửi thử ngay</button><span style="flex:1"></span><button id="cldDef">Về mặc định</button><button id="cldSave" class="primary">Lưu</button></div>
    <details class="cldhow"${CLOUD.url ? "" : " open"}><summary>Cách thiết lập (làm 1 lần, khoảng 3 phút)</summary>
      <ol><li>Trên máy tính, mở <b>script.google.com</b> bằng tài khoản Google muốn lưu → <b>Dự án mới</b>.</li>
      <li>Xoá hết chữ có sẵn, dán đoạn mã bên dưới (nút <b>Chép mã</b>) → bấm 💾 Lưu.</li>
      <li><b>Triển khai → Tùy chọn triển khai mới</b> → loại <b>Ứng dụng web</b>: Thực thi với tư cách <b>Tôi</b>, Người có quyền truy cập <b>Bất kỳ ai</b> → Triển khai → cho phép quyền Google Drive.</li>
      <li>Chép <b>URL ứng dụng web</b> (kết thúc bằng /exec) → dán vào ô trên → <b>Lưu</b> → <b>Gửi thử ngay</b>.</li></ol>
      <p class="fpnote">Đoạn mã chứa <b>mã riêng</b> (KEY) của máy này: địa chỉ /exec chỉ nhận job kèm đúng mã, và không ai đọc được Drive của bạn qua địa chỉ đó. Muốn điện thoại và máy tính dùng chung một địa chỉ: trên máy thứ hai bấm <b>Dùng mã khác…</b> và nhập đúng KEY trong đoạn mã đã dán.</p>
      <div class="gsiact"><button id="cldCopy">Chép mã</button><button id="cldShare">Gửi mã…</button><button id="cldKey">Dùng mã khác…</button></div>
      <pre class="cldcode" id="cldCode"></pre></details></div>`;
  fpanOpen("Sao lưu Google Drive", "cloud", [], {cls: "cld", top});
  $("cldCode").textContent = cloudScript();
  const take = ()=>{ let v = $("cldUrl").value.trim(); CLOUD.userSet = true;
    // 1.62.1: dán MÃ THIẾT LẬP từ máy khác (DCP1:KEY@URL) → điền cả KEY và địa chỉ
    const m = v.match(/^DCP1:([\w-]{8,64})@(https?:\/\/\S+)$/); if(m){ CLOUD.key = m[1]; v = m[2]; $("cldCode").textContent = cloudScript(); toast("Đã nhận mã thiết lập – cùng địa chỉ và KEY với máy kia", 2600); }
    CLOUD.url = v.replace(/\/macros\/u\/\d+\/s\//, "/macros/s/"); $("cldUrl").value = CLOUD.url;   // bỏ /u/1/ (trình duyệt nhiều tài khoản Google)
    CLOUD.on = $("cldOn").checked; CLOUD.min = Math.max(1, Math.min(120, parseInt($("cldMin").value) || 5)); cloudSave(); cloudChip(); };
  $("cldSave").onclick = ()=>{ take(); if(CLOUD.url && !/^https:\/\/script\.google(usercontent)?\.com\//.test(CLOUD.url)) toast("Địa chỉ thường có dạng https://script.google.com/macros/s/…/exec", 3200); else toast("Đã lưu cài đặt sao lưu", 1500); if(CLOUD.on) cloudTick(true); };
  $("cldOn").onchange = take;
  $("cldDef").onclick = ()=>{ Object.assign(CLOUD, {url: CLOUD_DEF.url, key: CLOUD_DEF.key, on: true, min: 5, userSet: false, lastErr: ""}); cloudSave(); $("cldUrl").value = CLOUD.url; $("cldOn").checked = true; $("cldMin").value = 5; $("cldCode").textContent = cloudScript(); cloudChip(); toast("Đã về chỗ sao lưu mặc định", 1800); };
  $("cldTest").onclick = async ()=>{ take(); $("cldTest").disabled = true; $("cldTest").textContent = "Đang gửi…"; await cloudUpload(true); $("cldTest").disabled = false; $("cldTest").textContent = "Gửi thử ngay"; };
  $("cldCopy").onclick = async ()=>{ try{ await navigator.clipboard.writeText(cloudScript()); toast("Đã chép mã Apps Script", 1500); }catch(e){ const r = document.createRange(); r.selectNodeContents($("cldCode")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast("Bôi đen sẵn – bấm Sao chép", 2000); } };
  $("cldShare").onclick = async ()=>{ try{ if(navigator.share){ await navigator.share({title: "Mã Apps Script – sao lưu DIMENSIONAL CONTROL PRO", text: cloudScript()}); return; } }catch(e){ if(e && e.name === "AbortError") return; } $("cldCopy").click(); };
  const syncCode = ()=>CLOUD.url ? `DCP1:${CLOUD.key}@${CLOUD.url}` : "";
  $("cldSyncCopy").onclick = async ()=>{ take(); const c = syncCode(); if(!c){ toast("Chưa có địa chỉ ứng dụng web", 2000); return; } try{ await navigator.clipboard.writeText(c); toast("Đã chép mã thiết lập – dán vào ô địa chỉ ở máy kia", 2600); }catch(e){ $("cldUrl").value = c; $("cldUrl").select(); toast("Mã thiết lập đang ở ô địa chỉ – bấm Sao chép rồi bấm Lưu để trả lại", 3500); } };
  $("cldSyncShare").onclick = async ()=>{ take(); const c = syncCode(); if(!c){ toast("Chưa có địa chỉ ứng dụng web", 2000); return; } try{ if(navigator.share){ await navigator.share({title: "Mã thiết lập sao lưu DCP", text: c}); return; } }catch(e){ if(e && e.name === "AbortError") return; } $("cldSyncCopy").click(); };
  $("cldKey").onclick = ()=>{ if(typeof pvTxEdit === "function") pvTxEdit("cloudKey", CLOUD.key, v=>{ v = String(v || "").trim(); if(!/^[\w-]{8,64}$/.test(v)){ toast("Mã 8–64 ký tự chữ / số", 2000); return; } CLOUD.key = v; cloudSave(); $("cldCode").textContent = cloudScript(); toast("Đã đổi mã – nhớ cập nhật mã trong Apps Script", 2600); }); };
}
