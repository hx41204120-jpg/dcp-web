/* ---------- 1.65.0 (mục 31): nạp form báo cáo khác – ảnh form của khách hàng làm nền trang 1 ----------
   Form lưu trong máy (localStorage "ts16_forms"): {id, name, t, bg (ảnh JPEG dataURL), plot:{x,y,w,h}, fields:[{k,x,y,fs,v}]}
   – toạ độ theo tỉ lệ 0..1 của trang A3 ngang (420 × 297 mm; A4 ngang cùng tỉ lệ nên in A4 vẫn đúng).
   REP.page1 = "u:<id>" → trang 1 dùng form này. File chia sẻ: .dcpform (JSON cùng nội dung). */
const UF_W = 420, UF_H = 297;
const UF_KEYS = [["text","Chữ tự nhập (Client, Contract…)"],["proj","Dự án / Project"],["item","Hạng mục / Item"],["date","Ngày đo"],["inst","Máy đo"],["dwg","Tên bản vẽ"],
  ["user","Người đo / lập"],["check","Người kiểm tra / duyệt"],["acc","Ô ACC – đánh ✕ khi đạt"],["rej","Ô REJ – đánh ✕ khi vượt"],["result","Kết quả ĐẠT / KHÔNG ĐẠT"],["page","Số trang (1/n)"]];
