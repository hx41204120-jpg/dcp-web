"use strict";
/* =====================================================================
   Nạp file GSI (GSI-8 / GSI-16) xuất từ máy toàn đạc Leica.
   - Chọn 1 hay nhiều file .gsi (hoặc kéo-thả vào cửa sổ) → bảng xem trước
   - Mỗi dòng: toạ độ máy (WI 81/82/83) nếu có, không thì tính từ góc-cạnh
     (WI 21/22/31/32/33) theo trạm trong file (WI 84/85/86, 88) hoặc trạm của app
   - Chọn điểm cần nạp, cách xử lý tên trùng → nạp 1 lần (1 bước hoàn tác)
   ===================================================================== */
const GI = {recs:[], files:[], stations:[], skipped:0, lines:0, thr:3};
try{ const t = +localStorage.getItem("ts16_gsiThr"); if(t > 0) GI.thr = t; }catch(e){}

/* Điểm trùng vị trí (cách nhau ≤ GI.thr mm trên mặt bằng): trong file gom nhóm, giữ điểm bắn sau cùng;
   điểm sát điểm đã có trong app cũng được đánh dấu */
function gsiNear(){
  const t = Math.max(GI.thr, 0.1)/1000, R = GI.recs, cell = (e,n)=>Math.floor(e/t) + "," + Math.floor(n/t);
  const par = R.map((_,i)=>i), f = i=>{ while(par[i] !== i){ par[i] = par[par[i]]; i = par[i]; } return i; };
  const grid = new Map();
  R.forEach((r,i)=>{
    r.nearTo = null; r.nearD = 0; r.nearDH = 0; r.nearOld = null;
    const cx = Math.floor(r.E/t), cy = Math.floor(r.N/t);
    for(let dx=-1; dx<=1; dx++) for(let dy=-1; dy<=1; dy++){
      for(const j of grid.get((cx+dx) + "," + (cy+dy)) || []){
        if(Math.hypot(R[j].E - r.E, R[j].N - r.N) <= t){ const a = f(i), b = f(j); if(a !== b) par[Math.min(a,b)] = Math.max(a,b); }
      }
    }
    const k = cell(r.E, r.N); if(!grid.has(k)) grid.set(k, []); grid.get(k).push(i);
  });
  // gốc nhóm = chỉ số lớn nhất (điểm bắn sau cùng) do luôn gắn gốc nhỏ vào gốc lớn
  R.forEach((r,i)=>{ const k = f(i); if(k !== i){ const q = R[k]; r.nearTo = q.id; r.nearD = Math.hypot(q.E - r.E, q.N - r.N); r.nearDH = r.H != null && q.H != null ? r.H - q.H : 0; } });
  const g2 = new Map(); pts.forEach(p=>{ const k = cell(p.E, p.N); if(!g2.has(k)) g2.set(k, []); g2.get(k).push(p); });
  R.forEach(r=>{
    if(r.nearTo) return;
    const cx = Math.floor(r.E/t), cy = Math.floor(r.N/t); let best = null, bd = Infinity;
    for(let dx=-1; dx<=1; dx++) for(let dy=-1; dy<=1; dy++) for(const p of g2.get((cx+dx) + "," + (cy+dy)) || []){ const d = Math.hypot(p.E - r.E, p.N - r.N); if(d <= t && d < bd){ bd = d; best = p; } }
    if(best){ r.nearOld = best.id; r.nearD = bd; r.nearDH = r.H != null && best.H != null ? r.H - best.H : 0; }
  });
}
function gsiNearApply(){ GI.recs.forEach(r=>{ if(r.nearTo || r.nearOld) r.on = false; }); }
function gsiNote(r){
  const mm = v=>(v*1000).toFixed(1);
  const dh = r.nearDH ? ` · ΔH ${(r.nearDH*1000).toFixed(0)}` : "";
  if(r.nearTo) return `<span class="near">≈ ${esc(r.nearTo)} (${mm(r.nearD)} mm${dh})</span>`;
  if(r.nearOld) return `<span class="near">≈ điểm đã có ${esc(r.nearOld)} (${mm(r.nearD)} mm${dh})</span>`;
  return "";
}

