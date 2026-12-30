"use strict";
/* ============================================================
   drvsync.js (1.79.0) – đồng bộ Google Drive kiểu "tải về tự động, gửi lên phải hỏi"
   · Tải về: bản MỚI NHẤT của mỗi job + mọi file GSI trên Drive tự chép vào bộ nhớ app (bridge.driveKeep) → mở được khi mất mạng.
     Danh mục: localStorage ts16_drv = {id: {n tên, d ngày, t giờ sửa, s cỡ}}; đang ở mạng di động thì chờ Wi-Fi (bấm "Tải ngay" vẫn tải).
   · Gửi lên: job có thay đổi → thanh hỏi #cldAsk (không che màn đo), bấm Gửi mới gửi. CLOUD.ask === false → tự gửi như trước.
   · Trang Google Drive (điện thoại): danh sách có ô chọn, thanh lệnh Tải về / Đổi tên / Xoá cho nhiều file.
   · Mã QR bản web: không phát được kết quả qua Wi-Fi → hiện mã mở app trên máy khác.
   ============================================================ */
const DRV = {f: {}, busy: false, n: 0, all: 0, err: ""};
try{ DRV.f = JSON.parse(localStorage.getItem("ts16_drv") || "{}") || {}; }catch(e){}
const drvCan = ()=>!!(bridge && bridge.driveKeep);
function drvSave(){ try{ localStorage.setItem("ts16_drv", JSON.stringify(DRV.f)); }catch(e){} }
const drvHas = x=>{ const f = DRV.f[x.id]; return !!f && f.t === x.time; };
// danh sách file đã có trên máy (dùng khi mất mạng), mới nhất trước
function drvLocal(){ return Object.entries(DRV.f).map(([id, f])=>({id, name: f.n, day: f.d, time: f.t, size: f.s})).sort((a, b)=>b.time - a.time); }
// file cần có trên máy: mỗi job bản mới nhất, và mọi file GSI
function drvWant(L){ const S = new Set(); return (L || []).slice().sort((a, b)=>b.time - a.time).filter(x=>{ if(cloudIsGsi(x)) return true; if(S.has(x.name)) return false; S.add(x.name); return true; }); }
// nội dung 1 file: bản trên máy nếu đúng bản, không thì tải từ Drive
async function drvText(x){ if(drvCan() && drvHas(x)){ try{ const t = await bridge.driveRead(x.id); if(t) return t; }catch(e){} delete DRV.f[x.id]; drvSave(); }
  return (await cloudCall({action: "get", id: x.id})).job; }
async function drvGet(x){ const t = (await cloudCall({action: "get", id: x.id})).job; if(!t) throw new Error("file trống");
  if(!(await bridge.driveKeep(x.id, String(t)))) throw new Error("bộ nhớ máy không đủ");
  DRV.f[x.id] = {n: x.name, d: x.day, t: x.time, s: x.size || t.length}; drvSave(); }
// tải các file còn thiếu; what = danh sách chỉ định (bấm tay)
async function drvSync(L, what){
  if(!drvCan() || DRV.busy) return 0; const N = (what || drvWant(L)).filter(x=>!drvHas(x));
  if(!what){ const by = new Map(L.map(x=>[x.id, x])); let ch = false; Object.keys(DRV.f).forEach(id=>{ const x = by.get(id); if(x && x.name !== DRV.f[id].n && x.time === DRV.f[id].t){ DRV.f[id].n = x.name; ch = true; } }); if(ch) drvSave(); }
  if(!N.length) return 0; DRV.busy = true; DRV.n = 0; DRV.all = N.length; DRV.err = ""; let n = 0; drvPaint();
  try{ for(const x of N){ if(navigator.onLine === false) break; try{ await drvGet(x); n++; }catch(e){ DRV.err = e.message; if(/bộ nhớ/.test(e.message)) break; } DRV.n++; drvPaint(); }
    // bản cũ của cùng job đã có bản mới hơn trên máy → bỏ cho nhẹ (trên Drive vẫn còn); bản anh tự chọn tải (k) thì giữ
    if(what) what.forEach(x=>{ if(DRV.f[x.id]) DRV.f[x.id].k = 1; });
    const nw = {}; Object.values(DRV.f).forEach(f=>{ if(!cloudIsGsi({name: f.n})) nw[f.n] = Math.max(nw[f.n] || 0, f.t); });
    for(const [id, f] of Object.entries(DRV.f)) if(!f.k && nw[f.n] > f.t){ delete DRV.f[id]; try{ await bridge.driveDel(id); }catch(e){} }
    drvSave();
  } finally { DRV.busy = false; drvPaint(); }
  return n; }
