/* =====================================================================
   DIMENSIONAL CONTROL PRO – lớp nối cho bản WEB (iPad / trình duyệt)
   ---------------------------------------------------------------------
   Cấp window.api giống preload.js (Windows) / android-bridge.js (Android) để giao diện chạy y nguyên.
     cổng COM / Bluetooth   → KHÔNG có (Safari không cho web kết nối Bluetooth máy toàn đạc):
                              dùng Nạp GSI, hoặc xem kết quả trực tiếp qua mã QR của máy chính (PC / Android)
     lưu file               → bảng Chia sẻ của iPad (Lưu vào Tệp, AirDrop, Zalo…) hoặc tải về
     in PDF                 → trang báo cáo + hộp In của iPad (Chia sẻ → In → chụm 2 ngón để Lưu PDF)
     thư mục dữ liệu / job  → lưu trong trình duyệt (IndexedDB). NÊN "Thêm vào MH chính" để dữ liệu không bị xoá
   ===================================================================== */
(function(){
  "use strict";
  if(window.api) return;                                                     // Electron (Windows) đã có window.api
  const C = window.Capacitor; if(C && C.isNativePlatform && C.isNativePlatform()) return;   // app Android dùng android-bridge.js
  const today = ()=>{ const d = new Date(), z = n=>String(n).padStart(2, "0"); return `${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}`; };
  const L = { line:[], status:[], log:[] };
  const emit = (k, v)=>L[k].forEach(f=>{ try{ f(v); }catch(e){ console.error(e); } });
  const log = m=>emit("log", m);
  const utf8 = s=>new TextEncoder().encode(s);
  const latin1 = str=>{ const u = new Uint8Array(str.length); for(let i=0;i<str.length;i++) u[i] = str.charCodeAt(i) & 255; return u; };
  const b64 = u8=>{ let s = ""; for(let i=0;i<u8.length;i+=0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i+0x8000)); return btoa(s); };
  const unb64 = s=>{ const b = atob(s), u = new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i] = b.charCodeAt(i); return u; };

  /* ---------- kho dữ liệu trong trình duyệt (IndexedDB: đường dẫn → Uint8Array) ---------- */
  let dbP = null;
  // 1.62.10: trình duyệt (Chrome Android) có thể tự ĐÓNG kết nối khi app chạy nền lâu / thiếu bộ nhớ → "database connection is closing".
  // Khi đó mở lại kết nối và chạy lại giao dịch 1 lần (trước đây lỗi luôn → không sao lưu / không lưu được job).
  const db = ()=>dbP || (dbP = new Promise((res, rej)=>{ const r = indexedDB.open("dcp-web", 1); r.onupgradeneeded = ()=>r.result.createObjectStore("f");
    r.onsuccess = ()=>{ const d = r.result; d.onclose = ()=>{ dbP = null; }; d.onversionchange = ()=>{ try{ d.close(); }catch(e){} dbP = null; }; res(d); };
    r.onerror = ()=>{ dbP = null; rej(r.error); }; }));
  const tx1 = async (mode, fn)=>{ const d = await db(); return new Promise((res, rej)=>{ const t = d.transaction("f", mode), s = t.objectStore("f"); const r = fn(s); t.oncomplete = ()=>res(r && r.result); t.onerror = ()=>rej(t.error); t.onabort = ()=>rej(t.error || new Error("IndexedDB abort")); }); };
  const tx = async (mode, fn)=>{ try{ return await tx1(mode, fn); }catch(e){
    if(!/closing|closed|InvalidState/i.test(String(e && (e.name + " " + e.message)))) throw e;
    dbP = null; return tx1(mode, fn); } };
  const put = (k, u8)=>tx("readwrite", s=>s.put(u8, k));
  const get = k=>tx("readonly", s=>s.get(k));
  const del = k=>tx("readwrite", s=>s.delete(k));
  const keys = ()=>tx("readonly", s=>s.getAllKeys());
  const getText = async k=>{ const u = await get(k); return u ? new TextDecoder().decode(u) : null; };
  try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}

  /* ---------- lưu file: bảng Chia sẻ (iPad) hoặc tải về ---------- */
  const MIME = n=>/\.pdf$/i.test(n) ? "application/pdf" : /\.csv$/i.test(n) ? "text/csv" : /\.xlsx$/i.test(n) ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : /\.json$/i.test(n) ? "application/json" : /\.html?$/i.test(n) ? "text/html" : "application/octet-stream";
  function download(blob, name){ const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 60000); }
  async function saveAndShare(u8, name){
    const blob = new Blob([u8], { type: MIME(name) });
    try{ const f = new File([blob], name, { type: blob.type });
      if(navigator.canShare && navigator.canShare({ files: [f] })){ await navigator.share({ files: [f], title: name }); return name; } }catch(e){ if(e && e.name === "AbortError") return name; }
    // hết hạn "chạm của người dùng" (iOS) → hiện nút Lưu để chạm lại
    saveSheet(blob, name); return name;
  }
  function saveSheet(blob, name){
    const o = document.createElement("div"); o.className = "wbsheet";
    o.innerHTML = `<div class="wbbox"><b>File đã sẵn sàng</b><p>${name.replace(/</g, "&lt;")}</p><button class="primary" data-a="share">Lưu / Chia sẻ</button><button data-a="dl">Tải về</button><button data-a="x">Đóng</button></div>`;
    o.onclick = async e=>{ const a = e.target.dataset && e.target.dataset.a; if(!a && e.target !== o) return;
      if(a === "share"){ try{ await navigator.share({ files: [new File([blob], name, { type: blob.type })], title: name }); }catch(err){ if(!(err && err.name === "AbortError")) download(blob, name); } }
      else if(a === "dl") download(blob, name);
      o.remove(); };
    document.body.appendChild(o);
  }
  // chọn file (Tệp, iCloud, Zalo…) qua <input type=file>
  function pick(accept, multiple){
    return new Promise(res=>{ const i = document.createElement("input"); i.type = "file"; i.accept = accept || ""; i.multiple = !!multiple; i.style.display = "none";
      i.onchange = ()=>res([...i.files]); i.addEventListener("cancel", ()=>res([])); document.body.appendChild(i); i.click(); setTimeout(()=>i.remove(), 120000); });
  }
  const fileU8 = f=>f.arrayBuffer().then(b=>new Uint8Array(b));

  /* ---------- in báo cáo PDF: trang báo cáo toàn màn hình + nút In ---------- */
  function printSheet(html, name){
    const blob = new Blob([html], { type: "text/html" }), url = URL.createObjectURL(blob);
    const o = document.createElement("div"); o.className = "wbprint";
    o.innerHTML = `<div class="wbph"><b>${name.replace(/</g, "&lt;")}</b><button class="primary" data-a="print">In / Lưu PDF</button><button data-a="tab">Mở tab mới</button><button data-a="html">Lưu HTML</button><button data-a="x" aria-label="Đóng">✕</button></div>
      <p class="wbhint">iPad: bấm <b>In / Lưu PDF</b> → trong hộp In chọn khổ A3 ngang (nếu có) → chụm 2 ngón trên ảnh xem trước hoặc bấm Chia sẻ để <b>Lưu vào Tệp</b> dạng PDF.</p><iframe title="Báo cáo"></iframe>`;
    const fr = o.querySelector("iframe"); fr.src = url;
    o.onclick = e=>{ const a = e.target.dataset && e.target.dataset.a; if(!a) return;
      // trình duyệt lấy tên file PDF theo tiêu đề trang → đặt tạm tên ASCII an toàn (không "–", không dấu) rồi trả lại
      if(a === "print"){ const t0 = document.title, sn = name.replace(/\.pdf$/i, ""); try{ document.title = sn; try{ fr.contentDocument.title = sn; }catch(e2){} fr.contentWindow.focus(); fr.contentWindow.print(); }catch(err){ window.open(url, "_blank"); } setTimeout(()=>{ document.title = t0; }, 1500); }
      else if(a === "tab"){ const w = window.open(url, "_blank"); if(!w) log("Trình duyệt chặn mở tab mới."); }
      else if(a === "html") saveAndShare(utf8(html), name.replace(/\.pdf$/i, "") + ".html");
      else if(a === "x"){ o.remove(); setTimeout(()=>URL.revokeObjectURL(url), 1000); } };
    document.body.appendChild(o);
  }

  /* ---------- bản vẽ đang dùng ---------- */
  const CUR = "BanVe/current";
  async function persistCad(u8, name){ await del(CUR + ".bin"); await del(CUR + ".json"); if(!u8) return; await put(CUR + ".bin", u8); await put(CUR + ".json", utf8(JSON.stringify({ name }))); }
  async function curCad(){ const m = await getText(CUR + ".json"); if(!m) return null; const u8 = await get(CUR + ".bin"); return u8 ? { name: JSON.parse(m).name, u8 } : null; }
  const parseCad = (u8, name)=>window.CADWEB.parseCadFile(u8, name);

  const isIpad = /iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  window.api = {
    platform: "web",
    listPorts: async ()=>{ log("Bản web (iPad / trình duyệt) không kết nối trực tiếp máy toàn đạc được: Safari không cho trang web dùng Bluetooth. Cách làm: Nạp file GSI từ máy, hoặc quét mã QR ở máy chính (PC / Android) để xem kết quả trực tiếp."); return []; },
    open: ()=>{ log("Bản web không kết nối máy toàn đạc được – dùng Nạp GSI hoặc mã QR của máy chính."); emit("status", { state: "off", path: "" }); },
    close: async ()=>{ emit("status", { state: "off", path: "" }); },
    write: ()=>{}, setAuto: ()=>{},
    onLine: fn=>L.line.push(fn), onStatus: fn=>L.status.push(fn), onLog: fn=>L.log.push(fn),
    appendPoint: async ()=>{},
    saveCsv: async (csv)=>saveAndShare(utf8(csv), `DimensionalControl_points_${today()}.csv`),
    saveFile: async (content, name)=>saveAndShare(typeof content === "string" ? latin1(content) : content, name),
    exportPdf: async (html, name)=>{ printSheet(html, name); return name; },
    saveDrawing: (name, text)=>{ persistCad(text ? utf8(text) : null, name || "current.dxf"); },
    loadDrawing: async ()=>{ try{ const c = await curCad(); if(!c) return null; const r = await parseCad(c.u8, c.name); r.name = c.name; return r; }catch(e){ log("Không mở lại được bản vẽ: " + e.message); return null; } },
    openCad: async ()=>{
      const [f] = await pick(".dxf,.dwg"); if(!f) return null;
      const u8 = await fileU8(f);
      try{ const r = await parseCad(u8, f.name); await persistCad(u8, f.name); return r; }catch(e){ return { name: f.name, error: e.message || String(e) }; }
    },
    openText: async ()=>{ const [f] = await pick(""); if(!f) return null; const u8 = await fileU8(f); let text = new TextDecoder().decode(u8); if(text.includes("�")) { try{ text = new TextDecoder("windows-1258").decode(u8); }catch(e){} } return { name: f.name, text }; },
    parseCadText: async (name, text, persist)=>{ const nm = /\.dxf$/i.test(name) ? name : name + ".dxf", u8 = utf8(text); if(persist) await persistCad(u8, nm); try{ return await parseCad(u8, nm); }catch(e){ return { name: nm, error: e.message }; } },
    openDataFolder: async ()=>{ log("Bản web lưu job trong trình duyệt. Dùng Trang chủ › Mở job để xem danh sách, Lưu job để chia sẻ file ra ngoài."); },
    dataFolder: async ()=>"(trình duyệt)",
    jobList: async ()=>{
      const out = [];
      for(const k of await keys()){ if(!/^Job\/.*\.json$/.test(k)) continue;
        try{ const j = JSON.parse(await getText(k)); out.push({ file: k, name: k.split("/").pop(), auto: k.startsWith("Job/TuDong/"), time: j.time || "", size: 0, proj: (j.rep && j.rep.proj) || "", item: (j.rep && j.rep.item) || "",
          npts: (j.pts || []).length, nphotos: (j.photos || []).length, drawing: j.drawingName || "", cal: !!(j.cal && j.cal.T), ver: j.ver || "" }); }catch(e){} }
      out.sort((a, b)=>(a.time < b.time ? 1 : -1)); return out;
    },
    jobPruneAuto: async ()=>{ try{ const fl = (await keys()).filter(k=>/^Job\/TuDong\/Auto_.*\.json$/.test(k)).sort().reverse(); for(const k of fl.slice(20)) await del(k); }catch(e){} },
    // 1.79.0: bản chép file Google Drive để mở khi mất mạng
    driveKeep: async (id, text)=>{ try{ await put("Drive/" + id, utf8(text)); return true; }catch(e){ return false; } },
    driveRead: async id=>getText("Drive/" + id),
    driveDel: async id=>{ await del("Drive/" + id); return true; },
    jobPack: async (json)=>{ try{ const job = JSON.parse(json), c = await curCad(); if(c && c.u8.length < 30e6){ job.drawingName = c.name; job.drawingB64 = b64(c.u8); } return JSON.stringify(job); }catch(e){ return json; } },   // 1.62.0: sao lưu Google Drive
    jobBackup: async (json, opt)=>{
      try{ const auto = !!(opt && opt.auto), d = new Date(), z = n=>String(n).padStart(2, "0"), job = JSON.parse(json);
        let base = `Job_${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
        const nm = job.rep && [job.rep.proj, job.rep.item].filter(Boolean).join("_").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, c=>c === "đ" ? "d" : "D").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[^\x20-\x7E]/g, "").replace(/[\\/:*?"<>|\r\n]+/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
        if(nm) base += "_" + nm; if(auto) base = "Auto_" + base;
        const c = opt && opt.keepDwg ? null : await curCad(); if(c){ job.drawingName = c.name; job.drawingB64 = b64(c.u8); }
        const key = `Job/${auto ? "TuDong/" : ""}${base}.json`, txt = JSON.stringify(job); await put(key, utf8(txt));
        if(!auto && !(opt && opt.noShare)) saveAndShare(utf8(txt), base + ".json");                     // job thủ công: lưu thêm ra Tệp để không mất
        return { ok: true, file: key }; }catch(e){ return { ok: false, error: e.message }; }
    },
    jobOpen: async (file)=>{
      try{ let job, cadU8 = null, cadName = "", fname = "";
        const t = file ? await getText(file) : null;
        if(t){ job = JSON.parse(t); fname = file.split("/").pop(); }
        else { const fl = await pick(".json,.dxf,.dwg", true); const jf = fl.find(f=>/\.json$/i.test(f.name)); if(!jf) return null;
          job = JSON.parse(await jf.text()); fname = jf.name; const df = fl.find(f=>/\.(dxf|dwg)$/i.test(f.name)); if(df){ cadU8 = await fileU8(df); cadName = job.drawingName || df.name; } }
        if(!cadU8 && job.drawingB64){ cadU8 = unb64(job.drawingB64); cadName = job.drawingName || "banve.dxf"; }
        let cad = null;
        if(cadU8){ const nm = /\.(dxf|dwg)$/i.test(cadName) ? cadName : cadName + ".dxf"; cad = await parseCad(cadU8, nm); await persistCad(cadU8, nm); cad.name = cadName; }
        else { await persistCad(null, ""); if(job.drawingFile) log("Job có bản vẽ riêng (" + job.drawingFile + ") – mở lại job và chọn kèm file bản vẽ đó."); }
        delete job.drawingB64; return { job, cad, file: fname };
      }catch(e){ return { error: e.message }; }
    },
    jobOpenText: async (text, name)=>{     // 1.62.3: mở job tải từ Google Drive
      try{ const job = JSON.parse(text); let cadU8 = null, cadName = "";
        if(job.drawingB64){ cadU8 = unb64(job.drawingB64); cadName = job.drawingName || "banve.dxf"; }
        let cad = null;
        if(cadU8){ const nm = /\.(dxf|dwg)$/i.test(cadName) ? cadName : cadName + ".dxf"; cad = await parseCad(cadU8, nm); await persistCad(cadU8, nm); cad.name = cadName; }
        else await persistCad(null, "");
        delete job.drawingB64; return { job, cad, file: name || "saoluu.json" };
      }catch(e){ return { error: e.message }; }
    },
    openGuide: ()=>{ window.open("guide.pdf", "_blank"); },
    phonePush: ()=>{}, onPhoneStatus: ()=>{}, onPhoneCmd: ()=>{},
    // bản quyền: ID = số ngẫu nhiên lưu trong trình duyệt (xoá dữ liệu Safari → ID mới)
    // 1.64.4: tình trạng lưu trữ của trình duyệt (lưu lâu dài hay có thể bị xoá) – app cảnh báo khi chưa được lưu lâu dài
    storageInfo: async ()=>{ const o = {web: true, persisted: null, usage: null, quota: null};
      try{ if(navigator.storage){ if(navigator.storage.persisted) o.persisted = await navigator.storage.persisted();
        if(!o.persisted && navigator.storage.persist) o.persisted = await navigator.storage.persist();
        if(navigator.storage.estimate){ const e = await navigator.storage.estimate(); o.usage = e.usage; o.quota = e.quota; } } }catch(e){}
      return o; },
    deviceInfo: async ()=>{
      // 1.62.5: mở bằng LINK KÍCH HOẠT (#dcp=<ID gốc>.<key>) → dùng lại đúng ID cũ dù trình duyệt đã xoá dữ liệu
      const hm = /[#&]dcp=(web-[0-9a-f]{8,64})\.([0-9A-Za-z-]{20,40})/.exec(location.hash || "");
      // 1.62.11: kho IndexedDB lỗi thì vẫn lấy ID từ localStorage (không tạo ID mới → không phải kích hoạt lại)
      if(hm){ try{ await put("device.id", utf8(hm[1])); }catch(e){} try{ localStorage.setItem("ts16_devraw", hm[1]); }catch(e){} }
      let raw = null; try{ raw = await getText("device.id"); }catch(e){}
      if(!raw){ try{ raw = localStorage.getItem("ts16_devraw"); }catch(e){} }
      if(!raw){ const a = new Uint8Array(16); crypto.getRandomValues(a); raw = "web-" + [...a].map(x=>x.toString(16).padStart(2, "0")).join(""); }
      try{ await put("device.id", utf8(raw)); }catch(e){} try{ localStorage.setItem("ts16_devraw", raw); }catch(e){}
      return { platform: "web", model: isIpad ? "iPad (Safari)" : /iPhone/.test(navigator.userAgent) ? "iPhone (Safari)" : "Trình duyệt", os: navigator.platform || "", raw };
    },
    licLoad: async ()=>(await getText("license.json")) || "",
    licSave: async (json)=>{ await put("license.json", utf8(String(json || ""))); return true; }
  };
  document.documentElement.classList.add("web");
  // ứng dụng ngoại tuyến (mở được khi không có mạng sau lần đầu)
  // Cập nhật bản mới: luôn hỏi sw.js trên mạng (bỏ cache HTTP), kiểm tra lại mỗi lần mở / quay lại app;
  // bản mới cài xong và tiếp quản → tự tải lại trang 1 lần (không phải đóng – mở nhiều lần nữa)
  if("serviceWorker" in navigator && location.protocol === "https:") window.addEventListener("load", ()=>{
    const had = !!navigator.serviceWorker.controller; let done = false;
    navigator.serviceWorker.addEventListener("controllerchange", ()=>{ if(!had || done) return; done = true; try{ sessionStorage.setItem("dcp_upd", "1"); }catch(e){} location.reload(); });
    navigator.serviceWorker.register("sw.js", {updateViaCache: "none"}).then(reg=>{
      const chk = ()=>reg.update().catch(()=>{});
      document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState === "visible") chk(); });
      setInterval(chk, 30*60*1000);
    }).catch(()=>{});
    try{ if(sessionStorage.getItem("dcp_upd")){ sessionStorage.removeItem("dcp_upd"); setTimeout(()=>{ if(typeof toast === "function") toast("Đã cập nhật bản mới " + ((document.querySelector("header.top .brand small") || {}).textContent || ""), 3000); }, 800); } }catch(e){}
  });
  document.addEventListener("DOMContentLoaded", ()=>{
    const st = document.createElement("style");
    st.textContent = `.wbsheet,.wbprint{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font-family:var(--sans,system-ui)}
.wbbox{background:var(--panel,#fff);color:var(--fg,#111);border-radius:12px;padding:18px;width:min(380px,92vw);display:flex;flex-direction:column;gap:10px}.wbbox p{margin:0;word-break:break-all;color:var(--muted,#666)}.wbbox button{min-height:48px;font-size:16px}
.wbprint{flex-direction:column;align-items:stretch;justify-content:flex-start;background:var(--bg,#eee)}
.wbph{display:flex;gap:8px;align-items:center;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top));background:var(--accent,#b45309);color:#fff;flex-wrap:wrap}.wbph b{flex:1 1 160px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wbph button{min-height:42px;padding:0 12px;font-size:15px}.wbhint{margin:0;padding:8px 12px;font-size:14px;background:var(--panel,#fff);color:var(--fg,#111)}
.wbprint iframe{flex:1;border:0;background:#fff;width:100%}
html.web header.top #baud,html.web header.top label.chk{display:none!important}.wbph{box-sizing:border-box;max-width:100vw}.wbph button{flex:none}`;
    document.head.appendChild(st);
    
  });
})();
