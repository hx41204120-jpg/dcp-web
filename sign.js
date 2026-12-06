/* ---------- Chữ ký điện tử cho ô Sign của form PTSC (Issued by / Approved by) ----------
   Ký bằng ngón tay / chuột trên khung ký, hoặc nạp file ảnh chữ ký (PNG / JPG – tự bỏ nền trắng).
   Lưu trong báo cáo của job (REP.form.issSignImg / appSignImg + cỡ, dịch ngang / dọc) và lưu làm "chữ ký đã lưu" trên máy để dùng lại cho job khác. */
const SIGN_KEY = "ts16_signs";
function signStore(){ try{ return JSON.parse(localStorage.getItem(SIGN_KEY) || "{}"); }catch(e){ return {}; } }
function signStoreSet(w, img){ const s = signStore(); if(img) s[w] = img; else delete s[w]; try{ localStorage.setItem(SIGN_KEY, JSON.stringify(s)); }catch(e){} }
// ảnh chữ ký trong ô Sign (toạ độ khung form 1561 × 1080; hàng Sign: y ≈ 1014,5 … 1039)
function formSignSVG(v, w, cx){
  const img = v[w + "SignImg"]; if(!img) return "";
  const k = +v[w + "SignK"] || 1, dx = +v[w + "SignDx"] || 0, dy = +v[w + "SignDy"] || 0, ar = +v[w + "SignAr"] || 3;
  let h = 34*k, wd = h*ar; if(wd > 330*k){ wd = 330*k; h = wd/ar; }   // vừa ô (4 cột ký)
  const x = cx - wd/2 + dx, y = 1026.8 - h/2 + dy;
  return `<image href="${img}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${wd.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`;
}
// bỏ nền trắng + cắt sát nét ký → {url, ar}
function signTrim(cv, white){
  const c = cv.getContext("2d"), W = cv.width, H = cv.height, im = c.getImageData(0, 0, W, H), d = im.data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for(let i = 0; i < d.length; i += 4){
    if(white){ const l = 0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2]; if(l >= 225) d[i+3] = 0; else if(l > 160) d[i+3] = Math.round(d[i+3]*(225 - l)/65); }
    if(d[i+3] > 24){ const p = i >> 2, x = p % W, y = (p - x)/W; if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; } }
  if(x1 < 0) return null;
  c.putImageData(im, 0, 0);
  const m = 6; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W - 1, x1 + m); y1 = Math.min(H - 1, y1 + m);
  const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext("2d").drawImage(cv, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  // giới hạn cỡ ảnh (nhẹ file job / báo cáo)
  let out = o; const mx = 700; if(o.width > mx){ out = document.createElement("canvas"); out.width = mx; out.height = Math.max(1, Math.round(o.height*mx/o.width)); out.getContext("2d").drawImage(o, 0, 0, out.width, out.height); }
  return {url: out.toDataURL("image/png"), ar: out.width/out.height};
}
function signDlg(w){
  const nm = {iss: "Issued by", app: "Approved by", rv1: "Reviewed/Approved by (1)", rv2: "Reviewed/Approved by (2)"}[w] || w; REP.form = REP.form || {};
  let box = $("sgDlg");
  if(!box){ box = document.createElement("div"); box.id = "sgDlg"; box.className = "pvtx"; box.hidden = true;
    box.innerHTML = `<div class="pvtxc sgc" role="dialog" aria-labelledby="sgT"><b id="sgT"></b>
      <div class="sgpad"><canvas id="sgCv" width="900" height="300"></canvas><span class="sgline"></span><span class="sghint" id="sgHint">Ký vào khung này</span></div>
      <div class="sgrow"><button id="sgClr">Ký lại</button><button id="sgFile">Nạp ảnh chữ ký</button><button id="sgLoad">Chữ ký đã lưu</button><input type="file" id="sgIn" accept="image/png,image/jpeg,image/webp" hidden></div>
      <div class="sgadj"><label>Cỡ<input id="sgK" type="range" min="0.4" max="2.5" step="0.05"></label><label>Ngang<input id="sgDx" type="range" min="-250" max="250" step="2"></label><label>Dọc<input id="sgDy" type="range" min="-30" max="30" step="1"></label></div>
      <div class="pvtxb"><button id="sgOk" class="pri">Lưu</button><button id="sgDel" class="bad">Xoá chữ ký</button><button id="sgNo">Huỷ</button></div>
      <small>Ảnh nạp vào tự bỏ nền trắng. Cỡ / Ngang / Dọc: chỉnh vị trí chữ ký trong ô Sign. Chữ ký được lưu trong job và lưu lại trên máy để dùng cho job sau.</small></div>`;
    document.body.appendChild(box);
    box.addEventListener("click", e=>{ if(e.target === box) box.hidden = true; });
    $("sgNo").onclick = ()=>{ box.hidden = true; };
    const cv = $("sgCv"), c = cv.getContext("2d"); let last = null;
    const P = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)*cv.width/r.width, (e.clientY - r.top)*cv.height/r.height]; };
    cv.style.touchAction = "none";
    cv.addEventListener("pointerdown", e=>{ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} last = P(e); box._dirty = true; $("sgHint").hidden = true;
      c.fillStyle = "#0b2a6b"; c.beginPath(); c.arc(last[0], last[1], 2.6, 0, Math.PI*2); c.fill(); });
    cv.addEventListener("pointermove", e=>{ if(!last) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      evs.forEach(ev=>{ const p = P(ev), dd = Math.hypot(p[0] - last[0], p[1] - last[1]); c.strokeStyle = "#0b2a6b"; c.lineCap = "round"; c.lineJoin = "round";
        c.lineWidth = Math.max(3, Math.min(6.5, 7.5 - dd*0.12)); c.beginPath(); c.moveTo(last[0], last[1]); c.lineTo(p[0], p[1]); c.stroke(); last = p; }); });
    const up = ()=>{ last = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    box._clear = ()=>{ c.clearRect(0, 0, cv.width, cv.height); box._dirty = false; box._white = false; $("sgHint").hidden = false; };
    box._img = (src, white)=>new Promise((ok, no)=>{ const im = new Image(); im.onload = ()=>{ c.clearRect(0, 0, cv.width, cv.height);
        const s = Math.min((cv.width - 20)/im.width, (cv.height - 20)/im.height); const w2 = im.width*s, h2 = im.height*s; c.drawImage(im, (cv.width - w2)/2, (cv.height - h2)/2, w2, h2);
        box._dirty = true; box._white = white; $("sgHint").hidden = true; ok(); }; im.onerror = ()=>no(new Error("ảnh lỗi")); im.src = src; });
    $("sgClr").onclick = ()=>box._clear();
    $("sgFile").onclick = ()=>$("sgIn").click();
    $("sgIn").onchange = e=>{ const f = e.target.files[0]; e.target.value = ""; if(!f) return; const r = new FileReader();
      r.onload = ()=>box._img(r.result, true).then(()=>toast("Đã nạp ảnh – nền trắng sẽ được bỏ khi lưu", 1800)).catch(err=>alertBox("Không đọc được ảnh: " + err.message)); r.readAsDataURL(f); };
    $("sgIn").addEventListener("click", e=>e.stopPropagation());
  }
  const F = REP.form, st = signStore();
  $("sgT").textContent = "Chữ ký – " + nm;
  box._clear();
  if(F[w + "SignImg"]) box._img(F[w + "SignImg"], false).then(()=>{ box._dirty = false; });
  $("sgK").value = +F[w + "SignK"] || 1; $("sgDx").value = +F[w + "SignDx"] || 0; $("sgDy").value = +F[w + "SignDy"] || 0;
  $("sgLoad").disabled = !(st[w] || st.iss || st.app);
  $("sgLoad").onclick = ()=>{ const s = signStore(), img = s[w] || s.iss || s.app; if(img) box._img(img, false); };
  const live = ()=>{ if(!F[w + "SignImg"]) return; F[w + "SignK"] = +$("sgK").value; F[w + "SignDx"] = +$("sgDx").value; F[w + "SignDy"] = +$("sgDy").value; signApply(); };
  ["sgK", "sgDx", "sgDy"].forEach(id=>$(id).oninput = live);
  $("sgDel").onclick = ()=>{ box.hidden = true; signSnap(); ["SignImg", "SignAr", "SignK", "SignDx", "SignDy"].forEach(s=>delete F[w + s]); signApply(); toast("Đã xoá chữ ký " + nm, 1500); };
  $("sgOk").onclick = ()=>{
    if(box._dirty){ const t = signTrim($("sgCv"), !!box._white); if(!t){ alertBox("Khung ký đang trống – hãy ký hoặc nạp ảnh chữ ký."); return; }
      signSnap(); F[w + "SignImg"] = t.url; F[w + "SignAr"] = +t.ar.toFixed(3); signStoreSet(w, t.url); }
    else if(!F[w + "SignImg"]){ alertBox("Khung ký đang trống – hãy ký hoặc nạp ảnh chữ ký."); return; }
    F[w + "SignK"] = +$("sgK").value; F[w + "SignDx"] = +$("sgDx").value; F[w + "SignDy"] = +$("sgDy").value;
    box.hidden = true; signApply(); toast("Đã lưu chữ ký " + nm, 1500); };
  box.hidden = false; if(typeof dlgGuard === "function") dlgGuard(box);
}
function signSnap(){ try{ if(typeof pvSnap === "function" && !$("pv").hidden) pvSnap(); }catch(e){} }
function signApply(){ try{ localStorage.setItem("ts16_rep", JSON.stringify(REP)); }catch(e){} try{ if(!$("pv").hidden) pvRender(true); }catch(e){} }
// nút "✍ Ký" cạnh ô Issued by / Approved by – Sign trong bảng thông tin form
document.addEventListener("click", e=>{ const b = e.target.closest && e.target.closest("[data-sign]"); if(b){ e.preventDefault(); signDlg(b.dataset.sign); } });