function gsiImportOpen(){ const f = $("gsiFile"); f.value = ""; f.click(); }
/* 1.71.0: Android / iPad không biết đuôi .gsi, .dat, .dwg (hiện là "Tệp BIN") → lọc theo đuôi thì file bị mờ, không chọn được.
   Trên các máy đó bỏ lọc ở mọi ô chọn file lọc theo đuôi: hiện hết file, chọn xong app mới kiểm tra. Windows giữ lọc như cũ. */
const FILE_ANY = /Android/i.test(navigator.userAgent) ? "*/*" : /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? "" : null;
if(FILE_ANY != null) document.addEventListener("click", e=>{ const i = e.target; if(i && i.type === "file" && /^\s*\./.test(i.accept || "")) i.accept = FILE_ANY; }, true);

function gsiReadFiles(files){
  files = [...files];
  if(!files.length) return;
  const bad = files.filter(f=>/\.(pdf|docx?|dxf|dwg|jpe?g|png|webp|gif|mp4|zip|rar|apk|json)$/i.test(f.name)); if(bad.length){ alertBox(`Không phải file toạ độ: ${bad.map(f=>f.name).join(", ")}.\nChọn file .gsi, .csv, .txt, .dat hoặc .xlsx.`); files = files.filter(f=>!bad.includes(f)); if(!files.length) return; }
  const old = files.filter(f=>/\.xls$/i.test(f.name)); if(old.length){ alertBox(`File Excel cũ (.xls) chưa đọc được: ${old.map(f=>f.name).join(", ")}.\nMở trong Excel rồi lưu lại dạng .xlsx hoặc .csv.`); files = files.filter(f=>!/\.xls$/i.test(f.name)); if(!files.length) return; }
  Promise.all(files.map(f=>/\.xlsx$/i.test(f.name) ? f.arrayBuffer().then(b=>xlsxToCsv(b)).then(t=>({name:f.name, text:t})) : f.text().then(t=>({name:f.name, text:t})))).then(list=>{ GI.raw = list;
    gsiAnalyze(list); gsiNear(); if(featOn("gsiNear")) gsiNearApply(); else GI.recs.forEach(r=>{ r.nearTo = null; r.nearOld = null; });
    if(!GI.recs.length){
      alertBox(`Không tìm thấy điểm có toạ độ trong ${list.map(x=>x.name).join(", ")}.\nFile GSI phải có WI 81/82 (toạ độ) hoặc WI 21 + 31/32 (góc-cạnh); file CSV / TXT / Excel cần các cột Tên, E (X), N (Y), H (Z).`);
      return;
    }
    gsiPreview();
  }).catch(e=>alertBox("Không đọc được file: " + e.message));
}

function gsiLooksLike(text){ return /(^|\s)\*?(11|21|22|31|32|81|82)[0-9.]{4}[+-]\S+/m.test(text); }

// 1.53.6: tỉ lệ số liệu GSI (hỏi lúc nạp): tự nhận / ×1 / ×0.001 / ×1000
var GSI_K = 1; GI.gk = "auto"; GI.gkAuto = 1;
function gsiAutoK(){ const R = GI.recs.filter(r=>r.gsi); if(!R.length) return 1;
  const E = R.map(r=>r.E), N = R.map(r=>r.N), mx = Math.max(...E.map(Math.abs), ...N.map(Math.abs)), span = Math.max(Math.max(...E) - Math.min(...E), Math.max(...N) - Math.min(...N));
  if(mx > 1e7) return 0.001;                                 // toạ độ lớn bất thường (> 10 000 km) → số đang lớn gấp 1000
  return 1; }