const drvCell = ()=>{ const c = navigator.connection; return !!c && c.type === "cellular"; };
// gọi từ cloudPull (40 giây sau khi mở app rồi mỗi 5 phút)
async function drvPull(L){ if(CLOUD.pull === false || drvCell()) return; const n = await drvSync(L); if(n) toast(`Đã tải ${n} file từ Google Drive về máy`, 2600); }
function drvStat(L){ if(!drvCan()) return ""; if(DRV.busy) return `Đang tải về máy ${DRV.n}/${DRV.all}…`; const W = drvWant(L), h = W.filter(drvHas).length;
  return `Đã có trên máy ${h}/${W.length} file mới nhất${DRV.err && h < W.length ? " · lỗi: " + esc(DRV.err) : drvCell() && h < W.length ? " · chờ Wi-Fi" : ""}`; }

/* ---------- hỏi trước khi gửi lên ---------- */
const DRA = {last: "", sig: ""};
const DRV_PART = ["điểm đo", "điểm đo", "định vị", "ống", "thông tin báo cáo", "đường tâm vẽ", "điểm thiết kế", "bản vẽ"];
function drvDiff(){ if(!CLOUD.lastSig || (CLOUD.lastName && CLOUD.lastName !== cloudName())) return `${pts.length} điểm · job này chưa gửi từ máy này`;
  const a = CLOUD.lastSig.split("|"), b = cloudSig().split("|"), S = new Set(); b.forEach((v, i)=>{ if(v !== a[i]) S.add(DRV_PART[Math.min(i, DRV_PART.length - 1)]); });
  if(a[0] !== b[0]){ S.delete("điểm đo"); return [`điểm đo ${a[0]} → ${b[0]}`, ...S].join(" · "); } return [...S].join(" · ") || "có thay đổi"; }
const drvDirty = ()=>(pts.length || DWG.loaded || (typeof PIPE !== "undefined" && PIPE.list.length)) && cloudSig() !== CLOUD.lastSig;
// force = vừa mở app / quay lại app. Lúc đang bắn liên tục thì chờ ngừng 1 phút mới hỏi
function drvAsk(force){
  const B = $("cldAsk"); if(!drvDirty()){ if(B) B.hidden = true; return; }
  if(B && !B.hidden){ $("cldAskT").textContent = "Thay đổi: " + drvDiff(); return; }
  if(document.hidden || CLOUD_ASK || CLOUD_BUSY || Date.now() < (CLOUD.askTo || 0) || Date.now() < (CLOUD.holdTo || 0)) return;
  const s = cloudSig(), calm = s === DRA.sig; DRA.sig = s; if(!force && !calm) return;
  const D = B || document.createElement("div"); if(!B){ D.id = "cldAsk"; D.setAttribute("role", "status");
    D.innerHTML = '<div><b>Gửi thay đổi lên Google Drive?</b><small id="cldAskT"></small></div><button type="button" class="primary" id="cldAskY">Gửi</button><button type="button" id="cldAskN">Để sau</button>'; document.body.appendChild(D);
    $("cldAskY").onclick = ()=>{ D.hidden = true; cloudUpload(true); };
    $("cldAskN").onclick = ()=>{ D.hidden = true; CLOUD.askTo = Date.now() + 30*60000; cloudSave(); toast("Chưa gửi. Job vẫn lưu trên máy, 30 phút nữa hỏi lại", 2600); }; }
  $("cldAskT").textContent = "Thay đổi: " + drvDiff(); D.hidden = false; }
// hỏi có chờ trả lời (trước khi tạo job mới)
function drvConfirm(){ return new Promise(res=>{ let ok = false; mpick({menu: true, title: "Gửi job đang mở lên Google Drive?", items: [{val: "y", label: "Gửi lên Google Drive", sub: "Thay đổi: " + drvDiff()}, {val: "n", label: "Không gửi", sub: "chỉ sao lưu trên máy này"}], onPick: v=>{ ok = v === "y"; }});
  const M = $("mpick"), ob = new MutationObserver(()=>{ if(M.hidden){ ob.disconnect(); setTimeout(()=>res(ok), 0); } }); ob.observe(M, {attributes: true, attributeFilter: ["hidden"]}); }); }

