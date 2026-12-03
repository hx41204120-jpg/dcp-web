/* ---------- Nội suy tâm ống (PipeAxis Pro tích hợp – đợt 1) ----------
   Chọn chế độ › Nội suy tâm ống: mở màn hình PipeAxis (pipe/index.html) toàn màn hình trong DCP.
   DCP lo kết nối máy và nút ĐO (GSI / GeoCOM); điểm đo không vào danh sách điểm khung mà vào mặt cắt đang đo
   (tên 1A.1, 1A.2…). Điểm ống lưu trong máy (localStorage ts16_pipe) và trong job; PipeAxis tính tâm, ovality, trục, báo cáo. */
const PIPE = { on: false, sec: "1", list: [], ready: false, frame: null };
try{ const o = JSON.parse(localStorage.getItem("ts16_pipe") || "{}"); if(Array.isArray(o.list)) PIPE.list = o.list; if(o.sec) PIPE.sec = o.sec; }catch(e){}
function pipeSave(){ try{ localStorage.setItem("ts16_pipe", JSON.stringify({sec: PIPE.sec, list: PIPE.list})); }catch(e){} }
function pipeW(){ try{ return PIPE.frame && PIPE.frame.contentWindow && PIPE.frame.contentWindow.DCP ? PIPE.frame.contentWindow.DCP : null; }catch(e){ return null; } }

// lưu file từ PipeAxis (PDF, Excel, CSV, GSI, PNG) qua cầu nối của DCP
window.pipeDesktop = {
  save: async (filename, data)=>{
    let u8;
    if(typeof data === "string") u8 = new TextEncoder().encode(data);
    else if(data && ArrayBuffer.isView(data)) u8 = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    else if(data && typeof data.byteLength === "number") u8 = new Uint8Array(data);          // ArrayBuffer từ khung PipeAxis (khác realm nên không dùng instanceof)
    else u8 = new Uint8Array(0);
    let s = ""; for(let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
    if(!bridge || !bridge.saveFile){ const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([u8])); a.download = filename; a.click(); return {canceled: false}; }
    const r = await bridge.saveFile(s, filename);
    return {canceled: r === null || r === false};
  },
  onSerialList(){}, serialPick(){}
};

