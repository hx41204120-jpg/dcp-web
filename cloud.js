"use strict";
/* =====================================================================
   1.62.0: SAO LƯU JOB LÊN GOOGLE DRIVE (tự động)
   Không cần đăng ký ứng dụng Google: người dùng dán 1 đoạn Google Apps Script vào tài khoản của mình
   (script.google.com → Triển khai → Ứng dụng web), app gửi job (kèm bản vẽ) tới địa chỉ đó.
   Drive: thư mục DCP-SaoLuu / <ngày> / <dự án_hạng mục>.json – mỗi job 1 file mỗi ngày, ghi đè bản mới nhất.
   Khôi phục: tải file .json từ Drive → Quản lý dự án → Mở job.
   ===================================================================== */
// 1.62.1: chỗ sao lưu MẶC ĐỊNH (Google Drive của chủ app) – máy mới cài tự sao lưu ngay; ai tự sửa ở Cài đặt thì dùng cài đặt riêng (userSet)
const CLOUD_DEF = { url: "", key: "" };
const CLOUD = Object.assign({ on: true, url: "", key: "", min: 5, last: 0, lastSig: "", lastPath: "", lastErr: "", userSet: false },
  (()=>{ try{ return JSON.parse(localStorage.getItem("ts16_cloud") || "{}"); }catch(e){ return {}; } })());
if(!CLOUD.userSet){ CLOUD.url = CLOUD_DEF.url; CLOUD.key = CLOUD_DEF.key; CLOUD.on = true; }
if(!CLOUD.key) CLOUD.key = Array.from(crypto.getRandomValues(new Uint8Array(12)), b=>b.toString(16).padStart(2, "0")).join("");
function cloudSave(){ try{ localStorage.setItem("ts16_cloud", JSON.stringify(CLOUD)); }catch(e){} }
cloudSave();
let CLOUD_BUSY = false;