function gsiAnalyze(list){
  GSI_K = GI.gk === "auto" ? 1 : +GI.gk || 1; gsiAnalyze0(list);
  if(GI.gk === "auto" && GI.recs.some(r=>r.gsi)){ const f = gsiAutoK(); GI.gkAuto = f; if(f !== 1){ GSI_K = f; gsiAnalyze0(list); } } else GI.gkAuto = 1;
  GSI_K = 1;
}
function gsiAnalyze0(list){
  const have = new Set(pts.map(p=>p.id));
  const seen = new Map();
  GI.recs = []; GI.tab = null; GI.files = list.map(x=>x.name); GI.stations = []; GI.skipped = 0; GI.lines = 0;
  for(const {name, text} of list){
    if(!gsiLooksLike(text)){ tabAnalyze(name, text, have, seen); continue; }     // CSV / TXT / Excel: bảng cột
    // trạm bắt đầu = trạm hiện tại của app; dòng 84/85/86 trong file sẽ thay
    const st = {E:+$("stE").value||0, N:+$("stN").value||0, H:+$("stH").value||0, hi:+$("hi").value||0, ht:0, fromFile:false};
    const lines = text.split(/\r?\n/);
    lines.forEach((ln, i)=>{
      if(!ln.trim()) return;
      GI.lines++;
      const r = parseGSI(ln);
      if(!r){ GI.skipped++; return; }
      if(r["87"] !== undefined) st.ht = r["87"];
      if(r["88"] !== undefined) st.hi = r["88"];
      if(r["84"] !== undefined && r["85"] !== undefined){
        st.E = r["84"]; st.N = r["85"]; if(r["86"] !== undefined) st.H = r["86"]; st.fromFile = true;
        GI.stations.push({file:name, line:i+1, id:r.id || "", E:st.E, N:st.N, H:st.H, hi:st.hi});
        if(r["81"] === undefined && r["21"] === undefined) return;   // dòng chỉ là trạm
      }
      let rec = null;
      if(r["81"] !== undefined && r["82"] !== undefined){
        rec = {E:r["81"], N:r["82"], H:r["83"] ?? null, src:"xyz", gsi:true};
      } else if(r["21"] !== undefined && (r["31"] !== undefined || r["32"] !== undefined)){
        const Hz = r["21"], V = r["22"] ?? Math.PI/2, ht = r["87"] ?? st.ht;
        const HD = r["32"] ?? r["31"]*Math.sin(V);
        const dH = r["33"] ?? (r["31"] !== undefined ? r["31"]*Math.cos(V) : 0);
        const cl = v => Math.round(v*1e6)/1e6 + 0;
        rec = {E:cl(st.E + HD*Math.sin(Hz)), N:cl(st.N + HD*Math.cos(Hz)), H:cl(st.H + st.hi + dH - ht), src:"pol", gsi:true};
        if(r["31"] !== undefined) rec.pol = {hz:Hz, v:V, sd:r["31"], ht};
      }
      if(!rec){ GI.skipped++; return; }
      rec.id = r.id || String(GI.recs.length + 1);
      rec.file = name; rec.line = i + 1; rec.on = true;
      rec.dupOld = have.has(rec.id);
      const k = seen.get(rec.id) || 0; rec.dupFile = k > 0; seen.set(rec.id, k + 1);
      GI.recs.push(rec);
    });
  }
}

