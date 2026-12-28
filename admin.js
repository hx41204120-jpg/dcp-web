"use strict";
/* ---------- 1.69.0 (mục 8): ADMIN & BẢO MẬT ----------
   Chưa đặt mật khẩu Admin → app chạy như cũ (không hỏi gì). Đã đặt → các thao tác quan trọng (xoá điểm, sửa toạ độ, làm trắng,
   xoá file Drive) hỏi MÃ ADMIN 6 ký tự (chữ + số), mỗi mã dùng đúng 1 lần cho 1 thao tác; Admin tạo mã bằng mật khẩu.
   Chỉ lưu dấu băm (SHA-256 lặp + muối) trong máy: ts16_admin. Nhập sai 5 lần → khoá 5 phút. */
const ADM = Object.assign({salt: "", pass: "", codes: [], bad: 0, until: 0, log: []}, (()=>{ try{ return JSON.parse(localStorage.getItem("ts16_admin") || "{}"); }catch(e){ return {}; } })());
const ADM_AB = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";        // bỏ I L O 0 1 cho khỏi đọc nhầm
function admSave(){ try{ localStorage.setItem("ts16_admin", JSON.stringify(ADM)); }catch(e){} }
function admOn(){ return !!ADM.pass; }
function admHash(t){ let s = ADM.salt + "|" + t; for(let i = 0; i < 300; i++) s = [...licSha256(licU8(s))].map(x=>x.toString(16).padStart(2, "0")).join(""); return s; }
function admRand(n){ let s = ""; while(s.length < n){ const b = crypto.getRandomValues(new Uint8Array(16)); for(const v of b) if(v < ADM_AB.length*8 && s.length < n) s += ADM_AB[v % ADM_AB.length]; } return s; }
function admLocked(){ const w = Math.ceil((ADM.until - Date.now())/60000); return w > 0 ? w : 0; }
function admFail(){ ADM.bad++; if(ADM.bad >= 5){ ADM.bad = 0; ADM.until = Date.now() + 5*60000; } admSave(); toast(admLocked() ? "Sai 5 lần – khoá 5 phút" : `Sai mã (còn ${5 - ADM.bad} lần)`, 2500); }
function admNote(t){ ADM.log.unshift({t: Date.now(), s: t}); ADM.log.length = Math.min(ADM.log.length, 50); admSave(); }
// chạy fn() nếu được phép: chưa bật Admin → chạy luôn; đã bật → hỏi mã 1 lần (hoặc mật khẩu Admin)
function adminGate(what, fn){
  if(!admOn()){ fn(); return; }
  const w = admLocked(); if(w){ toast(`Đang khoá do nhập sai nhiều lần – thử lại sau ${w} phút`, 3000); return; }
  ctrDlg("Cần quyền Admin", `<div class="plset"><div class="plinf">${esc(what)}</div><label>Mã Admin (6 ký tự, dùng 1 lần)<input id="admC" type="text" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false"></label></div>`, ()=>{
    const v = $("admC").value.trim(), h = admHash("C" + v.toUpperCase()), k = v.length === 6 ? ADM.codes.findIndex(c=>c.h === h) : -1;
    if(k >= 0){ ADM.codes.splice(k, 1); ADM.bad = 0; admNote(what); fn(); toast("Mã đúng – mã này đã hết hiệu lực", 2000); }
    else if(v && admHash("P" + v) === ADM.pass){ ADM.bad = 0; admNote(what + " (mật khẩu Admin)"); fn(); }
    else admFail();
  }, "Xác nhận");
}
function admPassOk(v){ return !!v && admHash("P" + v) === ADM.pass; }
function admPage(){
  if(!admOn()){
    ctrDlg("Admin & bảo mật", `<div class="plset"><div class="plinf">Đang TẮT. Đặt mật khẩu Admin để bảo vệ: xoá điểm, sửa toạ độ, làm trắng màn đo, xoá file Google Drive. Người đo cần mã 6 ký tự do Admin cấp, mỗi mã dùng 1 lần.</div>
      <label>Mật khẩu Admin (ít nhất 6 ký tự)<input id="admP1" type="password" autocomplete="new-password"></label><label>Nhập lại<input id="admP2" type="password" autocomplete="new-password"></label>
      <div class="plinf"><b class="bad">Quên mật khẩu thì không lấy lại được</b> – ghi lại ở nơi an toàn.</div></div>`, ()=>{
        const a = $("admP1").value, b = $("admP2").value; if(a.length < 6){ toast("Mật khẩu cần ít nhất 6 ký tự"); return; } if(a !== b){ toast("Hai lần nhập không giống nhau"); return; }
        ADM.salt = admRand(16); ADM.pass = admHash("P" + a); ADM.codes = []; ADM.bad = 0; ADM.until = 0; admSave(); toast("Đã bật Admin", 2000); admPanel(); }, "Bật Admin");
    return; }
  const w = admLocked(); if(w){ toast(`Đang khoá – thử lại sau ${w} phút`, 3000); return; }
  ctrDlg("Admin & bảo mật", `<div class="plset"><label>Mật khẩu Admin<input id="admP" type="password" autocomplete="off"></label></div>`, ()=>{ if(admPassOk($("admP").value)){ ADM.bad = 0; admSave(); admPanel(); } else admFail(); }, "Mở");
}
function admPanel(fresh){
  const t = d=>new Date(d).toLocaleString("vi-VN", {day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"});
  ctrDlg("Admin & bảo mật", `<div class="plset"><div>Bảo vệ: <b class="ok">ĐANG BẬT</b> · còn <b>${ADM.codes.length}</b> mã chưa dùng</div>
    ${fresh ? `<div class="admcodes">${fresh.map(c=>`<code>${c}</code>`).join("")}</div><div class="plinf"><b>Chép lại ngay</b> – mã chỉ hiện 1 lần này. Mỗi mã cho phép 1 thao tác.</div>` : ""}
    <div class="plbt"><button type="button" id="admNew">Tạo 1 mã</button><button type="button" id="admNew5">Tạo 5 mã</button><button type="button" id="admClr">Huỷ các mã chưa dùng</button><button type="button" id="admOff" class="bad">Tắt Admin</button></div>
    ${ADM.log.length ? `<div class="plinf"><b>Đã dùng gần đây:</b><br>${ADM.log.slice(0, 8).map(l=>t(l.t) + " · " + esc(l.s)).join("<br>")}</div>` : ""}</div>`, ()=>{}, "Đóng");
  const mk = n=>{ const L = Array.from({length: n}, ()=>admRand(6)); L.forEach(c=>ADM.codes.push({h: admHash("C" + c), t: Date.now()})); ADM.codes = ADM.codes.slice(-50); admSave(); admPanel(L); };
  $("admNew").onclick = ()=>mk(1); $("admNew5").onclick = ()=>mk(5);
  $("admClr").onclick = ()=>{ ADM.codes = []; admSave(); admPanel(); };
  $("admOff").onclick = ()=>{ ADM.pass = ""; ADM.codes = []; admSave(); $("ctrDlg").hidden = true; toast("Đã tắt Admin – app không hỏi mã nữa", 2200); };
}