/* ---------- trang Google Drive: chọn nhiều file ---------- */
let DVP = null;
function drvPaint(){ if(DVP && LP.cur === DVP.page && lpOn()) DVP.paint(); }
async function jobDrivePage(){
  let cl = null; const S = new Set(), F = {q: "", day: ""};
  const plain = t=>String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").replace(/_/g, " ").toLowerCase();
  const all = ()=>cl && cl.list || [], shown = ()=>{ const q = plain(F.q).trim(); return all().filter(x=>(!F.day || x.day === F.day) && (!q || plain(x.name).includes(q))); };
  const load = async ()=>{ cl = null; CLOUD_V = null; S.clear(); if(LP.cur === page) lpRender(); cl = await cloudList(); if(LP.cur === page) lpRender(); if(cl.list && !cl.off) drvPull(cl.list); };
  const sel = ()=>all().filter(x=>S.has(x.id));
  const paint = ()=>{ const E = $("dvL"); if(!E) return; const V = shown(); [...S].forEach(id=>{ if(!V.some(x=>x.id === id)) S.delete(id); });      // file bị lọc ẩn thì bỏ chọn, tránh xoá nhầm
    if($("dvSt")) $("dvSt").innerHTML = drvStat(all());
    E.innerHTML = V.length ? `<div class="dvr dvh"><button type="button" class="dvc" data-k="all" aria-pressed="${S.size === V.length}">${LP_CB(S.size === V.length)}<b>${S.size ? `Đã chọn ${S.size}/${V.length}` : `Chọn tất cả (${V.length})`}</b></button></div>` + V.map(x=>{ const f = cloudFmt(x), on = S.has(x.id), i = all().indexOf(x);
        return `<div class="dvr${on ? " on" : ""}"><button type="button" class="dvc" data-k="ck:${i}" aria-pressed="${on}" aria-label="Chọn ${esc(f.nm)}">${LP_CB(on)}</button><button type="button" class="dvo" data-k="cl:${i}"><b>${esc(f.nm)}</b><small>${f.t}${f.kb ? " · " + f.kb : ""}${drvHas(x) ? ' · <span class="dvm">✓ trên máy</span>' : ""}</small></button><button type="button" class="dvc clmore" data-k="cl:${i}" aria-label="Lệnh">⋮</button></div>`; }).join("")
      : `<p class="pdnote">${all().length ? "Không có file nào khớp." : "Chưa có bản sao lưu nào trên Drive."}</p>`;
    const bt = $("lpBtm"); bt.hidden = !S.size; bt.innerHTML = S.size ? `<button type="button" data-k="mget">Tải về</button><button type="button" data-k="mren">Đổi tên</button><button type="button" data-k="mdel" class="dvx">Xoá</button><button type="button" data-k="mno">Bỏ chọn</button>` : ""; };
  const need = v=>{ if(cl && cl.off){ toast("Đang mất mạng – chưa làm được trên Drive", 2400); return true; } if(!(CLOUD_V >= v)){ cfMsg(cfOld(CLOUD_V)); return true; } return false; };
  const page = { title: "Google Drive", sub: ()=>cl && cl.list ? `${cl.list.length} file${cl.off ? " trên máy · đang mất mạng" : " · DCP-SaoLuu"}` : "Bản sao lưu trên Drive", html: ()=>
      `<section class="pdg">` + lpRow("clnow", "Gửi job hiện tại lên Drive", LP_CH, !CLOUD.url ? "chưa thiết lập" : drvDirty() ? "thay đổi: " + esc(drvDiff()) : "không có thay đổi mới") + (drvCan() && cl && cl.list && !cl.off ? lpRow("sync", "Tải file mới nhất về máy", LP_CH, `<span id="dvSt">${drvStat(cl.list)}</span>`) : "") + lpRow("clset", "Cài đặt sao lưu Google Drive", LP_CH) + `</section>`
      + (cl && cl.list && !cl.off && CLOUD_V < CLOUD_SCRIPT_REN ? `<section class="pdg"><p class="pdnote"><b>Chưa ${CLOUD_V < CLOUD_SCRIPT_DEL ? "đổi tên, xoá" : "đổi tên"} được:</b> mã Apps Script đang là bản ${CLOUD_V}, cần bản ${CLOUD_SCRIPT_GSI}.</p>` + lpRow("clcode", "Chép mã bản " + CLOUD_SCRIPT_GSI, LP_CH, "rồi dán đè trong script.google.com → Triển khai → Quản lý các bản triển khai → ✎ → Phiên bản mới") + `</section>` : "")
      + `<section class="pdg">` + (cl == null ? `<p class="pdnote">Đang đọc Google Drive…</p>`
        : cl.need ? `<p class="pdnote">${esc(cl.msg)}</p>` + (cl.need === "offline" ? lpRow("clre", "Thử lại", LP_CH) : "")
        : `<div class="dvf"><input id="dvQ" type="search" placeholder="Tìm tên file" autocomplete="off" value="${esc(F.q)}"><select id="dvD" aria-label="Lọc theo ngày"><option value="">Mọi ngày</option>${[...new Set(all().map(x=>x.day))].sort().reverse().map(d=>`<option${d === F.day ? " selected" : ""}>${esc(d)}</option>`).join("")}</select></div><div id="dvL"></div>`) + `</section>`,
    onShow: ()=>{ paint(); if($("dvQ")){ $("dvQ").oninput = e=>{ F.q = e.target.value; paint(); }; $("dvQ").onkeydown = e=>e.stopPropagation(); $("dvD").onchange = e=>{ F.day = e.target.value; paint(); }; } },
    act: async k=>{
      if(k === "all"){ const V = shown(); if(S.size === V.length) S.clear(); else V.forEach(x=>S.add(x.id)); paint(); return; }
      if(k.startsWith("ck:")){ const x = all()[+k.slice(3)]; if(x){ S.has(x.id) ? S.delete(x.id) : S.add(x.id); paint(); } return; }
      if(k === "mno"){ S.clear(); paint(); return; }
      if(k === "mget"){ const X = sel(); S.clear(); drvKeepList(X); return; }
      if(k === "mren"){ if(!need(CLOUD_SCRIPT_REN)) drvRename(sel(), load); return; }
      if(k === "mdel"){ if(!need(CLOUD_SCRIPT_DEL)) cloudDel(sel(), load); return; }
      if(k === "sync"){ const n = await drvSync(all()); toast(n ? `Đã tải ${n} file về máy` : DRV.busy ? "Đang tải…" : DRV.err ? "Chưa tải được: " + DRV.err : "Máy đã có đủ file mới nhất", 2400); return; }
      if(k === "clcode"){ const go = async ()=>{ try{ await navigator.clipboard.writeText(cloudScript()); toast(`Đã chép mã bản ${CLOUD_SCRIPT_GSI} – mở script.google.com và dán đè`, 3500); }catch(e){ cloudPage(true); } };
        if(!CLOUD.last) go(); else if(admOn()) adminGate("Chép mã Apps Script", go); else ctrDlg("Chép mã Apps Script", `<div class="plset"><label>Mật khẩu<input id="cldPw" type="password" inputmode="numeric" autocomplete="off"></label><div class="plinf">Mã có chứa khoá Drive của anh nên cần mật khẩu.</div></div>`, ()=>{ if(cloudPassOk($("cldPw").value)) go(); else toast("Sai mật khẩu", 1800); }, "Chép mã"); return; }
      if(k === "clset"){ cloudPage(); return; }
      if(k === "clnow"){ if(await cloudUpload(true)) load(); return; }
      if(k === "clre"){ load(); return; }
      if(k.startsWith("cl:")){ const it = all()[+k.slice(3)]; if(it) cloudMenu(it, CLOUD_V, load, async x=>{ lpClose(); await cloudOpen(x); }); }
    }};
  DVP = {page, paint}; lpOpen(page); cl = await cloudList(); if(LP.cur === page) lpRender(); if(cl.list && !cl.off) drvPull(cl.list);
}
async function drvKeepList(X){ if(!drvCan()){ toast("Máy này chưa hỗ trợ", 2000); return; } const h = X.filter(drvHas); h.forEach(x=>{ DRV.f[x.id].k = 1; }); drvSave(); if(DRV.busy){ toast("Đang tải các file khác, chờ xong rồi bấm lại", 2600); return; }
  const n = await drvSync(null, X), m = X.length - h.length - n; toast(m ? `Tải được ${n}, lỗi ${m} file${DRV.err ? ": " + DRV.err : ""}` : `${X.length} file đã có trên máy, mở được khi mất mạng`, 3000); }
