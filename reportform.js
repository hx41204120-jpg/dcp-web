/* ---------- Trang 1 báo cáo theo form PTSC (khung giữ nguyên theo mẫu người dùng gửi; vùng giữa = mặt bằng độ lệch) ----------
   Toạ độ khung theo tờ 1561 × 1080 px của form gốc; in ra khổ A3 ngang (420 mm rộng). */
const FORM_DEF = {title1:"PETROLEUM TECHNICAL SERVICE CORPORATION", title2:"MECHANICAL & CONSTRUCTION", title3:"DIMENSIONAL DRAFT REPORT",
  client:"PVEP-CUU LONG", project:"SU TU TRANG PHASE 2B", contract:"", dwg:"", rev:"", location:"PTSC YARD", item:"", status:"", date:"", checkloc:"",
  result:"auto", refer:"", ambient:"30", equip:"",
  issCompany:"PTSC QA/QC", issName:"", issSign:"", issDate:"", appCompany:"PTSC QA/QC", appName:"", appSign:"", appDate:"", rv1Company:"", rv1Name:"", rv1Sign:"", rv1Date:"", rv2Company:"", rv2Name:"", rv2Sign:"", rv2Date:""};
const FORM_K = 420/1561, FORM_TOP = 3.2;                          // mm / px, lề trên
// vùng vẽ mặt bằng bên trong khung (mm trên trang)
const FORM_PLOT = {x: 30*FORM_K, y: FORM_TOP + 232*FORM_K, w: (1528-30)*FORM_K, h: (860-232)*FORM_K};
/* 1.58.1: form PTSC tự nhớ LẦN NHẬP GẦN NHẤT (lưu trên máy, dùng cho mọi job): ô nào job chưa nhập → lấy giá trị nhập gần nhất.
   Không nhớ: kết quả ACC/REJ (theo từng báo cáo), ngày đo (tự lấy theo giờ bắn), ảnh chữ ký (đã có "chữ ký đã lưu"). */
const FORM_NOLAST = /^(result|date)$|SignImg$/;
function formLast(){ try{ return JSON.parse(localStorage.getItem("ts16_formLast") || "{}") || {}; }catch(e){ return {}; } }
function formRemember(){ if(!REP.form) return; const L = formLast();
  Object.keys(REP.form).forEach(k=>{ if(FORM_NOLAST.test(k)) return; const v = REP.form[k]; if(typeof v === "string" || typeof v === "number") L[k] = v; });
  try{ localStorage.setItem("ts16_formLast", JSON.stringify(L)); }catch(e){} }
function formMerged(){ const L = formLast(), F = REP.form || {}, v = {...FORM_DEF};
  Object.keys(L).forEach(k=>{ if(!FORM_NOLAST.test(k)) v[k] = L[k]; }); Object.keys(F).forEach(k=>v[k] = F[k]); return v; }