function ufList(){ try{ const a = JSON.parse(localStorage.getItem("ts16_forms") || "[]"); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function ufSaveList(a){ try{ localStorage.setItem("ts16_forms", JSON.stringify(a)); return true; }catch(e){ toast("Không lưu được form: bộ nhớ đầy – xoá bớt form cũ"); return false; } }
function ufGet(id){ return ufList().find(f=>f.id === id) || null; }
function ufCur(){ return typeof REP.page1 === "string" && REP.page1.startsWith("u:") ? ufGet(REP.page1.slice(2)) : null; }
function ufLabel(){ const f = ufCur(); return REP.page1 === "ptsc" ? "Form PTSC" : f ? f.name : "Mặc định"; }
function ufEsc(s){ return String(s ?? "").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function ufVal(f, nBad, total){
  const ok = !nBad;
  switch(f.k){
    case "proj": return REP.proj || ""; case "item": return REP.item || ""; case "date": return today();
    case "inst": return REP.inst || ""; case "dwg": return DWG.loaded ? DWG.name : ""; case "user": return REP.user || ""; case "check": return REP.check || "";
    case "acc": return ok ? "✕" : ""; case "rej": return ok ? "" : "✕"; case "result": return ok ? "ĐẠT" : "KHÔNG ĐẠT"; case "page": return "1/" + (total || 1);
    default: return f.v || "";
  }
}
// vùng vẽ mặt bằng (mm) – báo cáo gọi để tính khung planSVG
function ufPlotMM(F){ const p = F.plot || {x:0.03, y:0.2, w:0.94, h:0.65}; return {x: p.x*UF_W, y: p.y*UF_H, w: p.w*UF_W, h: p.h*UF_H}; }
function ufPage1(F, plot, nBad, total){
  const P = ufPlotMM(F);
  const fl = (F.fields || []).map(f=>`<div class="uff" style="left:${(f.x*UF_W).toFixed(2)}mm;top:${(f.y*UF_H).toFixed(2)}mm;font-size:${(f.fs || 9)}pt">${ufEsc(ufVal(f, nBad, total))}</div>`).join("");
  return `<section class="page formp ufp"><img class="ufbg" src="${F.bg}" alt="">
    <div class="fplot" style="left:${P.x.toFixed(2)}mm;top:${P.y.toFixed(2)}mm;width:${P.w.toFixed(2)}mm;height:${P.h.toFixed(2)}mm">${plot.svg}</div>
    <div class="fscale" style="left:${(P.x+1.5).toFixed(2)}mm;top:${(P.y+1.5).toFixed(2)}mm">Scale 1:${plot.scale} (A3)</div>${fl}
    <div class="pfoot fpf"><span>DIMENSIONAL CONTROL PRO · ${today()}</span><span>Trang 1/${total || 1}</span></div></section>`;
}
const UF_CSS = `.ufp .ufbg{position:absolute;left:0;top:0;width:420mm;height:297mm;object-fit:fill}.ufp .fplot{background:transparent}
.uff{position:absolute;transform:translateY(-50%);font-family:Arial,sans-serif;font-weight:bold;color:#0b2a6b;white-space:nowrap;line-height:1}`;

/* ---------- chọn form (dùng chung điện thoại / máy tính) ---------- */
function ufPick(after){
  const L = ufList(), cur = REP.page1 || "std";
  mpick({title:"Form trang 1", value: cur, items: [
    {val:"std", label:"Mẫu chuẩn DCP", sub:"khung báo cáo của phần mềm"},
    {val:"ptsc", label:"PTSC – Dimensional Draft Report (A3)", sub:"khung form PETROLEUM TECHNICAL SERVICE CORP."},
    ...L.map(f=>({val:"u:" + f.id, label:f.name, sub:"đã nạp " + (f.t || "")})),
    {val:"#new", label:"＋ Nạp form mới (PDF / ảnh)", sub:"file PDF form của khách hàng, hoặc ảnh chụp / scan"},
    {val:"#imp", label:"⇩ Nhập file form (.dcpform)"},
    ...(L.length ? [{val:"#man", label:"✎ Sửa / xuất / xoá form đã nạp"}] : [])],
    onPick: v=>{
      if(v === "#new") return ufEdit(null, after);
      if(v === "#imp") return ufImport(after);
      if(v === "#man") return ufManage(after);
      REP.page1 = v; ufDone(after);
    }});
}
function ufDone(after){ try{ if(typeof pvSaveRep === "function") pvSaveRep(); }catch(e){} try{ if(PV.formUi) PV.formUi(); }catch(e){}
  try{ if(!$("pv").hidden) pvRender(true); }catch(e){} if(after) after(); }
function ufManage(after){
  mpick({title:"Form đã nạp", menu:true, items: ufList().map(f=>({val:f.id, label:f.name, sub:"đã nạp " + (f.t || "")})), onPick: id=>{
    const F = ufGet(id); if(!F) return;
    mpick({title:F.name, menu:true, items:[{val:"e", label:"✎ Sửa vùng vẽ / ô thông tin"},{val:"x", label:"⇧ Xuất file .dcpform (gửi máy khác)"},{val:"d", label:"🗑 Xoá form"}], onPick: a=>{
      if(a === "e") ufEdit(F, after);
      else if(a === "x") ufExport(F);
      else if(a === "d"){ ufSaveList(ufList().filter(f=>f.id !== id)); if(REP.page1 === "u:" + id) REP.page1 = "std"; toast("Đã xoá form " + F.name); ufDone(after); }
    }});
  }});
}
async function ufExport(F){
  const name = F.name.replace(/[\\/:*?"<>|]+/g, "_") + ".dcpform";
  try{ const r = await window.api.saveFile(JSON.stringify({dcpform:1, ...F}), name, [{name:"Form DCP", extensions:["dcpform"]}]); if(r !== false) toast("Đã xuất " + name); }
  catch(e){ toast("Không xuất được: " + (e.message || e)); }
}
function ufFile(accept, cb){ const i = document.createElement("input"); i.type = "file"; i.accept = accept; i.style.display = "none"; document.body.appendChild(i);
  i.onchange = ()=>{ const f = i.files && i.files[0]; i.remove(); if(f) cb(f); }; i.click(); }
function ufImport(after){
  ufFile(".dcpform,application/json,.json", async f=>{
    try{ const o = JSON.parse(await f.text()); if(!o || !o.bg || !/^data:image\//.test(o.bg)) throw new Error("không phải file form DCP");
      const F = {id: Date.now().toString(36), name: String(o.name || f.name.replace(/\.\w+$/, "")).slice(0, 60), t: today(), bg: o.bg,
        plot: o.plot, fields: Array.isArray(o.fields) ? o.fields.filter(x=>x && UF_KEYS.some(k=>k[0] === x.k)).map(x=>({k:x.k, x:+x.x||0, y:+x.y||0, fs:+x.fs||9, v:String(x.v || "")})) : []};
      const L = ufList(); L.push(F); if(!ufSaveList(L)) return; REP.page1 = "u:" + F.id; toast("Đã nhập form " + F.name); ufDone(after);
    }catch(e){ toast("Không đọc được file form: " + (e.message || e)); }
  });
}
// ảnh → JPEG ≤ 2000 px (giữ nét chữ, nhẹ cho bộ nhớ)
function ufImg(file){ return new Promise((res, rej)=>{ const u = URL.createObjectURL(file), im = new Image();
  im.onload = ()=>{ const k = Math.min(1, 2000/Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width*k); c.height = Math.round(im.height*k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    res({bg: c.toDataURL("image/jpeg", 0.85), ar: im.width/im.height}); };
  im.onerror = ()=>{ URL.revokeObjectURL(u); rej(new Error("không mở được ảnh")); }; im.src = u; }); }

/* ---------- 1.67.0: nạp form từ file PDF – trang được chọn → ảnh JPEG như form ảnh ----------
   Không thêm thư viện vào src/: pdf.js 3.11.174 (bản UMD) chỉ tải từ CDN lúc nạp PDF lần đầu (cần mạng), có kiểm tra mã băm SHA-384 cố định. */
const UF_PDFJS = {v: "3.11.174", base: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/",
  lib: "sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e", wk: "sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2", p: null};
async function ufSha384(buf){ const h = new Uint8Array(await crypto.subtle.digest("SHA-384", buf)); let b = ""; h.forEach(x=>b += String.fromCharCode(x)); return "sha384-" + btoa(b); }
function ufPdfLib(){
  if(UF_PDFJS.p) return UF_PDFJS.p;
  UF_PDFJS.p = (async ()=>{
    if(!window.pdfjsLib) await new Promise((res, rej)=>{ const sc = document.createElement("script"); sc.src = UF_PDFJS.base + "pdf.min.js"; sc.integrity = UF_PDFJS.lib; sc.crossOrigin = "anonymous";
      sc.onload = res; sc.onerror = ()=>rej(new Error("không tải được bộ đọc PDF (cần mạng Internet lần đầu)")); document.head.appendChild(sc); });
    const r = await fetch(UF_PDFJS.base + "pdf.worker.min.js"); if(!r.ok) throw new Error("không tải được bộ đọc PDF (" + r.status + ")");
    const buf = await r.arrayBuffer(); if(await ufSha384(buf) !== UF_PDFJS.wk) throw new Error("bộ đọc PDF tải về không đúng – thử lại sau");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([buf], {type: "text/javascript"}));
    return window.pdfjsLib; })();
  UF_PDFJS.p.catch(()=>{ UF_PDFJS.p = null; });
  return UF_PDFJS.p;
}
async function ufPdfImg(file){
  toast("Đang đọc PDF…", 3000);
  const L = await ufPdfLib(), doc = await L.getDocument({data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false}).promise;
  let n = 1;
  if(doc.numPages > 1) n = await new Promise(res=>mpick({title:"PDF có " + doc.numPages + " trang – chọn trang làm form", value: 1,
    items: Array.from({length: Math.min(doc.numPages, 30)}, (_, i)=>({val: i + 1, label: "Trang " + (i + 1)})), onPick: v=>res(+v || 1)}));
  const pg = await doc.getPage(n), v1 = pg.getViewport({scale: 1}), k = 2400/Math.max(v1.width, v1.height), vp = pg.getViewport({scale: k});
  const c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  await pg.render({canvasContext: g, viewport: vp}).promise;
  const out = document.createElement("canvas"), kk = Math.min(1, 2000/Math.max(c.width, c.height)); out.width = Math.round(c.width*kk); out.height = Math.round(c.height*kk);
  out.getContext("2d").drawImage(c, 0, 0, out.width, out.height); try{ doc.destroy(); }catch(e){}
  return {bg: out.toDataURL("image/jpeg", 0.88), ar: c.width/c.height};
}

/* ---------- trình nạp / sửa form: 3 bước ---------- */
const UFE = {F: null, step: 1, sel: -1, after: null};
function ufEdit(F, after){
  UFE.F = F ? JSON.parse(JSON.stringify(F)) : {id: Date.now().toString(36), name:"", t: today(), bg:"", plot:null, fields:[]};
  UFE.step = F ? 2 : 1; UFE.sel = -1; UFE.after = after; UFE.isNew = !F;
  let M = $("ufEd"); if(!M){ M = document.createElement("div"); M.id = "ufEd"; document.body.appendChild(M);
    const st = document.createElement("style"); st.textContent = `#ufEd{position:fixed;inset:0;z-index:70;background:#1d2329;display:flex;flex-direction:column;color:#fff;font:15px system-ui,Arial}
#ufEd .ufh{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#11161b}#ufEd .ufh b{flex:1;font-size:16px}
#ufEd button{font:inherit;font-size:15px;padding:8px 12px;border-radius:8px;border:1px solid #4a5560;background:#2b333b;color:#fff;cursor:pointer}#ufEd button.pri{background:#1e7bd6;border-color:#1e7bd6}
#ufEd .ufn{padding:6px 10px;font-size:13.5px;color:#cfd8df}#ufEd .ufb{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;background:#11161b}
#ufEd input,#ufEd select{font:inherit;padding:7px 8px;border-radius:7px;border:1px solid #4a5560;background:#fff;color:#111}
#ufEd .ufst{flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:8px;touch-action:none}
#ufEd .ufpg{position:relative;background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.5)}#ufEd .ufpg img{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;user-select:none}
#ufEd .ufpl{position:absolute;border:2px dashed #1e7bd6;background:rgba(30,123,214,.15);color:#1e7bd6;font-weight:bold;display:flex;align-items:center;justify-content:center;pointer-events:none;font-size:13px}
#ufEd .uffd{position:absolute;transform:translateY(-50%);color:#0b2a6b;font-family:Arial;font-weight:bold;white-space:nowrap;background:rgba(255,235,59,.55);outline:1px solid #c8a200;padding:0 2px;cursor:move;line-height:1.1}
#ufEd .uffd.on{outline:2px solid #e53935;background:rgba(255,205,210,.8)}#ufEd .ufempty{color:#555;padding:30px;text-align:center}`;
    document.head.appendChild(st); }
  M.hidden = false; const mp = $("mpick"); if(mp) mp.style.zIndex = 75; ufRender();
}
function ufClose(){ const mp = $("mpick"); if(mp) mp.style.zIndex = ""; const M = $("ufEd"); if(M){ M.hidden = true; M.innerHTML = ""; } }
function ufRender(){
  const M = $("ufEd"), F = UFE.F, s = UFE.step, sel = F.fields[UFE.sel];
  const note = s === 1 ? "Bước 1/3 · Chọn file form: PDF (lấy 1 trang) hoặc ảnh chụp / scan, khổ A3 hoặc A4 ngang. Đặt tên form." :
    s === 2 ? "Bước 2/3 · Kéo 1 hình chữ nhật: mặt bằng độ lệch sẽ co vừa vùng này." :
    "Bước 3/3 · Chạm chỗ trống trên form để đặt ô thông tin. Kéo ô để chỉnh vị trí; chạm ô để chọn, đổi cỡ chữ, xoá." + (innerWidth < innerHeight ? " (Xoay ngang điện thoại cho dễ đặt.)" : "");
  const bar = s === 1 ? `<input id="ufName" placeholder="Tên form (vd: Vietsovpetro – QC A3)" value="${ufEsc(F.name)}" style="flex:1;min-width:180px"><button id="ufPickImg">${F.bg ? "Đổi ảnh / PDF" : "Chọn ảnh / PDF…"}</button>` :
    s === 2 ? `<span>${F.plot ? "Đã khoanh vùng – kéo lại để đổi" : "Chưa có vùng vẽ"}</span>` :
    sel ? `<b>${ufEsc((UF_KEYS.find(k=>k[0] === sel.k) || [,""])[1])}</b>${sel.k === "text" ? `<input id="ufTxt" value="${ufEsc(sel.v)}" placeholder="nội dung" style="flex:1;min-width:140px">` : ""}
      <label>Cỡ <select id="ufFs">${[6,7,8,9,10,11,12,14,16,18,20].map(n=>`<option ${n === (sel.fs || 9) ? "selected" : ""}>${n}</option>`).join("")}</select></label><button id="ufDel">🗑 Xoá ô</button><button id="ufDesel">Bỏ chọn</button>` :
    `<span>${F.fields.length} ô thông tin</span>`;
  M.innerHTML = `<div class="ufh"><button id="ufX">✕</button><b>${UFE.isNew ? "Form mới" : "Sửa form"} · bước ${s}/3</b>${s > 1 ? '<button id="ufBack">‹ Lùi</button>' : ""}${s < 3 ? '<button class="pri" id="ufNext">Tiếp ›</button>' : '<button class="pri" id="ufSave">Lưu form</button>'}</div>
    <div class="ufn">${note}</div><div class="ufst" id="ufSt">${F.bg ? `<div class="ufpg" id="ufPg"><img src="${F.bg}" alt="">${F.plot ? `<div class="ufpl" style="left:${F.plot.x*100}%;top:${F.plot.y*100}%;width:${F.plot.w*100}%;height:${F.plot.h*100}%">VÙNG MẶT BẰNG</div>` : ""}
      ${s === 3 ? F.fields.map((f, i)=>`<div class="uffd${i === UFE.sel ? " on" : ""}" data-i="${i}" style="left:${f.x*100}%;top:${f.y*100}%">${ufEsc(f.k === "text" ? (f.v || "chữ") : /^(acc|rej)$/.test(f.k) ? "✕" : ufVal(f, 0, 2) || (UF_KEYS.find(k=>k[0] === f.k) || [,""])[1].split(" ")[0])}</div>`).join("") : ""}</div>` : '<div class="ufempty" style="color:#cfd8df">Chưa có ảnh form</div>'}</div>
    <div class="ufb">${bar}</div>`;
  ufFit(); ufWire();
}
function ufFit(){ const st = $("ufSt"), pg = $("ufPg"); if(!st || !pg) return;
  const W = st.clientWidth - 16, H = st.clientHeight - 16, k = Math.min(W/UF_W, H/UF_H); pg.style.width = UF_W*k + "px"; pg.style.height = UF_H*k + "px";
  pg.querySelectorAll(".uffd").forEach(d=>{ const f = UFE.F.fields[+d.dataset.i]; d.style.fontSize = ((f.fs || 9)*0.3528*k).toFixed(1) + "px"; }); }
function ufWire(){
  const F = UFE.F, pg = $("ufPg"), on = (id, ev, fn)=>{ const e = $(id); if(e) e[ev] = fn; };
  on("ufX", "onclick", ufClose);
  on("ufBack", "onclick", ()=>{ UFE.step--; UFE.sel = -1; ufRender(); });
  on("ufNext", "onclick", ()=>{ if(UFE.step === 1){ F.name = ($("ufName").value || "").trim(); if(!F.bg) return toast("Chọn ảnh form trước"); if(!F.name) return toast("Đặt tên form"); }
    if(UFE.step === 2 && !F.plot) return toast("Kéo khoanh vùng vẽ mặt bằng trước"); UFE.step++; ufRender(); });
  on("ufName", "oninput", e=>{ F.name = e.target.value; });
  on("ufPickImg", "onclick", ()=>ufFile("image/*,application/pdf,.pdf", async f=>{ try{ const r = /\.pdf$/i.test(f.name) || f.type === "application/pdf" ? await ufPdfImg(f) : await ufImg(f); F.bg = r.bg; if(!F.name) F.name = f.name.replace(/\.\w+$/, "");
    if(r.ar < 1) toast("Ảnh đang dọc – form sẽ được kéo theo khổ A3 ngang"); ufRender(); }catch(e){ toast(e.message); } }));
  on("ufSave", "onclick", ()=>{ const L = ufList(), i = L.findIndex(x=>x.id === F.id); if(i >= 0) L[i] = F; else L.push(F);
    if(!ufSaveList(L)) return; REP.page1 = "u:" + F.id; ufClose(); toast("Đã lưu form " + F.name); ufDone(UFE.after); });
  const sel = F.fields[UFE.sel];
  if(sel){ on("ufTxt", "oninput", e=>{ sel.v = e.target.value; const d = pg.querySelector(`.uffd[data-i="${UFE.sel}"]`); if(d) d.textContent = sel.v || "chữ"; });
    on("ufFs", "onchange", e=>{ sel.fs = +e.target.value; ufFit(); });
    on("ufDel", "onclick", ()=>{ F.fields.splice(UFE.sel, 1); UFE.sel = -1; ufRender(); });
    on("ufDesel", "onclick", ()=>{ UFE.sel = -1; ufRender(); }); }
  if(!pg) return;
  const rel = e=>{ const r = pg.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left)/r.width)), Math.min(1, Math.max(0, (e.clientY - r.top)/r.height))]; };
  if(UFE.step === 2){ let a = null, box = null;
    pg.onpointerdown = e=>{ a = rel(e); pg.setPointerCapture(e.pointerId); box = pg.querySelector(".ufpl") || pg.appendChild(Object.assign(document.createElement("div"), {className:"ufpl", textContent:"VÙNG MẶT BẰNG"})); };
    pg.onpointermove = e=>{ if(!a) return; const b = rel(e); Object.assign(box.style, {left: Math.min(a[0], b[0])*100 + "%", top: Math.min(a[1], b[1])*100 + "%", width: Math.abs(b[0] - a[0])*100 + "%", height: Math.abs(b[1] - a[1])*100 + "%"}); };
    pg.onpointerup = e=>{ if(!a) return; const b = rel(e), w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]);
      if(w > 0.05 && h > 0.05) F.plot = {x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w, h}; else toast("Vùng quá nhỏ – kéo rộng hơn"); a = null; ufRender(); };
  }
  if(UFE.step === 3){ let drag = null;
    pg.onpointerdown = e=>{ const d = e.target.closest(".uffd");
      if(d){ const i = +d.dataset.i, p = rel(e), f = F.fields[i]; drag = {i, d, dx: f.x - p[0], dy: f.y - p[1], moved: false}; pg.setPointerCapture(e.pointerId); return; }
      const p = rel(e);
      mpick({title:"Ô thông tin", menu:true, items: UF_KEYS.map(([k, l])=>({val:k, label:l})), onPick: k=>{ F.fields.push({k, x:p[0], y:p[1], fs: /acc|rej/.test(k) ? 14 : 9, v: k === "text" ? "" : undefined}); UFE.sel = F.fields.length - 1; ufRender(); if(k === "text") setTimeout(()=>{ const t = $("ufTxt"); if(t) t.focus(); }, 50); }});
    };
    pg.onpointermove = e=>{ if(!drag) return; const p = rel(e), f = F.fields[drag.i]; f.x = Math.min(1, Math.max(0, p[0] + drag.dx)); f.y = Math.min(1, Math.max(0, p[1] + drag.dy)); drag.moved = true;
      drag.d.style.left = f.x*100 + "%"; drag.d.style.top = f.y*100 + "%"; };
    pg.onpointerup = ()=>{ if(!drag) return; const i = drag.i; drag = null; UFE.sel = i; ufRender(); };
  }
}
window.addEventListener("resize", ()=>{ const M = document.getElementById("ufEd"); if(M && !M.hidden) ufFit(); });