// đổi tên nhiều file 1 lần
function drvRename(X, done){ if(!X.length) return; const base = x=>String(x.name || "").replace(/\.json$/i, ""), cur = cloudName();
  ctrDlg(X.length > 1 ? `Đổi tên ${X.length} file Drive` : "Đổi tên file Drive", `<div class="plset dvn">${X.map((x, i)=>`<label>${cloudFmt(x).t}<input data-n="${i}" type="text" maxlength="100" value="${esc(base(x))}" autocomplete="off"></label>`).join("")}${X.some(x=>base(x) === cur) ? `<div class="plinf bad">Có file của job đang mở: lần gửi sau app tạo lại file theo tên Dự án + Hạng mục.</div>` : ""}</div>`, ()=>{
    const J = X.map((x, i)=>{ let nm = $("ctrDlgB").querySelector(`[data-n="${i}"]`).value.trim().replace(/[\\/:*?"<>|]/g, "_"); if(nm && cloudIsGsi(x) && !/\.\w{2,4}$/.test(nm)) nm += ".gsi"; return {x, nm}; }).filter(o=>o.nm && o.nm !== base(o.x));
    if(!J.length){ toast("Không có tên nào thay đổi", 1800); return; }
    adminGate(`Đổi tên ${J.length} file Google Drive`, async ()=>{ let n = 0; const E = []; toast("Đang đổi tên…", 2000); for(const o of J) try{ await cloudCall({action: "ren", id: o.x.id, name: o.nm}); n++; log(`Đổi tên file Drive: ${base(o.x)} → ${o.nm}`); }catch(e){ E.push(`${o.nm}: ${e.message}`); }
      if(E.length) cfMsg(`Đổi được ${n}/${J.length} file. ${E[0]}`); else toast(`Đã đổi tên ${n} file`, 2200); done(); }); }, "Đổi tên");
  // Enter = sang ô kế tiếp, không gửi luôn khi mới sửa ô đầu
  const I = [...$("ctrDlgB").querySelectorAll("input")]; I.forEach((e, i)=>e.addEventListener("keydown", ev=>{ if(ev.key === "Enter" && I[i + 1]){ ev.preventDefault(); ev.stopImmediatePropagation(); I[i + 1].focus(); } }, true)); }

/* ---------- mã QR ở bản web ---------- */
async function qrWebPage(){
  const u = location.origin + location.pathname.replace(/index\.html$/, "");
  fpanOpen("Mở app trên máy khác", "phone", [], {cls: "qr", top: `<div class="qrw"><p class="fpnote">Mở camera điện thoại quét mã này để mở DIMENSIONAL CONTROL PRO.</p><div id="qrwI"></div><b>${esc(u)}</b><div class="gsiact"><button id="qrwC">Chép link</button><button id="qrwS">Gửi link…</button></div>
    <p class="fpnote">Xem kết quả bắn trực tiếp qua Wi-Fi: mở mã QR trên máy Android hoặc Windows đang nối máy toàn đạc. Bản web không phát được. Từ máy này, gửi job lên Google Drive rồi mở ở máy kia.</p></div>`});
  try{ $("qrwI").innerHTML = `<img alt="Mã QR mở app" src="${await window.QRCode.toDataURL(u, {margin: 2, width: 640})}">`; }catch(e){ $("qrwI").innerHTML = '<p class="fpnote bad">Không tạo được mã QR – dùng Chép link.</p>'; }
  const cp = async ()=>{ try{ await navigator.clipboard.writeText(u); toast("Đã chép link", 1500); }catch(e){ toast(u, 4000); } };
  $("qrwC").onclick = cp; $("qrwS").onclick = async ()=>{ try{ if(navigator.share){ await navigator.share({title: "DIMENSIONAL CONTROL PRO", url: u}); return; } }catch(e){ if(e && e.name === "AbortError") return; } cp(); };
}
