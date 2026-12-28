"use strict";
/* =====================================================================
   Job: danh sách job có tìm kiếm / xem trước · sao lưu tự động hằng ngày
   Điểm: sửa / đổi tên / xoá từng điểm
   Xuất Excel (.xlsx) bảng toạ độ và độ lệch
   ===================================================================== */

/* ---------- Danh sách job ---------- */
async function jobListPanel(){
  if(!bridge || !bridge.jobList){ jobOpen(); return; }
  if(typeof homeClose === "function") homeClose();
  const top = `<div class="jl"><div class="jlbar"><input id="jlQ" type="search" placeholder="Tìm theo dự án, hạng mục, bản vẽ, ngày…" autocomplete="off">
      <label class="chk"><input type="checkbox" id="jlAuto"> Hiện bản tự động</label><button id="jlOther">Mở file khác…</button></div>
    <div id="jlList" class="jllist"><p class="fpnote">Đang đọc danh sách job…</p></div>
    <h4 class="jlh">Bản sao lưu trên Google Drive</h4><div id="jlCloud" class="jllist"><p class="fpnote">Đang đọc Google Drive…</p></div>
    <div class="gsiact"><button id="jlClNow">Sao lưu job hiện tại ngay</button><button onclick="cloudFiles()">File trên Google Drive…</button><button id="jlClSet">Cài đặt sao lưu Google Drive</button></div></div>`;
  fpanOpen("Mở job", "jobOpen", [], {cls:"jl", top});
  const list = await bridge.jobList().catch(()=>[]);
  const fmtT = t=>{ const d = new Date(t); return isNaN(d) ? t : d.toLocaleString("vi-VN", {day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit"}); };
  const render = ()=>{
    const q = $("jlQ").value.trim().toLowerCase(), auto = $("jlAuto").checked;
    const L = list.filter(j=>(auto || !j.auto) && (!q || [j.proj, j.item, j.drawing, j.name, fmtT(j.time)].join(" ").toLowerCase().includes(q)));
    $("jlList").innerHTML = L.length ? L.map((j,i)=>`<button class="jlrow${j.auto ? " auto" : ""}" data-i="${list.indexOf(j)}">
        <span class="jlt"><b>${esc(j.proj || "(chưa đặt tên)")}</b>${j.item ? ` – ${esc(j.item)}` : ""}${j.auto ? ` <em>tự động</em>` : ""}</span>
        <span class="jlm">${fmtT(j.time)} · <b>${j.npts}</b> điểm${j.nphotos ? ` · ${j.nphotos} ảnh` : ""}${j.drawing ? ` · ${esc(j.drawing)}` : ""}${j.cal ? " · đã định vị" : ""}</span></button>`).join("")
      : `<p class="fpnote">Không có job nào${q ? " khớp \"" + esc(q) + "\"" : ""}.</p>`;
    $("jlList").querySelectorAll(".jlrow").forEach(b=>b.onclick = async ()=>{
      const j = list[+b.dataset.i];
      if(!b.dataset.arm){ $("jlList").querySelectorAll(".jlrow").forEach(x=>{ delete x.dataset.arm; x.classList.remove("arm"); }); b.dataset.arm = "1"; b.classList.add("arm");
        toast(`Bấm lần nữa để mở "${j.proj || j.name}"${pts.length ? " – job hiện tại sẽ được sao lưu tự động" : ""}`); return; }
      fpanClose(true); await jobOpen(j.file);
    });
  };
  $("jlQ").oninput = render; $("jlAuto").onchange = render;
  $("jlOther").onclick = ()=>{ fpanClose(true); jobOpen(); };
  render(); setTimeout(()=>$("jlQ").focus(), 50);
  // 1.62.3: bản sao lưu Google Drive
  let cl = null;
  const renderCl = ()=>{ const E = $("jlCloud"); if(!E || !cl) return;
    if(cl.need){ E.innerHTML = `<p class="fpnote">${esc(cl.msg)}</p><div class="gsiact"><button id="jlClGo">${cl.need === "offline" ? "Thử lại" : "Mở Cài đặt sao lưu"}</button></div>`;
      $("jlClGo").onclick = async ()=>{ if(cl.need === "offline"){ CLOUD_V = null; E.innerHTML = `<p class="fpnote">Đang đọc Google Drive…</p>`; cl = await cloudList(); renderCl(); } else { fpanClose(true); cloudPage(); } }; return; }
    const q = $("jlQ").value.trim().toLowerCase(), L = cl.list.filter(it=>!q || [it.name, it.day].join(" ").toLowerCase().includes(q)).slice(0, 80);
    E.innerHTML = L.length ? L.map(it=>{ const f = cloudFmt(it); return `<button class="jlrow" data-c="${cl.list.indexOf(it)}"><span class="jlt"><b>${esc(f.nm)}</b> <em>Drive</em></span><span class="jlm">${f.t} · ${esc(it.day)}${f.kb ? " · " + f.kb : ""}</span></button>`; }).join("")
      : `<p class="fpnote">Chưa có bản sao lưu nào${q ? " khớp \"" + esc(q) + "\"" : ""}.</p>`;
    E.querySelectorAll(".jlrow").forEach(b=>b.onclick = async ()=>{ const it = cl.list[+b.dataset.c];
      if(!b.dataset.arm){ E.querySelectorAll(".jlrow").forEach(x=>{ delete x.dataset.arm; x.classList.remove("arm"); }); b.dataset.arm = "1"; b.classList.add("arm"); toast(`Bấm lần nữa để mở bản sao lưu "${cloudFmt(it).nm}"`); return; }
      fpanClose(true); await cloudOpen(it); }); };
  $("jlQ").addEventListener("input", renderCl);
  $("jlClSet").onclick = ()=>{ fpanClose(true); cloudPage(); };
  $("jlClNow").onclick = async ()=>{ if(await cloudUpload(true)){ CLOUD_V = null; $("jlCloud").innerHTML = `<p class="fpnote">Đang đọc Google Drive…</p>`; cl = await cloudList(); renderCl(); } };
  if(typeof cloudList === "function"){ cl = await cloudList(); renderCl(); }
}

/* ---------- Sao lưu tự động hằng ngày ---------- */
async function jobAutoBackup(force){
  if(!bridge || !bridge.jobBackup || !pts.length) return;
  const today = new Date().toISOString().slice(0, 10);
  let last = ""; try{ last = localStorage.getItem("ts16_autoBak") || ""; }catch(e){}
  const sig = today + "|" + pts.length + "|" + (pts[pts.length-1] ? pts[pts.length-1].t : "");
  if(!force && last.startsWith(today)) return;
  if(last === sig) return;
  try{
    const r = await bridge.jobBackup(JSON.stringify(jobSnapshot()), {auto:true});
    if(r && r.ok){ localStorage.setItem("ts16_autoBak", sig); log("Đã sao lưu tự động hằng ngày: " + r.file); if(bridge.jobPruneAuto) bridge.jobPruneAuto(); }
  }catch(e){}
}
setTimeout(()=>jobAutoBackup(), 20000);
setInterval(()=>jobAutoBackup(), 30*60*1000);

/* ---------- Sửa / đổi tên / xoá điểm ---------- */
function pointEdit(i){
  const p = pts[i]; if(!p) return;
  const f4 = v => v == null ? "" : (+v).toFixed(4);
  const top = `<div class="pe">
    <div class="jgrid"><label><span>Tên điểm</span><input id="peId" value="${esc(p.id)}"></label><label><span>H (m)</span><input id="peH" type="number" step="0.001" value="${f4(p.H)}"></label>
      <label><span>E (m) – toạ độ máy</span><input id="peE" type="number" step="0.001" value="${f4(p.E)}"></label><label><span>N (m) – toạ độ máy</span><input id="peN" type="number" step="0.001" value="${f4(p.N)}"></label></div>
    <label class="chk"><input type="checkbox" id="peRep"${p.noRep ? "" : " checked"}> Đưa vào báo cáo</label>
    <p class="fpnote">Sửa xong app tính lại độ lệch. Mỗi lần lưu / xoá là 1 bước hoàn tác (Ctrl+Z).</p>
    <div class="gsiact"><button id="peDel" class="danger">Xoá điểm</button><span style="flex:1"></span><button id="peCancel">Huỷ</button><button id="peSave" class="primary">Lưu</button></div></div>`;
  fpanOpen(`Sửa điểm ${p.id}`, "data", [], {cls:"pe", top});
  const after = msg=>{ save(); DEVVER++; renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); else $("lastBody").innerHTML = "—";
    if(typeof phonePushState === "function") phonePushState(); log(msg); toast(msg); if(typeof FSV !== "undefined" && FSV) fsvRender(); };
  $("peSave").onclick = ()=>{
    const id = $("peId").value.trim(); if(!id){ $("peId").classList.add("need"); return; }
    if(id !== p.id && pts.some((q,k)=>k !== i && q.id === id) && !$("peSave").dataset.arm){ $("peSave").dataset.arm = "1"; $("peSave").textContent = "Trùng tên – lưu?"; return; }
    const E = parseFloat($("peE").value), N = parseFloat($("peN").value), Hs = $("peH").value.trim(), H = Hs === "" ? null : parseFloat(Hs);
    if(!isFinite(E) || !isFinite(N)){ toast("E, N không hợp lệ"); return; }
    const rep = $("peRep").checked, mv = Math.abs(E - p.E) > 1e-6 || Math.abs(N - p.N) > 1e-6 || (H ?? null) !== (p.H ?? null);
    const go = ()=>{ const old = p.id, moved = Math.abs(E - p.E) > 1e-6 || Math.abs(N - p.N) > 1e-6 || (H ?? null) !== (p.H ?? null);
    p.id = id; p.E = E; p.N = N; p.H = H; if(rep) delete p.noRep; else p.noRep = true;
    if(moved){ delete p.pol; p.edited = true; }
    if(old !== id){ (CAL.pairs || []).forEach(q=>{ if(q.pid === old) q.pid = id; }); if(typeof PHOTOS !== "undefined") PHOTOS.forEach(ph=>{ if(ph.pid === old){ ph.pid = id; pdbPut(ph); } }); calSave(); }
    fpanClose(true); after(`Đã sửa điểm ${old}${old !== id ? " → " + id : ""}${moved ? " (đổi toạ độ)" : ""}`); };
    if(mv) adminGate(`Sửa toạ độ điểm ${p.id}`, go); else go();
  };
  $("peDel").onclick = ()=>{
    if(!$("peDel").dataset.arm){ $("peDel").dataset.arm = "1"; $("peDel").textContent = "Bấm lần nữa để xoá"; return; }
    const isK = (CAL.pairs || []).some(q=>q.pid === p.id);
    adminGate("Xoá điểm " + p.id, ()=>{ pts.splice(i, 1); fpanClose(true); after(`Đã xoá điểm ${p.id}${isK ? " (điểm này đang dùng làm mốc K – định vị vẫn giữ)" : ""}`); });
  };
  $("peCancel").onclick = ()=>fpanClose();
  setTimeout(()=>$("peId").select(), 50);
}

/* ---------- Xuất Excel (.xlsx) – tự tạo file zip, không cần thư viện ---------- */
const CRC_T = (()=>{ const t = new Uint32Array(256); for(let n=0;n<256;n++){ let c = n; for(let k=0;k<8;k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8){ let c = 0xFFFFFFFF; for(let i=0;i<u8.length;i++) c = CRC_T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zipStore(files){   // files: [{name, data:Uint8Array}]
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth()+1) << 5) | d.getDate()) & 0xFFFF;
  for(const f of files){
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true);
    h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nm, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, dt, true); c.setUint16(14, dd, true);
    c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + sz;
  }
  const cenLen = cen.reduce((a,b)=>a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cenLen, true); e.setUint32(16, off, true);
  const all = [...parts, ...cen, new Uint8Array(e.buffer)], out = new Uint8Array(all.reduce((a,b)=>a + b.length, 0));
  let p = 0; all.forEach(a=>{ out.set(a, p); p += a.length; });
  return out;
}
function xEsc(s){ return String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, ""); }
function colName(i){ let s = ""; i++; while(i){ const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
/* sheets: [{name, rows:[[cell]], widths:[n], head:k (số dòng tiêu đề)}]; cell: number | string | {v, s} (s: 1 đậm tiêu đề, 2 đạt, 3 vượt, 4 số 3 lẻ, 5 số 1 lẻ) */
function buildXlsx(sheets){
  const enc = new TextEncoder(), F = [];
  const sheetXml = sh=>{
    const rows = sh.rows.map((r, ri)=>`<row r="${ri+1}">` + r.map((c, ci)=>{
      if(c == null || c === "") return "";
      const o = typeof c === "object" ? c : {v:c}, ref = colName(ci) + (ri+1), st = o.s ? ` s="${o.s}"` : "";
      return typeof o.v === "number" && isFinite(o.v) ? `<c r="${ref}"${st}><v>${o.v}</v></c>` : `<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${xEsc(o.v)}</t></is></c>`;
    }).join("") + `</row>`).join("");
    const cols = sh.widths ? `<cols>${sh.widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols>` : "";
    const pane = sh.head ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${sh.head}" topLeftCell="A${sh.head+1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` : "";
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${pane}${cols}<sheetData>${rows}</sheetData></worksheet>`;
  };
  F.push({name:"[Content_Types].xml", data:enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`)});
  F.push({name:"_rels/.rels", data:enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`)});
  F.push({name:"xl/workbook.xml", data:enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xEsc(s.name).slice(0,31)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`)});
  F.push({name:"xl/_rels/workbook.xml.rels", data:enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`)});
  F.push({name:"xl/styles.xml", data:enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="2"><numFmt numFmtId="164" formatCode="0.000"/><numFmt numFmtId="165" formatCode="0.0"/></numFmts>
<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF1D7F3F"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFC0261E"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2F3A45"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFC3CCD4"/></left><right style="thin"><color rgb="FFC3CCD4"/></right><top style="thin"><color rgb="FFC3CCD4"/></top><bottom style="thin"><color rgb="FFC3CCD4"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/><xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`)});
  sheets.forEach((s,i)=>F.push({name:`xl/worksheets/sheet${i+1}.xml`, data:enc.encode(sheetXml(s))}));
  return zipStore(F);
}
function xlsxRows(){
  const hasDev = DWG.loaded, cal = !!CAL.T;
  const H = ["STT","Tên điểm","E máy (m)","N máy (m)","H (m)"].concat(cal ? ["X trục (m)","Y trục (m)","Z trục (m)"] : [])
    .concat(hasDev ? ["X tâm TK (m)","Y tâm TK (m)","ΔX (mm)","ΔY (mm)","Δ tổng (mm)","ΔZ (mm)","So với","Kết quả"] : []).concat(["Báo cáo","Ảnh"]);
  const n3 = v => v == null || !isFinite(v) ? "" : {v:+(+v).toFixed(4), s:4}, n1 = v => v == null || !isFinite(v) ? "" : {v:+(v*1000).toFixed(1), s:5};
  const rows = [H.map(h=>({v:h, s:1}))];
  pts.forEach((p,i)=>{
    const r = [i+1, String(p.id), n3(p.E), n3(p.N), n3(p.H)];
    if(cal){ const q = disp(p), z = zU(p); r.push(n3(q.x), n3(q.y), n3(z)); }
    if(hasDev){ const dv = deviation(p);
      if(dv) r.push(n3(dv.tx), n3(dv.ty), /x/.test(dv.na||"") ? "" : n1(dv.dx), /y/.test(dv.na||"") ? "" : n1(dv.dy), n1(dv.d), dv.dh == null ? "" : n1(dv.dh), dv.type, {v: dv.warn ? "Cảnh báo" : dv.ok ? "Đạt" : "Vượt", s: dv.ok ? 2 : 3});
      else r.push("", "", "", "", "", "", "", ""); }
    r.push(p.noRep ? "Không" : "Có", typeof PHOTOS !== "undefined" ? (PHOTOS.filter(ph=>ph.pid === p.id).length || "") : "");
    rows.push(r);
  });
  const widths = H.map(h=>Math.max(9, Math.min(16, h.length + 3))); widths[1] = 12;
  return {rows, widths};
}
async function exportXlsx(){
  if(!pts.length){ log("Chưa có điểm để xuất Excel."); toast("Chưa có điểm để xuất"); return; }
  const t = xlsxRows();
  const info = [[{v:"BÁO CÁO KIỂM TRA KÍCH THƯỚC", s:1}, ""], ["Dự án", REP.proj || ""], ["Hạng mục", REP.item || ""], ["Người đo", REP.user || ""], ["Người kiểm tra", REP.check || ""],
    ["Máy đo", REP.inst || ""], ["Bản vẽ", DWG.loaded ? DWG.name : ""], ["Định vị", CAL.T ? `${$("chipCal").textContent}` : "Chưa định vị"],
    ["Dung sai vị trí (mm)", +DEVSET.tol || 0], ["Ngày xuất", new Date().toLocaleString("vi-VN")], ["Số điểm", pts.length]];
  const sheets = [{name:"Do lech", rows:t.rows, widths:t.widths, head:1}, {name:"Thong tin", rows:info, widths:[24, 48]}];
  if(typeof abStraight === "function" && typeof asBuilt === "function" && DWG.loaded){
    try{ const ab = asBuilt(); const st = ab ? abStraight(ab) : [];
      if(st.length) sheets.push({name:"Do thang", head:1, widths:[16, 12, 12, 40], rows:[["Tuyến","Kết quả","Số điểm","Chi tiết"].map(v=>({v, s:1}))].concat(st.map(x=>[strName(x, ab), {v: x.ok ? "Đạt" : "Gãy", s: x.ok ? 2 : 3}, x.list.length, strTxt(x)]))});
    }catch(e){}
  }
  const bytes = buildXlsx(sheets);
  const name = (typeof baseName === "function" ? baseName() : "DimensionalControl") + "_DoLech.xlsx";
  if(bridge && bridge.saveFile){
    let bin = ""; for(let i=0;i<bytes.length;i+=0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    const f = await bridge.saveFile(bin, name, [{name:"Excel", extensions:["xlsx"]}]);
    if(f){ log("Đã xuất Excel: " + f); toast("Đã xuất Excel"); }
    return;
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([bytes], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})); a.download = name; a.click();
}