function formVals(nBad){
  const v = formMerged();
  const d = s=>{ const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : s; };
  // tự điền những gì app đã biết (người dùng nhập thì ưu tiên)
  // SURVEY DATE: để trống → ngày + giờ bắn điểm đầu tiên (không có giờ bắn thì lấy hôm nay)
  if(!v.date){ const t0 = pts.reduce((m, p)=>p.t > 0 && (!m || p.t < m) ? p.t : m, 0);
    if(t0){ const D = new Date(t0), z = n=>String(n).padStart(2, "0"); const hh = D.getHours(); v.date = `${z(hh % 12 || 12)}:${z(D.getMinutes())} ${hh < 12 ? "AM" : "PM"} ${z(D.getDate())}/${z(D.getMonth()+1)}/${D.getFullYear()}`; } else v.date = today(); }   // giờ (AM/PM) trước, ngày sau
  else v.date = d(v.date);
  v.issDate = d(v.issDate); v.appDate = d(v.appDate);
  if(!v.dwg && DWG.loaded) v.dwg = String(DWG.name || "").replace(/\.(dxf|dwg)$/i, "");
  if(!v.equip) v.equip = REP.inst || "";
  if(!v.item && REP.proj) v.item = REP.proj;
  if(typeof REP_FLI !== "undefined" && REP_FLI != null) v.item = (v.item ? v.item + " · " : "") + levelName(REP_FLI);
  if(v.result === "auto") v.result = nBad == null ? "" : nBad > 0 ? "rej" : "acc";
  return v;
}
function formFrameSVG(v){
  const e = s=>String(s ?? "").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const F = `font-family="Arial, Helvetica, sans-serif" fill="#000"`;
  let FS = 16.5, VX = 0.8;
  const T = (x,y,s)=>`<text transform="translate(${x},${y}) scale(${VX},1)" ${F} font-size="${FS}" letter-spacing="0.3">${e(s)}</text>`;
  const TL = (x,y,s,len,o="")=>`<text x="${x}" y="${y}" ${F} font-size="${FS}" textLength="${len}" lengthAdjust="spacingAndGlyphs" ${o}>${e(s)}</text>`;
  const L = (x1,y1,x2,y2,w=1.3)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="${w}"/>`;
  const X0 = 23, X1 = 1535; let g = "";
  g += `<rect x="${X0}" y="17" width="${X1-X0}" height="${1064-17}" fill="none" stroke="#000" stroke-width="1.6"/>`;
  g += `<rect data-tx="form:title1" x="300" y="32" width="930" height="24" fill="#fff" fill-opacity="0"/><rect data-tx="form:title2" x="300" y="56" width="930" height="22" fill="#fff" fill-opacity="0"/><rect data-tx="form:title3" x="300" y="86" width="930" height="30" fill="#fff" fill-opacity="0"/>`;
  g += `<text x="763.5" y="50" ${F} font-size="19" text-anchor="middle" textLength="${Math.min(700, Math.max(80, String(v.title1).length*9.4))}" lengthAdjust="spacingAndGlyphs">${e(v.title1)}</text>`;
  g += `<text x="763.5" y="72" ${F} font-size="19" text-anchor="middle" textLength="${Math.min(700, Math.max(60, String(v.title2).length*9.4))}" lengthAdjust="spacingAndGlyphs">${e(v.title2)}</text>`;
  g += `<text x="762" y="109" ${F} font-size="23" text-anchor="middle" textLength="${Math.min(800, Math.max(60, String(v.title3).length*11.3))}" lengthAdjust="spacingAndGlyphs">${e(v.title3)}</text>`;
  [125.5,150.5,175,199.5,224].forEach(y=>g += L(X0,y,X1,y));
  g += L(659.5,125.5,659.5,224);
  const rowY = [144,169,194,217];
  // mỗi ô (nhãn + giá trị + vùng trống) bọc trong data-tx="form:<khoá>" → xem trước PDF chạm vào là sửa thẳng
  const lab = (x,y,label,lw,val,key,w)=>`<g data-tx="form:${key}"><rect x="${x - 4}" y="${y - 17}" width="${w || 600}" height="23" fill="#fff" fill-opacity="0"/>` + TL(x,y,label,lw) + (val ? T(x+lw+9,y,val) : "") + `</g>`;
  g += lab(34,rowY[0],"CLIENT:",54,v.client,"client") + lab(33,rowY[1],"PROJECT:",63,v.project,"project") + lab(33,rowY[2],"CONTRACT NO:",97,v.contract,"contract") + lab(33,rowY[3],"DWG NO:",58,v.dwg,"dwg",550) + lab(593,rowY[3],"REV:",25,v.rev,"rev",62);
  g += lab(669,rowY[0],"LOCATION:",73,v.location,"location",860) + lab(669,rowY[1],"ITEM CHECK:",83,v.item,"item",860) + lab(667,rowY[2],"STATUS:",49,v.status,"status",860) + lab(667,rowY[3],"SURVEY DATE:",93,v.date,"date",290) + lab(965,rowY[3],"CHECKING LOCATION:",140,v.checkloc,"checkloc",565);
  FS = 13.5; VX = 1;
  g += TL(30,881,"Approved to proceed:",151);
  g += `<g data-tx="form:resacc">` + TL(230,881,"ACC",27) + `<rect x="226" y="864" width="58" height="24" fill="#fff" fill-opacity="0"/><rect x="261.5" y="868.5" width="17.5" height="16" fill="none" stroke="#000" stroke-width="1.2"/></g>`;
  g += `<g data-tx="form:resrej">` + TL(322,881,"REJ",27) + `<rect x="318" y="864" width="58" height="24" fill="#fff" fill-opacity="0"/><rect x="353.5" y="868.5" width="17.5" height="16" fill="none" stroke="#000" stroke-width="1.2"/></g>`;
  const XX = x=>`<path d="M${x+2.5} 870.5 L${x+15} 882.5 M${x+15} 870.5 L${x+2.5} 882.5" stroke="${v.result === "rej" ? "#c0261e" : "#1d7f3f"}" stroke-width="2.4" stroke-linecap="round"/>`;
  if(v.result === "acc") g += XX(261.5); if(v.result === "rej") g += XX(353.5);
  [891,916,940.5].forEach(y=>g += L(X0,y,X1,y));
  g += L(473.5,891,473.5,916) + L(827.5,891,827.5,916) + L(1181.5,891,1181.5,916);
  g += lab(31,908.5,"Refer to:",60,v.refer,"refer",440);
  g += TL(488,908.5,"All dimensions are in mm",187);
  g += lab(842,908.5,"Ambient Condition:",138,v.ambient + (v.ambient !== "" && /^-?[\d.,]+$/.test(v.ambient) ? "°C" : ""),"ambient",340);
  g += lab(1197,908.5,"Measuring Equipment:",152,v.equip,"equip",340);
  g += L(899.5,916,899.5,940.5);
  g += TL(31,933.5,"Legend:",53);
  g += `<path d="M93 935 c-5 0 -6 -6 -2 -7 c-3 -4 2 -8 6 -6 c1 -4 8 -5 10 -1 c3 -3 9 -1 9 3 c4 0 5 6 1 7 c3 3 -1 7 -5 5 c-1 3 -7 4 -9 1 c-3 2 -8 1 -10 -2z" fill="none" stroke="#d9302b" stroke-width="1.1"/>`;
  g += TL(127,933.5,"Out Of Tolerance; xxxx  Actual dimension; [xxxx] Required dimension; +/−xxx Variances(differences)",745,'xml:space="preserve"');
  g += `<circle cx="924.5" cy="930" r="7" fill="none" stroke="#178a3a" stroke-width="1"/><text x="924.5" y="933" font-family="Arial" fill="#178a3a" font-size="8" text-anchor="middle">±z</text>`;
  g += `<path d="M936 924 V936 H953" fill="none" stroke="#d01c1c" stroke-width="1.6"/><text x="938" y="926" ${F} font-size="8">Y</text><text x="944" y="937" ${F} font-size="11">x</text>`;
  g += TL(969,933.5,"Arrows indicate differences from original point(0,0,0)",383);
  FS = 16; VX = 0.8;
  [965,989.5,1014.5,1039].forEach(y=>g += L(X0,y,X1,y));
  g += L(119.5,940.5,119.5,1064) + L(473.5,940.5,473.5,1064) + L(827.5,940.5,827.5,1064) + L(1181.5,940.5,1181.5,1064);   // 4 cột ký như form PTSC
  const sy = [959,983.5,1008,1033,1057.5];
  g += TL(32,sy[0],"Rev.",24) + TL(32,sy[1],"Company:",63) + TL(32,sy[2],"Name:",39) + TL(32,sy[3],"Sign:",29) + TL(32,sy[4],"Date:",31);
  const SC = [["iss",296.5,"Issued by"],["app",650.5,"Approved by"],["rv1",1004.5,"Reviewed/Approved by"],["rv2",1358.25,"Reviewed/Approved by"]];
  const C = (x,y,s,key,img)=>`<g data-tx="form:${key}"><rect x="${x - 175}" y="${y - 17}" width="350" height="22" fill="#fff" fill-opacity="0"/>` + (img || "") + (s ? `<text x="${x}" y="${y}" ${F} font-size="16" letter-spacing="0.3" text-anchor="middle" transform="translate(${x},0) scale(0.8,1) translate(${-x},0)">${e(s)}</text>` : "") + `</g>`;
  SC.forEach(([w,x,h])=>{ g += `<text x="${x}" y="${sy[0] - 1}" ${F} font-size="16" text-anchor="middle" transform="translate(${x},0) scale(0.8,1) translate(${-x},0)">${h}</text>`;
    g += C(x,sy[1],v[w + "Company"],w + "Company") + C(x,sy[2],v[w + "Name"],w + "Name") + C(x,sy[3],v[w + "Sign"],w + "Sign",formSignSVG(v,w,x)) + C(x,sy[4],v[w + "Date"],w + "Date"); });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1561 1080" width="420mm" height="${(1080*FORM_K).toFixed(2)}mm" style="position:absolute;left:0;top:${FORM_TOP}mm">${g}</svg>`;
}
// trang 1 kiểu form: khung + mặt bằng đặt vào vùng giữa
function formPage1(plot, nBad, total, side, sideW){
  const v = formVals(nBad), P = FORM_PLOT, SW = side ? (sideW || 88.8) : 0, PW = P.w - (SW ? SW + 1.5 : 0);
  return `<section class="page formp">${formFrameSVG(v)}
    <div class="fplot" style="left:${P.x.toFixed(2)}mm;top:${P.y.toFixed(2)}mm;width:${PW.toFixed(2)}mm;height:${P.h.toFixed(2)}mm">${plot.svg}</div>
    ${SW ? `<div class="fside" style="left:${(P.x + PW + 1.5).toFixed(2)}mm;top:${(P.y + 1).toFixed(2)}mm;width:${(SW - 1).toFixed(2)}mm;height:${(P.h - 2).toFixed(2)}mm">${side}</div>` : ""}
    <div class="fscale" style="left:${(P.x+2).toFixed(2)}mm;top:${(P.y+1.5).toFixed(2)}mm">Scale 1:${plot.scale} (A3)</div>
    <div class="pfoot fpf"><span>DIMENSIONAL CONTROL PRO · ${today()}</span><span>Trang 1/${total || 1}</span></div></section>`;
}
/* ---------- bảng nhập thông tin form trong màn xem trước ---------- */
const FORM_FIELDS = [["① Tiêu đề", [["title1","Dòng 1"],["title2","Dòng 2"],["title3","Tên báo cáo"]]],
  ["② Thông tin", [["client","CLIENT"],["location","LOCATION"],["project","PROJECT"],["item","ITEM CHECK (trống = tên công trình)"],["contract","CONTRACT NO"],["status","STATUS","list:DRAFT|FINAL|FOR INFORMATION|RE-INSPECTION"],["dwg","DWG NO (trống = tên bản vẽ)"],["date","SURVEY DATE (trống = ngày giờ bắn điểm đầu tiên)","date"],["rev","REV"],["checkloc","CHECKING LOCATION"]]],
  ["③ Duyệt & điều kiện đo", [["result","Approved to proceed","sel:auto=Tự động theo kết quả (Đạt → ACC, Vượt → REJ)|=Để trống (ký tay)|acc=Đánh dấu ACC|rej=Đánh dấu REJ"],["refer","Refer to"],["ambient","Ambient Condition (°C)"],["equip","Measuring Equipment (trống = máy đo)","list:Leica TS16|Leica TS09|Steel tape|Leica TS16 + Steel tape"]]],
  ["④ Ô ký", [["issCompany","Issued by – Company"],["issName","Issued by – Name"],["issSign","Issued by – Sign"],["issDate","Issued by – Date","date"],["appCompany","Approved by – Company"],["appName","Approved by – Name"],["appSign","Approved by – Sign"],["appDate","Approved by – Date","date"],
    ["rv1Company","Reviewed/Approved (1) – Company"],["rv1Name","Reviewed/Approved (1) – Name"],["rv1Sign","Reviewed/Approved (1) – Sign"],["rv1Date","Reviewed/Approved (1) – Date","date"],
    ["rv2Company","Reviewed/Approved (2) – Company"],["rv2Name","Reviewed/Approved (2) – Name"],["rv2Sign","Reviewed/Approved (2) – Sign"],["rv2Date","Reviewed/Approved (2) – Date","date"]]]];