/* Mốc K đang chờ điểm đo (đã mở Reference Line / 4 Point) → cho chọn điểm trong file gán vào */
function gsiKWait(){ return (CAL.pairs || []).map((p,i)=>({p,i})).filter(o=>o.p.E==null); }
function gsiKGuess(i, n, auto){
  const k = GI.recs.findIndex(r=>String(r.id).toUpperCase() === "K" + (i+1));   // điểm tên K1, K2… trong file
  if(k >= 0) return k;
  return auto && n < GI.recs.length ? n : -1;
}
function gsiKHtml(){
  const w = gsiKWait(); if(!w.length) return "";
  const auto = !!CAL.capturing;
  const opt = sel=>`<option value="">— không gán —</option>` + GI.recs.map((r,k)=>`<option value="${k}"${k===sel?" selected":""}>${esc(r.id)}  (${gf3(r.E)}, ${gf3(r.N)})</option>`).join("");
  return `<div class="gsik"><b>Gán mốc ${calModeName(CAL.n)}</b><span class="mut">${auto ? "Đang nhận điểm bắn: điểm đầu file được gán lần lượt cho K – đổi nếu cần." : "Chọn điểm trong file ứng với từng mốc K."}</span>
    ${w.map((o,n)=>`<label>K${o.i+1}${o.p.X!=null ? ` <span class="mut">(X ${gf3(o.p.X)}, Y ${gf3(o.p.Y)})</span>` : ` <span class="warn">chưa chọn trên bản vẽ</span>`}<select data-k="${o.i}">${opt(gsiKGuess(o.i, n, auto))}</select></label>`).join("")}</div>`;
}
const gf3 = v => v == null || !isFinite(v) ? "—" : (Math.round(v*1000)/1000 + 0).toFixed(3);
function gsiPreview(){
  const R = GI.recs, nX = R.filter(r=>r.src === "xyz").length, nP = R.length - nX;
  const nOld = R.filter(r=>r.dupOld).length, nIn = R.filter(r=>r.dupFile).length;
  const nNear = R.filter(r=>r.nearTo || r.nearOld).length;
  const keepDup = $("gsiDup") ? $("gsiDup").value : "add";
  const lastSt = GI.stations[GI.stations.length - 1];
  const show = R.slice(0, 3000);
  const top = `
  <div class="gsisum">
    <div><b>${esc(GI.files.join(", "))}</b></div>
    <div><span><b>${R.length}</b> điểm</span>${nX ? `<span>${nX} toạ độ máy (81/82/83)</span>` : ""}${nP ? `<span>${nP} tính từ góc-cạnh</span>` : ""}
      ${GI.stations.length ? `<span>${GI.stations.length} trạm máy</span>` : ""}${GI.skipped ? `<span class="mut">${GI.skipped} dòng bỏ qua</span>` : ""}
      ${nOld ? `<span class="warn">${nOld} trùng tên điểm đã có</span>` : ""}${nIn ? `<span class="warn">${nIn} tên lặp trong file</span>` : ""}
      ${nNear ? `<span class="warn">${nNear} điểm trùng vị trí (≤ ${GI.thr} mm) – đã bỏ chọn sẵn</span>` : ""}</div>
  </div>
  ${nP && !GI.stations.length ? `<p class="fpnote warn">File không có dòng trạm (WI 84/85/86): điểm góc-cạnh được tính theo trạm đang đặt trong app (E ${gf3(+$("stE").value)} · N ${gf3(+$("stN").value)} · H ${gf3(+$("stH").value)}).</p>` : ""}
  <div class="gsiopt">
    <label>Tên trùng điểm đã có
      <select id="gsiDup">
        <option value="add">Thêm tiếp (giữ cả hai)</option>
        <option value="skip">Bỏ qua điểm trong file</option>
        <option value="replace">Thay điểm cũ bằng điểm trong file</option>
      </select></label>
    ${lastSt ? `<label class="chk"><input type="checkbox" id="gsiSt"> Lấy trạm cuối trong file làm trạm máy (E ${gf3(lastSt.E)} · N ${gf3(lastSt.N)} · H ${gf3(lastSt.H)})</label>` : ""}
    <label class="chk"><input type="checkbox" id="gsiNext" checked> Đặt số điểm tiếp theo sau điểm cuối của file</label>
    ${GI.recs.some(r=>r.gsi) ? `<label>Tỉ lệ số liệu GSI <select id="gsiK"><option value="auto"${GI.gk === "auto" ? " selected" : ""}>Tự nhận${GI.gkAuto !== 1 ? ` (đã nhân ×${GI.gkAuto})` : " (×1)"}</option><option value="1"${GI.gk === "1" ? " selected" : ""}>×1 – giữ nguyên</option><option value="0.001"${GI.gk === "0.001" ? " selected" : ""}>×0.001 – số đang lớn gấp 1000</option><option value="1000"${GI.gk === "1000" ? " selected" : ""}>×1000 – số đang nhỏ đi 1000</option></select>${GI.gkAuto !== 1 ? ` <b class="pw">Đã tự đổi tỉ lệ ×${GI.gkAuto} – kiểm tra toạ độ bên dưới</b>` : ""}</label>` : ""}
    ${GI.tab ? `<label>File bảng (CSV / TXT / Excel): cột ${esc(GI.tab.cols)} · đơn vị <select id="gsiUnit"><option value="auto"${GI.unit === "auto" ? " selected" : ""}>Tự nhận (${GI.tab.mm ? "mm" : "m"})</option><option value="m"${GI.unit === "m" ? " selected" : ""}>m</option><option value="mm"${GI.unit === "mm" ? " selected" : ""}>mm</option></select> <select id="gsiOrd"><option value="auto"${GI.ord === "auto" ? " selected" : ""}>Cột tự nhận</option><option value="ENH"${GI.ord === "ENH" ? " selected" : ""}>Tên, E, N, H</option><option value="NEH"${GI.ord === "NEH" ? " selected" : ""}>Tên, N, E, H</option></select></label>` : ""}
  </div>
  ${gsiKHtml()}
  <div class="gsitools"><button id="gsiAll">Chọn tất cả</button><button id="gsiNone">Bỏ chọn</button>${nOld ? `<button id="gsiNoDup">Bỏ các điểm trùng tên</button>` : ""}
    <span class="gsithr">Trùng vị trí ≤ <input type="number" id="gsiThr" min="0.5" max="200" step="0.5" value="${GI.thr}"> mm <button id="gsiNearBtn">Bỏ điểm trùng vị trí</button></span>
    <span class="mut" id="gsiCnt"></span></div>
  <div class="gsiwrap"><table class="gsitab"><thead><tr><th></th><th>#</th><th>Tên</th><th>E</th><th>N</th><th>H</th><th>Nguồn</th><th>Gợi ý</th></tr></thead><tbody>
  ${show.map((r,i)=>`<tr class="${r.dupOld || r.dupFile ? "dup" : ""}${r.nearTo || r.nearOld ? " nearrow" : ""}"><td><input type="checkbox" data-i="${i}"${r.on ? " checked" : ""}></td><td>${i+1}</td><td><b>${esc(r.id)}</b>${r.dupOld ? ` <em>trùng</em>` : r.dupFile ? ` <em>lặp</em>` : ""}</td><td>${gf3(r.E)}</td><td>${gf3(r.N)}</td><td>${gf3(r.H)}</td><td class="mut">${r.src === "xyz" ? "Toạ độ" : "Góc-cạnh"}</td><td>${gsiNote(r)}</td></tr>`).join("")}
  </tbody></table>${R.length > show.length ? `<p class="fpnote">Chỉ hiện ${show.length} dòng đầu – tất cả ${R.length} điểm vẫn được nạp.</p>` : ""}</div>
  <div class="gsiact"><button id="gsiCancel">Huỷ</button><button id="gsiGo" class="primary">Nạp điểm</button></div>`;
  fpanOpen("Nhập dữ liệu", "gsi", [], {cls:"gsi", top});
  const cnt = ()=>{ const n = GI.recs.filter(r=>r.on).length; $("gsiCnt").textContent = `Đã chọn ${n}/${GI.recs.length}`; $("gsiGo").textContent = `Nạp ${n} điểm`; $("gsiGo").disabled = !n; };
  const boxes = [...document.querySelectorAll(".gsitab input[type=checkbox]")];
  boxes.forEach(b=>b.onchange = ()=>{ GI.recs[+b.dataset.i].on = b.checked; cnt(); });
  const setAll = f=>{ GI.recs.forEach((r,i)=>{ r.on = f(r); if(boxes[i]) boxes[i].checked = r.on; }); cnt(); };
  $("gsiAll").onclick = ()=>setAll(()=>true);
  $("gsiNone").onclick = ()=>setAll(()=>false);
  if($("gsiNoDup")) $("gsiNoDup").onclick = ()=>setAll(r=>r.on && !r.dupOld);
  $("gsiCancel").onclick = ()=>fpanClose();
  $("gsiDup").value = keepDup;
  $("gsiNearBtn").onclick = ()=>{ gsiNearApply(); setAll(r=>r.on); toast(`Đã bỏ chọn ${GI.recs.filter(r=>r.nearTo || r.nearOld).length} điểm trùng vị trí`); };
  $("gsiThr").onchange = ()=>{
    const v = +$("gsiThr").value; if(!(v > 0)) return;
    GI.thr = v; try{ localStorage.setItem("ts16_gsiThr", String(v)); }catch(e){}
    GI.recs.forEach(r=>{ r.on = true; }); gsiNear(); gsiNearApply(); gsiPreview();
  };
  $("gsiGo").onclick = gsiCommit;
  document.querySelectorAll(".gsik select").forEach(x=>x.onchange = ()=>{ if(x.value!==""){ const b = boxes[+x.value]; GI.recs[+x.value].on = true; if(b) b.checked = true; } cnt(); });
  cnt();
}

