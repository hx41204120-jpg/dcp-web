"use strict";
/* =====================================================================
   Dữ liệu ảnh hiện trường
   - Chụp bằng camera máy tính bảng / chọn ảnh / kéo-thả ảnh vào cửa sổ
   - Mỗi ảnh: ghi chú, gắn với điểm đo (tuỳ chọn), đánh dấu "đưa vào báo cáo"
   - Ảnh thu nhỏ còn cạnh dài ≤ 1600 px (JPEG) và lưu trong IndexedDB; sao lưu / mở lại cùng job
   - Dấu máy ảnh tại điểm có ảnh trên mặt bằng, chạm vào để xem
   ===================================================================== */
let PHOTOS = [];
const PDB = {db:null};
function pdbOpen(){
  if(PDB.db) return Promise.resolve(PDB.db);
  return new Promise((res, rej)=>{
    let rq; try{ rq = indexedDB.open("ts09_photos", 1); }catch(e){ rej(e); return; }
    rq.onupgradeneeded = ()=>{ rq.result.createObjectStore("p", {keyPath:"id"}); };
    rq.onsuccess = ()=>{ const d = rq.result; d.onclose = ()=>{ PDB.db = null; }; d.onversionchange = ()=>{ try{ d.close(); }catch(e){} PDB.db = null; }; PDB.db = d; res(d); };   // 1.62.10: trình duyệt đóng kết nối → lần sau mở lại
    rq.onerror = ()=>rej(rq.error);
  });
}
async function pdbAll(){ const db = await pdbOpen(); return new Promise((res, rej)=>{ const q = db.transaction("p").objectStore("p").getAll(); q.onsuccess = ()=>res(q.result || []); q.onerror = ()=>rej(q.error); }); }
async function pdbPut(rec){ const db = await pdbOpen(); return new Promise((res, rej)=>{ const t = db.transaction("p", "readwrite"); t.objectStore("p").put(rec); t.oncomplete = ()=>res(); t.onerror = ()=>rej(t.error); }); }
async function pdbDel(id){ const db = await pdbOpen(); return new Promise((res, rej)=>{ const t = db.transaction("p", "readwrite"); t.objectStore("p").delete(id); t.oncomplete = ()=>res(); t.onerror = ()=>rej(t.error); }); }
async function pdbClear(){ const db = await pdbOpen(); return new Promise((res, rej)=>{ const t = db.transaction("p", "readwrite"); t.objectStore("p").clear(); t.oncomplete = ()=>res(); t.onerror = ()=>rej(t.error); }); }

async function photoLoad(){
  try{ PHOTOS = (await pdbAll()).sort((a,b)=>a.t - b.t); }catch(e){ PHOTOS = []; }
  if(typeof draw === "function") draw();
}
/* thu nhỏ ảnh → dataURL JPEG */
function photoShrink(src, max){
  max = max || 1600;
  return new Promise((res, rej)=>{
    const im = new Image();
    im.onload = ()=>{
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
      const w = Math.round(im.naturalWidth*k), h = Math.round(im.naturalHeight*k);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(im, 0, 0, w, h);
      res({data:c.toDataURL("image/jpeg", 0.82), w, h});
    };
    im.onerror = ()=>rej(new Error("Không đọc được ảnh"));
    im.src = src;
  });
}
function lastPid(){ return pts.length ? pts[pts.length-1].id : ""; }
async function photoAddData(src, name, pid){
  const s = await photoShrink(src);
  const rec = {id:"ph" + Date.now().toString(36) + Math.random().toString(36).slice(2,6), t:Date.now(), name:name || "", note:"", pid:pid ?? "", rep:true, data:s.data, w:s.w, h:s.h};
  await pdbPut(rec); PHOTOS.push(rec);
  return rec;
}
async function photoAddFiles(files, pid){
  const list = [...files].filter(f=>/^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif|heic)$/i.test(f.name));
  if(!list.length) return 0;
  let n = 0;
  for(const f of list){
    const url = URL.createObjectURL(f);
    try{ await photoAddData(url, f.name, pid); n++; }catch(e){ log(`Không đọc được ảnh ${f.name}: ${e.message}`); }
    URL.revokeObjectURL(url);
  }
  log(`Đã thêm ${n} ảnh hiện trường` + (pid ? ` (gắn điểm ${pid})` : ""));
  toast(`Đã thêm ${n} ảnh`); draw();
  if(!$("fpan").hidden && $("phGrid")) photoRenderGrid();
  return n;
}