function formPanelHTML(){
  const v = formMerged(), e = s=>String(s ?? "").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  return FORM_FIELDS.map(([t, fs], gi)=>`<details ${gi < 2 ? "open" : ""}><summary>${t}</summary>` + fs.map(([k, l, ty])=>{
    if(ty && ty.startsWith("sel:")) return `<label>${l}<select data-fk="${k}">${ty.slice(4).split("|").map(o=>{ const [a, b] = o.split("="); return `<option value="${a}" ${v[k] === a ? "selected" : ""}>${b}</option>`; }).join("")}</select></label>`;
    if(ty && ty.startsWith("list:")) return `<label>${l}<input data-fk="${k}" list="fl_${k}" value="${e(v[k])}"><datalist id="fl_${k}">${ty.slice(5).split("|").map(o=>`<option>${o}`).join("")}</datalist></label>`;
    if(/^(iss|app|rv1|rv2)Sign$/.test(k)){ const w = k.slice(0, 3); return `<label>${l}<span class="sgfk"><input data-fk="${k}" type="text" placeholder="chữ (tuỳ chọn)" value="${e(v[k])}"><button type="button" data-sign="${w}">${v[w + "SignImg"] ? "✍ Sửa chữ ký" : "✍ Ký / nạp ảnh"}</button></span></label>`; }
    return `<label>${l}<input data-fk="${k}" type="${ty === "date" ? "date" : "text"}" value="${e(v[k])}"></label>`; }).join("") + `</details>`).join("")
    + `<div class="fpbtns"><button id="fmReset">Về mặc định</button></div>`;
}