function gsiCommit(){
  const dup = $("gsiDup").value, useSt = $("gsiSt") && $("gsiSt").checked, setNext = $("gsiNext").checked;
  const kSel = [...document.querySelectorAll(".gsik select")].filter(x=>x.value!=="").map(x=>({i:+x.dataset.k, r:GI.recs[+x.value]}));
  kSel.forEach(o=>{ o.r.on = true; });       // điểm gán cho K luôn được nạp
  const sel = GI.recs.filter(r=>r.on);
  if(!sel.length) return;
  if(GI.stations.length && typeof stnSet === "function"){ const s = GI.stations[GI.stations.length - 1]; stnSet(s.E, s.N, s.H, s.id, "gsi"); }
  if(useSt){
    const s = GI.stations[GI.stations.length - 1];
    $("stE").value = s.E.toFixed(4); $("stN").value = s.N.toFixed(4); $("stH").value = s.H.toFixed(4);
    ["stE","stN","stH"].forEach(id=>$(id).dispatchEvent(new Event("change")));
  }
  const t0 = Date.now(), mem = memSnapshot();
  let nAdd = 0, nRep = 0, nSkip = 0, last = null; const done = [];
  sel.forEach((r, i)=>{
    const p = {id:r.id, E:r.E, N:r.N, H:r.H, t:t0 + i, src:"gsi"};
    if(r.pol) p.pol = r.pol;
    p.mem = mem;
    if(dup === "skip" && r.dupOld){ nSkip++; return; }
    const k = dup === "replace" ? pts.findIndex(q=>q.id === r.id) : -1;
    if(k >= 0){ pts[k] = p; nRep++; } else { pts.push(p); nAdd++; }
    done.push(p); r._pt = p;
    if(bridge && bridge.appendPoint) bridge.appendPoint(p);
    last = p;
  });
  // gán mốc K (điểm bị bỏ qua vì trùng tên → dùng điểm cũ cùng tên)
  let kMsg = "";
  if(kSel.length){
    kSel.forEach((o,n)=>{ const p = o.r._pt || pts.find(q=>q.id === o.r.id); if(p) calAssign(o.i, p, n < kSel.length - 1); });
    kMsg = " · gán " + kSel.map(o=>`${o.r.id}→K${o.i+1}`).join(", ") + (CAL.T && CAL.pairs.every(q=>q.E!=null) ? " · đã định vị" : "");
  }
  GI.recs.forEach(r=>{ delete r._pt; });
  DEVVER++;
  save();
  if(last && setNext) setNextId(incId(last.id));
  fpanClose(true);
  fit(); renderTable(); draw();
  if(last) showLast(last);
  if(typeof phonePushState === "function") phonePushState();
  const dv = done.map(p=>deviation(p)).filter(Boolean);
  const nBad = dv.filter(d=>!d.ok).length, nOk = dv.length - nBad;
  const msg = `Đã nạp ${nAdd + nRep} điểm từ ${GI.files.join(", ")}` + (nRep ? ` · thay ${nRep}` : "") + (nSkip ? ` · bỏ qua ${nSkip} trùng` : "")
    + kMsg + (dv.length ? ` · ${nOk} đạt${nBad ? `, ${nBad} vượt` : ""}` : "");
  log(msg); toast(msg);
  if(typeof beep === "function") beep(nBad ? "bad" : "ok");
}