function pipeOpen(){
  if(typeof homeClose === "function") try{ homeClose(); }catch(e){}
  if(typeof lpClose === "function") try{ lpClose(); }catch(e){}
  if(typeof CTR !== "undefined" && CTR.on) ctrStop();
  let V = $("pipeView");
  if(!V){
    V = document.createElement("div"); V.id = "pipeView"; V.className = "pipev"; V.setAttribute("role", "dialog"); V.setAttribute("aria-label", "Nội suy tâm ống");
    V.innerHTML = `<div class="pvh"><button type="button" id="pipeBack" aria-label="Thoát chế độ ống">‹ Thoát</button><b>Nội suy tâm ống</b><span id="pipeConn" class="pipeconn"></span></div>
      <iframe id="pipeFrame" title="Nội suy tâm ống – kết quả" src="pipe/index.html"></iframe>
      <div class="pipebar">
        <button type="button" class="pfld" id="pipeSecBtn" title="Chạm để đổi mặt cắt đang đo">Mặt cắt <b id="pipeSec"></b> ✎</button>
        <span class="pinfo" id="pipeInfo"></span>
        <button type="button" id="pipeNew">Mặt cắt mới</button><button type="button" id="pipeUndo">Hoàn tác</button><button type="button" id="pipeSimB" title="Giả lập bắn 1 vòng 8 điểm cho mặt cắt đang đo (thử khi chưa có máy)">Giả lập</button>
        <button type="button" id="pipeMore" aria-label="Thêm">⋯</button>
        <button type="button" class="pmeas" id="pipeMeas">ĐO</button>
      </div>`;
    document.body.appendChild(V);
    PIPE.frame = $("pipeFrame");
    PIPE.frame.addEventListener("load", ()=>{ PIPE.ready = true; const w = pipeW(); if(w) w.reset(PIPE.list, "Đo trực tiếp – DCP"); pipeUi(); });
    $("pipeBack").onclick = pipeClose; $("pipeSimB").onclick = ()=>pipeSim();
    $("pipeMeas").onclick = ()=>{ if(!bridge || state !== "on"){ toast("Chưa kết nối máy – vào menu ☰ › Thiết bị để kết nối (hoặc bấm Giả lập để thử)", 3500); return; } measure(); };
    $("pipeNew").onclick = ()=>{ const m = PIPE.sec.match(/^(.*?)(\d+)([A-Za-z]*)$/); PIPE.sec = m ? m[1] + (+m[2] + 1) + m[3] : PIPE.sec + "2"; pipeSave(); pipeUi(); toast("Mặt cắt " + PIPE.sec, 1500); };
    $("pipeUndo").onclick = ()=>{ const l = PIPE.list.pop(); if(!l){ toast("Chưa có điểm ống nào", 1500); return; } pipeSave(); const w = pipeW(); if(w) w.undo(); toast("Đã hoàn tác " + l.name, 1800); pipeUi(); };
    $("pipeSecBtn").onclick = ()=>{ if(typeof pvTxEdit === "function") pvTxEdit("pipeSec", PIPE.sec, v=>{ v = String(v || "").trim().replace(/[\s.]/g, ""); if(v){ PIPE.sec = v; pipeSave(); pipeUi(); } }); };
    $("pipeMore").onclick = ()=>mpick({title: "Nội suy tâm ống", items: [
      {val: "gsi", label: "Lưu file GSI điểm ống", sub: `${PIPE.list.length} điểm`},
      {val: "clr", label: "Xoá toàn bộ điểm ống", sub: "bắt đầu đoạn ống mới"}],
      onPick: v=>{
        if(v === "gsi"){ const w = pipeW(); if(w) pipeDesktop.save(`ong_${new Date().toISOString().slice(0,10)}.GSI`, w.gsi()); }
        else if(v === "sim") pipeSim();
        else if(v === "clr"){ if(!PIPE.list.length) return; mpick({title: `Xoá ${PIPE.list.length} điểm ống?`, items: [{val: "y", label: "Xoá hết"}, {val: "", label: "Huỷ"}], onPick: y=>{ if(y !== "y") return; PIPE.list = []; PIPE.sec = "1"; pipeSave(); const w = pipeW(); if(w) w.reset([], "Đo trực tiếp – DCP"); pipeUi(); }}); }
      }});
  }
  V.hidden = false; PIPE.on = true; document.body.classList.add("pipe-on"); pipeUi();
}
function pipeClose(){ const V = $("pipeView"); if(V) V.hidden = true; PIPE.on = false; document.body.classList.remove("pipe-on"); try{ draw(); }catch(e){} }
function pipeUi(){
  if(!$("pipeView")) return;
  $("pipeSec").textContent = PIPE.sec;
  const n = PIPE.list.filter(o=>o.sec === PIPE.sec).length, w = pipeW(), s = w && w.summary ? w.summary(PIPE.sec) : null;
  $("pipeInfo").innerHTML = `điểm tiếp <b>${esc(PIPE.sec)}.${n + 1}</b> · ${n} điểm${n < 6 ? ` <span class="pw">(cần ≥ 6)</span>` : ""}${s ? ` · Ø ${s.d.toFixed(1)} · ov ${s.ov.toFixed(2)}%` : ""}`;
  const c = $("pipeConn"); if(c){ const on = bridge && state === "on"; c.textContent = on ? "● đã kết nối" : "● chưa kết nối"; c.className = "pipeconn" + (on ? " on" : ""); }
}
// điểm đo mới khi đang ở chế độ ống (gọi từ handleLine): vào mặt cắt đang đo, không vào danh sách điểm khung
function pipeAdd(p){
  const n = PIPE.list.filter(o=>o.sec === PIPE.sec).length + 1, o = {sec: PIPE.sec, name: PIPE.sec + "." + n, p: [p.E, p.N, p.H == null ? 0 : p.H], t: Date.now()};
  PIPE.list.push(o); pipeSave();
  const w = pipeW(); if(w) w.add(o);
  log(`  Ống: ${o.name}  E ${p.E.toFixed(4)}  N ${p.N.toFixed(4)}  Z ${(p.H || 0).toFixed(4)}`);
  if(typeof measSt === "function") measSt(`Đã lưu ${o.name}`, "ok", 2500);
  if(typeof beep === "function") try{ beep("rec"); }catch(e){}
  pipeUi();
}
// giả lập: 1 vòng 8 điểm quanh tâm đi dần dọc trục (để thử khi chưa có máy)
function pipeSim(){
  const k = new Set(PIPE.list.map(o=>o.sec)).size, R = 0.6 + (Math.random() - 0.5)*0.004, ch = k * 2.2, az = 0.3;
  const cx = 1000 + ch*Math.cos(az), cy = 2000 + ch*Math.sin(az), cz = 10 + ch*0.003 + (Math.random() - 0.5)*0.004;
  for(let i = 0; i < 8; i++){ const t = i/8*Math.PI*2, u = R*Math.cos(t), v = R*Math.sin(t);
    pipeAdd({E: cx - u*Math.sin(az) + (Math.random() - 0.5)*0.002, N: cy + u*Math.cos(az) + (Math.random() - 0.5)*0.002, H: cz + v}); }
  $("pipeNew").click();
}
