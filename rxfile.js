/* ---------- Nhận file từ máy toàn đạc (1.55.0) ----------
   Máy toàn đạc xuất dữ liệu job qua Bluetooth / cáp (Export → Interface, định dạng GSI) → app GHI THÀNH FILE, không vẽ điểm.
   Xuất 4 lần = 4 file lưu trong máy tính bảng; sau đó gọi từng file lên (Nhập dữ liệu) để xử lý số liệu.
   File lưu trong bộ nhớ app (ts16_rxf), lưu ra thư mục / chia sẻ được. */
const RXF = {on: false, name: "", lines: [], t: 0, timer: null};
function rxfList(){ try{ return JSON.parse(localStorage.getItem("ts16_rxf") || "[]"); }catch(e){ return []; } }
function rxfPut(L){ try{ localStorage.setItem("ts16_rxf", JSON.stringify(L)); return true; }catch(e){ alertBox("Bộ nhớ app đầy – xoá bớt file đã nhận (hoặc lưu ra thư mục rồi xoá)."); return false; } }
function rxfNextName(){ const d = new Date(), z = n=>String(n).padStart(2, "0"), base = `Job_${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}`, L = rxfList(); let k = 1; while(L.some(f=>f.name === `${base}_${k}.gsi`)) k++; return `${base}_${k}.gsi`; }
// gọi từ handleLine: đang nhận file → giữ dòng, không vẽ điểm
function rxfLine(line){
  if(!RXF.on) return false; const t = line.replace(/\r?\n$/, ""); if(!t.trim()) return true;
  RXF.lines.push(t); RXF.t = Date.now(); rxfBar();
  clearTimeout(RXF.timer); RXF.timer = setTimeout(()=>{ if(RXF.on && RXF.lines.length && Date.now() - RXF.t >= 3900) rxfSave(true); }, 4000);   // máy ngừng gửi 4 giây → tự lưu
  return true;
}
function rxfStart(){
  if(typeof closeMenu === "function") try{ closeMenu(); }catch(e){}
  const L = rxfList();
  ctrDlg("Nhận file từ máy toàn đạc", `<div class="plset"><div class="plrow"><label>Tên file<input id="rxN" type="text" maxlength="60" value="${esc(rxfNextName())}"></label></div>
    <div class="plinf" style="font-size:15px">1. Kết nối máy toàn đạc với app (Bluetooth / cáp) như khi đo.<br>2. Bấm <b>Bắt đầu nhận</b>.<br>3. Trên máy: <b>Xuất dữ liệu (Export) → tới Interface / Bluetooth</b>, chọn job, định dạng <b>GSI</b>, bấm gửi.<br>4. Máy gửi xong 4 giây app tự lưu file. Bấm <b>Nhận file tiếp</b> cho job sau.<br>Trong lúc nhận, dữ liệu KHÔNG vẽ thành điểm đo.</div>
    ${L.length ? `<div class="plinf">Đã có ${L.length} file trong máy: ${L.slice(-4).map(f=>esc(f.name)).join(", ")}${L.length > 4 ? "…" : ""}</div>` : ""}</div>`,
    ()=>{ RXF.name = ($("rxN").value.trim() || rxfNextName()).replace(/[\\/:*?"<>|]/g, ""); if(!/\.\w{2,4}$/.test(RXF.name)) RXF.name += ".gsi";
      if(typeof safeFileName === "function") RXF.name = safeFileName(RXF.name) || rxfNextName();
      RXF.lines = []; RXF.on = true; rxfBar(); toast(`Đang chờ máy gửi ${RXF.name}…`, 3000); }, "Bắt đầu nhận");
}
function rxfSave(auto){
  clearTimeout(RXF.timer); if(!RXF.on) return;
  const n = RXF.lines.length; RXF.on = false;
  if(!n){ rxfBar(); toast("Chưa nhận được dòng nào – đã huỷ", 2000); return; }
  const L = rxfList().filter(f=>f.name !== RXF.name); L.push({name: RXF.name, t: Date.now(), n, text: RXF.lines.join("\r\n") + "\r\n"});
  if(rxfPut(L)){ log(`Đã lưu file ${RXF.name}: ${n} dòng (nhận từ máy)`); RXF.done = {name: RXF.name, n}; }
  RXF.lines = []; rxfBar();
}
function rxfCancel(){ clearTimeout(RXF.timer); RXF.on = false; RXF.lines = []; RXF.done = null; rxfBar(); }
function rxfBar(){
  let B = $("rxfBar");
  if(!RXF.on && !RXF.done){ if(B) B.hidden = true; return; }
  if(!B){ B = document.createElement("div"); B.id = "rxfBar"; B.className = "flbar ctrbar ppbar"; document.body.appendChild(B); }
  B.innerHTML = RXF.on ? `<b>Đang nhận ${esc(RXF.name)}</b><span>${RXF.lines.length} dòng${RXF.lines.length ? " – máy ngừng gửi 4 giây sẽ tự lưu" : " – chờ máy gửi…"}</span><button type="button" id="rxSave" class="pri">Lưu ngay</button><button type="button" id="rxX">Huỷ</button>`
    : `<b>Đã lưu ${esc(RXF.done.name)}</b><span>${RXF.done.n} dòng · ${rxfList().length} file trong máy</span><button type="button" id="rxNext" class="pri">Nhận file tiếp</button><button type="button" id="rxOpen">Mở danh sách</button><button type="button" id="rxX">Xong</button>`;
  B.hidden = false;
  if($("rxSave")) $("rxSave").onclick = ()=>rxfSave(false);
  if($("rxNext")) $("rxNext").onclick = ()=>{ RXF.done = null; rxfBar(); rxfStart(); };
  if($("rxOpen")) $("rxOpen").onclick = ()=>{ RXF.done = null; rxfBar(); rxfPage(); };
  $("rxX").onclick = ()=>RXF.on ? rxfCancel() : (RXF.done = null, rxfBar());
}
// danh sách file đã nhận: Mở (vào Nhập dữ liệu để xử lý) · Lưu ra thư mục / chia sẻ · Xoá
function rxfPage(){
  if(typeof closeMenu === "function") try{ closeMenu(); }catch(e){}
  const L = rxfList().slice().reverse(), dt = t=>{ const d = new Date(t), z = n=>String(n).padStart(2, "0"); return `${z(d.getDate())}/${z(d.getMonth() + 1)} ${z(d.getHours())}:${z(d.getMinutes())}`; };
  const rows = L.map(f=>`<tr><td class="l"><b>${esc(f.name)}</b><br><small>${dt(f.t)} · ${f.n} dòng</small></td><td><button type="button" class="pri" data-rxo="${esc(f.name)}">Mở</button></td><td><button type="button" data-rxr="${esc(f.name)}" aria-label="Đổi tên ${esc(f.name)}">✎</button></td><td><button type="button" data-rxs="${esc(f.name)}">Lưu ra</button></td><td><button type="button" class="bad" data-rxd="${esc(f.name)}" aria-label="Xoá ${esc(f.name)}">✕</button></td></tr>`).join("");
  ctrDlg("File đã nhận từ máy", `<div class="plset"><div class="plbt"><button type="button" id="rxNew" class="pri">＋ Nhận file mới</button></div>
    ${L.length ? `<table class="plt rxt"><tbody>${rows}</tbody></table>` : `<p class="plinf">Chưa có file nào. Bấm <b>Nhận file mới</b>, rồi xuất dữ liệu từ máy toàn đạc qua Bluetooth / cáp.</p>`}
    <div class="plinf">Mở = đưa file vào <b>Nhập dữ liệu</b> (xem trước, chọn tỉ lệ / đơn vị, rồi nạp). Muốn gộp nhiều file: Mở lần lượt từng file và nạp.</div></div>`, ()=>{}, "Đóng");
  $("rxNew").onclick = ()=>{ $("ctrDlg").hidden = true; rxfStart(); };
  document.querySelectorAll("[data-rxo]").forEach(b=>b.onclick = ()=>{ const f = rxfList().find(x=>x.name === b.dataset.rxo); if(!f) return; $("ctrDlg").hidden = true;
    if(typeof gsiReadFiles === "function") gsiReadFiles([new File([f.text], f.name, {type: "text/plain"})]); });
  document.querySelectorAll("[data-rxs]").forEach(b=>b.onclick = async ()=>{ const f = rxfList().find(x=>x.name === b.dataset.rxs); if(!f) return;
    if(bridge && bridge.saveFile){ const r = await bridge.saveFile(f.text, f.name, [{name: "GSI", extensions: ["gsi", "txt"]}]); if(r) log("Đã lưu " + r); }
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([f.text], {type: "text/plain"})); a.download = f.name; a.click(); } });
  // đổi tên (dữ liệu GSI xuất qua Bluetooth không kèm tên job của máy → đặt tên tay sau khi nhận)
  document.querySelectorAll("[data-rxr]").forEach(b=>b.onclick = ()=>{ const old = b.dataset.rxr; let nm = prompt("Tên file mới:", old.replace(/\.gsi$/i, "")); if(!nm) return;
    nm = (typeof safeFileName === "function" ? safeFileName(nm) : nm.replace(/[\\/:*?"<>|]/g, "")) || old; if(!/\.\w{2,4}$/.test(nm)) nm += ".gsi";
    const L = rxfList(); if(L.some(x=>x.name === nm && x.name !== old)){ alertBox("Đã có file tên " + nm); return; } const f = L.find(x=>x.name === old); if(f){ f.name = nm; rxfPut(L); } rxfPage(); });
  document.querySelectorAll("[data-rxd]").forEach(b=>b.onclick = ()=>{ const n = b.dataset.rxd; if(!confirm(`Xoá file ${n} khỏi app? (không khôi phục được)`)) return; rxfPut(rxfList().filter(x=>x.name !== n)); rxfPage(); });
}