/* Kéo-thả file vào cửa sổ: .gsi → nạp GSI, .dxf/.dwg → mở bản vẽ */
function gsiDropInit(){
  const ext = n => (n.match(/\.([^.]+)$/) || [,""])[1].toLowerCase();
  document.addEventListener("dragover", e=>{ if(e.dataTransfer && [...e.dataTransfer.types].includes("Files")){ e.preventDefault(); document.body.classList.add("dropping"); } });
  document.addEventListener("dragleave", e=>{ if(!e.relatedTarget) document.body.classList.remove("dropping"); });
  document.addEventListener("drop", async e=>{
    if(!e.dataTransfer || !e.dataTransfer.files.length) return;
    e.preventDefault(); document.body.classList.remove("dropping");
    const files = [...e.dataTransfer.files];
    const cad = files.find(f=>/^(dxf|dwg)$/.test(ext(f.name)));
    if(cad){ const dt = new DataTransfer(); dt.items.add(cad); const inp = $("dwgFile"); inp.files = dt.files; inp.dispatchEvent(new Event("change")); }
    const imgs = files.filter(f=>/^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif)$/i.test(f.name));
    if(imgs.length && typeof photoAddFiles === "function") photoAddFiles(imgs, typeof lastPid === "function" ? lastPid() : "");
    const gsi = [];
    for(const f of files){
      const x = ext(f.name);
      if(/^gsi|^gs\d/.test(x)) gsi.push(f);
      else if(/^(txt|csv|xlsx|dat)$/.test(x)) gsi.push(f);
    }
    if(gsi.length) gsiReadFiles(gsi);
    else if(!cad && !imgs.length) toast("Chỉ nhận file .gsi, .csv, .txt, .xlsx, .dxf, .dwg hoặc ảnh");
  });
}

