/* ---------- Chữ ký điện tử cho ô Sign của form PTSC (Issued by / Approved by) ----------
   Ký bằng ngón tay / chuột trên khung ký, hoặc nạp file ảnh chữ ký (PNG / JPG – tự bỏ nền trắng).
   Lưu trong báo cáo của job (REP.form.issSignImg / appSignImg + cỡ, dịch ngang / dọc) và lưu làm "chữ ký đã lưu" trên máy để dùng lại cho job khác. */
const SIGN_KEY = "ts16_signs";
function signStore(){ try{ return JSON.parse(localStorage.getItem(SIGN_KEY) || "{}"); }catch(e){ return {}; } }
function signStoreSet(w, img, set){ const s = signStore(); if(img){ s[w] = img; s.set = Object.assign({}, s.set, {[w]: set || {}}); } else delete s[w]; try{ localStorage.setItem(SIGN_KEY, JSON.stringify(s)); }catch(e){ toast("Bộ nhớ máy đầy – chữ ký chỉ lưu trong job này", 3500); } }
// ảnh chữ ký trong ô Sign (toạ độ khung form 1561 × 1080; hàng Sign: y ≈ 1014,5 … 1039)
function formSignSVG(v, w, cx){
  const img = v[w + "SignImg"]; if(!img) return "";
  const k = +v[w + "SignK"] || 1, dx = +v[w + "SignDx"] || 0, dy = +v[w + "SignDy"] || 0, ar = +v[w + "SignAr"] || 3;
  let h = 34*k, wd = h*ar; if(wd > 330*k){ wd = 330*k; h = wd/ar; }   // vừa ô (4 cột ký)
  const x = cx - wd/2 + dx, y = 1026.8 - h/2 + dy;
  return `<image href="${img}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${wd.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`;
}
// 1.70.0: tách nét mực khỏi nền giấy (so với nền xung quanh → bỏ được bóng tối, giữ nét mảnh), làm đậm + dày nét. dark 0…1; col [r, g, b] hoặc null = màu gốc
function signInk(cv, dark, col){
  const c=cv.getContext("2d"),W=cv.width,H=cv.height,im=c.getImageData(0,0,W,H),d=im.data,B=Math.max(8,Math.round(W/60)),gw=Math.ceil(W/B)+1,gh=Math.ceil(H/B)+1;
  const L=new Float32Array(W*H); for(let i=0,j=0;i<d.length;i+=4,j++) L[j]=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
  let g=new Float32Array(gw*gh); for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const v=[];for(let yy=y*B-B;yy<y*B+B;yy+=3)for(let xx=x*B-B;xx<x*B+B;xx+=3)if(xx>=0&&yy>=0&&xx<W&&yy<H)v.push(L[yy*W+xx]);v.sort((a,b)=>a-b);g[y*gw+x]=v.length?v[Math.floor(v.length*.8)]:255;}
  for(let k=0;k<3;k++){const n=g.slice();for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let s=0,m=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const X=x+b,Y=y+a;if(X>=0&&Y>=0&&X<gw&&Y<gh){s+=g[Y*gw+X];m++;}}n[y*gw+x]=s/m;}g=n;}
  const t0=.93, t1=.93-(.42-.27*dark);
  for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j++){const fx=x/B,fy=y/B,ix=Math.min(gw-2,fx|0),iy=Math.min(gh-2,fy|0),u=fx-ix,v=fy-iy,b=(g[iy*gw+ix]*(1-u)+g[iy*gw+ix+1]*u)*(1-v)+(g[(iy+1)*gw+ix]*(1-u)+g[(iy+1)*gw+ix+1]*u)*v,r=L[j]/Math.max(1,b);let a=Math.max(0,Math.min(1,(t0-r)/(t0-t1)));a=a*a*(3-2*a);const i=j*4;d[i+3]=Math.round(255*a);if(col){d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];}}
  // làm dày nét: lấy độ đậm lớn nhất trong bán kính R
  const R=dark*W/2100*3.2; if(R>=.5){const A=new Uint8Array(W*H);for(let j=0;j<A.length;j++)A[j]=d[j*4+3];const n=Math.ceil(R),K=[];for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){const w=Math.max(0,Math.min(1,R+.5-Math.hypot(x,y)));if(w>0&&(x||y))K.push([y*W+x,w]);}
    for(let y=n;y<H-n;y++)for(let x=n;x<W-n;x++){const j=y*W+x;let m=A[j];for(let q=0;q<K.length&&m<255;q++){const v=A[j+K[q][0]]*K[q][1];if(v>m)m=v;}d[j*4+3]=m;}}
  c.putImageData(im,0,0);
}
const SIGN_COL = {blue: [11, 42, 107], black: [17, 17, 17]};
// tự nhận màu mực: xanh / đen; mực màu khác (đỏ…) giữ màu gốc
function signAuto(cv){ const W = cv.width, d = cv.getContext("2d").getImageData(0, 0, W, cv.height).data, L = []; for(let i = 0; i < d.length; i += 28) L.push([0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2], i]); L.sort((a, b)=>a[0] - b[0]); const n = Math.max(20, Math.round(L.length*0.006)), S = L.slice(0, n).reduce((a, [, i])=>[a[0] + d[i], a[1] + d[i+1], a[2] + d[i+2]], [0, 0, 0]).map(v=>v/n);
  return S[0] - S[2] > 45 ? null : S[2] - S[0] > 14 ? SIGN_COL.blue : SIGN_COL.black; }