// 1.62.3: mã bản 2 – thêm đọc danh sách / tải về bản sao lưu (cho Mở job); doGet trả v:2 để app biết mã đã cập nhật
const CLOUD_SCRIPT_V = 2, CLOUD_SCRIPT_DEL = 3, CLOUD_SCRIPT_REN = 4, CLOUD_SCRIPT_GSI = 5;      // 1.69.0: bản 3 thêm xoá file / xoá trắng · 1.70.0: bản 4 thêm đổi tên · 1.71.0: bản 5 lưu file máy đo đúng đuôi .gsi
function cloudScript(){ return `// DIMENSIONAL CONTROL PRO – sao lưu job lên Google Drive của bạn (mã bản 5)
var KEY = "${CLOUD.key}";          // mã riêng của app – không chia sẻ
var ROOT = "DCP-SaoLuu";
function doPost(e){
  try{
    var d = JSON.parse(e.postData.contents);
    if(d.key !== KEY) return out({ok:false, error:"Sai mã sao lưu"});
    var root = folder(DriveApp.getRootFolder(), ROOT);
    if(d.action === "list"){                       // danh sách bản sao lưu (mới nhất trước)
      var L = [], days = root.getFolders();
      while(days.hasNext()){ var f = days.next(), fs = f.getFiles();
        while(fs.hasNext()){ var x = fs.next(); if(x.isTrashed()) continue; if(!d.gsi && !/\\.json$/i.test(x.getName())) continue; L.push({id:x.getId(), day:f.getName(), name:x.getName(), size:x.getSize(), time:x.getLastUpdated().getTime()}); } }
      L.sort(function(a, b){ return b.time - a.time; });
      return out({ok:true, list:L.slice(0, 300)});
    }
    if(d.action === "gsi"){                        // file GSI nhận từ máy toàn đạc: lưu nguyên văn, KHÔNG ghi đè file trùng tên khác nội dung
      var gd = folder(root, String(d.day || "khac")), gn = String(d.name || "Job.gsi").replace(/[\\\\/:*?"<>|]/g, "_"), gt = String(d.text || ""), gk = 1, g0 = gn;
      if(!gt) return out({ok:false, error:"File trống"});
      for(;;){ var gi = gd.getFilesByName(g0), has = false;
        while(gi.hasNext()){ var gf = gi.next(); if(gf.isTrashed()) continue; has = true; if(gf.getBlob().getDataAsString() === gt) return out({ok:true, id:gf.getId(), name:g0, path: ROOT + "/" + d.day + "/" + g0}); }
        if(!has) break; gk++; g0 = gn.replace(/(\\.\\w+)?$/, "_" + gk + "$1"); }
      var gx = gd.createFile(Utilities.newBlob(gt, "text/plain", g0));
      return out({ok:true, id:gx.getId(), name:g0, path: ROOT + "/" + d.day + "/" + g0});
    }
    if(d.action === "del" || d.action === "wipe"){      // xoá = chuyển vào thùng rác Drive (khôi phục được trong 30 ngày)
      var n = 0, want = {}; (d.ids || []).forEach(function(i){ want[i] = 1; });
      var ds = root.getFolders(); while(ds.hasNext()){ var g = ds.next(), gs = g.getFiles();
        while(gs.hasNext()){ var y = gs.next(); if(y.isTrashed()) continue; if(d.action === "wipe" || want[y.getId()]){ y.setTrashed(true); n++; } } }
      return out({ok:true, n:n});
    }
    if(d.action === "ren"){                        // đổi tên 1 file (chỉ trong thư mục DCP-SaoLuu, không cho trùng tên cùng ngày)
      var nb = String(d.name || "").replace(/\\.json$/i, "").replace(/[\\\\/:*?"<>|]/g, "_").trim(); if(!nb) return out({ok:false, error:"Tên trống"});
      var rs = root.getFolders(); while(rs.hasNext()){ var h = rs.next(), hs = h.getFiles();
        while(hs.hasNext()){ var w = hs.next(); if(w.isTrashed() || w.getId() !== String(d.id)) continue; var nn = /\\.json$/i.test(w.getName()) ? nb + ".json" : nb;
          var sm = h.getFilesByName(nn); while(sm.hasNext()){ var u = sm.next(); if(!u.isTrashed() && u.getId() !== w.getId()) return out({ok:false, error:"Trong ngày " + h.getName() + " đã có file tên này"}); }
          w.setName(nn); return out({ok:true, name:nn}); } }
      return out({ok:false, error:"Không tìm thấy file"});
    }
    if(d.action === "get"){                        // tải 1 bản sao lưu (chỉ trong thư mục DCP-SaoLuu)
      var file = DriveApp.getFileById(String(d.id)), p = file.getParents(), ok = false;
      while(p.hasNext()){ var pp = p.next().getParents(); while(pp.hasNext()) if(pp.next().getName() === ROOT) ok = true; }
      if(!ok) return out({ok:false, error:"Không phải file sao lưu DCP"});
      return out({ok:true, name:file.getName(), job:file.getBlob().getDataAsString()});
    }
    var day = folder(root, String(d.day || "khac"));
    var name = String(d.name || "Job").replace(/[\\\\/:*?"<>|]/g, "_") + ".json";
    var it = day.getFilesByName(name); while(it.hasNext()) it.next().setTrashed(true);
    day.createFile(Utilities.newBlob(d.job, "application/json", name));
    return out({ok:true, path: ROOT + "/" + d.day + "/" + name});
  }catch(err){ return out({ok:false, error:String(err)}); }
}
function doGet(){ return out({ok:true, app:"DCP-SaoLuu", v:5}); }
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
    if(await cloudConflict(manual)) return false;       // 1.69.0: trên Drive có bản mới hơn của máy khác → hỏi, không ghi đè
    const d = new Date(), z = n=>String(n).padStart(2, "0"), day = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
    const body = JSON.stringify({ key: CLOUD.key, day, name: cloudName(), job: await cloudPack() });
    const r = await fetch(CLOUD.url.trim(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, redirect: "follow" });
    let j = null; try{ j = await r.json(); }catch(e){}
    if(!j || !j.ok) throw new Error(j && j.error ? j.error : "Máy chủ trả về " + r.status);
    Object.assign(CLOUD, { last: Date.now(), lastSig: sig, lastName: cloudName(), lastPath: j.path || "", lastErr: "" }); cloudSave(); await cloudMark();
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
  if(CLOUD.ask !== false && typeof drvAsk === "function"){ drvAsk(force); return; }      // 1.79.0: có thay đổi → hỏi trước, không tự gửi
  const sig = cloudSig(); if(sig === CLOUD.lastSig) return;
  if(!force && Date.now() - (CLOUD.last || 0) < Math.max(1, +CLOUD.min || 5) * 60000) return;
  cloudUpload(false);
}
setInterval(()=>cloudTick(false), 60000);
setTimeout(()=>cloudTick(true), 15000);
document.addEventListener("visibilitychange", ()=>{ cloudTick(true); });   // tắt màn hình / chuyển app → gửi ngay phần chưa lưu
window.addEventListener("online", ()=>cloudTick(true));
// chấm trạng thái trên chip (nếu có chỗ hiển thị)
function cloudChip(){ const e = $("cloudSt"); if(e) e.innerHTML = cloudStatusTxt(); }
function cloudStatusTxt(){
  if(!CLOUD.url) return "Chưa thiết lập";
  const t = CLOUD.last ? new Date(CLOUD.last).toLocaleString("vi-VN", {hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit"}) : "chưa gửi lần nào";
  return `${CLOUD.on ? "Tự động: <b class=\"ok\">BẬT</b>" : "Tự động: <b>TẮT</b>"} · lần gửi gần nhất ${t}${CLOUD.lastPath ? ` · <span>${esc(CLOUD.lastPath)}</span>` : ""}${CLOUD.lastErr ? `<br><b class="bad">Lỗi gần nhất: ${esc(CLOUD.lastErr)}</b>${/sai mã/i.test(CLOUD.lastErr) ? `<br><span class="bad">→ KEY máy này khác KEY trong Apps Script: dán nguyên dòng <b>DCP1:…</b> (Chép mã thiết lập ở máy đang sao lưu được) vào ô <b>Địa chỉ ứng dụng web</b> rồi bấm <b>Lưu</b>.</span>` : ""}` : ""}`;
}
/* 1.65.0: thiết lập đã gửi thành công ít nhất 1 lần → ẩn toàn bộ thông tin cài đặt (địa chỉ, KEY, mã thiết lập, mã Apps Script).
   Muốn sửa: nhập mật khẩu – trong mã chỉ có dấu băm SHA-256 ("DCP-CLOUD|" + mật khẩu), không có chữ gốc. Mở khoá chỉ cho lần mở trang đó. */
const CLOUD_PASS = "2c12050419b931b52fa8f72b0a9cb569147357a4681cfdb25ba136866a53a46a";
function cloudLocked(){ return !!CLOUD.last && !!CLOUD.url; }
function cloudPassOk(v){ const t = String(v || "").trim(); if(!t || t.length > 40) return false; return [...licSha256(licU8("DCP-CLOUD|" + t))].map(x=>x.toString(16).padStart(2, "0")).join("") === CLOUD_PASS; }
function cloudUnlockAsk(){
  ctrDlg("Sửa cài đặt sao lưu", `<div class="plset"><label>Mật khẩu<input id="cldPw" type="password" inputmode="numeric" autocomplete="off"></label><div class="plinf">Cài đặt đã thiết lập xong nên được ẩn đi. Nhập mật khẩu để xem và sửa.</div></div>`,
    ()=>{ if(cloudPassOk($("cldPw").value)){ cloudPage(true); } else toast("Sai mật khẩu", 1800); }, "Mở khoá");
}
// trang cài đặt
function cloudPage(unlocked){
  if(cloudLocked() && unlocked !== true){
    fpanOpen("Sao lưu Google Drive", "cloud", [], {cls: "cld", top: `<div class="cldp">
      <p class="fpnote">Đã thiết lập sao lưu Google Drive. File mới trên Drive tự tải về máy. Job có thay đổi thì app hỏi rồi mới gửi lên; file GSI nhận từ máy toàn đạc tự gửi ngay khi nhận xong. Thông tin cài đặt được ẩn để tránh sửa nhầm.</p>
      <div class="cldst" id="cloudSt">${cloudStatusTxt()}</div>
      <label class="chk"><input type="checkbox" onchange="CLOUD.pull = this.checked; cloudSave()"${CLOUD.pull !== false ? " checked" : ""}> Tự tải file mới nhất trên Drive về máy</label><label class="chk"><input type="checkbox" onchange="CLOUD.ask = this.checked; cloudSave()"${CLOUD.ask !== false ? " checked" : ""}> Job có thay đổi: hỏi trước khi gửi lên Drive</label><div class="gsiact"><button id="cldTest">Gửi thử ngay</button><button onclick="cloudFiles()">File trên Google Drive…</button><span style="flex:1"></span><button id="cldUnlock">🔒 Sửa cài đặt…</button></div></div>`});
    $("cldTest").onclick = async ()=>{ $("cldTest").disabled = true; $("cldTest").textContent = "Đang gửi…"; await cloudUpload(true); $("cldTest").disabled = false; $("cldTest").textContent = "Gửi thử ngay"; };
    $("cldUnlock").onclick = ()=>admOn() ? adminGate("Sửa cài đặt Google Drive", ()=>cloudPage(true)) : cloudUnlockAsk();
    return;
  }
  const top = `<div class="cldp">
    <p class="fpnote">Job (điểm đo, định vị, ống, thông tin báo cáo và bản vẽ) được gửi lên <b>Google Drive của bạn</b>, thư mục <b>DCP-SaoLuu / ngày / dự án.json</b>. Mất máy vẫn còn dữ liệu: tải file .json từ Drive rồi <b>Quản lý dự án → Mở job</b>.</p>
    <div class="cldst" id="cloudSt">${cloudStatusTxt()}</div>
    <label class="chk"><input type="checkbox" id="cldOn"${CLOUD.on ? " checked" : ""}> Bật đồng bộ: tải file mới về, gửi job thay đổi và file GSI nhận từ máy</label>
    <label class="cldrow"><span>Gửi lại sau ít nhất (phút)</span><input id="cldMin" type="number" min="1" max="120" step="1" value="${CLOUD.min}"></label>
    <label class="cldrow cldurl"><span>Địa chỉ ứng dụng web (Apps Script)</span><input id="cldUrl" type="url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(CLOUD.url)}" autocomplete="off"></label>
    <div class="cldsync"><b>Dùng chung cho máy khác</b> (điện thoại, máy tính, iPad): bấm <b>Chép mã thiết lập</b> / <b>Gửi mã thiết lập</b> ở máy này → trên máy kia mở Cài đặt → Sao lưu Google Drive → dán vào ô địa chỉ → <b>Lưu</b>.
      <div class="gsiact"><button id="cldSyncCopy">Chép mã thiết lập</button><button id="cldSyncShare">Gửi mã thiết lập…</button></div></div>
    <label class="chk"><input type="checkbox" onchange="CLOUD.pull = this.checked; cloudSave()"${CLOUD.pull !== false ? " checked" : ""}> Tự tải file mới nhất trên Drive về máy</label><label class="chk"><input type="checkbox" onchange="CLOUD.ask = this.checked; cloudSave()"${CLOUD.ask !== false ? " checked" : ""}> Job có thay đổi: hỏi trước khi gửi lên Drive</label><div class="gsiact"><button id="cldTest">Gửi thử ngay</button><button onclick="cloudFiles()">File trên Google Drive…</button><span style="flex:1"></span><button id="cldDef">Về mặc định</button><button id="cldSave" class="primary">Lưu</button></div>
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
  if(CLOUD.url) cloudVer().then(v=>{ const e = $("cloudSt"); if(e && v > 0 && v < CLOUD_SCRIPT_V) e.insertAdjacentHTML("beforeend", `<br><b class="bad">Mã Apps Script đang là bản ${v} – chép mã mới (bản ${CLOUD_SCRIPT_V}) dán đè, rồi Triển khai → Quản lý các bản triển khai → ✎ → Phiên bản mới, để Mở job xem được bản sao lưu.</b>`); });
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

/* ---------- 1.62.3: đọc bản sao lưu trên Drive (Mở job) ---------- */
let CLOUD_V = null;
async function cloudVer(){
  if(CLOUD_V != null && CLOUD_V >= CLOUD_SCRIPT_GSI) return CLOUD_V;     // 1.62.4: mã cũ → hỏi lại mỗi lần (người dùng vừa cập nhật thì nhận ngay)
  try{ const r = await fetch(CLOUD.url.trim(), {redirect: "follow"}); const j = await r.json(); CLOUD_V = j && j.ok ? (+j.v || 1) : 0; }catch(e){ CLOUD_V = null; return -1; }
  return CLOUD_V;
}
async function cloudCall(o){
  const r = await fetch(CLOUD.url.trim(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({key: CLOUD.key}, o)), redirect: "follow" });
  const j = await r.json(); if(!j || !j.ok) throw new Error(j && j.error ? j.error : "Máy chủ trả về " + r.status); return j;
}
// trả {list} | {need:"setup"|"update"|"offline", msg}
async function cloudList(){
  if(!CLOUD.url) return {need: "setup", msg: "Chưa thiết lập sao lưu Google Drive (Cài đặt → Sao lưu Google Drive)."};
  const LC = typeof drvLocal === "function" ? drvLocal() : [];      // 1.79.0: mất mạng → danh sách file đã tải về máy
  if(navigator.onLine === false) return LC.length ? {list: LC, off: true} : {need: "offline", msg: "Đang mất mạng – chưa đọc được bản sao lưu trên Drive."};
  const v = await cloudVer();
  if(v < 0) return LC.length ? {list: LC, off: true} : {need: "offline", msg: "Không kết nối được Google Drive."};
  if(v < CLOUD_SCRIPT_V) return {need: "update", msg: "Cần cập nhật đoạn mã Apps Script (bản 2) để xem bản sao lưu: Cài đặt → Sao lưu Google Drive → Chép mã → dán đè trong Apps Script → Triển khai → Quản lý các bản triển khai → ✎ → Phiên bản mới → Triển khai."};
  try{ const j = await cloudCall({action: "list", gsi: 1}); return {list: j.list || []}; }catch(e){ return {need: "offline", msg: "Lỗi đọc Drive: " + e.message}; }
}
async function cloudOpen(it){
  if(cloudIsGsi(it)) return cloudGsiOpen(it);       // 1.71.0: file GSI → bảng Nhập dữ liệu, không thay job đang mở
  toast("Đang tải bản sao lưu từ Google Drive…", 2500);
  try{ const tx = await drvText(it); await jobOpen(null, tx, it.day + "/" + it.name); CLOUD.seen = CLOUD.seen || {}; CLOUD.seen[String(it.name).replace(/\.json$/i, "")] = it.id; CLOUD.lastSig = cloudSig(); CLOUD.lastName = cloudName(); CLOUD.last = Date.now(); cloudSave(); }
  catch(e){ alertBox("Không tải được bản sao lưu: " + e.message); }
}
function cloudFmt(it){ const d = new Date(it.time); return { t: isNaN(d) ? it.day : d.toLocaleString("vi-VN", {day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"}), nm: String(it.name || "").replace(/\.json$/i, "").replace(/_/g, " "), kb: it.size ? (it.size > 1048576 ? (it.size/1048576).toFixed(1) + " MB" : Math.max(1, Math.round(it.size/1024)) + " KB") : "" }; }

/* ---------- 1.64.4: bản web – cảnh báo khi trình duyệt CHƯA cho lưu lâu dài (có thể tự xoá dữ liệu, mất kích hoạt) ---------- */
const WEBST = { info: null };
async function webStorageCheck(){
  if(!(bridge && bridge.storageInfo)) return null;
  try{ WEBST.info = await bridge.storageInfo(); }catch(e){ WEBST.info = null; }
  const i = WEBST.info; if(!i || i.persisted !== false) return i;
  let shown = false; try{ shown = sessionStorage.getItem("ts16_stwarn") === "1"; sessionStorage.setItem("ts16_stwarn", "1"); }catch(e){}
  if(!shown) setTimeout(()=>toast("⚠ Trình duyệt chưa cho lưu lâu dài – dữ liệu (job, kích hoạt) có thể bị xoá.\nNên: thêm app vào Màn hình chính, bật Sao lưu Google Drive, lưu Link kích hoạt.", 7000), 2500);
  return i;
}
function webStorageNote(){ const i = WEBST.info; if(!i || !i.web) return "";
  const mb = v=>v == null ? "?" : (v/1048576).toFixed(v < 1048576*10 ? 1 : 0) + " MB";
  return i.persisted === false
    ? `<p class="fpnote bad">⚠ Bản web: trình duyệt CHƯA cho lưu lâu dài – job và kích hoạt có thể bị xoá khi máy thiếu bộ nhớ. Thêm app vào Màn hình chính, bật Sao lưu Google Drive và lưu Link kích hoạt (Về &amp; kích hoạt).</p>`
    : `<p class="fpnote">Bản web: dữ liệu lưu lâu dài trong trình duyệt (${mb(i.usage)} / ${mb(i.quota)}).</p>`; }
setTimeout(()=>{ webStorageCheck(); }, 4000);

/* ---------- 1.69.0 (mục 1): đồng bộ có kiểm soát phiên bản · tự tải về máy · xoá file trên Drive ----------
   CLOUD.seen[tên job] = id bản mới nhất mà máy này đã gửi / đã mở. Bản mới nhất trên Drive có id khác = máy khác vừa gửi. */
let CLOUD_ASK = false;
const cloudNewest = L=>{ const n = cloudName() + ".json"; return (L || []).filter(x=>x.name === n).sort((a, b)=>b.time - a.time)[0] || null; };
async function cloudMark(){ try{ const j = await cloudCall({action: "list"}), x = cloudNewest(j.list); if(x){ CLOUD.seen = CLOUD.seen || {}; CLOUD.seen[cloudName()] = x.id; CLOUD.got = (CLOUD.got || []).concat([x.id]).slice(-400); cloudSave(); } }catch(e){} }
// true = có bản mới hơn chưa xử lý (đã hỏi / đang chờ người dùng) → dừng gửi
async function cloudConflict(manual){
  if(CLOUD_ASK) return true; if(!manual && Date.now() < (CLOUD.holdTo || 0)) return true;
  let x = null; try{ x = cloudNewest((await cloudCall({action: "list"})).list); }catch(e){ if(/không|action|undefined/i.test(e.message) && !manual) return false; throw e; }
  if(!x) return false; CLOUD.seen = CLOUD.seen || {}; const s = CLOUD.seen[cloudName()];
  if(s === x.id) return false; if(!s && CLOUD.last && Math.abs(x.time - CLOUD.last) < 180000) return false;      // bản cũ của chính máy này (trước 1.69)
  cloudAsk(x); return true; }
function cloudAsk(x){
  if(CLOUD_ASK || typeof mpick !== "function") return; CLOUD_ASK = true; const f = cloudFmt(x), nm = cloudName(), done = ()=>{ CLOUD_ASK = false; };
  mpick({menu: true, title: `Drive có bản khác của job "${f.nm}"`, items: [
    {val: "get", label: "Tải bản trên Drive về máy", sub: `gửi lúc ${f.t} · job trên máy được sao lưu trước`},
    {val: "put", label: "Giữ bản máy này, gửi đè lên Drive", sub: `${pts.length} điểm · bản cũ vào thùng rác Drive`},
    {val: "wait", label: "Để sau", sub: "tạm ngừng gửi job này 30 phút"}], onPick: async v=>{ done();
      if(v === "wait"){ CLOUD.holdTo = Date.now() + 30*60000; cloudSave(); return; }
      if(v === "put"){ CLOUD.seen[nm] = x.id; CLOUD.holdTo = 0; cloudSave(); cloudUpload(true); return; }
      try{ if(pts.length && bridge && bridge.jobBackup){ const r = await bridge.jobBackup(JSON.stringify(jobSnapshot()), {noShare: true}); if(!r || !r.ok) throw new Error("không sao lưu được job trên máy"); } CLOUD.holdTo = 0; await cloudOpen(x); }catch(e){ alertBox("Chưa tải về: " + e.message); } }});
  const M = $("mpick"), ob = new MutationObserver(()=>{ if(M.hidden){ ob.disconnect(); if(CLOUD_ASK){ done(); CLOUD.holdTo = Date.now() + 30*60000; cloudSave(); } } }); setTimeout(()=>ob.observe(M, {attributes: true, attributeFilter: ["hidden"]}), 0); }
// mỗi 5 phút: báo bản mới của job đang mở; tự tải các bản mới của job khác về "Mở job" (bản tự động)
async function cloudPull(){
  if(!CLOUD.on || !CLOUD.url || CLOUD_BUSY || CLOUD_ASK || navigator.onLine === false || document.hidden) return; let L; try{ if((await cloudVer()) < 2) return; L = (await cloudCall({action: "list", gsi: 1})).list || []; }catch(e){ return; }
  if(pts.length || DWG.loaded){ const x = cloudNewest(L), s = (CLOUD.seen || {})[cloudName()]; if(x && s && s !== x.id && Date.now() > (CLOUD.holdTo || 0)){ cloudAsk(x); return; } }
  if(CLOUD.pull === false) return; const got = new Set(CLOUD.got || []);
  if(!CLOUD.pullInit){ CLOUD.pullInit = true; CLOUD.got = L.map(x=>x.id).slice(0, 400); cloudSave(); }      // lần đầu: file GSI cũ không đưa vào danh sách "Nhận file từ máy"
  else { const N = L.filter(x=>!got.has(x.id) && cloudIsGsi(x)).slice(0, 3); let g = 0;
    for(const x of N){ try{ if(rxfFromDrive(x, await drvText(x))) g++; CLOUD.got = (CLOUD.got || []).concat([x.id]).slice(-400); cloudSave(); }catch(e){} }
    if(g) toast(`Đã tải ${g} file GSI từ Google Drive – xem ở Nhận file từ máy`, 3500); }
  await drvPull(L); }      // 1.79.0: tự chép bản mới nhất của mọi job về máy (drvsync.js)
setInterval(cloudPull, 5*60000); setTimeout(cloudPull, 40000);
// trang quản lý file trên Drive (1.70.0: tìm, lọc ngày, xem, đổi tên, tải về, xoá)
const CF = {q: "", day: ""};
const cfMsg = m=>{ log("⚠ " + m); toast(m, 5000); };       // trang phủ kín màn hình → báo bằng toast, không ghi vào bảng Điểm mới nhất
async function cloudFiles(){
  fpanOpen("File trên Google Drive", "cloud", [], {cls: "jl", top: `<div class="jl"><div class="cftool"><input id="cfQ" type="search" placeholder="Tìm tên file" autocomplete="off" value="${esc(CF.q)}"><select id="cfDay" aria-label="Lọc theo ngày"><option value="">Mọi ngày</option></select></div><div id="cfV"></div><div id="cfL" class="jllist"><p class="fpnote">Đang đọc Google Drive…</p></div><div class="gsiact"><button id="cfDel" class="danger" disabled>Xoá file đã chọn</button><button id="cfWipe" class="danger">Xoá trắng Drive…</button></div><p class="fpnote">Chạm tên file để xem, đổi tên, tải về hoặc xoá. Xoá = chuyển vào thùng rác Google Drive, khôi phục được trong 30 ngày.</p></div>`});
  const r = await cloudList(), E = $("cfL"); if(!E) return; if(r.need){ E.innerHTML = `<p class="fpnote">${esc(r.msg)}</p>`; $("cfWipe").disabled = true; return; }
  const v = await cloudVer(), S = new Set(); if(!$("cfL")) return;
  if(v < CLOUD_SCRIPT_REN){ if(v < CLOUD_SCRIPT_DEL) $("cfWipe").disabled = true; $("cfV").innerHTML = `<p class="fpnote bad"><b>Chưa ${v < CLOUD_SCRIPT_DEL ? "xoá, đổi tên" : "đổi tên"} được:</b> mã Apps Script đang là bản ${v}. Vào Cài đặt sao lưu → Chép mã (bản ${CLOUD_SCRIPT_GSI}) → dán đè trong script.google.com → Triển khai → Quản lý các bản triển khai → ✎ → Phiên bản mới. Xem và tải về vẫn dùng được.</p>`; }
  const days = [...new Set(r.list.map(x=>x.day))].sort().reverse(); if(!days.includes(CF.day)) CF.day = "";
  $("cfDay").innerHTML = `<option value="">Mọi ngày (${r.list.length})</option>` + days.map(d=>`<option value="${esc(d)}"${d === CF.day ? " selected" : ""}>${esc(d)} (${r.list.filter(x=>x.day === d).length})</option>`).join("");
  const plain = t=>String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").replace(/_/g, " ").toLowerCase();
  const btn = ()=>{ $("cfDel").disabled = !S.size || v < CLOUD_SCRIPT_DEL; $("cfDel").textContent = S.size ? `Xoá ${S.size} file đã chọn` : "Xoá file đã chọn"; };
  const list = ()=>{ const q = plain(CF.q).trim(); let n = 0; S.clear(); btn();        // đổi bộ lọc → bỏ chọn, tránh xoá nhầm file đang bị ẩn
    E.innerHTML = r.list.map((x, i)=>{ if(CF.day && x.day !== CF.day || q && !plain(x.name).includes(q)) return ""; n++; const f = cloudFmt(x);
      return `<div class="jlrow cfr"><input type="checkbox" data-cf="${i}" aria-label="Chọn ${esc(f.nm)}"><button type="button" class="cfo" data-co="${i}"><span class="jlt"><b>${esc(f.nm)}</b></span><span class="jlm">${f.t} · ${esc(x.day)}${f.kb ? " · " + f.kb : ""}</span></button></div>`; }).join("");
    if(!n) E.innerHTML = `<p class="fpnote">${r.list.length ? "Không có file nào khớp." : "Chưa có file nào."}</p>`; };
  list(); $("cfQ").oninput = e=>{ CF.q = e.target.value; list(); }; $("cfDay").onchange = e=>{ CF.day = e.target.value; list(); };
  E.onchange = e=>{ const i = e.target.dataset.cf; if(i == null) return; e.target.checked ? S.add(+i) : S.delete(+i); btn(); };
  const run = (o, what)=>cloudRun(o, what, cloudFiles), del = X=>cloudDel(X, cloudFiles);
  E.onclick = e=>{ const b = e.target.closest("[data-co]"); if(b) cloudMenu(r.list[+b.dataset.co], v, cloudFiles); };
  $("cfDel").onclick = ()=>del([...S].map(i=>r.list[i]));
  $("cfWipe").onclick = ()=>{ if(!admOn()){ toast("Xoá trắng cần quyền Admin – đặt mật khẩu ở Cài đặt › Admin & bảo mật trước", 3500); return; }
    ctrDlg("Xoá trắng dữ liệu Drive", `<div class="plset"><div class="bad"><b>Tất cả ${r.list.length} file sao lưu sẽ vào thùng rác.</b></div><label>Gõ XOA để xác nhận<input id="cfX" type="text" autocomplete="off"></label></div>`, ()=>{ if($("cfX").value.trim().toUpperCase() !== "XOA"){ toast("Chưa gõ đúng – không xoá gì", 2000); return; } setTimeout(()=>adminGate("Xoá trắng Google Drive", ()=>run({action: "wipe"}, "Xoá trắng Google Drive")), 60); }, "Tiếp tục"); };
}
// 1.70.3: menu của 1 file Drive – dùng chung cho trang quản lý file và trang Google Drive ở Mở job (open = mở job luôn, done = đọc lại danh sách)
const cfOld = v=>!(v > 0) ? "Chưa kết nối được Google Drive – kiểm tra mạng rồi thử lại." : `Cần cập nhật mã Apps Script lên bản ${CLOUD_SCRIPT_GSI} (đang là bản ${v}): Cài đặt sao lưu → Chép mã → dán đè trong script.google.com → Triển khai → Quản lý các bản triển khai → ✎ → Phiên bản mới.`;
function cloudMenu(x, v, done, open){ if(cloudIsGsi(x)) return cloudGsiMenu(x, v, done); const f = cloudFmt(x), need = "cần mã Apps Script bản " + CLOUD_SCRIPT_GSI;
  mpick({menu: true, title: f.nm, items: (open ? [{val: "open", label: "Mở job này", sub: f.t + (pts.length ? " · job hiện tại được sao lưu tự động" : "")}] : []).concat([{val: "see", label: "Xem", sub: "dự án, số điểm, bảng toạ độ – không đụng tới job đang mở"}, {val: "ren", label: "Đổi tên", sub: v < CLOUD_SCRIPT_REN ? need : ""}, {val: "get", label: "Tải về máy", sub: "lưu trong app, mở được khi mất mạng"}, {val: "out", label: "Lưu ra file…", sub: "file .json để gửi đi nơi khác"}, {val: "del", label: "Xoá", sub: v < CLOUD_SCRIPT_DEL ? need : "có hỏi xác nhận"}]),
    onPick: k=>{ if((k === "ren" && v < CLOUD_SCRIPT_REN) || (k === "del" && v < CLOUD_SCRIPT_DEL)){ cfMsg(cfOld(v)); return; }
      setTimeout(()=>k === "open" ? open(x) : k === "see" ? cloudSee(x) : k === "ren" ? cloudRen(x, done) : k === "get" && drvCan() ? drvKeepList([x]) : k === "get" || k === "out" ? cloudGet(x) : cloudDel([x], done), 0); }}); }
async function cloudRun(o, what, done){ try{ toast("Đang xoá…", 1500); const j = await cloudCall(o); toast(`Đã chuyển ${j.n} file vào thùng rác Drive`, 2600); log(what + ": " + j.n + " file"); done(); }catch(e){ cfMsg("Không xoá được: " + e.message); } }
function cloudDel(X, done){ mpick({menu: true, title: `Xoá ${X.length} file trên Google Drive?`, items: [{val: "y", label: "Xoá", sub: X.slice(0, 4).map(x=>cloudFmt(x).nm + " (" + cloudFmt(x).t + ")").join(" · ") + (X.length > 4 ? " …" : "")}], onPick: ()=>adminGate(`Xoá ${X.length} file Google Drive`, ()=>cloudRun({action: "del", ids: X.map(x=>x.id)}, "Xoá file Google Drive", done))}); }
// xem nhanh nội dung 1 file (chỉ đọc)
async function cloudSee(x){ const f = cloudFmt(x); toast("Đang tải " + f.nm + "…", 1800); let j; try{ j = JSON.parse(await drvText(x)); if(!j || !Array.isArray(j.pts)) throw new Error("không phải file job DCP"); }catch(e){ cfMsg("Không xem được: " + e.message); return; }
  const R0 = j.rep || {}, k = v=>v == null || !isFinite(v) ? "—" : (+v).toFixed(3), dw = j.dwg && (j.dwg.name || j.dwg.file) || j.dwgName || "";
  const row = (a, b)=>b ? `<div>${a}: <b>${esc(b)}</b></div>` : "", N = 200;
  ctrDlg("Xem file Drive", `<div class="plset cfsee"><div class="plinf">${row("Dự án", R0.proj)}${row("Hạng mục", R0.item)}${row("Người đo", R0.user)}${row("Bản vẽ", dw)}<div>Gửi lúc: <b>${f.t}</b> · <b>${j.pts.length}</b> điểm</div></div>
    <div class="cftbl"><table><thead><tr><th>Điểm</th><th>E</th><th>N</th><th>H</th></tr></thead><tbody>${j.pts.slice(0, N).map(p=>`<tr><td>${esc(p.id)}</td><td>${k(p.E)}</td><td>${k(p.N)}</td><td>${k(p.H)}</td></tr>`).join("")}</tbody></table></div>${j.pts.length > N ? `<small>Hiện ${N} điểm đầu.</small>` : ""}<div class="plinf">Bấm <b>Mở job này</b> để làm việc với file: job đang mở được sao lưu trên máy trước.</div></div>`, async ()=>{
      try{ if(pts.length){ const r = bridge && bridge.jobBackup ? await bridge.jobBackup(JSON.stringify(jobSnapshot()), {noShare: true}) : null; if(!r || !r.ok) throw new Error("chưa sao lưu được job đang mở"); } await cloudOpen(x); }catch(e){ cfMsg("Chưa mở: " + e.message); } }, "Mở job này"); }
function cloudRen(x, done = cloudFiles){ const old = String(x.name || "").replace(/\.json$/i, ""), cur = old === cloudName();
  ctrDlg("Đổi tên file Drive", `<div class="plset"><label>Tên mới<input id="cfN" type="text" maxlength="100" value="${esc(old)}" autocomplete="off"></label>${cur ? `<div class="plinf bad">Đây là file của job đang mở. Lần sao lưu sau app sẽ tạo lại file theo tên Dự án + Hạng mục. Muốn đổi hẳn thì sửa Tên dự án / Hạng mục trong job.</div>` : ""}</div>`, ()=>{
    let nm = $("cfN").value.trim().replace(/[\\/:*?"<>|]/g, "_"); if(nm && cloudIsGsi(x) && !/\.\w{2,4}$/.test(nm)) nm += ".gsi"; if(!nm || nm === old) return;
    adminGate("Đổi tên file Google Drive", async ()=>{ try{ const j = await cloudCall({action: "ren", id: x.id, name: nm}); toast("Đã đổi tên thành " + String(j.name).replace(/\.json$/i, ""), 2400); log(`Đổi tên file Drive: ${old} → ${nm}`); }catch(e){ cfMsg("Không đổi được tên: " + e.message); } done(); }); }, "Đổi tên"); }
async function cloudGet(x){ if(!bridge || !bridge.saveFile){ toast("Máy này chưa hỗ trợ tải file", 2000); return; } toast("Đang tải về…", 1800);
  try{ const j = {job: await drvText(x)}, nm = String(x.name || "job.json"); if(cloudIsGsi(x)){ const g = cloudGsiParse(j.job, x.name), f = await bridge.saveFile(g.text, g.name, [{name: "GSI", extensions: ["gsi", "txt"]}]); if(f) toast("Đã tải xong " + g.name, 2200); return; }
    const f = await bridge.saveFile(unescape(encodeURIComponent(j.job)), nm, [{name: "Job DCP", extensions: ["json"]}]); if(f) toast("Đã tải xong " + nm, 2200); }catch(e){ cfMsg("Không tải được: " + e.message); } }

/* ---------- 1.71.0: FILE GSI NHẬN TỪ MÁY trên Drive ----------
   Mã Apps Script bản 5: lưu nguyên văn, đuôi .gsi. Mã cũ: gói trong .gsi.json (app đọc lại bình thường).
   Không bao giờ ghi đè file trùng tên của máy khác: khác nội dung → thêm _2, _3… */
const cloudIsGsi = x=>/\.(gsi\w*|txt|dat|csv)(\.json)?$/i.test(String(x && x.name || ""));
const cloudDay = t=>{ const d = new Date(t), z = n=>String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
function cloudGsiParse(txt, name){ const nm = String(name || "Job.gsi").replace(/\.json$/i, ""); let j = null; if(/^\s*\{/.test(txt)) try{ j = JSON.parse(txt); }catch(e){}
  const t = j && j.dcp === "gsi" ? String(j.text || "") : String(txt || ""); return {name: nm, text: t, t: j && +j.t || 0, n: t.split(/\r?\n/).filter(l=>l.trim()).length}; }
async function cloudGsiPut(f, v){
  const day = cloudDay(f.t); if(v >= CLOUD_SCRIPT_GSI){ const j = await cloudCall({action: "gsi", day, name: f.name, text: f.text}); if(!j.id) throw new Error("Drive không trả mã file"); return {id: j.id, name: j.name}; }
  const L = (await cloudCall({action: "list"})).list || [], at = (A, n)=>A.find(q=>q.day === day && q.name === n + ".json"); let nm = f.name, k = 1, x;
  while((x = at(L, nm))){ if(cloudGsiParse((await cloudCall({action: "get", id: x.id})).job, x.name).text === f.text) return {id: x.id, name: nm}; k++; nm = f.name.replace(/(\.\w+)?$/, `_${k}$1`); }
  await cloudCall({day, name: nm, job: JSON.stringify({dcp: "gsi", name: nm, t: f.t, n: f.n, text: f.text})});
  x = at((await cloudCall({action: "list"})).list || [], nm); if(!x) throw new Error("chưa thấy file trên Drive"); return {id: x.id, name: nm}; }
function cloudGsiMenu(x, v, done){ const f = cloudFmt(x), need = "cần mã Apps Script bản " + CLOUD_SCRIPT_GSI;
  mpick({menu: true, title: f.nm, items: [{val: "open", label: "Nạp điểm vào job đang mở", sub: "xem trước, chọn điểm rồi mới nạp"}, {val: "ren", label: "Đổi tên", sub: v < CLOUD_SCRIPT_REN ? need : ""}, {val: "get", label: "Tải về máy", sub: "file .gsi"}, {val: "del", label: "Xoá", sub: v < CLOUD_SCRIPT_DEL ? need : "có hỏi xác nhận"}],
    onPick: k=>{ if((k === "ren" && v < CLOUD_SCRIPT_REN) || (k === "del" && v < CLOUD_SCRIPT_DEL)){ cfMsg(cfOld(v)); return; }
      setTimeout(()=>k === "open" ? cloudGsiOpen(x) : k === "ren" ? cloudRen(x, done) : k === "get" ? cloudGet(x) : cloudDel([x], done), 0); }}); }
async function cloudGsiOpen(x){ toast("Đang tải file GSI từ Google Drive…", 2000);
  try{ const t = await drvText(x), g = cloudGsiParse(t, x.name); rxfFromDrive(x, t); rxfOpenText(g.name, g.text); }catch(e){ cfMsg("Không tải được: " + e.message); } }