function gsiInit(){
  $("gsiFile").addEventListener("change", e=>gsiReadFiles(e.target.files));
  $("btnGsiFile").onclick = gsiImportOpen;
  gsiDropInit();
}
gsiInit();

/* ---------- File bảng: CSV / TXT (dấu phẩy, chấm phẩy, tab, khoảng trắng) / Excel .xlsx ----------
   Tự nhận cột theo tiêu đề (Tên / Point / ID · E / X / East · N / Y / North · H / Z / Elev); không có tiêu đề → Tên, E, N, H.
   Đơn vị tự nhận: toàn số nguyên và có giá trị > 1000 → mm; chọn lại m / mm trong bảng xem trước. */
GI.unit = "auto"; GI.ord = "auto";
function tabSplit(line){ const l = line.trim(); if(!l) return null; const d = l.includes("\t") ? "\t" : l.includes(";") ? ";" : l.includes(",") ? "," : /\s/.test(l) ? /\s+/ : null;
  return (d ? l.split(d) : [l]).map(x=>x.trim().replace(/^"|"$/g, "")); }
function tabNum(x){ if(x == null) return NaN; const t = String(x).replace(/\s/g, ""); return t === "" ? NaN : +t; }
function tabAnalyze(name, text, have, seen){
  const rows = text.split(/\r?\n/).map(tabSplit).filter(Boolean); if(!rows.length) return;
  GI.lines += rows.length;
  // tiêu đề: dòng đầu có ít nhất 2 ô không phải số
  let hdr = null, iE = -1, iN = -1, iH = -1, iId = -1;
  const h0 = rows[0], nonNum = h0.filter(c=>isNaN(tabNum(c))).length;
  if(nonNum >= 2){ hdr = h0.map(c=>c.toLowerCase());
    hdr.forEach((c, i)=>{ if(iId < 0 && /^(pt|point|name|id|tên|ten|so hieu|số hiệu|diem|điểm|stt)/.test(c)) iId = i;
      else if(iE < 0 && /^(e|x|east|easting|đông|dong)\b/.test(c)) iE = i; else if(iN < 0 && /^(n|y|north|northing|bắc|bac)\b/.test(c)) iN = i; else if(iH < 0 && /^(h|z|elev|cao|rl|el)\b/.test(c)) iH = i; }); }
  const data = hdr ? rows.slice(1) : rows;
  if(iE < 0 || iN < 0){ // không có tiêu đề rõ: ô đầu không phải số → Tên; còn lại 2–3 số đầu tiên
    const r0 = data.find(r=>r.length >= 3) || []; const first = isNaN(tabNum(r0[0])) || r0.length >= 4 ? 1 : 0;
    iId = first ? 0 : -1; iE = first; iN = first + 1; iH = r0.length > first + 2 ? first + 2 : -1; }
  if(GI.ord === "NEH" || (GI.ord === "auto" && false)){ const t = iE; iE = iN; iN = t; }
  else if(GI.ord === "ENH" && !hdr){ /* giữ mặc định */ }
  const vals = data.map(r=>[tabNum(r[iE]), tabNum(r[iN]), iH >= 0 ? tabNum(r[iH]) : NaN]).filter(v=>isFinite(v[0]) && isFinite(v[1]));
  const allInt = vals.length && vals.every(v=>Number.isInteger(v[0]) && Number.isInteger(v[1])), big = vals.some(v=>Math.abs(v[0]) > 1000 || Math.abs(v[1]) > 1000);
  const mmAuto = allInt && big, mm = GI.unit === "mm" || (GI.unit === "auto" && mmAuto), k = mm ? 0.001 : 1;
  const nm = i=>i < 0 ? "" : (hdr ? h0[i] : ["Tên", "E", "N", "H"][[iId, iE, iN, iH].indexOf(i)] || "?");
  GI.tab = {cols: [iId >= 0 ? nm(iId) : "(tự đánh số)", nm(iE), nm(iN), iH >= 0 ? nm(iH) : "(không có H)"].join(" · "), mm: mmAuto};
  data.forEach((r, li)=>{ const E = tabNum(r[iE]), N = tabNum(r[iN]), H = iH >= 0 ? tabNum(r[iH]) : NaN;
    if(!isFinite(E) || !isFinite(N)){ GI.skipped++; return; }
    const rec = {E: E*k, N: N*k, H: isFinite(H) ? H*k : null, src: "xyz", id: (iId >= 0 && r[iId]) ? String(r[iId]) : String(GI.recs.length + 1), file: name, line: li + (hdr ? 2 : 1), on: true};
    rec.dupOld = have.has(rec.id); const c = seen.get(rec.id) || 0; rec.dupFile = c > 0; seen.set(rec.id, c + 1);
    GI.recs.push(rec); });
}
function tabReanalyze(){ if(!GI.raw) return; GI.tab = null; gsiAnalyze(GI.raw); gsiNear(); if(featOn("gsiNear")) gsiNearApply(); gsiPreview(); }
document.addEventListener("change", e=>{ if(e.target && e.target.id === "gsiUnit"){ GI.unit = e.target.value; tabReanalyze(); } else if(e.target && e.target.id === "gsiK"){ GI.gk = e.target.value; tabReanalyze(); } else if(e.target && e.target.id === "gsiOrd"){ GI.ord = e.target.value; tabReanalyze(); } });
// Excel .xlsx → CSV (trang tính đầu tiên): đọc zip bằng DecompressionStream, không cần thư viện
async function xlsxToCsv(buf){
  const u8 = new Uint8Array(buf), dv = new DataView(buf); let eocd = -1;
  for(let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if(dv.getUint32(i, true) === 0x06054b50){ eocd = i; break; }
  if(eocd < 0) throw new Error("không phải file .xlsx");
  const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true); const files = {};
  for(let i = 0; i < n; i++){ const method = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const nm = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl)); files[nm] = {method, csz, lo}; p += 46 + nl + el + cl; }
  const read = async nm=>{ const f = files[nm]; if(!f) return null; const lnl = dv.getUint16(f.lo + 26, true), lel = dv.getUint16(f.lo + 28, true), d = u8.subarray(f.lo + 30 + lnl + lel, f.lo + 30 + lnl + lel + f.csz);
    if(f.method === 0) return new TextDecoder().decode(d);
    const s = new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw")); return await new Response(s).text(); };
  const ss = await read("xl/sharedStrings.xml"), shared = [];
  if(ss){ const x = new DOMParser().parseFromString(ss, "application/xml"); x.querySelectorAll("si").forEach(si=>shared.push([...si.querySelectorAll("t")].map(t=>t.textContent).join(""))); }
  const sheetName = Object.keys(files).filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort((a, b)=>+a.match(/\d+/)[0] - +b.match(/\d+/)[0])[0];
  const sx = await read(sheetName); if(!sx) throw new Error("không có trang tính");
  const x = new DOMParser().parseFromString(sx, "application/xml"), col = r=>{ let c = 0; for(const ch of r.replace(/\d+/g, "")) c = c*26 + ch.charCodeAt(0) - 64; return c - 1; };
  const out = [];
  x.querySelectorAll("sheetData row").forEach(row=>{ const cells = []; row.querySelectorAll("c").forEach(c=>{ const t = c.getAttribute("t"), v = c.querySelector("v"), is = c.querySelector("is t");
    const val = t === "s" ? shared[+(v ? v.textContent : 0)] : t === "inlineStr" ? (is ? is.textContent : "") : (v ? v.textContent : ""); cells[col(c.getAttribute("r") || "A1")] = val; });
    out.push([...cells].map(v=>v == null ? "" : String(v).replace(/[\t\r\n]/g, " ")).join("\t")); });
  return out.join("\n");
}