// ảnh gốc (nền trắng / giấy) → ảnh chữ ký đã xử lý trong canvas out
// rc = [x, y, w, h]: vùng ảnh nạp – chỉ xử lý trong vùng này, tránh mép ảnh tối bị coi là mực
function signProc(raw, out, dark, col, rc){ const [x, y, w, h] = (rc || [0, 0, raw.width, raw.height]).map(Math.round), t = document.createElement("canvas"); t.width = w; t.height = h; t.getContext("2d").drawImage(raw, x, y, w, h, 0, 0, w, h);
  signInk(t, dark, col === "auto" ? signAuto(t) : col === "orig" ? null : SIGN_COL[col]); out.width = raw.width; out.height = raw.height; out.getContext("2d").drawImage(t, x, y); }
// cắt sát nét ký → {url, ar}; tối đa 1200 px ngang (trước đây 700)
function signTrim(cv){
  const c = cv.getContext("2d"), W = cv.width, H = cv.height, d = c.getImageData(0, 0, W, H).data, cx = new Uint32Array(W), cy = new Uint32Array(H);
  for(let y = 0, i = 3; y < H; y++) for(let x = 0; x < W; x++, i += 4) if(d[i] > 90){ cx[x]++; cy[y]++; }
  const f = (a, k)=>{ let i0 = a.findIndex(v=>v >= k), i1 = a.length - 1; while(i1 > i0 && a[i1] < k) i1--; return [i0, i1]; }; let [x0, x1] = f(cx, 2), [y0, y1] = f(cy, 2); if(x0 < 0 || y0 < 0 || x1 - x0 < 4) return null;
  const m = 14; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W - 1, x1 + m); y1 = Math.min(H - 1, y1 + m); const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, 1200/w), o = document.createElement("canvas"); o.width = Math.round(w*k); o.height = Math.max(1, Math.round(h*k)); const g = o.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(cv, x0, y0, w, h, 0, 0, o.width, o.height);
  { const q = g.getImageData(0, 0, o.width, o.height), e = q.data; for(let i = 0; i < e.length; i += 4){ e[i+3] = Math.round(e[i+3]/17)*17; if(!e[i+3]) e[i] = e[i+1] = e[i+2] = 0; } g.putImageData(q, 0, 0); }        // 16 mức đậm nhạt → file nhẹ
  return {url: o.toDataURL("image/png"), ar: o.width/o.height};
}
function signDlg(w){
  const nm = {iss: "Issued by", app: "Approved by", rv1: "Reviewed/Approved by (1)", rv2: "Reviewed/Approved by (2)"}[w] || w; REP.form = REP.form || {};
  let box = $("sgDlg");
  if(!box){ box = document.createElement("div"); box.id = "sgDlg"; box.className = "pvtx"; box.hidden = true;
    box.innerHTML = `<div class="pvtxc sgc" role="dialog" aria-labelledby="sgT"><b id="sgT"></b>
      <div class="sgpad"><canvas id="sgCv" width="2100" height="700"></canvas><span class="sgline"></span><span class="sghint" id="sgHint">Ký vào khung này</span></div>
      <div class="sgrow"><button id="sgClr">Ký lại</button><button id="sgFile">Nạp ảnh chữ ký</button><button id="sgLoad">Chữ ký đã lưu</button><input type="file" id="sgIn" accept="image/png,image/jpeg,image/webp" hidden></div>
      <div class="sgadj"><label>Độ đậm<input id="sgBk" type="range" min="0" max="1" step="0.05" value="0.5"></label><label>Màu mực<select id="sgCol"><option value="auto">Tự nhận</option><option value="blue">Xanh đậm</option><option value="black">Đen</option><option value="orig">Giữ màu gốc</option></select></label></div>
      <div class="sgadj"><label>Cỡ<input id="sgK" type="range" min="0.4" max="2.5" step="0.05"></label><label>Ngang<input id="sgDx" type="range" min="-250" max="250" step="2"></label><label>Dọc<input id="sgDy" type="range" min="-30" max="30" step="1"></label></div>
      <div class="pvtxb"><button id="sgOk" class="pri">Lưu</button><button id="sgDel" class="bad">Xoá chữ ký</button><button id="sgNo">Huỷ</button></div>
      <small>Ảnh nạp vào tự bỏ nền giấy và bóng tối; kéo Độ đậm nếu nét còn nhạt. Cỡ / Ngang / Dọc: chỉnh vị trí chữ ký trong ô Sign. Chữ ký được lưu trong job và lưu lại trên máy để dùng cho job sau.</small></div>`;
    document.body.appendChild(box);
    box.addEventListener("click", e=>{ if(e.target === box) box.hidden = true; });
    $("sgNo").onclick = ()=>{ box.hidden = true; };
    const cv = $("sgCv"), c = cv.getContext("2d"); let last = null;
    const P = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)*cv.width/r.width, (e.clientY - r.top)*cv.height/r.height]; };
    cv.style.touchAction = "none";
    cv.addEventListener("pointerdown", e=>{ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} last = P(e); box._dirty = true; $("sgHint").hidden = true;
      dot(last); });
    // nét ký tay ghi vào ảnh gốc (nền trắng) rồi mới xử lý đậm / màu khi nhấc bút → chỉnh Độ đậm lúc nào cũng được
    const RAW = document.createElement("canvas"); RAW.width = cv.width; RAW.height = cv.height; const rc = RAW.getContext("2d"); let pen = false;
    const both = f=>[c, rc].forEach(g=>{ g.fillStyle = g.strokeStyle = "#0b2a6b"; g.lineCap = g.lineJoin = "round"; f(g); }), dot = p=>{ pen = true; both(g=>{ g.beginPath(); g.arc(p[0], p[1], 6, 0, Math.PI*2); g.fill(); }); };
    cv.addEventListener("pointermove", e=>{ if(!last) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      evs.forEach(ev=>{ const p = P(ev), dd = Math.hypot(p[0] - last[0], p[1] - last[1])*0.43, w = Math.max(3, Math.min(6.5, 7.5 - dd*0.12))*2.33; both(g=>{ g.lineWidth = w; g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); }); last = p; }); });
    let pt = 0; const proc = ()=>{ clearTimeout(pt); pt = 0; if(!box._has) return; const T = document.createElement("canvas"), k = +$("sgBk").value, v = box._base ? Math.max(0, k - box._base.k) : k; if(box._base && v === 0 && $("sgCol").value === box._base.c && !pen){ c.clearRect(0, 0, cv.width, cv.height); c.drawImage(box._base.im, 0, 0); return; }
      signProc(RAW, T, v, $("sgCol").value, box._rect); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(T, 0, 0); }; box._proc = proc; box._flush = ()=>{ if(pt) proc(); };
    ["sgBk", "sgCol"].forEach(id=>$(id).addEventListener("input", ()=>{ if(!box._has) return; box._dirty = true; clearTimeout(pt); pt = setTimeout(proc, 120); }));
    const up = ()=>{ if(!last) return; last = null; box._has = true; clearTimeout(pt); pt = setTimeout(proc, 700); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    box._clear = ()=>{ clearTimeout(pt); pt = 0; pen = false; c.clearRect(0, 0, cv.width, cv.height); rc.fillStyle = "#fff"; rc.fillRect(0, 0, RAW.width, RAW.height); box._dirty = box._has = false; box._base = box._rect = null; $("sgHint").hidden = false; };
    // set = {k, c}: chữ ký đã xử lý trước đó → giữ nguyên, chỉ làm đậm thêm phần chênh; không có set = ảnh mới nạp
    box._img = (src, set)=>new Promise((ok, no)=>{ const im = new Image(); im.onload = ()=>{ box._clear(); const s = Math.min((cv.width - 40)/im.width, (cv.height - 40)/im.height), w2 = im.width*s, h2 = im.height*s; rc.imageSmoothingQuality = "high";
        if(!set){ const t = document.createElement("canvas"); t.width = Math.round(w2); t.height = Math.round(h2); const g = t.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, t.width, t.height); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, t.width, t.height);
          box._rect = [Math.ceil((cv.width - w2)/2), Math.ceil((cv.height - h2)/2), Math.floor(w2) - 1, Math.floor(h2) - 1]; rc.drawImage(t, (cv.width - w2)/2, (cv.height - h2)/2); }
        else { rc.drawImage(im, (cv.width - w2)/2, (cv.height - h2)/2, w2, h2); const b = document.createElement("canvas"); b.width = cv.width; b.height = cv.height; const bg = b.getContext("2d"); bg.imageSmoothingQuality = "high"; bg.drawImage(im, (cv.width - w2)/2, (cv.height - h2)/2, w2, h2); box._base = {im: b, k: set.k, c: set.c}; $("sgBk").value = set.k; $("sgCol").value = set.c; }
        box._has = box._dirty = true; $("sgHint").hidden = true; proc(); ok(); }; im.onerror = ()=>no(new Error("ảnh lỗi")); im.src = src; });
    $("sgClr").onclick = ()=>box._clear();
    $("sgFile").onclick = ()=>$("sgIn").click();
    $("sgIn").onchange = e=>{ const f = e.target.files[0]; e.target.value = ""; if(!f) return; const r = new FileReader();
      r.onload = ()=>box._img(r.result).then(()=>toast("Đã nạp ảnh – kéo Độ đậm nếu cần", 1800)).catch(err=>alertBox("Không đọc được ảnh: " + err.message)); r.readAsDataURL(f); };
    $("sgIn").addEventListener("click", e=>e.stopPropagation());
  }
  const F = REP.form, st = signStore();
  $("sgT").textContent = "Chữ ký – " + nm;
  box._clear();
  $("sgBk").value = 0.5; $("sgCol").value = "auto"; const setOf = o=>({k: +(o.SignBk || 0), c: o.SignCol || "orig"});
  if(F[w + "SignImg"]) box._img(F[w + "SignImg"], setOf({SignBk: F[w + "SignBk"], SignCol: F[w + "SignCol"]})).then(()=>{ box._dirty = false; });
  $("sgK").value = +F[w + "SignK"] || 1; $("sgDx").value = +F[w + "SignDx"] || 0; $("sgDy").value = +F[w + "SignDy"] || 0;
  $("sgLoad").disabled = !(st[w] || st.iss || st.app);
  $("sgLoad").onclick = ()=>{ const s = signStore(), img = s[w] || s.iss || s.app; if(img) box._img(img, setOf((s.set || {})[s[w] ? w : s.iss ? "iss" : "app"] || {})); };
  const live = ()=>{ if(!F[w + "SignImg"]) return; F[w + "SignK"] = +$("sgK").value; F[w + "SignDx"] = +$("sgDx").value; F[w + "SignDy"] = +$("sgDy").value; signApply(); };
  ["sgK", "sgDx", "sgDy"].forEach(id=>$(id).oninput = live);
  $("sgDel").onclick = ()=>{ box.hidden = true; signSnap(); ["SignImg", "SignAr", "SignK", "SignDx", "SignDy", "SignBk", "SignCol"].forEach(s=>delete F[w + s]); signApply(); toast("Đã xoá chữ ký " + nm, 1500); };
  $("sgOk").onclick = ()=>{
    if(box._dirty){ box._flush(); const t = signTrim($("sgCv")); if(!t){ alertBox("Khung ký đang trống – hãy ký hoặc nạp ảnh chữ ký."); return; }
      signSnap(); F[w + "SignImg"] = t.url; F[w + "SignAr"] = +t.ar.toFixed(3); F[w + "SignBk"] = +$("sgBk").value; F[w + "SignCol"] = $("sgCol").value; signStoreSet(w, t.url, {SignBk: F[w + "SignBk"], SignCol: F[w + "SignCol"]}); }
    else if(!F[w + "SignImg"]){ alertBox("Khung ký đang trống – hãy ký hoặc nạp ảnh chữ ký."); return; }
    F[w + "SignK"] = +$("sgK").value; F[w + "SignDx"] = +$("sgDx").value; F[w + "SignDy"] = +$("sgDy").value;
    box.hidden = true; signApply(); toast("Đã lưu chữ ký " + nm, 1500); };
  box.hidden = false; if(typeof dlgGuard === "function") dlgGuard(box);
}
function signSnap(){ try{ if(typeof pvSnap === "function" && !$("pv").hidden) pvSnap(); }catch(e){} }
function signApply(){ try{ localStorage.setItem("ts16_rep", JSON.stringify(REP)); }catch(e){} try{ if(!$("pv").hidden) pvRender(true); }catch(e){} }
// nút "✍ Ký" cạnh ô Issued by / Approved by – Sign trong bảng thông tin form
document.addEventListener("click", e=>{ const b = e.target.closest && e.target.closest("[data-sign]"); if(b){ e.preventDefault(); signDlg(b.dataset.sign); } });