/* ---------- Camera ---------- */
const CAM = {stream:null};
async function photoCamera(){
  const box = $("phCam");
  try{
    CAM.stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}, width:{ideal:1920}, height:{ideal:1080}}, audio:false});
  }catch(e){
    toast("Không mở được camera – chọn ảnh từ máy"); $("phFile").click(); return;
  }
  box.hidden = false;
  const v = $("phVideo"); v.srcObject = CAM.stream; try{ await v.play(); }catch(e){}
}
function photoCamStop(){ if(CAM.stream){ CAM.stream.getTracks().forEach(t=>t.stop()); CAM.stream = null; } if($("phCam")) $("phCam").hidden = true; }
async function photoSnap(){
  const v = $("phVideo"); if(!v || !v.videoWidth) return;
  const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext("2d").drawImage(v, 0, 0);
  const pid = $("phPid") ? $("phPid").value : lastPid();
  await photoAddData(c.toDataURL("image/jpeg", 0.9), "Ảnh chụp " + new Date().toLocaleString("vi-VN"), pid);
  if(typeof beep === "function") try{ beep("ok"); }catch(e){}
  toast("Đã chụp" + (pid ? " – gắn điểm " + pid : "")); photoRenderGrid(); draw();
}

/* ---------- Bảng Dữ liệu ảnh ---------- */
function photoPanel(filterPid){
  const opts = sel=>`<option value="">— không gắn điểm —</option>` + pts.map(p=>`<option value="${esc(p.id)}"${p.id === sel ? " selected" : ""}>${esc(p.id)}</option>`).join("");
  const top = `<div class="phw">
    <div class="phbar">
      <button id="phShot" class="primary">📷 Chụp ảnh</button><button id="phPick">Chọn ảnh…</button>
      <label>Gắn vào điểm <select id="phPid">${opts(filterPid ?? lastPid())}</select></label>
      <label class="chk"><input type="checkbox" id="phOnly"${filterPid ? " checked" : ""}> Chỉ ảnh của điểm này</label>
      <label>Bố cục báo cáo <select id="phLay">${PH_LAY.map(([v, l])=>`<option value="${v}"${(REP.phLay || "2x3") === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <input type="file" id="phFile" accept="image/*" multiple hidden>
      <span class="mut" id="phCnt"></span>
    </div>
    <div id="phCam" class="phcam" hidden><video id="phVideo" playsinline muted></video><div><button id="phSnap" class="primary">Chụp</button><button id="phCamX">Đóng camera</button></div></div>
    <div id="phGrid" class="phgrid"></div>
    <p class="fpnote">Có thể kéo-thả ảnh vào cửa sổ app. Ảnh được lưu cùng job và đưa vào báo cáo PDF khi đánh dấu "Báo cáo".</p>
  </div>`;
  if(typeof homeClose === "function") homeClose();
  fpanOpen("Dữ liệu ảnh", "photo", [], {cls:"photo", top, onClose:photoCamStop});
  $("phShot").onclick = photoCamera; $("phPick").onclick = ()=>$("phFile").click();
  $("phFile").onchange = e=>photoAddFiles(e.target.files, $("phPid").value);
  $("phSnap").onclick = photoSnap; $("phCamX").onclick = photoCamStop;
  $("phPid").onchange = ()=>{ if($("phOnly").checked) photoRenderGrid(); };
  $("phOnly").onchange = photoRenderGrid;
  $("phLay").onchange = ()=>{ REP.phLay = $("phLay").value; pvSaveRep(); toast("Bố cục ảnh: " + $("phLay").selectedOptions[0].textContent, 1500); };
  photoRenderGrid();
}
function photoRenderGrid(){
  const G = $("phGrid"); if(!G) return;
  const only = $("phOnly") && $("phOnly").checked, pid = $("phPid") ? $("phPid").value : "";
  const list = PHOTOS.filter(p=>!only || p.pid === pid).slice().reverse();
  $("phCnt").textContent = `${list.length}/${PHOTOS.length} ảnh · ${PHOTOS.filter(p=>p.rep).length} đưa vào báo cáo`;
  if(!list.length){ G.innerHTML = `<div class="fempty">${ICONS.photo || ""}<p>Chưa có ảnh${only && pid ? " cho điểm " + esc(pid) : ""}. Bấm <b>Chụp ảnh</b> hoặc <b>Chọn ảnh…</b></p></div>`; return; }
  const opts = sel=>`<option value="">— không gắn —</option>` + pts.map(p=>`<option value="${esc(p.id)}"${p.id === sel ? " selected" : ""}>${esc(p.id)}</option>`).join("") + (sel && !pts.some(p=>p.id === sel) ? `<option selected value="${esc(sel)}">${esc(sel)} (đã xoá)</option>` : "");
  G.innerHTML = list.map(p=>`<div class="phcard" data-id="${p.id}"><img src="${p.data}" alt="${esc(p.note || p.name)}" loading="lazy">
    <div class="phmeta"><select data-k="pid">${opts(p.pid)}</select>
      <input data-k="note" placeholder="Ghi chú…" value="${esc(p.note || "")}">
      <div class="phrow"><label class="chk"><input type="checkbox" data-k="rep"${p.rep ? " checked" : ""}> Báo cáo</label><span class="mut">${new Date(p.t).toLocaleString("vi-VN", {hour:"2-digit", minute:"2-digit", day:"2-digit", month:"2-digit"})}</span><button data-k="del" title="Xoá ảnh">🗑</button></div></div></div>`).join("");
  G.querySelectorAll(".phcard").forEach(card=>{
    const rec = PHOTOS.find(p=>p.id === card.dataset.id);
    const upd = ()=>{ pdbPut(rec); draw(); };
    card.querySelector("img").onclick = ()=>photoView(rec.id);
    card.querySelector('[data-k="pid"]').onchange = e=>{ rec.pid = e.target.value; upd(); };
    card.querySelector('[data-k="note"]').onchange = e=>{ rec.note = e.target.value; upd(); };
    card.querySelector('[data-k="rep"]').onchange = e=>{ rec.rep = e.target.checked; upd(); photoRenderCnt(); };
    card.querySelector('[data-k="del"]').onclick = async ()=>{ if(!card.dataset.armed){ card.dataset.armed = "1"; card.querySelector('[data-k="del"]').textContent = "Xoá?"; setTimeout(()=>{ delete card.dataset.armed; const b = card.querySelector('[data-k="del"]'); if(b) b.textContent = "🗑"; }, 2500); return; }
      await pdbDel(rec.id); PHOTOS = PHOTOS.filter(p=>p !== rec); photoRenderGrid(); draw(); };
  });
}
function photoRenderCnt(){ if($("phCnt")) $("phCnt").textContent = `${PHOTOS.length} ảnh · ${PHOTOS.filter(p=>p.rep).length} đưa vào báo cáo`; }
/* xem ảnh lớn */
function photoView(id, list){
  list = list || PHOTOS; let i = Math.max(0, list.findIndex(p=>p.id === id));
  let v = $("phView");
  if(!v){ v = document.createElement("div"); v.id = "phView"; document.body.appendChild(v); }
  const show = ()=>{ const p = list[i]; if(!p){ v.hidden = true; return; }
    const pt = pts.find(q=>q.id === p.pid), dv = pt ? deviation(pt) : null;
    v.innerHTML = `<div class="pvbox"><img src="${p.data}" alt=""><div class="pvcap"><b>${p.pid ? "Điểm " + esc(p.pid) : "Ảnh hiện trường"}</b>${dv ? ` · ${!/x/.test(dv.na||"") ? "ΔX " + mm(dv.dx) + " " : ""}${!/y/.test(dv.na||"") ? "ΔY " + mm(dv.dy) + " " : ""}${dv.dh != null ? "ΔZ " + mm(dv.dh) : ""} mm · <span class="${dv.ok ? "okc" : "badc"}">${dv.ok ? "Đạt" : "Vượt"}</span>` : ""}${p.note ? ` · ${esc(p.note)}` : ""}<span class="mut"> · ${i+1}/${list.length}</span></div>
      <button class="pvx" aria-label="Đóng">×</button>${list.length > 1 ? `<button class="pvp" aria-label="Ảnh trước">‹</button><button class="pvn" aria-label="Ảnh sau">›</button>` : ""}</div>`;
    v.hidden = false;
    v.querySelector(".pvx").onclick = ()=>{ v.hidden = true; };
    if(v.querySelector(".pvp")){ v.querySelector(".pvp").onclick = e=>{ e.stopPropagation(); i = (i - 1 + list.length) % list.length; show(); }; v.querySelector(".pvn").onclick = e=>{ e.stopPropagation(); i = (i + 1) % list.length; show(); }; }
  };
  v.onclick = e=>{ if(e.target === v) v.hidden = true; };
  show();
}
document.addEventListener("keydown", e=>{ const v = $("phView"); if(v && !v.hidden && e.key === "Escape"){ v.hidden = true; e.stopPropagation(); } }, true);

/* ---------- Dấu ảnh trên mặt bằng ---------- */
function photoDrawMarks(){
  PHOTO_HITS.length = 0;
  if(typeof featOn === "function" && !featOn("photoMarks")) return;
  if(!PHOTOS.length) return;
  const byPid = new Map(); PHOTOS.forEach(p=>{ if(p.pid) byPid.set(p.pid, (byPid.get(p.pid) || 0) + 1); });
  byPid.forEach((n, pid)=>{
    const pt = pts.find(q=>q.id === pid); if(!pt) return;
    const q = disp(pt), [x, y] = toPx(q.x, q.y), cx = x - 18, cy = y - 18;
    ctx.save(); ctx.fillStyle = css("--panel"); ctx.strokeStyle = css("--accent"); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - 10, cy - 7, 20, 14, 3) : ctx.rect(cx - 10, cy - 7, 20, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = css("--accent"); ctx.fillRect(cx - 7, cy - 10, 6, 3);
    if(n > 1){ ctx.font = "bold 10px " + css("--sans"); ctx.fillText(String(n), cx + 11, cy - 6); }
    ctx.restore();
    PHOTO_HITS.push({x:cx, y:cy, pid});
  });
}
const PHOTO_HITS = [];
function photoHit(px, py){
  const h = PHOTO_HITS.find(o=>Math.abs(o.x - px) < 15 && Math.abs(o.y - py) < 13);
  if(!h) return false;
  const list = PHOTOS.filter(p=>p.pid === h.pid);
  if(list.length) photoView(list[0].id, list);
  return true;
}

/* ---------- Báo cáo PDF: trang ảnh hiện trường (6 ảnh / trang A3) ---------- */
function photoReportPages(head, startPage, total, sign){
  const list = photoReportList(); if(!list.length) return "";
  let s = "";
  const [R0, C0] = photoLay(), NP = R0*C0; for(let i=0; i<list.length; i+=NP){
    const cells = list.slice(i, i+NP).map(p=>{
      const pt = pts.find(q=>q.id === p.pid), dv = pt ? deviation(pt) : null;
      const dtx = dv ? `${!/x/.test(dv.na||"") ? "ΔX " + (dv.dx*1000).toFixed(1) + " " : ""}${!/y/.test(dv.na||"") ? "ΔY " + (dv.dy*1000).toFixed(1) + " " : ""}${dv.dh != null ? "ΔZ " + (dv.dh*1000).toFixed(1) : ""} mm — <b style="color:${dv.ok ? "#1d7f3f" : "#c0261e"}">${dv.ok ? "Đạt" : "Vượt"}</b>` : "";
      return `<figure class="phf"><div class="phi"><img src="${p.data}"></div><figcaption><b>${p.pid ? "Điểm " + esc(p.pid) : "Ảnh hiện trường"}</b>${dtx ? " · " + dtx : ""}${p.note ? `<br>${esc(p.note)}` : ""}<span>${new Date(p.t).toLocaleString("vi-VN")}</span></figcaption></figure>`;
    }).join("");
    s += `<section class="page">${head(startPage + i/NP, total)}<h2>Ảnh hiện trường</h2><div class="phpage" style="grid-template-columns:repeat(${C0},minmax(0,1fr));grid-template-rows:repeat(${R0},${((231 - 5*(R0 - 1))/R0).toFixed(2)}mm)">${cells}</div></section>`;
  }
  return s;
}
// 1.69.0: bố cục ảnh (hàng × cột) – REP.phLay
const PH_LAY = [["1x1", "Full trang (1 ảnh)"], ["1x2", "1 × 2 (2 ảnh)"], ["2x2", "2 × 2 (4 ảnh)"], ["2x3", "2 × 3 (6 ảnh)"], ["3x3", "3 × 3 (9 ảnh)"], ["3x4", "3 × 4 (12 ảnh)"]];
function photoLay(){ const v = PH_LAY.some(l=>l[0] === REP.phLay) ? REP.phLay : "2x3"; return v.split("x").map(Number); }
function photoReportList(){ return (typeof featOn !== "function" || featOn("photoReport")) ? PHOTOS.filter(p=>p.rep) : []; }
function photoReportPageCount(){ return Math.ceil(photoReportList().length / (photoLay()[0]*photoLay()[1])); }
const PHOTO_REPORT_CSS = `.phpage{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,113mm);gap:5mm}.phf{margin:0;min-height:0;min-width:0;border:0.3mm solid #b7c0c9;display:flex;flex-direction:column;overflow:hidden}
.phi{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#f3f5f7}.phi img{width:100%;height:100%;object-fit:contain}
.phf figcaption{padding:1.6mm 2.5mm;font-size:8.5pt;border-top:0.2mm solid #dde3e8;line-height:1.35}.phf figcaption span{display:block;color:#6b7782;font-size:7pt}`;

/* ---------- Job ---------- */
function photoSnapshot(){ return PHOTOS.map(p=>Object.assign({}, p)); }
async function photoRestore(list){
  try{ await pdbClear(); }catch(e){}
  PHOTOS = [];
  for(const p of (list || [])){ if(p && p.data){ try{ await pdbPut(p); PHOTOS.push(p); }catch(e){} } }
  draw();
}
async function photoClearAll(){ try{ await pdbClear(); }catch(e){} PHOTOS = []; draw(); }

photoLoad();
