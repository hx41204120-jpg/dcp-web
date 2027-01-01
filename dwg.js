"use strict";
/* =====================================================================
   Bản vẽ DXF · Định vị 2P/4 Point · Độ lệch so với bản vẽ
   Mọi toạ độ bản vẽ được đổi sang mét. Hệ hiển thị = hệ bản vẽ.
   Điểm đo (E,N) được chuyển sang hệ bản vẽ bằng phép Helmert 2D (CAL.T).
   ===================================================================== */

const DWG = { loaded:false, name:"", unitMode:"auto", unitF:1, unitName:"m", ox:0, oy:0,
              path:null, verts:new Float64Array(0), segs:new Float64Array(0), texts:[], ext:null, raw:null };
// 1.60.4: vòng tròn bản vẽ có bán kính (m) – cho Nội suy tâm tự động quét mốc
function dwgCircs(C){ const sn = new Set(), o = []; (C || []).forEach(c=>{ const r = +c[3]; if(!(r > 0.002 && r < 20) || /^defpoints$/i.test(c[2] || "")) return; const k = Math.round(c[0]*1000)+","+Math.round(c[1]*1000)+","+Math.round(r*1000); if(!sn.has(k)){ sn.add(k); o.push({x:c[0], y:c[1], r}); } }); return o; }
const CAL = { n:2, pairs:[], keepScale:true, anchor:"k1", T:null, res:null, capturing:false, open:false, mode:"k", flip:false, rot:0, part:1 };   // part: số PHẦN đang đo (định vị nhiều phần)
const DEVSET = { mode:"auto", R:0.5, tol:13, tolV:2, strOn:true, strRate:3, strPerM:1, strMin:3, strMax:10, htk:"", lines:true, show:true,
                 style:"dimpro", devSrc:"auto", devLayers:[], maxD:1, mem:"none", od:406, bw:300, bh:300, off:85, dir:"design", warn:50, perp:100, kmode:"k2d", sound:true, chains:true, cloud:true, ctrlDev:true };
let DEVVER = 1;            // tăng khi bản vẽ / định vị / cài đặt thay đổi → tính lại độ lệch
let pickCb = null, pickHover = null;

/* ---------- Đổi toạ độ máy → hệ bản vẽ ---------- */
function disp(p){
  const T = p.pT || CAL.T, s = p.sh;        // 1.63.0: điểm thuộc PHẦN cũ (định vị nhiều phần) giữ hệ của phần đó (p.pT)
  const q = !T ? {x:p.E, y:p.N} : {x: T.a*p.E - T.b*p.N + T.c, y: T.b*p.E + T.a*p.N + T.d};
  if(s){ q.x += s.x || 0; q.y += s.y || 0; }          // điểm có "Dịch điểm bắn X/Y" (hệ bản vẽ)
  if(p.ocv){ q.x += p.ocv.x; q.y += p.ocv.y; }         // 1.53: offset độ dày / Ø ống (hông)
  return q;
}

/* ---------- Đọc DXF ---------- */
const UNIT_BY_INS = {1:0.0254, 2:0.3048, 4:0.001, 5:0.01, 6:1};
const UNIT_NAME = {"1":"m","0.01":"cm","0.001":"mm","0.0254":"inch","0.3048":"ft"};

function parseDxfText(text){
  const P = (window.DxfParser && window.DxfParser.default) || window.DxfParser;
  return new P().parseSync(text);
}

function buildDrawing(dxf, unitF){
  const polys = [], verts = [], texts = [], cents = [];
  const blocks = dxf.blocks || {};
  const layers = (dxf.tables && dxf.tables.layer && dxf.tables.layer.layers) || {};
  const hidden = n => { const L = layers[n]; return !!(L && (L.visible === false || L.frozen === true)); };
  const mul = (m,n)=>[m[0]*n[0]+m[2]*n[1], m[1]*n[0]+m[3]*n[1], m[0]*n[2]+m[2]*n[3], m[1]*n[2]+m[3]*n[3], m[0]*n[4]+m[2]*n[5]+m[4], m[1]*n[4]+m[3]*n[5]+m[5]];
  const ap = (m,x,y)=>[m[0]*x+m[2]*y+m[4], m[1]*x+m[3]*y+m[5]];
  const rot = a=>[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0];
  const tr = (x,y)=>[1,0,0,1,x,y];
  const sc = (x,y)=>[x,0,0,y,0,0];
  const ocs = (e,m)=>{ const z = (e.extrusionDirection && e.extrusionDirection.z) ?? e.extrusionDirectionZ; return z < 0 ? mul(m,[-1,0,0,1,0,0]) : m; };

  function arcPts(m,cx,cy,r,a1,a2,out){
    let sweep = a2 - a1; while(sweep <= 0) sweep += Math.PI*2;
    const n = Math.max(4, Math.ceil(sweep/(Math.PI/36)));
    for(let k=0;k<=n;k++){ const a = a1 + sweep*k/n; out.push(ap(m, cx + r*Math.cos(a), cy + r*Math.sin(a))); }
  }
  function bulgePts(m,x1,y1,x2,y2,b,out){
    const th = 4*Math.atan(b), dx = x2-x1, dy = y2-y1, c = Math.hypot(dx,dy);
    if(!c){ return; }
    const r = c/(2*Math.sin(th/2)), h = r*Math.cos(th/2);
    const cx = (x1+x2)/2 - dy/c*h, cy = (y1+y2)/2 + dx/c*h;
    const a1 = Math.atan2(y1-cy, x1-cx), R = Math.abs(r);
    const n = Math.max(2, Math.ceil(Math.abs(th)/(Math.PI/36)));
    for(let k=1;k<n;k++){ const a = a1 + th*k/n; out.push(ap(m, cx + R*Math.cos(a), cy + R*Math.sin(a))); }
  }
  function polyline(m, vs, closed){
    if(!vs || vs.length < 2) return;
    const out = [];
    const N = vs.length, last = closed ? N : N-1;
    out.push(ap(m, vs[0].x, vs[0].y));
    for(let i=0;i<last;i++){
      const a = vs[i], b = vs[(i+1)%N];
      if(a.bulge) bulgePts(m, a.x, a.y, b.x, b.y, a.bulge, out);
      out.push(ap(m, b.x, b.y));
    }
    vs.forEach(v=>verts.push(ap(m, v.x, v.y)));
    polys.push(out);
  }
  function walk(list, m, depth){
    if(!list || depth > 8) return;
    for(const e of list){
      if(hidden(e.layer)) continue;
      try{
        switch(e.type){
          case "LINE": {
            const a = ap(m, e.vertices[0].x, e.vertices[0].y), b = ap(m, e.vertices[1].x, e.vertices[1].y);
            polys.push([a,b]); verts.push(a,b); break;
          }
          case "LWPOLYLINE": case "POLYLINE":
            polyline(ocs(e,m), (e.vertices||[]).filter(v=>!v.faces), !!e.shape); break;
          case "CIRCLE": {
            const mm = ocs(e,m), out = [];
            arcPts(mm, e.center.x, e.center.y, e.radius, 0, Math.PI*2, out);
            polys.push(out); verts.push(ap(mm, e.center.x, e.center.y)); { const c0 = ap(mm, e.center.x, e.center.y); c0.push(e.layer || "", e.radius*Math.sqrt(Math.abs(mm[0]*mm[3]-mm[1]*mm[2]))); cents.push(c0); } break;
          }
          case "ARC": {
            const mm = ocs(e,m), out = [];
            arcPts(mm, e.center.x, e.center.y, e.radius, e.startAngle, e.endAngle, out);
            polys.push(out); verts.push(out[0], out[out.length-1], ap(mm, e.center.x, e.center.y)); break;
          }
          case "ELLIPSE": {
            const c = e.center, M = e.majorAxisEndPoint, r = e.axisRatio || 1;
            let t1 = e.startAngle || 0, t2 = e.endAngle ?? Math.PI*2; if(t2 <= t1) t2 += Math.PI*2;
            const n = Math.max(8, Math.ceil((t2-t1)/(Math.PI/36))), out = [];
            for(let k=0;k<=n;k++){ const t = t1+(t2-t1)*k/n;
              out.push(ap(m, c.x + M.x*Math.cos(t) - r*M.y*Math.sin(t), c.y + M.y*Math.cos(t) + r*M.x*Math.sin(t))); }
            polys.push(out); verts.push(ap(m, c.x, c.y)); break;
          }
          case "SPLINE": {
            const p = (e.fitPoints && e.fitPoints.length > 1) ? e.fitPoints : e.controlPoints;
            if(p && p.length > 1){ polys.push(p.map(q=>ap(m,q.x,q.y))); verts.push(ap(m,p[0].x,p[0].y), ap(m,p[p.length-1].x,p[p.length-1].y)); }
            break;
          }
          case "POINT": verts.push(ap(m, e.position.x, e.position.y)); cents.push(ap(m, e.position.x, e.position.y)); break;
          case "SOLID": case "3DFACE": {
            const v = e.points || e.vertices; if(v && v.length > 2){ polyline(m, v.length===4 && e.type==="SOLID" ? [v[0],v[1],v[3],v[2]] : v, true); }
            break;
          }
          case "INSERT": {
            const b = blocks[e.name]; if(!b) break;
            const base = b.position || {x:0,y:0};
            const cols = e.columnCount || 1, rows = e.rowCount || 1;
            for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){
              let mm = ocs(e, m);
              mm = mul(mm, tr(e.position.x, e.position.y));
              mm = mul(mm, rot((e.rotation||0)*Math.PI/180));
              mm = mul(mm, tr(i*(e.columnSpacing||0), j*(e.rowSpacing||0)));
              mm = mul(mm, sc(e.xScale ?? 1, e.yScale ?? 1));
              mm = mul(mm, tr(-base.x, -base.y));
              walk(b.entities, mm, depth+1);
              { const ip = ap(ocs(e,m), e.position.x + i*(e.columnSpacing||0), e.position.y + j*(e.rowSpacing||0)); verts.push(ip); cents.push(ip); }
            }
            break;
          }
          case "TEXT": case "MTEXT": {
            const pos = e.startPoint || e.position; if(!pos) break;
            let s = String(e.text||"");
            if(e.type==="MTEXT") s = typeof mtextLines === "function" ? mtextLines(s).join(" ") : s.replace(/\\P/g," ").replace(/\\[ACcFfHhQqTtWwpi][^;\\{}]*;/g,"").replace(/\\[LlOoKkNX]/g,"").replace(/[{}]/g,"").replace(/\\~/g," ");
            else if(typeof cadSym === "function") s = cadSym(s);
            s = s.replace(/%%[cC]/g,"Ø").replace(/%%[dD]/g,"°").replace(/%%[pP]/g,"±").trim();
            if(!s || /^LEVELS:/.test(s)) break;
            const [x,y] = ap(m, pos.x, pos.y);
            const k = Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]));
            texts.push({x, y, h:(e.textHeight || e.height || 2.5)*k, r:Math.atan2(m[1],m[0]) + (e.rotation||0)*Math.PI/180, s});
            break;
          }
        }
      }catch(err){ /* bỏ qua đối tượng lỗi */ }
    }
  }
  walk(dxf.entities, [unitF,0,0,unitF,0,0], 0);
  return {polys, verts, texts, cents};
}

// 1.53.7: đoán đơn vị bản vẽ chắc hơn – bỏ đối tượng lạc xa (lấy khoảng 2 %–98 %), $INSUNITS chỉ tin khi ra cỡ hợp lý,
// có điểm đo đã định vị thì chọn đơn vị cho cỡ bản vẽ gần cỡ vùng điểm đo nhất; đơn vị đã chọn cho từng file được nhớ lại
function dwgRobustExt(polys){
  const X = [], Y = []; let n = 0; polys.forEach(p=>p.forEach(([x,y])=>{ n++; }));
  const step = Math.max(1, Math.floor(n/20000)); let i = 0;
  polys.forEach(p=>p.forEach(([x,y])=>{ if(i++ % step === 0 && isFinite(x) && isFinite(y)){ X.push(x); Y.push(y); } }));
  if(!X.length) return 0; X.sort((a,b)=>a-b); Y.sort((a,b)=>a-b);
  const q = (A, t)=>A[Math.min(A.length - 1, Math.max(0, Math.round(t*(A.length - 1))))];
  return Math.max(q(X, 0.98) - q(X, 0.02), q(Y, 0.98) - q(Y, 0.02));
}
function dwgUnitMap(){ try{ return JSON.parse(localStorage.getItem("ts16_unitByFile") || "{}"); }catch(e){ return {}; } }
function dwgPickUnit(ins, ext){
  DWG.extRaw = ext; const fi = UNIT_BY_INS[ins], ok = f=>ext*f >= 0.3 && ext*f <= 5000;
  // điểm đo đã định vị: cỡ vùng điểm (m)
  if(typeof pts !== "undefined" && CAL.T && pts.length >= 4){ let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity; pts.forEach(p=>{ const q = disp(p); a=Math.min(a,q.x); b=Math.max(b,q.x); c=Math.min(c,q.y); d=Math.max(d,q.y); });
    const ps = Math.max(b - a, d - c); if(ps > 0.5 && ext > 0){ const C = [0.001, 0.01, 1]; return C.reduce((u, v)=>Math.abs(Math.log(ext*v/ps)) < Math.abs(Math.log(ext*u/ps)) ? v : u); } }
  // inch / ft ($INSUNITS 1, 2 – mặc định của nhiều mẫu CAD) không tin: bản vẽ mm bị nhân 25,4 (8000 → 203200)
  if(fi && fi !== 0.0254 && fi !== 0.3048 && ok(fi)) return fi;
  return ext > 3000 ? 0.001 : 1;                     // khung công trình > 3000 đơn vị → đoán là mm
}
function dwgAutoUnit(build){ const m = dwgUnitMap()[DWG.name]; if(m) return +m; return null; }
function guessUnit(dxf){
  const m = dwgAutoUnit(); if(m) return m;
  const ins = dxf.header && dxf.header.$INSUNITS;
  return dwgPickUnit(ins, dwgRobustExt(buildDrawing(dxf, 1).polys));
}
// hỏi đơn vị khi mở bản vẽ mới (chế độ Tự nhận)
function dwgUnitAsk(){
  if(!DEVSET.unitAsk) return;   // 1.60.0: ẩn thông báo tỉ lệ bản vẽ (app tự nhận); chỉnh ở Cài đặt › Tỉ lệ bản vẽ
  if(DWG.unitMode !== "auto" || dwgUnitMap()[DWG.name] || !DWG.extRaw) return;
  const e = DWG.extRaw, f0 = DWG.unitF, sz = f=>{ const v = e*f; return v >= 1 ? v.toFixed(v < 100 ? 2 : 0) + " m" : (v*1000).toFixed(0) + " mm"; };
  const B = [["0.001", "mm"], ["0.01", "cm"], ["1", "m"]].map(([f, n])=>`<button type="button" data-uf="${f}" class="${+f === f0 ? "pri" : ""}">${n} → bản vẽ rộng ${sz(+f)}</button>`).join("");
  ctrDlg("Đơn vị bản vẽ", `<div class="plset"><p class="plinf" style="font-size:16px">${esc(DWG.name)}: app đang hiểu là <b>${UNIT_NAME[String(f0)] || f0}</b> (bản vẽ rộng khoảng <b>${sz(f0)}</b>). Chọn đúng đơn vị vẽ của file:</p><div class="plbt" style="flex-direction:column">${B}</div><div class="plinf">Lựa chọn được nhớ cho file này. Đổi sau ở Cài đặt › Đơn vị bản vẽ.</div></div>`, ()=>dwgUnitSet(f0), "Đúng rồi");
  document.querySelectorAll("[data-uf]").forEach(b=>b.onclick = ()=>{ $("ctrDlg").hidden = true; dwgUnitSet(+b.dataset.uf); });
}
function dwgUnitSet(f){ const m = dwgUnitMap(); m[DWG.name] = f; try{ localStorage.setItem("ts16_unitByFile", JSON.stringify(m)); }catch(e){}
  if(f !== DWG.unitF){ rebuildDrawing(); fit(); log(`Đơn vị bản vẽ ${DWG.name}: ${DWG.unitName}`); } }

function applyCadResult(res, keepView){
  if(!res) return false;
  if(res.error){ log(`Không đọc được ${res.name}: ${res.error}`); return false; }
  if(res.model){
    DWG.model = res.model; DWG.raw = null; DWG.name = res.name;
    rebuildDrawing();
    const nb = Object.keys(res.model.blocks).length;
    log(`Đã mở ${res.kind === "dwg" ? "DWG" : "DXF"} ${res.name}: ${res.model.entities.length} đối tượng, ${nb} block, ${Object.keys(res.model.layers).length} layer, đơn vị ${DWG.unitName}.`);
    if(!keepView){ fit(); setTimeout(dwgUnitAsk, 300); }
    return true;
  }
  if(res.text != null){ if(res.fallback) log(`⚠ Bộ đọc bản vẽ đầy đủ không đọc được ${res.name}${res.why ? " (" + res.why + ")" : ""} – dùng bộ đọc đơn giản: bản vẽ một màu, chữ / khối có thể thiếu. Gửi file này để kiểm tra.`); return legacyLoad(res.name, res.text, keepView); }
  return false;
}
function legacyLoad(name, text, keepView){
  let dxf;
  try{ dxf = parseDxfText(text); }
  catch(e){ log("Không đọc được DXF: " + e.message); return false; }
  DWG.model = null; DWG.raw = dxf; DWG.name = name;
  rebuildDrawing();
  log(`Đã mở bản vẽ ${name}: ${DWG.segs.length/4|0} đoạn, ${DWG.verts.length/2|0} đỉnh, đơn vị ${DWG.unitName}.`);
  if(!keepView){ fit(); setTimeout(dwgUnitAsk, 300); }
  return true;
}
async function loadDrawingText(name, text, keepView, persist=true){
  if(bridge && bridge.parseCadText){
    const res = await bridge.parseCadText(name, text, persist);
    return applyCadResult(res, keepView);
  }
  return legacyLoad(name, text, keepView);
}
function guessUnitModel(model){
  const m = dwgAutoUnit(); if(m) return m;
  return dwgPickUnit(model.ins, dwgRobustExt(buildCad(model, 1).polys));
}
function rebuildFromModel(){
  const model = DWG.model;
  DWG.unitF = DWG.unitMode === "auto" ? guessUnitModel(model) : +DWG.unitMode;
  DWG.unitName = UNIT_NAME[String(DWG.unitF)] || String(DWG.unitF);
  const g = buildCad(model, DWG.unitF);
  if(typeof trimApply === "function") trimApply(g);
  if(typeof axMark === "function") axMark(g);          // 1.74.0: mép dầm lẫn trong lớp trục
  // cao độ tầng (khung lưới K3D) và bỏ chữ dữ liệu khỏi hiển thị
  DWG.levels = null;
  g.stexts = g.stexts.filter(t=>{ const s0 = t.lines[0] || ""; if(/^LEVELS:/.test(s0)){ DWG.levels = s0.slice(7).split(",").map(Number).filter(isFinite); return false; } return true; });
  g.texts = g.texts.filter(t=>!/^LEVELS:/.test(t.s));
  let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity, nseg=0;
  g.polys.forEach(p=>{ nseg += p.length-1; p.forEach(([x,y])=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);}); });
  g.verts.forEach(([x,y])=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);});
  g.hatches.forEach(h=>h.loops.forEach(L=>L.forEach(([x,y])=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);})));
  if(!isFinite(a)){ log("Bản vẽ không có đối tượng vẽ được."); return; }
  DWG.ox = a; DWG.oy = c; DWG.ext = {x0:a,x1:b,y0:c,y1:d};
  const segs = new Float64Array(nseg*4); let k = 0;
  g.polys.forEach(p=>{ for(let i=1;i<p.length;i++){ segs[k++]=p[i-1][0]; segs[k++]=p[i-1][1]; segs[k++]=p[i][0]; segs[k++]=p[i][1]; } });
  const dedup = arr=>{ const sn = new Set(), o = []; arr.forEach(([x,y])=>{ const key = Math.round(x*1000)+","+Math.round(y*1000); if(!sn.has(key)){ sn.add(key); o.push(x,y); } }); return Float64Array.from(o); };
  DWG.cad = batchCad(model, g, a, c); DWG.ltypes = model.ltypes || {}; DWG.ltscale = g.ltscale || 1;
  DWG.polys = g.polys; DWG.path = null; DWG.segs = segs; DWG.verts = dedup(g.verts); DWG.cents = dedup(g.cents);
  DWG.texts = g.texts; DWG.stexts = g.stexts; DWG.loaded = true;
  DWG.lastG = {prims:g.prims, cents:g.cents}; DWG.circs = dwgCircs(g.cents); devGeometry(DWG.lastG); devLayerUi();
  DEVVER++; updateMenu();
}
function rebuildDrawing(){
  if(DWG.model) return rebuildFromModel();
  DWG.cad = null; DWG.stexts = []; DWG.dvSegs = DWG.dvVerts = DWG.dvCents = DWG.dvInts = null; DWG.dvAxis = false; DWG.lastG = null;
  const dxf = DWG.raw; if(!dxf) return;
  DWG.unitF = DWG.unitMode === "auto" ? guessUnit(dxf) : +DWG.unitMode;
  DWG.unitName = UNIT_NAME[String(DWG.unitF)] || String(DWG.unitF);
  const g = buildDrawing(dxf, DWG.unitF);
  if(typeof trimApply === "function") trimApply(g);
  let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity, nseg=0;
  g.polys.forEach(p=>{ nseg += p.length-1; p.forEach(([x,y])=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);}); });
  g.verts.forEach(([x,y])=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);});
  if(!isFinite(a)){ log("Bản vẽ không có đối tượng vẽ được."); return; }
  DWG.ox = a; DWG.oy = c; DWG.ext = {x0:a,x1:b,y0:c,y1:d};
  const path = new Path2D(), segs = new Float64Array(nseg*4); let k = 0;
  g.polys.forEach(p=>{
    path.moveTo(p[0][0]-a, p[0][1]-c);
    for(let i=1;i<p.length;i++){
      path.lineTo(p[i][0]-a, p[i][1]-c);
      segs[k++]=p[i-1][0]; segs[k++]=p[i-1][1]; segs[k++]=p[i][0]; segs[k++]=p[i][1];
    }
  });
  // gộp đỉnh trùng (1 mm)
  const seen = new Set(), vv = [];
  g.verts.forEach(([x,y])=>{ const key = Math.round(x*1000)+","+Math.round(y*1000); if(!seen.has(key)){ seen.add(key); vv.push(x,y); } });
  DWG.circs = dwgCircs(g.cents);
  { const sn = new Set(), cc = []; g.cents.forEach(([x,y])=>{ const key = Math.round(x*1000)+","+Math.round(y*1000); if(!sn.has(key)){ sn.add(key); cc.push(x,y); } }); DWG.cents = Float64Array.from(cc); }
  DWG.levels = null;
  (dxf.entities||[]).forEach(e=>{ if(e.type==="TEXT" && e.layer==="CAODO" && /^LEVELS:/.test(e.text||"")) DWG.levels = e.text.slice(7).split(",").map(Number).filter(isFinite); });
  DWG.polys = g.polys; DWG.path = path; DWG.segs = segs; DWG.verts = Float64Array.from(vv); DWG.texts = g.texts; DWG.loaded = true;
  DEVVER++; updateMenu();
}
function clearDrawing(){
  Object.assign(DWG, {circs:[], loaded:false, name:"", path:null, verts:new Float64Array(0), segs:new Float64Array(0), cents:new Float64Array(0), texts:[], stexts:[], ext:null, raw:null, model:null, cad:null, levels:null, polys:[], dvSegs:null, dvVerts:null, dvCents:null, dvAxis:false, lastG:null, dvInfo:""});
  if(bridge && bridge.saveDrawing) bridge.saveDrawing("", "");
  DEVVER++; updateMenu(); renderTable(); draw();
  if(pts.length) showLast(pts[pts.length-1]);
}

/* ---------- Độ lệch ---------- */
/* ---------- Hình học dùng tính lệch: đường tâm trục, giao điểm trục, tâm cột trên trục ---------- */
const AXIS_LT = /CENTER|DASHDOT|DASH.?DOT|DOT|AXIS|CHAIN|PHANTOM|TRUC|TIM/i;
const AXIS_LAYER = /TRUC|AXIS|GRID|LUOI|CENTER|^TIM|_TIM|TIMTRUC|C-?GRID|S-?GRID|A-?GRID/i;
function devLayerUi(){
  const box = $("devLayerList"); if(!box) return;
  const src = DEVSET.devSrc || "auto"; $("devSrc").value = src;
  $("devInfo").textContent = DWG.loaded ? (DWG.dvInfo || "") : "Chưa có bản vẽ";
  box.hidden = src !== "layers";
  if(src !== "layers") return;
  const names = DWG.model ? Object.keys(DWG.model.layers) : [];
  const cnt = {}; (DWG.lastG ? DWG.lastG.prims : []).forEach(p=>{ cnt[p.layer] = (cnt[p.layer]||0) + 1; });
  const sel = new Set(DEVSET.devLayers || []);
  box.innerHTML = names.length ? names.filter(n=>cnt[n]).sort().map(n=>`<label class="chk"><input type="checkbox" data-layer="${esc(n)}" ${sel.has(n)?"checked":""}> ${esc(n)} <i>(${cnt[n]})</i></label>`).join("") : "<span class='phnote'>Không có danh sách layer (bản vẽ khung lưới / DXF cũ).</span>";
}
function devGeometry(g){
  const src = DEVSET.devSrc || "auto", sel = new Set(DEVSET.devLayers || []);
  const use = p => p.noAx ? false : src === "all" ? !p.fill : src === "layers" ? (!p.fill && sel.has(p.layer)) : (!p.fill && (AXIS_LT.test(p.lt || "") || AXIS_LAYER.test(p.layer || "")));
  const segs = [];
  (g.prims || []).forEach(p=>{ if(!use(p)) return; const P = p.pts; for(let i=1;i<P.length;i++) segs.push(P[i-1][0], P[i-1][1], P[i][0], P[i][1]); });
  DWG.dvAxis = src !== "all" && segs.length > 0;
  if(!segs.length){ DWG.dvInts = null; DWG.dvSegs = DWG.segs; DWG.dvVerts = DWG.verts; DWG.dvCents = DWG.cents; DWG.dvInfo = "Không thấy đường tâm trục – đang dùng mọi nét"; return; }
  // giao điểm các đường trục. 1.62.9: tính cả đoạn tâm NGẮN (≥ 5 cm, vd đoạn tâm trục ở mép ngoài) và đoạn tâm dừng HỤT trước trục kia
  // ≤ 0,3 m (kéo dài thẳng) → điểm ngoài cùng vẫn bắt được giao trục, có đủ ΔX và ΔY
  const EXT = 0.3, L = [], LEN = []; for(let i=0;i<segs.length;i+=4){ const l = Math.hypot(segs[i+2]-segs[i], segs[i+3]-segs[i+1]); if(l >= 0.05){ L.push(i); LEN.push(l); } if(L.length >= 4000) break; }
  const ints = [];
  for(let a=0;a<L.length;a++){ const i = L[a], x1=segs[i],y1=segs[i+1],x2=segs[i+2],y2=segs[i+3], ax0=Math.min(x1,x2)-EXT, ax1=Math.max(x1,x2)+EXT, ay0=Math.min(y1,y2)-EXT, ay1=Math.max(y1,y2)+EXT, ea = EXT/LEN[a];
    for(let b=a+1;b<L.length;b++){ const j = L[b], x3=segs[j],y3=segs[j+1],x4=segs[j+2],y4=segs[j+3];
      if(Math.max(x3,x4) < ax0 || Math.min(x3,x4) > ax1 || Math.max(y3,y4) < ay0 || Math.min(y3,y4) > ay1) continue;
      const den = (x1-x2)*(y3-y4)-(y1-y2)*(x3-x4); if(Math.abs(den) < 1e-9*LEN[a]*LEN[b]) continue;
      if(Math.abs(den)/(LEN[a]*LEN[b]) < 0.26) continue;                               // gần song song (< 15°): không phải giao trục
      const t = ((x1-x3)*(y3-y4)-(y1-y3)*(x3-x4))/den, u = -((x1-x2)*(y1-y3)-(y1-y2)*(x1-x3))/den, eb = EXT/LEN[b];
      if(t < -ea || t > 1+ea || u < -eb || u > 1+eb) continue;
      ints.push(x1+t*(x2-x1), y1+t*(y2-y1)); } }
  // tâm cột: tâm tròn / block / point nằm trên đường trục (≤ 0.3 m), hoặc thuộc layer đã chọn
  const onAxis = (x,y)=>{ for(let i=0;i<segs.length;i+=4){ const x1=segs[i], y1=segs[i+1], dx=segs[i+2]-x1, dy=segs[i+3]-y1, LL=dx*dx+dy*dy;
    let t = LL ? ((x-x1)*dx+(y-y1)*dy)/LL : 0; t = t<0?0:t>1?1:t; if(Math.hypot(x-(x1+t*dx), y-(y1+t*dy)) <= 0.3) return true; } return false; };
  const cents = [];
  (g.cents || []).forEach(c=>{ if(/^defpoints$/i.test(c[2] || "")) return; if(src === "layers" ? sel.has(c[2]) : onAxis(c[0], c[1])) cents.push(c[0], c[1]); });
  const dd = arr=>{ const sn = new Set(), o = []; for(let i=0;i<arr.length;i+=2){ const k = Math.round(arr[i]*1000)+","+Math.round(arr[i+1]*1000); if(!sn.has(k)){ sn.add(k); o.push(arr[i], arr[i+1]); } } return Float64Array.from(o); };
  DWG.dvSegs = Float64Array.from(segs); DWG.dvCents = dd(cents.concat(ints)); DWG.dvVerts = DWG.dvCents; DWG.dvInts = dd(ints);   // dvInts: chỉ giao điểm đường tâm (giả lập bắn)
  DWG.dvInfo = `${segs.length/4|0} đoạn trục · ${DWG.dvVerts.length/2|0} giao điểm/tâm cột` + (DWG.axCut ? ` · đã bỏ ${DWG.axCut} nét mép dầm nằm lẫn trong lớp trục` : "");
}
function nearestVertex(x,y){
  const v = DWG.dvVerts || DWG.verts; let best = Infinity, bi = -1;
  for(let i=0;i<v.length;i+=2){ const dx=v[i]-x, dy=v[i+1]-y, d=dx*dx+dy*dy; if(d<best){best=d;bi=i;} }
  return bi < 0 ? null : {x:v[bi], y:v[bi+1], d:Math.sqrt(best)};
}
// tâm cấu kiện trên bản vẽ có khoảng cách tới điểm gương gần đúng bằng (bán kính + offset)
function centreFor(x, y, m){
  const pick = arr => { let best = Infinity, hit = null;
    for(let i=0;i<arr.length;i+=2){ const dx = arr[i]-x, dy = arr[i+1]-y, d = Math.hypot(dx,dy); if(d > memReach(m) + 0.3) continue;
      const sh = d > 1e-6 ? memShift(m, dx/d, dy/d) : 0, e = Math.abs(d - sh); if(e < best){ best = e; hit = {x:arr[i], y:arr[i+1], d}; } }
    return hit; };
  return DWG.dvAxis ? pick(DWG.dvVerts) : (pick(DWG.cents || []) || pick(DWG.verts));
}
function nearestCentre(x,y){
  const v = DWG.dvCents || DWG.cents || []; let best = Infinity, bi = -1;
  for(let i=0;i<v.length;i+=2){ const d=(v[i]-x)**2+(v[i+1]-y)**2; if(d<best){best=d;bi=i;} }
  return bi < 0 ? null : {x:v[bi], y:v[bi+1], d:Math.sqrt(best)};
}
function nearestSegment(x,y){
  const s = DWG.dvSegs || DWG.segs; let best = Infinity, bx=0, by=0, bux=1, buy=0;
  for(let i=0;i<s.length;i+=4){
    const x1=s[i], y1=s[i+1], dx=s[i+2]-x1, dy=s[i+3]-y1, L=dx*dx+dy*dy;
    let t = L ? ((x-x1)*dx + (y-y1)*dy)/L : 0;
    if(DWG.dvAxis && (t < -1e-6 || t > 1+1e-6)) continue;          // chân vuông góc phải nằm trong đoạn trục
    t = t<0?0:t>1?1:t;
    const fx = x1+t*dx, fy = y1+t*dy, d = (x-fx)*(x-fx)+(y-fy)*(y-fy);
    if(d<best){ best=d; bx=fx; by=fy; bux=dx; buy=dy; }
  }
  if(best === Infinity) return null;
  const ul = Math.hypot(bux, buy) || 1;
  return {x:bx, y:by, d:Math.sqrt(best), ux:bux/ul, uy:buy/ul, seg:true};
}
/* ---------- Cấu kiện: quy điểm gương về tâm ---------- */
// Gương đặt sát mặt cấu kiện: tâm gương cách mặt 'off' mm. Tâm cấu kiện = điểm đo dời thêm (bán kính/nửa cạnh + off).
function memSnapshot(){
  if(CAL.capturing || DEVSET.mem === "none" || (typeof RES !== "undefined" && RES.armed != null)) return null;      // điểm định vị K: bắn thẳng vào mốc
  return {type:DEVSET.mem, od:+DEVSET.od, bw:+DEVSET.bw, bh:+DEVSET.bh, off:+DEVSET.off};
}
function memLabel(m){
  if(!m) return "Bắn tâm";
  if(m.ctr) return `Tâm cột ${m.bw}×${m.bh} (2 mặt, gương ${m.off})`;
  if(m.type==="pipe") return `Ống OD${m.od} + gương ${m.off}`;
  if(m.type==="box") return `Hộp ${m.bw}×${m.bh} + gương ${m.off}`;
  return `Mặt phẳng + gương ${m.off}`;
}
function memShift(m, ux, uy){                 // mét
  if(!m || m.ctr) return 0;
  const half = m.type==="pipe" ? m.od/2 : m.type==="box" ? (Math.abs(ux) >= Math.abs(uy) ? m.bw/2 : m.bh/2) : 0;
  return (half + m.off)/1000;
}
function memReach(m){ return m && !m.ctr ? (Math.max(m.type==="pipe"?m.od/2:0, m.type==="box"?Math.max(m.bw,m.bh)/2:0) + m.off)/1000 : 0; }
// cao độ chuẩn (Z = 0) = cao độ mốc K (hoặc trung bình K) + hiệu chỉnh "Fix cao độ" (CAL.zFix, mm, ±1 mỗi lần bấm)
function zBase(){ return CAL.T && CAL.T.z0 != null ? CAL.T.z0 + (+CAL.zFix || 0)/1000 : 0; }
// cao độ các tầng khung (m, cùng hệ với zU): K3D có LEVELS trong bản vẽ; Khung lưới trục có "Trục Z" → từ Z0 đi LÊN theo chiều cao tầng
function frameLevels(){
  if(DWG.levels && DWG.levels.length > 1) return DWG.levels.slice().sort((a, b)=>a - b);
  if(!DWG.loaded || !/^Khung /.test(DWG.name || "")) return null;
  const sz = gridInfo().sz || []; if(!sz.length) return null;
  const L = [+GRID.z0 || 0]; sz.forEach(d=>L.push(L[L.length-1] + d/1000)); return L;
}
// tầng gần nhất của điểm đo (chỉ số trong frameLevels) – dùng cho 3D màu theo tầng và báo cáo tách sàn
function levelOf(p, L){ L = L || frameLevels(); if(!L || L.length < 2) return 0; const h = zU(p); if(h == null) return 0; let k = 0; L.forEach((z, i)=>{ if(Math.abs(z - h) < Math.abs(L[k] - h)) k = i; }); return k; }
const LV_COL = ["#1d6fd1", "#d97706", "#7b3fb5", "#0f9d8a", "#c2185b", "#6d4c41", "#2e7d32", "#455a64"];
function levelName(i, L){ const nm = typeof REP !== "undefined" && REP.edt && REP.edt["fl:" + i]; if(nm) return nm; L = L || frameLevels() || [0]; const z = L[i] || 0; return `Sàn ${i + 1} (Z ${z >= 0 ? "+" : ""}${z.toFixed(3)})`; }
// có bản vẽ DXF hoặc có hình thang / ống đã vẽ (để chọn mốc K, bắt điểm)
function dwgOrPl(){ return !!(DWG.loaded || (typeof plSnapPts === "function" && plSnapPts().length > 0) || (typeof CLN !== "undefined" && CLN.list.length > 0)); }
function devOn(){ return !!DEVSET.show && (DWG.loaded || (typeof PLN !== "undefined" && PLN.list.length > 0) || (typeof CLN !== "undefined" && CLN.list.length > 0) || (typeof DPT !== "undefined" && DPT.list.length > 0) || pts.some(p=>(p.pp && p.pp.u === "free") || p.col)); }
function zU(p){ return p.H == null ? null : p.H - zBP(p) + (p.doff && +p.doff.z ? p.doff.z/1000 : 0); }
// cao độ chuẩn của 1 điểm: điểm phần cũ giữ cao độ chuẩn lúc chốt phần (p.pZ)
function zBP(p){ return p && p.pZ != null ? p.pZ : zBase(); }
function stationDisp(){ return disp({E:+$("stE").value||0, N:+$("stN").value||0}); }

// có vẽ thành phần ΔX / ΔY của điểm này không (không áp dụng theo trục, hoặc đang ẩn vì vượt ngưỡng)
function dvS(dv, k){ return k === "x" ? !/x/.test(dv.na||"") && !dv.hx : !/y/.test(dv.na||"") && !dv.hy; }
/* Menu dung sai nổi: nhóm nào tắt thì không tính và không vẽ (màn hình + PDF + DXF) */
const tolPos = ()=>DEVSET.posOn !== false, tolZ = ()=>DEVSET.zOn !== false, tolOnlyBad = ()=>!!DEVSET.onlyBad;
function dvHidden(dv){ return tolOnlyBad() && dv && dv.ok; }       // "Chỉ điểm vượt": ẩn mũi tên, số, vòng ΔZ của điểm đạt
function deviation0(p){
  if(!DEVSET.show) return null;
  if(p.ctrOf || p._ctrIn || p.tl || (p.kc && cotBy(p.kc.n))) return null;            // p.tl: điểm đo độ nghiêng cột – kết quả riêng (coltilt.js)
  if(typeof DPT !== "undefined" && DPT.list.length && !DPM.off){ if(p._dv === DEVVER) return p._dev; const dd = dpDev(p, disp(p)); if(dd){ p._dv = DEVVER; p._dev = dd; return dd; } }   // 1.51: điểm thiết kế trong vùng quét – ưu tiên trước
  if(p.col && typeof colDev === "function"){ if(p._dv === DEVVER) return p._dev; const cd = colDev(p); if(cd){ p._dv = DEVVER; p._dev = cd; return cd; } }   // 1.54: độ thẳng cột
  if(p.pp && p.pp.u === "free" && typeof ppDev === "function"){ if(p._dv === DEVVER) return p._dev; const fd = ppDev(p); if(fd){ p._dv = DEVVER; p._dev = fd; return fd; } }   // 1.53: ống không vẽ
  if(typeof PLN !== "undefined" && PLN.list.length){ if(p._dv === DEVVER) return p._dev; const pd = plDev(p); if(pd){ p._dv = DEVVER; p._dev = pd; return pd; } }   // điểm thuộc đường / ống
  if(typeof CLN !== "undefined" && CLN.list.length){ if(p._dv === DEVVER) return p._dev; const cd = clDev(p, disp(p)); if(cd){ p._dv = DEVVER; p._dev = cd; return cd; } }   // đường tâm vẽ thêm (Công cụ vẽ) đã vẽ: lệch về đường tâm
  if(!DWG.loaded) return null;          // điểm bề mặt ống dùng cho Nội suy tâm: không tính độ lệch riêng (tâm nội suy mới là điểm kiểm tra)
  if(p._dv === DEVVER) return p._dev;
  const q = disp(p), m = p.mem || null;
  let tgt = null, type = "", cx = q.x, cy = q.y, shift = 0;
  const findTarget = (x, y) => {
    const v = DEVSET.mode !== "seg" ? nearestVertex(x, y) : null;
    if(DEVSET.mode === "vert" || (DEVSET.mode === "auto" && v && v.d <= DEVSET.R)){ tgt = v; type = DWG.dvAxis ? "giao trục" : "đỉnh"; }
    else { tgt = nearestSegment(x, y); type = DWG.dvAxis ? "trục" : "cạnh"; }
  };
  if(m && DEVSET.dir === "sight"){
    // dời theo tia ngắm (ra xa trạm máy), rồi tìm điểm thiết kế gần tâm đã quy
    const S = stationDisp(); let ux = q.x - S.x, uy = q.y - S.y; const L = Math.hypot(ux, uy);
    if(L > 1e-6){ ux /= L; uy /= L; shift = memShift(m, ux, uy); cx = q.x + ux*shift; cy = q.y + uy*shift; }
    const nc = DEVSET.mode !== "seg" ? nearestCentre(cx, cy) : null;
    if(nc && nc.d <= DEVSET.R){ tgt = nc; type = DWG.dvAxis ? "giao trục" : "tâm"; } else findTarget(cx, cy);
  } else if(m){
    // dời về tâm khung thiết kế (đã đưa về thực tế bằng định vị 2P/4 Point)
    const c = DEVSET.mode !== "seg" ? centreFor(q.x, q.y, m) : null;
    if(c){ tgt = c; type = "tâm"; }
    else findTarget(q.x, q.y);
    if(tgt){ let ux = tgt.x - q.x, uy = tgt.y - q.y; const L = Math.hypot(ux, uy);
      if(L > 1e-6){ ux /= L; uy /= L; shift = memShift(m, ux, uy); cx = q.x + ux*shift; cy = q.y + uy*shift; } }
  } else findTarget(q.x, q.y);
  let dev = null;
  const maxD = +DEVSET.maxD > 0 ? +DEVSET.maxD : 1;
  // điểm bắt về giao trục / tâm nhưng lệch một phương quá lớn (mặc định > 100 mm): thực chất là điểm nằm dọc trục, cách xa giao điểm
  // → chỉ lấy độ lệch vuông góc từ điểm đo về trục gần nhất (không ghi con số dọc trục vô nghĩa)
  const perp = DEVSET.perp == null ? 100 : +DEVSET.perp;
  if(tgt && !tgt.seg && perp > 0 && Math.max(Math.abs(cx - tgt.x), Math.abs(cy - tgt.y))*1000 > perp){
    const s0 = nearestSegment(q.x, q.y);
    if(s0 && s0.seg){
      let nx = q.x, ny = q.y, sh = 0, s1 = s0;
      if(m){ if(DEVSET.dir === "sight"){ nx = cx; ny = cy; sh = shift; s1 = nearestSegment(cx, cy) || s0; }
        else { let ux = s0.x - q.x, uy = s0.y - q.y; const L = Math.hypot(ux, uy); if(L > 1e-6){ ux /= L; uy /= L; sh = memShift(m, ux, uy); nx = q.x + ux*sh; ny = q.y + uy*sh; } } }
      if(Math.hypot(nx - s1.x, ny - s1.y) <= maxD){ tgt = s1; type = DWG.dvAxis ? "trục" : "cạnh"; cx = nx; cy = ny; shift = sh; }
    }
  }
  if(tgt && Math.hypot(cx - tgt.x, cy - tgt.y) > maxD) tgt = null;          // quá xa đường trục: không gán
  if(tgt){
    let htk = DEVSET.htk === "" ? null : +DEVSET.htk;
    const z0 = zBP(p), Hz = p.H == null ? null : p.H - z0;
    { const FL = frameLevels(); if(htk == null && FL && Hz != null) htk = FL.reduce((a,b)=>Math.abs(b-Hz) < Math.abs(a-Hz) ? b : a); }
    // chưa nhập cao độ TK và bản vẽ không có tầng: so với cao độ chuẩn của định vị (K1 khi 2P, TB các K khi 4 Point) = 0
    if(htk == null && Hz != null && ((CAL.T && CAL.T.z0 != null) || p.pZ != null)) htk = 0;
    dev = {type, tx:tgt.x, ty:tgt.y, cx, cy, qx:q.x, qy:q.y, shift, mem:m,
           dx:cx-tgt.x, dy:cy-tgt.y, d:Math.hypot(cx-tgt.x, cy-tgt.y),
           dh:(htk!=null && Hz!=null && isFinite(htk)) ? Hz - htk : null};
    // chỉ bắt vuông góc về 1 trục song song X (hoặc Y): thành phần dọc trục không đo được → bỏ (na)
    if(tgt.seg){ if(Math.abs(tgt.ux) > 0.985) dev.na = "x"; else if(Math.abs(tgt.uy) > 0.985) dev.na = "y"; }
    // dung sai vị trí xét từng thành phần ΔX, ΔY, ΔZ (đúng con số hiện trên bản vẽ)
    const tl = +DEVSET.tol || 0, over = v => v != null && Math.round(Math.abs(v)*1000) > tl;
    // tuỳ chọn: ẩn hẳn con số / mũi tên của thành phần lệch vượt ngưỡng "xa giao trục" (bảng số liệu vẫn giữ nguyên)
    if(DEVSET.perpHide && perp > 0){ dev.hx = !/x/.test(dev.na||"") && Math.abs(dev.dx)*1000 > perp; dev.hy = !/y/.test(dev.na||"") && Math.abs(dev.dy)*1000 > perp; }
    dev.ox = tolPos() && !/x/.test(dev.na||"") && over(dev.dx); dev.oy = tolPos() && !/y/.test(dev.na||"") && over(dev.dy); dev.oz = tolZ() && over(dev.dh);
    dev.ok = !dev.ox && !dev.oy && !dev.oz;
    // cảnh báo offset
    const dmm = dev.d*1000;
    if(dmm > DEVSET.warn){
      dev.warn = `Lệch lớn ${dmm.toFixed(0)} mm (> ${DEVSET.warn} mm): kiểm tra offset gương ${DEVSET.off} mm và cỡ cấu kiện.`;
      const nc = nearestCentre(q.x, q.y), dc = nc ? nc.d*1000 : dmm;
      if(!m){
        const c = [["Mặt phẳng + gương", +DEVSET.off], [`Ống OD${DEVSET.od} + gương`, DEVSET.od/2 + +DEVSET.off], [`Hộp ${DEVSET.bw} + gương`, DEVSET.bw/2 + +DEVSET.off]]
          .find(([,v])=>Math.abs(dc - v) <= Math.max(15, DEVSET.tol*1.5));
        if(c) dev.warn = `Cách tâm cấu kiện ${dc.toFixed(0)} mm ≈ ${c[0]} (${c[1].toFixed(0)} mm): có thể chưa chọn cấu kiện cho điểm này.`;
      }
    }
  }
  p._dv = DEVVER; p._dev = dev;
  return dev;
}
// Âm báo khi nhận điểm (cùng giai điệu được gửi sang điện thoại): ok = 1 tiếng cao, bad = 2 tiếng trầm, warn = còi 2 tông, rec = tiếng tách ngắn (điểm chưa so thiết kế)
const BEEP_SEQ = { ok:[[1320,0.09]], bad:[[520,0.14],[520,0.14]], warn:[[880,0.12],[440,0.12],[880,0.12],[440,0.25]], rec:[[990,0.05]] };
function beep(kind){
  if(DEVSET.sound === false) return;
  try{
    const a = beep.ctx || (beep.ctx = new (window.AudioContext || window.webkitAudioContext)());
    if(a.state === "suspended") a.resume().catch(()=>{});
    const seq = BEEP_SEQ[kind] || BEEP_SEQ.warn;
    let t = a.currentTime + 0.02;
    seq.forEach(([f,d])=>{ const o=a.createOscillator(), g=a.createGain(); o.type="square"; o.frequency.value=f; g.gain.value=0.08; o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+d); t += d + 0.05; });
  }catch(e){}
}
const mm = v => (v>=0?"+":"") + (v*1000).toFixed(1);

/* ---------- Vẽ ---------- */
// 1.74.0: độ mờ bản vẽ nền (chỉ nét / hatch của bản vẽ; tên trục, điểm, mũi tên, số lệch giữ nguyên)
const DIM_OPTS = [["1", "Rõ"], ["0.6", "Mờ vừa"], ["0.32", "Mờ nhiều"], ["0.15", "Rất mờ"]];
const dimVal = v=>{ v = +v; return v > 0 && v <= 1 ? v : 0.6; }, dimTxt = v=>(DIM_OPTS.find(o=>+o[0] === dimVal(v)) || DIM_OPTS[1])[1];
// PDF: chưa chọn riêng (REP.dim trống) → theo mức của màn hình
const repDim = ()=>dimVal(REP.dim != null ? REP.dim : DEVSET.dwgDim), repDimOpts = ()=>[["", `Theo màn hình (${dimTxt(DEVSET.dwgDim)})`]].concat(DIM_OPTS), repDimV = ()=>REP.dim != null ? String(dimVal(REP.dim)) : "";
function repDimSet(v){ if(v === "") delete REP.dim; else REP.dim = +v; }
// nét là ĐƯỜNG TÂM thật (kiểu CENTER / DASHDOT hoặc lớp trục) – nét khuất HIDDEN / DASHED không phải
const isAxPrim = p=>!p.noAx && (AXIS_LT.test(p.lt || "") || AXIS_LAYER.test(p.layer || ""));
function dimSet(v){ DEVSET.dwgDim = dimVal(v); devSave(); if($("dwgDim")) $("dwgDim").value = String(DEVSET.dwgDim); draw(); }
function dwgDrawUnder(){
  if(!DWG.loaded || DEVSET.dwgShow === false) return;
  if(DWG.cad){ drawCad(); return; }
  if(!DWG.path) return;
  const d = devicePixelRatio || 1, s = view.s;
  ctx.save();
  ctx.setTransform(d*s, 0, 0, -d*s, d*(W()/2 + (DWG.ox-view.cx)*s), d*(H()/2 - (DWG.oy-view.cy)*s));
  ctx.lineWidth = 1/s; ctx.strokeStyle = css("--dwg"); ctx.globalAlpha = dimVal(DEVSET.dwgDim);
  ctx.stroke(DWG.path);
  ctx.restore();
  // chữ
  const w=W(), h=H(); ctx.fillStyle = css("--dwg");
  for(const t of DWG.texts){
    const fs = t.h*s; if(fs < 6 || fs > 300) continue;
    const [x,y] = toPx(t.x, t.y); if(x<-400||y<-100||x>w+400||y>h+100) continue;
    ctx.save(); ctx.translate(x,y); ctx.rotate(-t.r); ctx.font = `${fs}px ${css("--sans")}`; ctx.fillText(t.s, 0, 0); ctx.restore();
  }
}
function dwgDrawOver(){
  const ok = css("--ok"), bad = css("--bad"), acc = css("--accent");
  // đường lệch
  const dimpro = DEVSET.style !== "line";
  if(devOn() && DEVSET.lines && dimpro){
    const tol = +DEVSET.tol || 10, red = css("--bad"), L = 42;
    scrkUpdate();
    // lượt 1: đăng ký thân mũi tên của mọi điểm để số của điểm khác né ra
    pts.forEach(p=>{ const dv = deviation(p); if(!dv || (!showK() && isK(p)) || dvHidden(dv) || !tolPos() || cotDup(p)) return; const [x,y] = toPx(dv.tx, dv.ty); if(x<-80||y<-80||x>W()+80||y>H()+80) return; dimproShafts(x, y, dv, L); });
    pts.forEach((p,i)=>{
      const dv = deviation(p); if(!dv || (!showK() && isK(p)) || dvHidden(dv) || cotDup(p)) return;
      const [x,y] = toPx(dv.tx, dv.ty); if(x<-80||y<-80||x>W()+80||y>H()+80) return;
      dimproMark(x, y, dv, L, tol, ok, red, i===pts.length-1, p);
    });
    // chỉnh nhãn: khung xanh quanh số / vòng đang chọn
    if(typeof LAB !== "undefined" && LAB.on && LAB.sel){ const h = LAB.hit.find(q=>q.p === LAB.sel.p && q.k === LAB.sel.k);
      if(h){ ctx.save(); ctx.strokeStyle = "#1f6fd1"; ctx.lineWidth = 2.5; ctx.setLineDash([]); ctx.strokeRect(h.b.x - 4, h.b.y - 4, h.b.w + 8, h.b.h + 8); ctx.restore(); } }
    if(typeof asBuiltCanvas === "function") asBuiltCanvas();
  }
  if(devOn() && DEVSET.lines && !dimpro){
    pts.forEach((p,i)=>{
      const dv = deviation(p); if(!dv) return;
      const [x1,y1] = toPx(dv.cx,dv.cy), [x2,y2] = toPx(dv.tx,dv.ty);
      if(Math.max(x1,x2)<-20||Math.min(x1,x2)>W()+20||Math.max(y1,y2)<-20||Math.min(y1,y2)>H()+20) return;
      ctx.strokeStyle = dv.ok ? ok : bad; ctx.lineWidth = i===pts.length-1 ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x1,y1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x2-4,y2); ctx.lineTo(x2+4,y2); ctx.moveTo(x2,y2-4); ctx.lineTo(x2,y2+4); ctx.stroke();
      if(Math.hypot(x1-x2, y1-y2) > 10){ const a = Math.atan2(y1-y2, x1-x2), hh = i===pts.length-1 ? 9 : 6;   // mũi tên: gốc thiết kế → điểm đo
        ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x1-hh*Math.cos(a-0.45), y1-hh*Math.sin(a-0.45)); ctx.lineTo(x1-hh*Math.cos(a+0.45), y1-hh*Math.sin(a+0.45)); ctx.closePath(); ctx.fill(); }
      if(i===pts.length-1 && dv.dh != null){                                       // vòng ΔZ tại gốc thiết kế
        const zr = Math.min(40, 8 + Math.abs(dv.dh*1000)*1.2), zok = Math.abs(dv.dh*1000) <= (+DEVSET.tol||10);
        ctx.save(); ctx.setLineDash(dv.dh >= 0 ? [] : [4,3]); ctx.strokeStyle = zok ? ok : bad; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x2, y2, zr, 0, Math.PI*2); ctx.stroke(); ctx.restore();
        ctx.fillStyle = zok ? ok : bad; ctx.font = "bold 11px " + css("--mono"); ctx.textAlign = "right"; ctx.fillText(`ΔZ ${dv.dh>=0?"+":""}${(dv.dh*1000).toFixed(1)}`, x2 - zr*0.72 - 4, y2 + zr*0.72 + 10); ctx.textAlign = "left";
      }
      if(DEVSET.kmode === "off" && (i===pts.length-1 || view.s > 400)){
        ctx.fillStyle = dv.ok ? ok : bad; ctx.font = "bold 12px " + css("--mono");
        ctx.fillText(dv.ok ? "Đạt" : "Vượt", x1+8, y1+14);
      }
    });
  }
  // K2D / K3D: khung cấu kiện thực tế tại tâm đã quy, nét center màu đỏ
  if(dwgOrPl() && DEVSET.show && DEVSET.kmode !== "off"){
    const red = css("--k2d");
    pts.forEach((p,i)=>{
      const dv = deviation(p); if(!dv) return;
      const [x,y] = toPx(dv.cx, dv.cy); if(x<-200||y<-200||x>W()+200||y>H()+200) return;
      const m = dv.mem, s = view.s;
      const hw = m ? (m.type==="pipe" ? m.od/2000 : m.type==="box" ? m.bw/2000 : 0.1) : 0.1;
      const hh = m ? (m.type==="pipe" ? m.od/2000 : m.type==="box" ? m.bh/2000 : 0.1) : 0.1;
      ctx.save(); ctx.strokeStyle = red; ctx.lineWidth = 1.2; ctx.setLineDash([14,4,3,4]);
      ctx.beginPath();
      if(m && m.type==="pipe") ctx.arc(x, y, hw*s, 0, Math.PI*2);
      else if(m && m.type==="box") ctx.rect(x-hw*s, y-hh*s, 2*hw*s, 2*hh*s);
      ctx.stroke();
      const ex = Math.max(hw*1.35*s, 14), ey = Math.max(hh*1.35*s, 14);
      if(DEVSET.cross){ ctx.beginPath(); ctx.moveTo(x-ex,y); ctx.lineTo(x+ex,y); ctx.moveTo(x,y-ey); ctx.lineTo(x,y+ey); ctx.stroke(); }   // dấu cộng đỏ tại tâm: mặc định ẩn cho gọn
      ctx.restore();
      if(!dimpro && (i===pts.length-1 || s > 150)){
        ctx.fillStyle = red; ctx.font = "11px " + css("--mono");
        const tx = x + ex + 4;
        ctx.fillText(`ΔX ${mm(dv.dx)}`, tx, y-4); ctx.fillText(`ΔY ${mm(dv.dy)}`, tx, y+9);
        let ly = y+22;
        if(DEVSET.kmode==="k3d"){ ctx.fillText(`ΔZ ${dv.dh==null?"—":mm(dv.dh)}`, tx, ly); ly += 13; }
        ctx.font = "bold 12px " + css("--mono"); ctx.fillStyle = dv.ok ? ok : bad; ctx.fillText(dv.ok ? "Đạt" : "Vượt", tx, ly);
      }
    });
  }
  if(CAL.T && CAL.T.mid4 && SNAP.axes){
    const m = CAL.T.mid4, P = CAL.pairs, D = q=>toPx(...(({x,y})=>[x,y])(disp(q)));
    ctx.save(); ctx.strokeStyle = css("--dwg"); ctx.lineWidth = 2; ctx.setLineDash([]);
    [m.e1, m.e2].forEach((e,i)=>{ const [x1,y1] = D(P[e[0]]), [x2,y2] = D(P[e[1]]); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
      ctx.fillStyle = css("--dwg"); ctx.font = "bold 11px " + css("--sans"); ctx.fillText("Cạnh " + (i+1), (x1+x2)/2 + 6, (y1+y2)/2 - 6); });
    const [a1,b1] = D(m.M1), [a2,b2] = D(m.M2);
    ctx.setLineDash([8,4]); ctx.strokeStyle = css("--accent"); ctx.beginPath(); ctx.moveTo(a1,b1); ctx.lineTo(a2,b2); ctx.stroke();
    ctx.setLineDash([]); ctx.fillStyle = css("--accent");
    [[a1,b1],[a2,b2]].forEach(([x,y])=>{ ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill(); });
    ctx.font = "bold 11px " + css("--sans"); ctx.fillText("Đường 3", (a1+a2)/2 + 8, (b1+b2)/2 + 16);
    ctx.restore();
  }
  // gốc trục hệ bản vẽ (sau định vị)
  if(CAL.T && SNAP.axes) drawAxes();
  // mốc giao hội
  if(typeof RES !== "undefined" && RES.marks.length && (CAL.T && CAL.T.resect || !$("resPanel").hidden)){
    const tol = +DEVSET.tol || 10;
    RES.marks.forEach((m,i)=>{
      const [x,y] = toPx(m.X, m.Y), big = m.shot && m.dx != null && Math.hypot(m.dx, m.dy) > tol;
      ctx.strokeStyle = !m.shot ? css("--muted") : big ? css("--bad") : css("--ok"); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y-9); ctx.lineTo(x+9, y); ctx.lineTo(x, y+9); ctx.lineTo(x-9, y); ctx.closePath(); ctx.stroke();
      if(RES.armed === i){ ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI*2); ctx.stroke(); }
      ctx.fillStyle = ctx.strokeStyle; ctx.font = "bold 12px " + css("--sans"); ctx.fillText(m.name, x+12, y-8);
    });
  }
  // điểm khống chế định vị (Ẩn tên điểm → ẩn luôn mốc K, trừ khi đang mở bảng định vị để chọn mốc)
  const kOff = typeof hideNames === "function" && hideNames() && $("calPanel").hidden && !document.body.classList.contains("picking") && (typeof calBar !== "function" || $("calBar").hidden);
  if(!kOff) CAL.pairs.forEach((pr,i)=>{
    if(pr.X==null) return;
    const [x,y] = toPx(pr.X, pr.Y);
    ctx.strokeStyle = acc; ctx.fillStyle = acc; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x,y-9); ctx.lineTo(x-8,y+6); ctx.lineTo(x+8,y+6); ctx.closePath(); ctx.stroke();
    ctx.font = "bold 12px " + css("--sans"); ctx.fillText("K"+(i+1), x-22, y+20);
  });
  // bắn 2 lần: lần 1 đang chờ (lấy X) + 2 phát gốc của điểm ghép gần nhất
  if(typeof TWO !== "undefined") twoDraw2D(acc);
  if(typeof tiltDraw2D === "function") tiltDraw2D();
  if(typeof CTR !== "undefined") ctrDraw2D();
  if(typeof PIPE !== "undefined" && PIPE.on) pipeDraw2D();
  if(typeof TR !== "undefined" && TR.on){ trimDrawHover(); return; }
  pickDraw();
}
// điểm bắt khi chọn trên bản vẽ (tách riêng để rê tay không phải vẽ lại cả bản vẽ – gest.js)
function pickDraw(){
  if(pickCb && pickHover){
    const acc = css("--accent");
    const [x,y] = toPx(pickHover.x, pickHover.y);
    ctx.strokeStyle = acc; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x-16,y); ctx.lineTo(x+16,y); ctx.moveTo(x,y-16); ctx.lineTo(x,y+16); ctx.lineWidth = 1; ctx.stroke(); ctx.lineWidth = 2;
    if(pickHover.snap){
      ctx.beginPath(); const k = pickHover.kind;
      if(k==="cen") ctx.arc(x,y,8,0,Math.PI*2);
      else if(k==="mid"){ ctx.moveTo(x,y-9); ctx.lineTo(x-8,y+6); ctx.lineTo(x+8,y+6); ctx.closePath(); }
      else if(k==="int"){ ctx.moveTo(x-7,y-7); ctx.lineTo(x+7,y+7); ctx.moveTo(x+7,y-7); ctx.lineTo(x-7,y+7); }
      else if(k==="axis"){ ctx.moveTo(x-9,y-9); ctx.lineTo(x+9,y+9); ctx.moveTo(x+9,y-9); ctx.lineTo(x-9,y+9); ctx.moveTo(x+12,y); ctx.arc(x,y,12,0,Math.PI*2); }
      else if(k==="pts"){ ctx.moveTo(x,y-9); ctx.lineTo(x+9,y); ctx.lineTo(x,y+9); ctx.lineTo(x-9,y); ctx.closePath(); }
      else if(k==="per"){ ctx.moveTo(x-9,y-9); ctx.lineTo(x-9,y+9); ctx.lineTo(x+9,y+9); ctx.moveTo(x-9,y); ctx.lineTo(x,y); ctx.lineTo(x,y+9); }
      else ctx.rect(x-7,y-7,14,14);
      ctx.stroke();
      ctx.font = "bold 11px " + css("--sans"); ctx.fillStyle = acc;
      ctx.fillText(`${SNAP_NAME[k]||""}  ${pickHover.x.toFixed(3)}, ${pickHover.y.toFixed(3)}`, x+12, y-12);
    }
  }
}
// gốc (0,0) trên màn hình = gốc báo cáo: Reference Line → mốc K1; 4 Point → giao 2 đường chéo (chưa có mốc K → gốc bản vẽ)
function drawAxes(){
  const O = (typeof repOrigin === "function" && repOrigin()) || [0, 0];
  const w = W(), h = H(), [ox,oy] = toPx(O[0], O[1]), inside = ox>40 && ox<w-40 && oy>40 && oy<h-40;
  const ax = css("--k2d"), ay = css("--ok"), ink = css("--fg");
  // đường trục X, Y qua gốc
  ctx.save(); ctx.setLineDash([10,4,2,4]); ctx.lineWidth = 1;
  ctx.strokeStyle = ax; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(0,oy); ctx.lineTo(w,oy); ctx.stroke();
  ctx.strokeStyle = ay; ctx.beginPath(); ctx.moveTo(ox,0); ctx.lineTo(ox,h); ctx.stroke(); ctx.restore();
  // biểu tượng gốc trục (tại gốc, hoặc góc dưới trái nếu gốc ngoài màn hình)
  const cx = inside ? ox : 56, cy = inside ? oy : h-56, L = 30;      // ký hiệu nhỏ (trước 46 px)
  const arrow = (x2,y2,col,lab)=>{ ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(x2,y2); ctx.stroke();
    const a = Math.atan2(y2-cy, x2-cx); ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-10*Math.cos(a-0.4), y2-10*Math.sin(a-0.4)); ctx.lineTo(x2-10*Math.cos(a+0.4), y2-10*Math.sin(a+0.4)); ctx.closePath(); ctx.fill();
    ctx.font = "bold 11px " + css("--sans"); ctx.fillText(lab, x2 + (x2>cx?4:-4), y2 + (y2<cy?-6:-6)); };
  arrow(cx+L, cy, ax, "X"); arrow(cx, cy-L, ay, "Y");
  ctx.fillStyle = ink; ctx.fillRect(cx-3, cy-3, 6, 6);
  // hướng Bắc của hệ máy, xoay theo góc định vị
  const th = CAL.T.th, nx = -Math.sin(th), ny = Math.cos(th);           // N máy trong hệ bản vẽ
  ctx.save(); ctx.setLineDash([4,3]); ctx.strokeStyle = css("--muted"); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx + nx*L*0.85, cy - ny*L*0.85); ctx.stroke(); ctx.restore();
  ctx.fillStyle = css("--muted"); ctx.font = "10px " + css("--sans");
  ctx.fillText("N máy", cx + nx*L*0.9 + (nx < 0 ? -34 : 4), cy - ny*L*0.9 + (ny < 0 ? 11 : 0));
  // chữ "Gốc (0,0)" nằm cạnh mũi tên X (dưới thân mũi tên), không đè lên đỉnh gốc
  ctx.font = "10px " + css("--mono"); ctx.fillStyle = ink; ctx.textAlign = "left";
  ctx.fillText(inside ? "Gốc (0,0)" : "Gốc ngoài màn hình", cx + 9, cy + 13);
  ctx.fillStyle = css("--muted"); ctx.fillText(`Xoay ${dms(th)}`, cx + 9, cy + 25);
}
/* ---------- Khung lưới trục K2D / K3D ---------- */
const GRID = { x0:0, y0:0, z0:0, sx:"3x6000", sy:"2x6000", sz:"4000,3500", lx:"1", ly:"A" };
function parseSpans(t){
  const out = [];
  String(t||"").split(/[,;\s]+/).filter(Boolean).forEach(tok=>{
    const m = tok.match(/^(\d+)\s*[x*×]\s*([\d.]+)$/i);
    if(m) for(let i=0;i<+m[1];i++) out.push(+m[2]); else if(isFinite(+tok) && +tok > 0) out.push(+tok);
  });
  return out;
}
function axisName(start, i){
  if(/^\d+$/.test(start)) return String(+start + i);
  let n = start.toUpperCase().charCodeAt(0) - 65 + i, s = "";
  do { s = String.fromCharCode(65 + n % 26) + s; n = Math.floor(n/26) - 1; } while(n >= 0);
  return s;
}
// tên trục: mặc định đánh số / chữ liên tiếp từ tên trục đầu; trục nào đã đổi tên (bấm vào bóng tên trục) thì lấy tên riêng
function gridAx(k, i){ const o = GRID[k === "x" ? "nx" : "ny"]; return (o && o[i]) || axisName(k === "x" ? GRID.lx : GRID.ly, i); }
function gridIsMade(){ return !!(DWG.loaded && /^Khung K[23]D /.test(DWG.name || "")); }
function gridBubbles(){
  const {sx, sy} = gridInfo(), X0 = +GRID.x0*1000, Y0 = +GRID.y0*1000, ext = 1500, R = 400;
  const xs = [X0], ys = [Y0]; sx.forEach(d=>xs.push(xs.at(-1)+d)); sy.forEach(d=>ys.push(ys.at(-1)+d));
  return xs.map((x,i)=>({k:"x", i, x:x/1000, y:(ys[0]-ext-R-100)/1000})).concat(ys.map((y,j)=>({k:"y", i:j, x:(xs[0]-ext-R-100)/1000, y:y/1000})));
}
async function gridRebuild(){ await loadDrawingText(DWG.name, buildGridDXF(DEVSET.kmode === "k3d"), true); DEVVER++; renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); }
// chạm vào bóng tên trục → bảng đổi tên trục đó
function gridAxisHit(px, py){
  if(!gridIsMade()) return false;
  const [wx, wy] = toWorld(px, py), lim = Math.max(0.45, 24/view.s);
  let best = null, bd = lim;
  gridBubbles().forEach(b=>{ const dd = Math.hypot(wx - b.x, wy - b.y); if(dd < bd){ bd = dd; best = b; } });
  if(!best) return false;
  gridRenameOpen(best.k, best.i); return true;
}
function gridRenameOpen(k, i){
  const cur = gridAx(k, i), def = axisName(k === "x" ? GRID.lx : GRID.ly, i);
  fpanOpen("Đổi tên trục " + cur, "grid", [], {top: `<p class="fpnote">Trục ${k === "x" ? "dọc (hướng X)" : "ngang (hướng Y)"} thứ ${i+1}. Tên mặc định: <b>${esc(def)}</b>. Để trống = dùng lại tên mặc định.</p>
    <div class="row"><label for="axNew">Tên trục mới</label><input id="axNew" maxlength="8" value="${esc(cur)}" autocomplete="off"></div>
    <div class="btns" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px"><button id="axOk" class="primary">Đổi tên</button><button id="axAll">Đặt lại tất cả tên mặc định</button></div>`});
  const inp = $("axNew"); setTimeout(()=>{ try{ inp.focus(); inp.select(); }catch(e){} }, 50);
  const ok = async ()=>{ const v = inp.value.trim().replace(/\s+/g, ""), key = k === "x" ? "nx" : "ny";
    GRID[key] = GRID[key] || {}; if(!v || v === def) delete GRID[key][i]; else GRID[key][i] = v;
    gridSave(); fpanClose(true); await gridRebuild(); log(`Đã đổi tên trục ${cur} → ${gridAx(k, i)}`); toast(`Trục ${cur} → ${gridAx(k, i)}`); };
  $("axOk").onclick = ok; inp.onkeydown = e=>{ if(e.key === "Enter") ok(); };
  $("axAll").onclick = async ()=>{ GRID.nx = {}; GRID.ny = {}; gridSave(); fpanClose(true); await gridRebuild(); toast("Đã đặt lại tên trục mặc định"); };
}
function gridInfo(){
  const sx = parseSpans(GRID.sx), sy = parseSpans(GRID.sy), sz = parseSpans(GRID.sz);
  const L = sx.reduce((a,b)=>a+b,0), B = sy.reduce((a,b)=>a+b,0), Hh = sz.reduce((a,b)=>a+b,0);
  return {sx, sy, sz, L, B, Hh};
}
function buildGridDXF(k3d){
  const {sx, sy, sz} = gridInfo();
  const X0 = +GRID.x0*1000, Y0 = +GRID.y0*1000, Z0 = +GRID.z0*1000;
  const xs = [X0], ys = [Y0]; sx.forEach(d=>xs.push(xs.at(-1)+d)); sy.forEach(d=>ys.push(ys.at(-1)+d));
  const ext = 1500, R = 400, th = 350, L = [];
  const g = (c,v)=>{ L.push(String(c)); L.push(String(v)); };
  const line = (lay,x1,y1,x2,y2)=>{ g(0,"LINE"); g(8,lay); if(lay === "TRUC"){ g(6,"CENTER"); g(62,1); } g(10,x1); g(20,y1); g(11,x2); g(21,y2); };
  const text = (lay,x,y,h,t)=>{ g(0,"TEXT"); g(8,lay); g(10,x); g(20,y); g(40,h); g(1,t); };
  const bubble = (cx,cy,name)=>{ g(0,"LWPOLYLINE"); g(8,"TRUC_TEN"); g(90,2); g(70,1); g(10,cx-R); g(20,cy); g(42,1); g(10,cx+R); g(20,cy); g(42,1); text("TRUC_TEN", cx - th*0.3*name.length, cy - th/2, th, name); };
  g(0,"SECTION"); g(2,"HEADER"); g(9,"$INSUNITS"); g(70,4); g(9,"$LTSCALE"); g(40,40); g(0,"ENDSEC");
  // đường trục = nét CENTER (gạch dài – gạch ngắn) màu đỏ như CAD
  g(0,"SECTION"); g(2,"TABLES"); g(0,"TABLE"); g(2,"LTYPE"); g(70,1);
  g(0,"LTYPE"); g(2,"CENTER"); g(70,0); g(3,"Center ____ _ ____ _"); g(72,65); g(73,4); g(40,50.8); g(49,31.75); g(49,-6.35); g(49,6.35); g(49,-6.35);
  g(0,"ENDTAB"); g(0,"TABLE"); g(2,"LAYER"); g(70,1); g(0,"LAYER"); g(2,"TRUC"); g(70,0); g(62,1); g(6,"CENTER"); g(0,"ENDTAB"); g(0,"ENDSEC");
  g(0,"SECTION"); g(2,"ENTITIES");
  // trục chỉ kéo dài về phía bóng tên (dưới / trái); phía trên, phía phải dừng đúng tại trục cuối – không thừa
  const y1 = ys[0]-ext, y2 = ys.at(-1), x1 = xs[0]-ext, x2 = xs.at(-1);
  xs.forEach((x,i)=>{ line("TRUC", x, y1, x, y2); bubble(x, y1 - R - 100, gridAx("x", i)); });
  ys.forEach((y,j)=>{ line("TRUC", x1, y, x2, y); bubble(x1 - R - 100, y, gridAx("y", j)); });
  xs.forEach(x=>ys.forEach(y=>{ g(0,"POINT"); g(8,"TAM_COT"); g(10,x); g(20,y); }));
  // 1.49.1: bỏ chữ kích thước nhịp và chữ cao độ tầng trên bản vẽ (chỉ giữ dữ liệu LEVELS – không hiển thị)
  if(k3d){
    const lv = [Z0]; sz.forEach(d=>lv.push(lv.at(-1)+d));
    text("CAODO", x2 + 250, y1 - 1000, 250, "LEVELS:" + lv.map(v=>(v/1000).toFixed(4)).join(","));
  }
  g(0,"ENDSEC"); g(0,"EOF");
  return L.join("\n") + "\n";
}
function gridInfoText(){
  const {sx, sy, sz, L, B, Hh} = gridInfo(), k3d = DEVSET.kmode === "k3d";
  return `Dài ${(L/1000).toFixed(3)} m (${sx.length} nhịp) × Rộng ${(B/1000).toFixed(3)} m (${sy.length} nhịp)` + (k3d ? ` × Cao ${(Hh/1000).toFixed(3)} m (${sz.length} tầng)` : "") + ` · ${(sx.length+1)*(sy.length+1)} tâm cột`;
}
function gridSave(){ try{ localStorage.setItem("ts16_grid", JSON.stringify(GRID)); }catch(e){} }
function gridInit(){
  try{ Object.assign(GRID, JSON.parse(localStorage.getItem("ts16_grid")||"{}")); }catch(e){}
  const ids = {gX0:"x0", gY0:"y0", gZ0:"z0", gSx:"sx", gSy:"sy", gSz:"sz", gLx:"lx", gLy:"ly"};
  const upd = ()=>{ $("gInfo").textContent = gridInfoText(); };      // 1.37.2: Trục Z luôn hiện (dùng cho Xem 3D và K3D)
  Object.entries(ids).forEach(([id,k])=>{ $(id).value = GRID[k]; $(id).addEventListener("input", ()=>{ GRID[k] = $(id).value; gridSave(); upd(); }); });
  $("kMode").addEventListener("change", upd); upd();
  $("btnGridMake").onclick = async ()=>{
    const {sx, sy} = gridInfo();
    if(!sx.length || !sy.length){ log("Nhập khoảng cách trục X và Y (mm), ví dụ 3x6000 hoặc 6000,7500,6000."); return; }
    const k3d = DEVSET.kmode === "k3d", name = `Khung ${k3d?"K3D":"K2D"} ${axisName(GRID.lx,0)}-${axisName(GRID.lx,sx.length)} x ${axisName(GRID.ly,0)}-${axisName(GRID.ly,sy.length)}`;
    // khung lưới app tạo luôn là mm – chỉ nhớ cho file này (trước đây đặt cố định mm cho mọi bản vẽ → DXF vẽ theo m mở sau bị lệch ×1000)
    { const m = dwgUnitMap(); m[name] = 0.001; m[name + ".dxf"] = 0.001; try{ localStorage.setItem("ts16_unitByFile", JSON.stringify(m)); }catch(e){} }
    await loadDrawingText(name, buildGridDXF(k3d), false);
    log(`Đã tạo ${name}: ${gridInfoText()}`); renderTable(); if(pts.length) showLast(pts[pts.length-1]);
    // tạo xong → vào thẳng màn hình đo
    try{ if(typeof fpanClose === "function") fpanClose(true); }catch(e){} try{ if(typeof lpClose === "function") lpClose(); }catch(e){} try{ if(typeof homeClose === "function") homeClose(); }catch(e){}
    try{ if(typeof V3 !== "undefined" && V3.on) v3Draw(); else { fit(); draw(); } }catch(e){ draw(); }   // 1.63.0: trước gọi fitView (không tồn tại) → không căn khung nhìn
    toast(`Đã tạo ${name} – sẵn sàng đo`, 2200);
  };
}
/* Kiểu DIM PRO: gốc tại giao điểm trục; mũi tên ΔX ngang, ΔY dọc theo hướng lệch, số mm ở đầu mũi tên;
   vòng tròn đỏ ghi ΔZ có dấu ở góc đối diện */
/* tỉ lệ chung ký hiệu độ lệch (mũi tên, chữ số, vòng ΔZ) – nút −/+ trong Hiển thị độ lệch */
function markK(){ const k = +DEVSET.markK; return k > 0 ? k : 1; }            // tỉ lệ mũi tên
function numK(){ const k = +DEVSET.numK; return k > 0 ? k : markK(); }         // tỉ lệ chữ số độ lệch + vòng ΔZ (chưa đặt riêng = theo mũi tên)
const ARW_L = 0.376;      // (1.34.1: ngắn hơn 20%)          // hệ số chiều dài mũi tên độ lệch trong báo cáo PDF / DXF – theo bản vẽ mẫu: mũi tên ≈ 1,7 lần chiều cao chữ số; màn hình giữ như cũ
const ARW_HEAD = 0.647, ARW_WR = 0.23;   // báo cáo: đầu mũi to hơn 15% (dài 0.45×1.15/0.8 phần mũi tên), nửa góc mở 0.23 rad (thon, nhọn)
// tỉ lệ ký hiệu trên màn hình = tỉ lệ người dùng × tự thu nhỏ khi điểm sát nhau (không tự thu quá 0.3, trừ khi người dùng đặt nhỏ hơn)
function scrK(){ return markK()*SCRK; }
const ARW_W = 0.29;          // nửa góc mở đầu mũi tên (rad) – nhọn hơn 20% so với 0.36
/* hộp chữ đã đặt trên màn hình (tránh chồng số / mây / tên) */
let LBX = null;
/* thu nhỏ ký hiệu trên màn hình khi khung trục bị thu nhỏ (nhịp ngắn hơn ký hiệu) – PDF/DXF không đổi */
let SCRK = 1;
function scrkUpdate(){
  SCRK = 1;
  const ab = typeof asBuilt === "function" ? asBuilt() : null; if(!ab) return;
  let m = Infinity; const d = a=>{ for(let i=1;i<a.length;i++) m = Math.min(m, Math.abs(a[i]-a[i-1])); };
  d(ab.cols); d(ab.rows);
  if(isFinite(m) && m > 0) SCRK = Math.max(0.5, Math.min(1, m*view.s / 120));
  // điểm đo nằm sát nhau (2 mép dầm, cụm điểm quanh nút…): thu nhỏ mũi tên / số / mây theo khoảng cách tới điểm kề, phóng to màn hình thì ký hiệu to lại
  const nn = DEVSET.autoShrink ? scrkNear() : 0;           // tuỳ chọn, mặc định tắt
  if(nn > 0) SCRK = Math.min(SCRK, Math.max(0.42, Math.min(1, nn*view.s / 105)));
}
let SCRK_NN = {key:"", v:0};
function scrkNear(){
  const key = DEVVER + ":" + pts.length; if(SCRK_NN.key === key) return SCRK_NN.v;
  const P = []; pts.forEach(p=>{ if(p.noRep) return; const dv = deviation(p); if(dv) P.push([dv.cx, dv.cy]); });
  const nd = [];
  if(P.length >= 4 && P.length <= 1500) for(let i=0;i<P.length;i++){ let b = Infinity;
    for(let j=0;j<P.length;j++){ if(i === j) continue; const dd = Math.hypot(P[i][0]-P[j][0], P[i][1]-P[j][1]); if(dd > 0.03 && dd < b) b = dd; }
    if(isFinite(b)) nd.push(b); }
  nd.sort((a,b)=>a-b);
  SCRK_NN = {key, v: nd.length ? nd[Math.floor(nd.length*0.25)] : 0};      // phân vị 25%: vài điểm trùng nhau không kéo cả bản vẽ nhỏ lại
  return SCRK_NN.v;
}
class BoxIdx {                       // chỉ mục không gian cho các ô chữ: tra chồng lấn theo ô lưới 48 px
  constructor(){ this.items = []; this.g = new Map(); }
  _k(b, f){ const c = 48, x0 = Math.floor(b.x/c), x1 = Math.floor((b.x + b.w)/c), y0 = Math.floor(b.y/c), y1 = Math.floor((b.y + b.h)/c);
    for(let i=x0;i<=x1;i++) for(let j=y0;j<=y1;j++) f(i + "," + j); }
  add(b){ this.items.push(b); this._k(b, k=>{ let a = this.g.get(k); if(!a) this.g.set(k, a = []); a.push(b); }); }
  near(b){ const s = new Set(); this._k(b, k=>{ const a = this.g.get(k); if(a) for(const o of a) s.add(o); }); return s; }
  some(f){ return this.items.some(f); } push(b){ this.add(b); } get length(){ return this.items.length; }
}
function lbxReset(){ LBX = new BoxIdx(); if(typeof LAB !== "undefined") LAB.hit = []; }
function lbxAdd(b){ LBX.add(b); }
/* Đặt con số độ lệch: thử lần lượt các vị trí từ gần đầu mũi tên nhất (ngay sau mũi, rồi hai bên mũi, lùi ra thêm, hai bên thân);
   vị trí nào không đè số / mây / mũi tên / tên điểm khác thì lấy; chỗ nào cũng đè thì lấy chỗ đè ít nhất.
   Toạ độ kiểu màn hình (y hướng xuống); s = hướng mũi tên (+1 phải / lên), w = rộng chữ, fh = cao chữ, u = đơn vị khe hở, pad = phần mây lồi ra */
/* Đặt con số độ lệch: LUÔN nằm cạnh mũi tên (2 bên thân / đầu mũi), không bao giờ đặt phía trước đầu mũi.
   Thử lần lượt: cạnh đầu mũi (2 bên) → giữa thân → gốc mũi → lùi ra xa thêm một nấc; vị trí nào không đè nhãn khác thì lấy, không thì lấy chỗ đè ít nhất.
   Toạ độ kiểu màn hình (y hướng xuống); s = hướng mũi tên (+1 phải / lên), w = rộng chữ, fh = cao chữ, u = đơn vị khe hở, pad = phần mây lồi ra */
function devNumCands(axis, x, y, s, L, w, fh, u, pad, near, so){
  // 1.58.0 – mẫu CAD (DIM TOOLS): số SÁT đầu mũi tên
  //  · ΔX: ngay trên đầu mũi tên ngang (khe nhỏ), canh theo đầu mũi
  //  · ΔY: cạnh đỉnh mũi tên dọc, phía ngược mũi tên ngang – cả mũi lên lẫn mũi xuống (không đặt thẳng hàng trước đỉnh mũi)
  const c = [], h = L*ARW_HEAD, hh = h*Math.tan(ARW_WR), gap = 0.6*u;
  if(axis === "x"){
    const tipC = s > 0 ? x + L - h*0.55 - w/2 : x - L + h*0.55 - w/2, upB = y - hh - gap - fh*0.12 - pad, dnB = y + hh + gap + fh*0.78 + pad;
    c.push([tipC, upB], [tipC, dnB], [s > 0 ? x + L + gap + pad : x - L - gap - pad - w, y + fh*0.35], [tipC, upB - fh - 2*u], [tipC, dnB + fh + 2*u]);
  } else {
    const side = so ? -so : 1, at = sd=>sd > 0 ? x + hh + gap + 0.35 + pad : x - hh - gap - 0.35 - pad - w;   // +0.35: lề khung chữ
    const by = s > 0 ? y - L + fh*0.72 - pad : y + L - fh*0.02 + pad;           // mũi lên: đỉnh chữ ngang đỉnh mũi; mũi xuống: chân chữ ngang đỉnh mũi
    c.push([at(side), by], [at(-side), by], [x - w/2, s > 0 ? y - L - gap - pad : y + L + fh*0.85 + gap + pad]);
    c.push([at(side) + side*(w + 2*u), by], [at(-side) - side*(w + 2*u), by]);
  }
  return c;
}
function devZCands(x, y, sx, sy, off){
  const q = [[-sx, sy], [sx, sy], [-sx, -sy], [sx, -sy]], c = [];
  [1, 1.4, 1.8, 2.3].forEach(k=>q.forEach(v=>c.push([x + v[0]*off*k, y + v[1]*off*k])));
  return c;
}
function devNumPick(cands, boxOf, boxes){
  if(boxes instanceof BoxIdx){ const idx = boxes;                  // màn hình: chỉ xét các ô ở gần
    const ovI = b=>{ let a = 0; for(const o of idx.near(b)){ const ix = Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x), iy = Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y); if(ix > 0 && iy > 0) a += ix*iy; } return a; };
    let best = null, bo = Infinity;
    for(const c of cands){ const b = boxOf(c), o = ovI(b); if(o <= 0) return {c, b}; if(o < bo){ bo = o; best = {c, b}; } }
    return best; }
  const ov = b=>boxes.reduce((a, o)=>{ const ix = Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x), iy = Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y); return a + (ix > 0 && iy > 0 ? ix*iy : 0); }, 0);
  let best = null, bo = Infinity;
  for(const c of cands){ const b = boxOf(c), o = ov(b); if(o <= 0) return {c, b}; if(o < bo){ bo = o; best = {c, b}; } }
  return best;
}
function dimproShafts(x, y, dv, L){
  const K = scrK(); L = Math.round(L*1.35*K);
  const sx = dv.dx < 0 ? -1 : 1, sy = dv.dy < 0 ? -1 : 1;
  if(dvS(dv,"x")) lbxAdd({x:Math.min(x, x + sx*L), y:y - 4, w:L, h:8});
  if(dvS(dv,"y")) lbxAdd({x:x - 4, y:Math.min(y, y - sy*L), w:8, h:L});
}
function dimproMark(x, y, dv, L, tol, okc, badc, last, p){
  const lab = (p && p.lab) || {}, hid = (p && p.labHide) || {};        // nhãn người dùng đã kéo dời / đã ẩn
  const K = scrK(), KN = numK()*(K/markK());          // KN: cỡ chữ số / vòng ΔZ (tách riêng với mũi tên)
  L = Math.round(L*1.35*K);
  const dx = Math.round(dv.dx*1000), dy = Math.round(dv.dy*1000), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
  const arrow = (x2, y2, col)=>{ ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = (last ? 3.2 : 2.6)*Math.sqrt(K);
    const a = Math.atan2(y2-y, x2-x), h = 21*K, w = ARW_W;
    // thân dừng trước đầu mũi tên (không đè lên đầu nhọn)
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2 - Math.cos(a)*h*0.7, y2 - Math.sin(a)*h*0.7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a)*2*K, y2 + Math.sin(a)*2*K);
    ctx.lineTo(x2 - h*Math.cos(a-w), y2 - h*Math.sin(a-w)); ctx.lineTo(x2 - h*Math.cos(a+w), y2 - h*Math.sin(a+w)); ctx.closePath(); ctx.fill(); };
  // như bản vẽ DIM PRO: mũi tên + số xanh lá; con số nào vượt dung sai thì khoanh mây đỏ quanh đúng số đó
  // dv.na = "x" / "y": điểm chỉ bắt vuông góc về 1 trục → thành phần dọc trục không có, không vẽ mũi tên đó
  const cx = css("--dpg"), cy = cx, red = css("--k2d"), cloudOn = DEVSET.cloud !== false;
  const showX = tolPos() && dvS(dv,"x") && !hid.x, showY = tolPos() && dvS(dv,"y") && !hid.y;
  if(showX) arrow(x + sx*L, y, cx);
  if(showY) arrow(x, y - sy*L, cy);
  const fsz = DEVSET.autoShrink ? Math.max(Math.min(12.5, 19*numK()), 19*KN) : 19*KN;          // ký hiệu thu nhỏ nhưng số vẫn đủ đọc
  ctx.font = `${last ? "bold " : ""}${fsz}px ` + css("--sans");
  const LT = (p && p.labTxt) || {}, tX = LT.x != null ? String(LT.x) : String(Math.abs(dx)), tY = LT.y != null ? String(LT.y) : String(Math.abs(dy)), wX = ctx.measureText(tX).width, wY = ctx.measureText(tY).width, fh = fsz * (UIK ? UIK.fs : 1);
  const xX = x + sx*(L + 3*K), yX = y - 8*K, xY = x + 8*K, yY = y - sy*(L - 8*K) + (sy > 0 ? 0 : 15*K);
  // chọn chỗ đặt số không đè số / mây / mũi tên / tên điểm khác
  const cr = w=>Math.max(14*KN, w/2 + 7*KN);
  const tbox = (lx, by, w, cl)=>{ if(cl){ const r = cr(w), c0 = lx + w/2, c1 = by - fh*0.35; return {x:c0 - r, y:c1 - r*0.9, w:2*r, h:1.8*r}; } return {x:lx - 2, y:by - fh*0.8, w:w + 4, h:fh}; };
  const pickT = (axis, w, cl)=>{ const pad = cl ? Math.max(0, cr(w) - w/2) : 0;
    const r = devNumPick(devNumCands(axis, x, y, axis === "x" ? sx : sy, L, w, fh, K, pad, true, axis === "x" ? (showY ? sy : 0) : (showX ? sx : 0)), c=>tbox(c[0], c[1], w, cl), LBX); lbxAdd(r.b); return r.c; };
  const fixT = (k, w, cl)=>{ const c = [x + lab[k][0]*K, y + lab[k][1]*K]; lbxAdd(tbox(c[0], c[1], w, cl)); return c; };
  const pX = showX ? (lab.x ? fixT("x", wX, cloudOn && dv.ox) : pickT("x", wX, cloudOn && dv.ox)) : null, pY = showY ? (lab.y ? fixT("y", wY, cloudOn && dv.oy) : pickT("y", wY, cloudOn && dv.oy)) : null;
  if(p && typeof LAB !== "undefined"){ if(showX) LAB.hit.push({p, k:"x", K, ax:x, ay:y, pos:pX, b:tbox(pX[0], pX[1], wX, false)}); if(showY) LAB.hit.push({p, k:"y", K, ax:x, ay:y, pos:pY, b:tbox(pY[0], pY[1], wY, false)}); }
  ctx.textAlign = "left";
  // nền che dưới con số độ lệch: số nổi lên trên nét bản vẽ / trục / mũi tên
  const nbg = (p, w)=>{ ctx.fillStyle = css("--plot"); ctx.fillRect(p[0] - 2, p[1] - fh*0.84, w + 4, fh*1.02); };
  if(showX){ nbg(pX, wX); ctx.fillStyle = cx; ctx.fillText(tX, pX[0], pX[1]); }
  if(showY){ nbg(pY, wY); ctx.fillStyle = cy; ctx.fillText(tY, pY[0], pY[1]); }
  if(showX && cloudOn && dv.ox) cloudCanvas(pX[0] + wX/2, pX[1] - fh*0.35, cr(wX), red);
  if(showY && cloudOn && dv.oy) cloudCanvas(pY[0] + wY/2, pY[1] - fh*0.35, cr(wY), red);
  ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, 4*Math.min(1.5, K)), 0, Math.PI*2); ctx.fillStyle = css("--fg"); ctx.fill();
  if(dv.dh != null && !hid.z && tolZ()){
    // vòng ΔZ đồng cỡ: bằng vòng "+3" nới 5%; chữ giữ cỡ, căn đúng tâm
    const dz = Math.round(dv.dh*1000), t = LT.z != null ? String(LT.z) : (dz > 0 ? "+" : "") + dz;
    ctx.font = (DEVSET.autoShrink ? Math.max(Math.min(11.5, 16*numK()), 16*KN) : 16*KN) + "px " + css("--sans");
    const r = Math.max(14*KN, ctx.measureText("+3").width/2 + 6*KN) * 1.05;
    // vòng ΔZ nằm sát điểm (chéo góc, ưu tiên góc đối diện mũi tên); vướng thì thử 3 góc còn lại rồi mới lùi ra từng nấc; chỗ nào cũng vướng → chỗ đè ít nhất
    const zR = (cloudOn && dv.oz) ? r + 7*KN : r, off = zR*0.95 + 7*K;   // 1.57.7: vòng ΔZ xa điểm hơn
    const zW = Math.max(zR, ctx.measureText(t).width/2 + 2);      // 1.76.1: số dài hơn vòng
    const zc = devZCands(x, y, sx, sy, off).map(c=>[c[0] + Math.sign(c[0] - x)*(zW - zR), c[1]]);
    const zp = lab.z ? [x + lab.z[0]*K, y + lab.z[1]*K] : devNumPick(zc, c=>({x:c[0]-zW, y:c[1]-zR, w:2*zW, h:2*zR}), LBX).c;
    lbxAdd({x:zp[0]-zW, y:zp[1]-zR, w:2*zW, h:2*zR});
    if(p && typeof LAB !== "undefined") LAB.hit.push({p, k:"z", K, ax:x, ay:y, pos:zp, b:{x:zp[0]-zR, y:zp[1]-zR, w:2*zR, h:2*zR}});
    const zx = zp[0], zy = zp[1];
    ctx.strokeStyle = red; ctx.lineWidth = 1.8*Math.sqrt(K); ctx.beginPath(); ctx.arc(zx, zy, r, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = red; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t, zx, zy + 1); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    if(cloudOn && dv.oz) cloudCanvas(zx, zy, r + 7*KN, red);
  }
}
function dwgExtents(){ return DWG.loaded ? DWG.ext : null; }

/* ---------- Chọn điểm trên bản vẽ ---------- */
let pickNoPts = false;
const SNAP = { on:true, end:true, cen:true, mid:true, int:true, pts:true, R:14, axes:true };
const SNAP_NAME = {axis:"Giao trục", end:"Đỉnh", cen:"Tâm", mid:"Trung điểm", int:"Giao điểm", pts:"Điểm đo", tk:"Điểm TK offset", per:"Vuông góc"};
function snapAt(px,py,touch){
  const [x,y] = toWorld(px,py);
  if(!SNAP.on) return {x, y, snap:false};
  // 1.56.1: điểm đo nằm sát giao trục / node vẫn bắt được (Dim, đo khoảng cách…): điểm đo GẦN chỗ chạm hơn giao trục thì lấy điểm đo
  let PT = null;
  if(SNAP.pts && !pickNoPts){ const Rp = touch ? 40 : 22; let b = Rp*Rp;
    pts.forEach(p=>{ if(typeof flVisible === "function" && !flVisible(p)) return; const q = disp(p), [sx, sy] = toPx(q.x, q.y), d = (sx-px)*(sx-px)+(sy-py)*(sy-py); if(d < b){ b = d; PT = {x:q.x, y:q.y, snap:true, kind:"pts", d2:d}; }
      // 1.56.2: điểm thiết kế đã offset (chấm trắng – chân vuông góc) cũng bắt được để Dim kích thước thực tế
      if(p.doff && (p.doff.x || p.doff.y)){ const dv = deviation(p); if(dv && isFinite(dv.tx)){ const [tx, ty] = toPx(dv.tx, dv.ty), e = (tx-px)*(tx-px)+(ty-py)*(ty-py); if(e < b){ b = e; PT = {x:dv.tx, y:dv.ty, snap:true, kind:"tk", d2:e}; } } } }); }
  const better = h=>{ if(!PT || !h) return h; const [sx, sy] = toPx(h.x, h.y), d = (sx-px)*(sx-px)+(sy-py)*(sy-py); return PT.d2 <= d ? PT : h; };
  // 0) node hình thang / đầu & mối nối ống đã vẽ (Bản vẽ › Vẽ hình thang / Vẽ ống)
  if(typeof plSnapPts === "function"){ const c = plSnapPts().concat(typeof clSnapPts === "function" ? clSnapPts() : [], typeof dpSnapPts === "function" ? dpSnapPts() : []); if(c.length){ const Ra = touch ? 50 : 26; let b = Ra*Ra, h = null;
    for(let i=0;i<c.length;i+=2){ const [sx,sy] = toPx(c[i], c[i+1]), d = (sx-px)*(sx-px)+(sy-py)*(sy-py); if(d < b){ b = d; h = {x:c[i], y:c[i+1], snap:true, kind:"axis"}; } }
    if(h) return better(h); } }
  // 0b) điểm bất kỳ trên đường tâm ống / đường đã vẽ (chiếu vuông góc)
  if(typeof plAxisSnap === "function"){ const h = plAxisSnap(x, y, (touch ? 28 : 14)/(view.s || 1)); if(h) return better({x:h.x, y:h.y, snap:true, kind:"axis"}); }
  // 1) ƯU TIÊN TUYỆT ĐỐI: giao điểm đường trục / center line (vùng bắt rộng, rộng hơn nữa khi chạm tay)
  if(SNAP.int !== false && DWG.dvAxis && DWG.dvCents && DWG.dvCents.length){
    const Ra = touch ? 60 : 32, c = DWG.dvCents; let b = Ra*Ra, h = null;
    for(let i=0;i<c.length;i+=2){ const [sx,sy] = toPx(c[i], c[i+1]), d = (sx-px)*(sx-px)+(sy-py)*(sy-py); if(d < b){ b = d; h = {x:c[i], y:c[i+1], snap:true, kind:"axis"}; } }
    if(h) return better(h);
  }
  const Rr = touch ? Math.max(SNAP.R, 30) : SNAP.R, R2 = Rr*Rr; let best = R2, hit = null;
  const test = (wx, wy, kind)=>{ const [sx,sy] = toPx(wx,wy), d = (sx-px)*(sx-px)+(sy-py)*(sy-py);
    // 2) sau giao trục: giao điểm thường được ưu tiên, rồi tâm/đỉnh, cuối cùng trung điểm
    const w = kind==="mid" ? d*1.6+4 : kind==="int" ? d*0.45 : d;
    if(w < best){ best = w; hit = {x:wx, y:wy, snap:true, kind}; } };
  if(SNAP.cen && DWG.cents){ const c = DWG.cents; for(let i=0;i<c.length;i+=2) test(c[i], c[i+1], "cen"); }
  if(SNAP.end){ const v = DWG.verts; for(let i=0;i<v.length;i+=2) test(v[i], v[i+1], "end"); }
  if(SNAP.pts && !pickNoPts){ pts.forEach(p=>{ if(typeof flVisible === "function" && !flVisible(p)) return; const q = disp(p); test(q.x, q.y, "pts"); }); }
  if(SNAP.mid || SNAP.int){
    const g = DWG.segs, rw = Rr*3/view.s, near = [];
    for(let i=0;i<g.length;i+=4){
      const x1=g[i], y1=g[i+1], x2=g[i+2], y2=g[i+3];
      if(Math.min(x1,x2) > x+rw || Math.max(x1,x2) < x-rw || Math.min(y1,y2) > y+rw || Math.max(y1,y2) < y-rw) continue;
      if(SNAP.mid) test((x1+x2)/2, (y1+y2)/2, "mid");
      if(near.length < 400) near.push(i);
    }
    if(SNAP.int){
      for(let a=0;a<near.length;a++) for(let b=a+1;b<near.length;b++){
        const i=near[a], j=near[b];
        const x1=g[i],y1=g[i+1],x2=g[i+2],y2=g[i+3],x3=g[j],y3=g[j+1],x4=g[j+2],y4=g[j+3];
        const den = (x1-x2)*(y3-y4)-(y1-y2)*(x3-x4); if(Math.abs(den) < 1e-12) continue;
        const t = ((x1-x3)*(y3-y4)-(y1-y3)*(x3-x4))/den, u = -((x1-x2)*(y1-y3)-(y1-y2)*(x1-x3))/den;
        if(t < -1e-9 || t > 1+1e-9 || u < -1e-9 || u > 1+1e-9) continue;
        test(x1+t*(x2-x1), y1+t*(y2-y1), "int");
      }
    }
  }
  return better(hit) || PT || {x, y, snap:false};
}
function startPick(cb, msg, noPts){
  pickNoPts = !!noPts; pickCb = cb; cv.style.cursor = "crosshair"; document.body.classList.add("picking");
  calMsg(msg || "Bấm vào điểm trên bản vẽ (tự bắt đỉnh trong 12 px). Esc để huỷ.");
}
function endPick(){ document.body.classList.remove("picking"); pickCb = null; pickHover = null; cv.style.cursor = "grab"; draw();
  if(typeof TR !== "undefined" && TR.on && !TR.busy) trimStop(); }

/* ---------- Định vị Reference Line (2 điểm) / 4 Point ---------- */
function calModeName(n){ return +n === 2 ? "Reference Line" : n + " Point"; }
function calNew(n){
  CAL.n = n;
  CAL.pairs = Array.from({length:n}, (_,i)=> CAL.pairs[i] && CAL.pairs[i].X!=null ? {X:CAL.pairs[i].X, Y:CAL.pairs[i].Y} : {});
  CAL.res = null; CAL.capturing = true; CAL.open = true;
  $("calPanel").hidden = false; closeMenu();
  renderCal(); calSave();
  calMsg(`Chọn ${n} điểm K trên bản vẽ (nút Chọn), rồi lần lượt bắn đúng các điểm đó ngoài hiện trường. Điểm bắn tiếp theo sẽ gán vào K${calNextField()+1}.`);
}
function calNextField(){ return CAL.pairs.findIndex(p=>p.E==null); }
/* ---------- Gán mốc K trước trên bản vẽ → đóng bảng, làm việc bình thường → bắn đủ điểm K thì hỏi áp dụng UCS ---------- */
const calIsMid4 = ()=> +CAL.n === 4 && CAL.mode === "mid4";
// đã gán đủ vị trí K trên bản vẽ và đang chờ bắn
function calArmed(){ return !!(CAL.capturing && CAL.pairs.length && calNextField() >= 0 && (calIsMid4() || CAL.pairs.every(p=>p.X != null))); }
function calBar(html, on){
  const b = $("calBar"); if(!b) return;
  if(!html){ b.hidden = true; b.innerHTML = ""; return; }
  b.innerHTML = html; b.hidden = false;
  b.querySelectorAll("button[data-a]").forEach(x=>x.onclick = ()=>on && on(x.dataset.a));
}
function calWaitHint(){
  const j = calNextField(), n = CAL.pairs.length; if(j < 0) return;
  calBar(`Đã gán đủ <b>${n} mốc K</b> trên bản vẽ. Bắn lần lượt K1 → K${n} ngoài hiện trường (đang chờ <b>K${j+1}</b>); đủ ${n} điểm app sẽ hỏi áp dụng UCS. <button data-a="ok" class="primary">Đã hiểu</button><button data-a="edit">Bảng định vị</button>`,
    a=>{ calBar(null); if(a === "edit"){ $("calPanel").hidden = false; renderCal(); } });
}
// chạm lần lượt K1, K2… trên bản vẽ (bắt giao điểm trục / tâm)
// vị trí mốc K chọn trên bản vẽ: luôn lấy đúng giao điểm đường tâm gần nhất (toạ độ thiết kế chẵn), trong phạm vi 25 px
function snapK(x, y){
  const I0 = DWG.dvInts || [], E = (typeof plSnapPts === "function" ? plSnapPts() : []).concat(typeof clSnapPts === "function" ? clSnapPts() : [], typeof dpSnapPts === "function" ? dpSnapPts() : [], (DWG.circs || []).flatMap(c=>[c.x, c.y])), I = E.length ? Array.from(I0).concat(E) : I0;   // 1.59.2: dvInts có thể là Float64Array (bộ đọc CAD) – concat lỗi khi có điểm TK / ống
  const lim = Math.max(0.05, 25/(view.s || 1)); let bx = x, by = y, bd = lim;
  for(let i=0;i<I.length;i+=2){ const dd = Math.hypot(I[i]-x, I[i+1]-y); if(dd < bd){ bd = dd; bx = I[i]; by = I[i+1]; } }
  if(bx === x && by === y && typeof plAxisSnap === "function"){ const h = plAxisSnap(x, y, lim); if(h) return [h.x, h.y]; }
  return [bx, by];
}
/* 4 Point mặc định là HÌNH CHỮ NHẬT: K1→K2→K3→K4 đi vòng quanh, K4 = K1 + K3 − K2.
   rect4Err() = độ lệch (m) so với hình chữ nhật: tâm 2 đường chéo không trùng hoặc 2 đường chéo không bằng nhau */
function rect4Err(P){
  P = P || CAL.pairs; if(+CAL.n !== 4 || calIsMid4() || P.length !== 4 || P.some(p=>p.X == null)) return 0;
  if(typeof trIsK4 === "function" && trIsK4(P)) return 0;      // 4 góc hình thang đều: hợp lệ (đi vòng quanh)
  const [a,b,c,d] = P, m = Math.hypot((a.X+c.X)-(b.X+d.X), (a.Y+c.Y)-(b.Y+d.Y))/2,
        dd = Math.abs(Math.hypot(c.X-a.X, c.Y-a.Y) - Math.hypot(d.X-b.X, d.Y-b.Y))/2;
  return Math.max(m, dd);
}
const RECT_TOL = 0.002;   // 2 mm
// góc thứ 4 của hình chữ nhật từ 3 mốc đã chọn (bắt về giao điểm trục nếu có trong 1 mm)
function rect4Corner(){
  const [a,b,c] = CAL.pairs; if(!a || !b || !c || [a,b,c].some(p=>p.X == null)) return null;
  if(typeof PLN !== "undefined") for(const l of PLN.list){ if(l.kind !== "trap") continue; const C = trCorners(l), ix = [a,b,c].map(p=>C.findIndex(q=>Math.hypot(q.x - p.X, q.y - p.Y) < 0.002));
    if(ix.every(i=>i >= 0) && new Set(ix).size === 3){ const r = [0,1,2,3].find(i=>!ix.includes(i)); return {x: C[r].x, y: C[r].y, hit: true}; } }
  let x = a.X + c.X - b.X, y = a.Y + c.Y - b.Y; const I = DWG.dvInts && DWG.dvInts.length ? DWG.dvInts : null; let hit = !I;
  if(I) for(let i=0;i<I.length;i+=2) if(Math.hypot(I[i]-x, I[i+1]-y) < 0.001){ x = I[i]; y = I[i+1]; hit = true; break; }
  return {x, y, hit};
}
// K3 phải vuông góc tại K2 (K1–K2 ⟂ K2–K3): độ lệch vuông góc quy ra mm trên cạnh K2–K3
function rect3Err(){
  const [a,b,c] = CAL.pairs; if(!a || !b || !c || [a,b,c].some(p=>p.X == null)) return 0;
  const ux = b.X-a.X, uy = b.Y-a.Y, L = Math.hypot(ux, uy); if(L < 1e-9) return 0;
  return Math.abs(((c.X-b.X)*ux + (c.Y-b.Y)*uy) / L);
}
function rect4Check(){
  const e = rect4Err(); if(e <= RECT_TOL) return true;
  const R = rect4Corner();
  calBar(`<b>4 mốc K chưa tạo hình chữ nhật</b> (lệch ${(e*1000).toFixed(0)} mm). 4 Point mặc định là hình chữ nhật: chọn K1→K2→K3→K4 đi vòng quanh, 4 góc vuông.${R && R.hit ? " Góc đúng cho K4 có trên bản vẽ." : ""}
    ${R && R.hit ? '<button data-a="fix" class="primary">Đặt K4 vào góc chữ nhật</button>' : ""}<button data-a="k4">Chọn lại K4</button><button data-a="all">Chọn lại cả 4</button><button data-a="keep">Vẫn dùng</button>`, a=>{
    calBar(null);
    if(a === "fix"){ CAL.pairs[3].X = R.x; CAL.pairs[3].Y = R.y; calSave(); draw(); toast("Đã đặt K4 vào góc thứ 4 của hình chữ nhật", 3000); calPickChain(4); }
    else if(a === "k4"){ CAL.pairs[3].X = CAL.pairs[3].Y = null; calPickChain(3); }
    else if(a === "all"){ CAL.pairs.forEach(p=>{ p.X = p.Y = null; }); calPickChain(0); }
    else { CAL._rectOk = true; calPickChain(4); }
  });
  return false;
}
function calPickChain(from){
  if(calIsMid4() || !dwgOrPl()) return;
  const n = CAL.pairs.length, i = CAL.pairs.findIndex((p,k)=>k >= (from||0) && p.X == null);
  if(i < 0 && !CAL._rectOk && !rect4Check()){ endPick(); return; }
  if(i < 0){ CAL._chain = false; CAL._rectOk = false; endPick(); $("calPanel").hidden = true; CAL.capturing = true; calSave(); if(typeof refreshChips === "function") refreshChips(); if(CAL.pairs.length && CAL.pairs.every(q=>q.E != null)){ CAL.capturing = false; calBar(null); calSolveApply(); renderCal(); calSave(); } draw(); calWaitHint(); return; }
  CAL._chain = true; $("calPanel").hidden = true;
  const R4 = (+CAL.n === 4 && i === 3) ? rect4Corner() : null;
  calBar(`Chạm vị trí mốc <b>K${i+1}</b> trên bản vẽ (${i+1}/${n}) – tự bắt giao điểm trục.${+CAL.n === 4 ? " 4 Point = hình chữ nhật hoặc 4 góc hình thang, chọn đi vòng quanh (K1 → K4 quay lại K1)." : ""}${R4 && R4.hit ? " K4 tự bắt vào góc thứ 4 của hình chữ nhật." : ""} <button data-a="cancel">Huỷ</button>`, ()=>{ CAL._chain = false; endPick(); calBar(null); $("calPanel").hidden = false; renderCal(); });
  startPick((x,y)=>{
    // K4: chạm gần góc chữ nhật (≤ 80 px) thì bắt đúng góc đó
    if(R4 && R4.hit && Math.hypot(x-R4.x, y-R4.y) < Math.max(0.2, 80/(view.s||1))){ x = R4.x; y = R4.y; } else [x, y] = snapK(x, y);
    CAL.pairs[i].X = x; CAL.pairs[i].Y = y; endPick(); calSave(); draw();
    if(+CAL.n === 4 && i === 2 && rect3Err() > RECT_TOL && !(typeof trIsK4 === "function" && trIsK4(CAL.pairs.slice(0, 3)))) toast(`K3 chưa vuông góc tại K2 (lệch ${(rect3Err()*1000).toFixed(0)} mm) – 4 Point mặc định là hình chữ nhật`, 4500);
    calPickChain(i+1); }, `Bấm điểm K${i+1} trên bản vẽ (hệ UCS). Esc để huỷ.`, true);
}
// đã bắn đủ điểm K khi bảng định vị đang đóng → hỏi trước khi áp dụng
// đã gán K trước (ở văn phòng) và bắn đủ ngoài hiện trường → tự áp dụng UCS, tính lại toàn bộ độ lệch / kích thước, báo kết quả kèm nút sửa / bắn lại
function calAutoApply(){
  const n = CAL.pairs.length;
  calSolveApply();
  if(!CAL.T){ calAsk(); return; }
  try{ DEVVER++; renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); }catch(e){}
  if(typeof beep === "function") try{ beep("ok"); }catch(e){}
  const rms = (CAL.T.rms*1000).toFixed(1), re = rect4Err();
  if(re > RECT_TOL) log(`⚠ 4 mốc K trên bản vẽ không phải hình chữ nhật (lệch ${(re*1000).toFixed(0)} mm) – gốc (0,0) báo cáo lấy giao 2 đường chéo`);
  log(`Đã bắn đủ ${n} điểm K → tự áp dụng UCS (RMS ${rms} mm), đã tính độ lệch và kích thước`);
  calBar(`<b>Đã bắn đủ ${n} điểm K – đã tự áp dụng UCS</b> · sai số khớp RMS <b>${rms} mm</b>. Độ lệch và kích thước đã được tính lại. <button data-a="ok" class="primary">Tiếp tục đo</button><button data-a="edit">Xem / sửa</button><button data-a="redo">Bắn lại K</button>`, a=>{
    calBar(null);
    if(a === "edit"){ $("calPanel").hidden = false; renderCal(); }
    else if(a === "redo"){ calUndoApply(); }
  });
}
function calUndoApply(){
  CAL.T = null; CAL.res = null; CAL.pairs.forEach(p=>{ delete p.E; delete p.N; delete p.H; delete p.pid; });
  CAL.capturing = true; DEVVER++; calSave(); if(typeof refreshChips === "function") refreshChips(); renderTable(); draw(); calWaitHint();
}
// mở lại app / mở job: K đã gán trên bản vẽ mà chưa bắn đủ → tiếp tục chờ bắn
function calRearm(){
  if(CAL.T || !CAL.pairs.length || calIsMid4()) return;
  if(CAL.pairs.every(p=>p.X != null) && CAL.pairs.some(p=>p.E == null)){ CAL.capturing = true; calSave(); if(typeof refreshChips === "function") refreshChips(); }
}
function calAsk(){
  const n = CAL.pairs.length; let info = "";
  if(!calIsMid4()){
    const ready = CAL.pairs.filter(p=>p.X != null && p.E != null);
    const anc = ready.length === 2 && CAL.anchor !== "mean" && ready[0] === CAL.pairs[0] ? ready[0] : null;
    const r = ready.length >= 2 ? solveHelmert(ready, CAL.keepScale, anc) : null;
    if(r){ info = ` · sai số khớp RMS <b>${(r.T.rms*1000).toFixed(1)} mm</b>`;
      if(ready.length === 2){ const dF = Math.hypot(ready[1].E-ready[0].E, ready[1].N-ready[0].N), dD = Math.hypot(ready[1].X-ready[0].X, ready[1].Y-ready[0].Y); info = ` · chênh cạnh K1–K2 <b>${((dF-dD)*1000).toFixed(1)} mm</b>`; } }
  }
  if(typeof beep === "function") try{ beep("ok"); }catch(e){}
  calBar(`<b>Đã bắn đủ ${n} điểm K</b>${info}. Áp dụng hệ toạ độ bản vẽ (UCS)? <button data-a="apply" class="primary">Áp dụng UCS</button><button data-a="edit">Xem / sửa</button><button data-a="redo">Bắn lại K</button>`, a=>{
    calBar(null);
    if(a === "apply"){ calSolveApply(); if(CAL.T) toast("Đã áp dụng UCS – tiếp tục đo bình thường", 3500); }
    else if(a === "edit"){ $("calPanel").hidden = false; renderCal(); calMsg("Kiểm tra các cặp K rồi bấm “Tính & áp dụng”."); }
    else { CAL.pairs.forEach(p=>{ delete p.E; delete p.N; delete p.H; delete p.pid; }); CAL.capturing = true; calSave(); if(typeof refreshChips === "function") refreshChips(); draw(); calWaitHint(); }
  });
}
/* Gán một điểm đo đã có (bắn, dán, nạp file GSI) cho mốc K thứ i; đủ cặp thì tự tính định vị */
function calAssign(i, p, quiet){
  const pr = CAL.pairs[i]; if(!pr || !p) return;
  pr.E = p.E; pr.N = p.N; pr.H = p.H; pr.pid = p.id;
  log(`  Gán điểm ${p.id} cho K${i+1}`);
  const mid4 = +CAL.n === 4 && CAL.mode === "mid4";
  const done = CAL.pairs.every(q=>q.E!=null && (mid4 || q.X!=null));
  if(done){ CAL.capturing = false; calSolveApply(); }
  else if(!quiet){
    const needX = mid4 ? -1 : CAL.pairs.findIndex(q=>q.X==null), j = calNextField();
    calMsg(`Đã gán ${p.id} → K${i+1}.` + (needX >= 0 ? ` K${needX+1} chưa chọn vị trí trên bản vẽ (nút Chọn).` : j >= 0 ? ` Còn K${j+1} chưa có điểm đo.` : ""));
  }
  renderCal(); calSave(); draw();
}
function calOnPoint(p){
  if(!CAL.capturing){ if(!$("calPanel").hidden) renderCal(); return; }
  const i = calNextField(); if(i < 0) return;
  const pr = CAL.pairs[i]; pr.E = p.E; pr.N = p.N; pr.H = p.H; pr.pid = p.id;
  log(`  Gán điểm ${p.id} cho K${i+1}`);
  const j = calNextField(), closed = $("calPanel").hidden;
  if(j < 0){ CAL.capturing = false; if(closed) calAutoApply(); else calSolveApply(); }
  else { calMsg(`Đã gán ${p.id} → K${i+1}. Bắn tiếp điểm K${j+1}.`); if(closed){ calBar(null); toast(`${p.id} → mốc K${i+1}. Bắn tiếp K${j+1} (${i+1}/${CAL.pairs.length})`, 3500); } }
  renderCal(); calSave(); if(typeof refreshChips === "function") refreshChips();
}
function solveHelmert(pairs, keepScale, anchor){
  const n = pairs.length;
  let Ec=0,Nc=0,Xc=0,Yc=0; pairs.forEach(p=>{Ec+=p.E;Nc+=p.N;Xc+=p.X;Yc+=p.Y;}); Ec/=n;Nc/=n;Xc/=n;Yc/=n;
  // anchor: điểm gốc cố định (K1 trùng khít), hướng/tỉ lệ lấy từ các điểm còn lại
  if(anchor){ Ec = anchor.E; Nc = anchor.N; Xc = anchor.X; Yc = anchor.Y; }
  let A=0,B=0,S=0;
  pairs.forEach(p=>{ const u=p.E-Ec, v=p.N-Nc, x=p.X-Xc, y=p.Y-Yc; A+=u*x+v*y; B+=u*y-v*x; S+=u*u+v*v; });
  if(S < 1e-9) return null;
  const th = Math.atan2(B,A), k = keepScale ? 1 : Math.hypot(A,B)/S;
  const a = k*Math.cos(th), b = k*Math.sin(th);
  const T = {a, b, c: Xc - a*Ec + b*Nc, d: Yc - b*Ec - a*Nc, k, th};
  const res = pairs.map(p=>{ const x = a*p.E - b*p.N + T.c, y = b*p.E + a*p.N + T.d; return {dx:x-p.X, dy:y-p.Y, d:Math.hypot(x-p.X,y-p.Y)}; });
  T.rms = Math.sqrt(res.reduce((s,r)=>s+r.d*r.d,0)/n);
  return {T, res};
}
function calSolveApply(){
  if(CAL.n === 4 && CAL.mode === "mid4") return calMid4();
  const ready = CAL.pairs.filter(p=>p.X!=null && p.E!=null);
  if(ready.length < 2){ calMsg("Cần ít nhất 2 cặp điểm có cả toạ độ bản vẽ và điểm bắn.", true); return; }
  const pOri = typeof ppOrient === "function" && ppOrient(ready);          // 1.52: chế độ ống – K1→K2 chỉ định hướng trục X, ống xoay theo
  if(pOri) renderCal();
  const anc = ready.length === 2 && CAL.anchor !== "mean" && ready[0] === CAL.pairs[0] ? ready[0] : null;
  const r = solveHelmert(ready, CAL.keepScale, anc);
  if(!r){ calMsg("Các điểm bắn trùng nhau – không tính được.", true); return; }
  CAL.T = r.T; CAL.res = new Map(ready.map((p,i)=>[p, r.res[i]]));
  // cao độ chuẩn: 2P lấy cao độ K1 (thiếu thì K2), từ 3 điểm K trở lên lấy trung bình cao độ các K
  const kh = ready.filter(p=>p.H!=null);
  if(kh.length){
    if(ready.length === 2){ const k = ready[0].H!=null ? ready[0] : ready[1]; r.T.z0 = k.H; r.T.zRef = ready[0].H!=null ? "K1" : "K2"; }
    else { r.T.z0 = kh.reduce((a,p)=>a+p.H,0)/kh.length; r.T.zRef = `TB ${kh.length} điểm K`; }
  }
  DEVVER++;
  let extra = r.T.zRef ? ` · cao độ chuẩn Z=0 tại ${r.T.zRef} (H ${Math.round(r.T.z0*1000)} mm)` : "";
  if(ready.length === 2){
    const dF = Math.hypot(ready[1].E-ready[0].E, ready[1].N-ready[0].N), dD = Math.hypot(ready[1].X-ready[0].X, ready[1].Y-ready[0].Y);
    extra += ` · chênh cạnh K1–K2: ${((dF-dD)*1000).toFixed(1)} mm`;
  }
  const same = Math.abs(r.T.th) < 1e-7 && Math.abs(r.T.c) < 1e-4 && Math.abs(r.T.d) < 1e-4 && Math.abs(r.T.k-1) < 1e-7;
  calMsg(same ? `Hệ UCS đang TRÙNG hệ trạm máy (X = E, Y = N): X/Y UCS của các điểm K đang lấy đúng bằng toạ độ máy. Nhập X/Y theo hệ mới, hoặc bấm "UCS theo K1→K2".`
              : `Đã định vị ${calModeName(ready.length)}${ready.length === 2 ? (anc ? " (K1 làm gốc)" : " (chia đều K1–K2)") : ""} · xoay ${dms(r.T.th)} · k=${r.T.k.toFixed(6)} · RMS ${(r.T.rms*1000).toFixed(1)} mm${extra}`, same);
  if(pOri) calMsg("Chế độ ống: trục X theo hướng K1→K2, ống đã xoay theo trục. Bắn ĐỈNH → lệch ngang Y, bắn HÔNG → cao độ Z (tham chiếu = 2 điểm xa nhất). " + $("calMsg").textContent);
  log(`Định vị ${calModeName(ready.length)}: RMS ${(r.T.rms*1000).toFixed(1)} mm${extra}`);
  renderCal(); calSave(); updateMenu(); renderTable(); fit();
  if(pts.length) showLast(pts[pts.length-1]);
}
/* ---------- 4 Point tâm: tự dựng hệ toạ độ từ 4 điểm bắn ----------
   2 cạnh ngắn nhất (cạnh 1, cạnh 2) → nâng lên cao độ trung bình → nối trung điểm thành đường 3
   → trung điểm đường 3 = gốc (0,0,0) · trục X theo đường 3 (đảo / xoay thêm được) */
function calMid4(){
  const P = CAL.pairs;
  if(P.length !== 4 || P.some(p=>p.E==null)){ calMsg("Cần đủ 4 điểm bắn K1–K4.", true); return; }
  const d = (a,b)=>Math.hypot(a.E-b.E, a.N-b.N);
  const opts = [[[0,1],[2,3]], [[0,2],[1,3]], [[0,3],[1,2]]]
    .map(pr=>({pr, L:d(P[pr[0][0]],P[pr[0][1]]) + d(P[pr[1][0]],P[pr[1][1]])})).sort((a,b)=>a.L-b.L);
  const [e1, e2] = opts[0].pr;
  const mid = e=>({E:(P[e[0]].E+P[e[1]].E)/2, N:(P[e[0]].N+P[e[1]].N)/2});
  const M1 = mid(e1), M2 = mid(e2), O = {E:(M1.E+M2.E)/2, N:(M1.N+M2.N)/2};
  const hs = P.map(p=>p.H).filter(h=>h!=null), z0 = hs.length ? hs.reduce((a,b)=>a+b,0)/hs.length : 0;
  let ux = M2.E-M1.E, uy = M2.N-M1.N; const L3 = Math.hypot(ux,uy);
  if(L3 < 1e-6){ calMsg("Hai trung điểm trùng nhau – không dựng được trục.", true); return; }
  ux /= L3; uy /= L3; if(CAL.flip){ ux = -ux; uy = -uy; }
  const r = (+CAL.rot||0)*Math.PI/180, vx = ux*Math.cos(r) - uy*Math.sin(r), vy = ux*Math.sin(r) + uy*Math.cos(r);
  const a = vx, b = -vy;                                    // xoay sao cho trục X mới = (1,0)
  const T = {a, b, c: -(a*O.E - b*O.N), d: -(b*O.E + a*O.N), k:1, th:Math.atan2(b,a), rms:0, z0,
             mid4:{e1, e2, M1, M2, O, L3, len1:d(P[e1[0]],P[e1[1]]), len2:d(P[e2[0]],P[e2[1]])}};
  CAL.T = T; CAL.res = null;
  P.forEach(pr=>{ pr.X = a*pr.E - b*pr.N + T.c; pr.Y = b*pr.E + a*pr.N + T.d; });
  DEVVER++;
  const nm = i=>"K"+(i+1), m = T.mid4;
  calMsg(`4 Point tâm: cạnh 1 = ${nm(e1[0])}–${nm(e1[1])} (${m.len1.toFixed(3)} m), cạnh 2 = ${nm(e2[0])}–${nm(e2[1])} (${m.len2.toFixed(3)} m) · đường 3 dài ${L3.toFixed(3)} m · gốc (0,0,0) tại cao độ TB ${z0.toFixed(3)} · trục X ${CAL.flip?"→ cạnh 1":"→ cạnh 2"}${CAL.rot?` xoay thêm ${CAL.rot}°`:""}`);
  log(`Định vị 4 Point tâm: gốc E ${O.E.toFixed(3)} N ${O.N.toFixed(3)} H ${z0.toFixed(3)} · xoay ${dms(T.th)}`);
  renderCal(); calSave(); updateMenu(); renderTable(); fit();
  if(pts.length) showLast(pts[pts.length-1]);
}
function calUcsK1K2(){
  const k1 = CAL.pairs[0], k2 = CAL.pairs[1];
  if(!k1 || !k2 || k1.E==null || k2.E==null){ calMsg("Cần bắn (hoặc chọn điểm bắn) cho K1 và K2 trước.", true); return; }
  const X0 = +$("ucsX0").value || 0, Y0 = +$("ucsY0").value || 0;
  const ux = k2.E-k1.E, uy = k2.N-k1.N, Lk = Math.hypot(ux,uy); if(Lk < 1e-6){ calMsg("K1 và K2 trùng nhau.", true); return; }
  const cx = ux/Lk, cy = uy/Lk;
  CAL.pairs.forEach(pr=>{ if(pr.E==null) return; const dx = pr.E-k1.E, dy = pr.N-k1.N;
    pr.X = X0 + dx*cx + dy*cy; pr.Y = Y0 - dx*cy + dy*cx; });
  renderCal(); calSave(); calSolveApply();
  calMsg(`UCS mới: gốc (${X0}, ${Y0}) tại K1, trục X hướng K1→K2 (dài ${Lk.toFixed(3)} m). ` + $("calMsg").textContent);
}
function calClear(){
  CAL.T = null; CAL.res = null; CAL.pairs = []; CAL.capturing = false; DEVVER++;
  $("calPanel").hidden = true; CAL.open = false;
  calSave(); updateMenu(); renderTable(); fit(); if(pts.length) showLast(pts[pts.length-1]);
  log("Đã bỏ định vị – hiển thị toạ độ máy.");
}
function dms(rad){
  let d = rad*180/Math.PI; const sg = d<0?"-":""; d = Math.abs(d);
  const D = Math.floor(d), M = Math.floor((d-D)*60), S = ((d-D)*60-M)*60;
  return `${sg}${D}°${String(M).padStart(2,"0")}'${S.toFixed(1).padStart(4,"0")}"`;
}
function calMsg(t, err){ const m = $("calMsg"); if(!m) return; m.textContent = t; m.classList.toggle("err", !!err); }

let calModeUi = ()=>{};
function renderCal(){
  try{ zFixUi(); }catch(e){}
  const box = $("calRows"); box.innerHTML = "";
  $("calTitle").textContent = +CAL.n === 2 ? "Reference Line (2 điểm)" : `Định vị ${CAL.n} điểm` + (+CAL.n === 4 && !calIsMid4() ? (typeof trIsK4 === "function" && CAL.pairs.length === 4 && CAL.pairs.every(p=>p.X != null) && trIsK4(CAL.pairs) ? " · hình thang" : " · hình chữ nhật") : "");
  { const re = rect4Err(); if(re > RECT_TOL) calMsg(`⚠ 4 mốc K chưa tạo hình chữ nhật (lệch ${(re*1000).toFixed(0)} mm). 4 Point mặc định là hình chữ nhật: K1→K2→K3→K4 đi vòng quanh, 4 góc vuông.`); }
  $("calKeep").checked = CAL.keepScale;
  $("calAnchor").value = CAL.anchor || "k1"; $("calAnchorW").hidden = CAL.n !== 2;
  $("calCapture").checked = CAL.capturing;
  setTimeout(()=>calModeUi(), 0);
  CAL.pairs.forEach((pr,i)=>{
    const row = document.createElement("div"); row.className = "calrow";
    const res = CAL.res && CAL.res.get(pr);
    const opts = ['<option value="">— chờ bắn —</option>'].concat(pts.map((p,k)=>`<option value="${k}" ${pr.pid===p.id && pr.E===p.E ? "selected":""}>${esc(p.id)}</option>`)).join("");
    row.innerHTML = `<b>K${i+1}</b>
      <span class="ptsel"><select data-a="pt" title="Điểm bắn ứng với K${i+1}">${opts}</select><button data-a="tap" title="Chạm điểm đo trên mặt bằng để gán cho K${i+1}">⌖</button></span>
      <i class="pl le">E</i><span class="ro re">${pr.E==null?"—":(pr.E*1000).toFixed(0)}</span>
      <i class="pl ln">N</i><span class="ro rn">${pr.N==null?"—":(pr.N*1000).toFixed(0)}</span>
      <span class="arr">→</span>
      <i class="pl lx">X</i><input data-mm type="number" step="any" placeholder="X (mm)" value="${pr.X==null?"":pr.X.toFixed(3)}" data-k="X">
      <i class="pl ly">Y</i><input data-mm type="number" step="any" placeholder="Y (mm)" value="${pr.Y==null?"":pr.Y.toFixed(3)}" data-k="Y">
      <button data-a="pick" title="Chọn trên bản vẽ / khung lưới (bắt Tâm, Giao điểm…)">Chọn</button>
      <span class="res ${res ? (res.d*1000<=DEVSET.tol?"ok":"bad") : ""}">${res ? (res.d*1000).toFixed(1)+" mm" : (pr.E!=null ? esc(pr.pid) : "")}</span>`;
    row.querySelectorAll("input").forEach(inp=>inp.onchange = ()=>{ const v = inp.value===""?null:+inp.value; pr[inp.dataset.k] = v; if(pr.X==null||pr.Y==null){pr.X=pr.X??null;} calSave(); draw(); });
    row.querySelector('[data-a="pick"]').onclick = ()=>{
      startPick((x,y)=>{ [x, y] = snapK(x, y); pr.X = x; pr.Y = y; if(typeof V3 !== "undefined" && V3.on && V3.pick) pr.Z = V3.pick.z; else delete pr.Z; endPick(); renderCal(); calSave();
        const j = calNextField(); calMsg(`Đã chọn K${i+1}: X ${Math.round(x*1000)}, Y ${Math.round(y*1000)} mm.` + (j>=0 && CAL.capturing ? ` Điểm bắn tiếp theo sẽ gán vào K${j+1}.` : "")); }, `Bấm điểm K${i+1} trên bản vẽ (hệ UCS). Esc để huỷ.`, true);
    };
    row.querySelector('[data-a="pt"]').onchange = (ev)=>{
      const k = ev.target.value;
      if(k===""){ delete pr.E; delete pr.N; delete pr.H; delete pr.pid; calSave(); renderCal(); draw(); return; }
      calAssign(i, pts[+k]);
    };
    row.querySelector('[data-a="tap"]').onclick = ()=>{
      if(!pts.length){ calMsg("Chưa có điểm đo nào – bắn hoặc nạp file GSI trước.", true); return; }
      startPick((x,y)=>{
        let best = null, bd = Infinity;
        pts.forEach(p=>{ if(typeof flVisible === "function" && !flVisible(p)) return; const q = disp(p), d = Math.hypot(q.x - x, q.y - y); if(d < bd){ bd = d; best = p; } });
        endPick();
        if(!best || (typeof V3!=="undefined" && V3.on ? bd > 1.0 : bd*view.s > 40)){ calMsg("Không có điểm đo nào gần chỗ chạm – chạm đúng vào chấm điểm đo.", true); return; }
        calAssign(i, best);
      }, `Chạm vào điểm đo (chấm xanh) ứng với K${i+1}. Esc để huỷ.`);
    };
    box.appendChild(row);
  });
}
function calSave(){
  try{ localStorage.setItem("ts16_cal", JSON.stringify({n:CAL.n, mode:CAL.mode, flip:CAL.flip, rot:CAL.rot, pairs:CAL.pairs, keepScale:CAL.keepScale, anchor:CAL.anchor, T:CAL.T, zFix:+CAL.zFix||0, part:+CAL.part||1, capturing:CAL.capturing, open:!$("calPanel").hidden})); }catch(e){}
}

/* ---------- Menu tuỳ chỉnh ---------- */
function openMenu(){
  const m = $("menu");
  if(m._pos){ m.hidden = false; m._place(); updateMenu(); return; }
  const r = $("btnMenu").getBoundingClientRect();
  if(r.left < 140){ m.style.left = (r.right + 8) + "px"; m.style.top = Math.max(8, Math.min(r.top, innerHeight - 520)) + "px"; }
  else { m.style.top = (r.bottom + 6) + "px"; m.style.left = Math.max(8, Math.min(r.left, innerWidth - 340)) + "px"; }
  m.hidden = false; updateMenu();
}
function closeMenu(){ $("menu").hidden = true; }
function updateMenu(){
  if(!$("menu")) return;
  $("dwgName").textContent = DWG.loaded ? `${DWG.name} · ${DWG.unitName}` : "Chưa có bản vẽ";
  { const m = DWG.name ? dwgUnitMap()[DWG.name] : null; $("dwgUnit").value = m ? String(m) : DWG.unitMode; }
  $("calState").textContent = CAL.T ? `Đã định vị ${calModeName(CAL.pairs.filter(p=>p.X!=null&&p.E!=null).length)} · RMS ${(CAL.T.rms*1000).toFixed(1)} mm · k=${CAL.T.k.toFixed(6)}` : "Chưa định vị (dùng toạ độ máy)";
  $("btnCalClear").disabled = !CAL.T && !CAL.pairs.length;
  if(typeof refreshChips === "function") refreshChips();
}
const PIPE_OD = [114, 168, 219, 273, 323, 356, 406, 457, 508, 610];
const BOX_BH = [[150,150],[200,200],[250,250],[300,300],[350,350],[400,400],[300,200],[400,200]];
function memPanelRefresh(){
  const t = DEVSET.mem;
  document.querySelectorAll("#memSeg button").forEach(b=>b.classList.toggle("on", b.dataset.v === t));
  $("rowPipe").hidden = t !== "pipe"; $("rowBox").hidden = t !== "box";
  document.querySelectorAll("#chipPipe button").forEach(b=>b.classList.toggle("on", +b.dataset.od === +DEVSET.od));
  document.querySelectorAll("#chipBox button").forEach(b=>b.classList.toggle("on", +b.dataset.b === +DEVSET.bw && +b.dataset.h === +DEVSET.bh));
  const off = +DEVSET.off;
  let txt;
  if(t === "pipe") txt = `Dời về tâm: <b>${DEVSET.od/2} + ${off} = ${(DEVSET.od/2 + off).toFixed(0)} mm</b><br>Khung K2D: vòng tròn Ø${DEVSET.od}`;
  else if(t === "box") txt = `Dời về tâm: <b>${DEVSET.bw/2} + ${off} = ${(DEVSET.bw/2 + off).toFixed(0)} mm</b> (mặt B)` + (DEVSET.bw !== DEVSET.bh ? `, <b>${(DEVSET.bh/2 + off).toFixed(0)} mm</b> (mặt H)` : "") + `<br>Khung K2D: hộp ${DEVSET.bw}×${DEVSET.bh}`;
  else if(t === "flat") txt = `Dời về mặt: <b>${off} mm</b> (chỉ offset gương)`;
  else txt = "Bắn thẳng vào tâm: không dời";
  $("memPrev").innerHTML = txt;
  const st = $("memState"); if(st) st.textContent = memLabel(memSnapshot0()) + " · " + (DEVSET.kmode === "off" ? "không vẽ khung" : DEVSET.kmode.toUpperCase());
}
function memSnapshot0(){ return DEVSET.mem === "none" ? null : {type:DEVSET.mem, od:+DEVSET.od, bw:+DEVSET.bw, bh:+DEVSET.bh, off:+DEVSET.off}; }
function memQuickLabels(){
  const o = $("memQuick").options;
  for(const opt of o){
    if(opt.value==="pipe") opt.textContent = `Ống OD${DEVSET.od}`;
    if(opt.value==="box") opt.textContent = `Hộp ${DEVSET.bw}×${DEVSET.bh}`;
  }
}
function devSave(){ try{ localStorage.setItem("ts16_dev", JSON.stringify(DEVSET)); localStorage.setItem("ts16_unitMode", DWG.unitMode); }catch(e){} }

/* ---------- Khởi tạo (gọi từ script chính) ---------- */
function snapInit(){
  try{ Object.assign(SNAP, JSON.parse(localStorage.getItem("ts16_snap")||"{}")); }catch(e){}
  const ids = {snapOn:"on", snapEnd:"end", snapCen:"cen", snapMid:"mid", snapInt:"int", snapPts:"pts", snapAxes:"axes"};
  const sv = ()=>{ try{ localStorage.setItem("ts16_snap", JSON.stringify(SNAP)); }catch(e){} };
  Object.entries(ids).forEach(([id,k])=>{ const el = $(id); if(!el) return; el.checked = SNAP[k] !== false;
    el.addEventListener("change", ()=>{ SNAP[k] = el.checked; sv(); draw(); }); });
  document.addEventListener("keydown", e=>{ if(e.key==="F3"){ e.preventDefault(); SNAP.on = !SNAP.on; $("snapOn").checked = SNAP.on; sv(); log("Bắt điểm: " + (SNAP.on ? "BẬT" : "TẮT") + " (F3)"); if(pickCb) draw(); } });
}
function devUiFill(){
  $("devMode").value = DEVSET.mode; $("devR").value = DEVSET.R; $("devTol").value = DEVSET.tol;
  $("devHtk").value = DEVSET.htk; $("devLines").checked = DEVSET.lines; $("devChains").checked = DEVSET.chains !== false; $("devCtrl").checked = DEVSET.ctrlDev !== false; $("devStr").checked = DEVSET.strOn !== false; $("devStrHl").checked = DEVSET.strHl !== false; $("devStrRate").value = DEVSET.strPerM != null ? DEVSET.strPerM : 1; if($("devStrMin")) $("devStrMin").value = DEVSET.strMin != null ? DEVSET.strMin : 3; $("devStrMax").value = DEVSET.strMax; $("devCloud").checked = DEVSET.cloud !== false; if($("mkVal")) $("mkVal").textContent = markK().toFixed(1); $("devShow").checked = DEVSET.show; $("dwgShowToggle").checked = DEVSET.dwgShow !== false;
  $("devStyle").value = DEVSET.style || "dimpro"; $("devMaxD").value = DEVSET.maxD || 1; $("devPerp").value = DEVSET.perp == null ? 100 : DEVSET.perp; $("devPerpHide").checked = !!DEVSET.perpHide; $("devAutoShrink").checked = !!DEVSET.autoShrink; $("devRepMono").checked = DEVSET.repMono !== false;
  if($("devSound")) $("devSound").checked = DEVSET.sound !== false;
  if($("memQuick")){ $("memQuick").value = DEVSET.mem; if(typeof memQuickLabels === "function") memQuickLabels(); }
  if(typeof refreshChips === "function") refreshChips();
  if(typeof tolRender === "function" && $("tolBtns")) tolRender();
}
function dwgInit(){
  snapInit(); gridInit();
  try{ Object.assign(DEVSET, JSON.parse(localStorage.getItem("ts16_dev")||"{}")); }catch(e){}
  // 1.50.0: thêm lại cấu kiện "Ống" (OD + offset gương → dời về tâm)
  if(DEVSET.tolV !== 2){ DEVSET.tolV = 2; DEVSET.tol = 13; if(DEVSET.strOn == null) DEVSET.strOn = true; DEVSET.strRate = DEVSET.strRate || 3; DEVSET.strMax = DEVSET.strMax || 10; }
  try{ DWG.unitMode = localStorage.getItem("ts16_unitMode") || "auto";
    if(!localStorage.getItem("ts16_unitFix1537")){ localStorage.setItem("ts16_unitFix1537", "1"); if(DWG.unitMode === "0.001"){ DWG.unitMode = "auto"; localStorage.setItem("ts16_unitMode", "auto"); } } }catch(e){}   // gỡ "mm cố định" do bản cũ đặt khi tạo khung lưới
  try{ const c = JSON.parse(localStorage.getItem("ts16_cal")||"null"); if(c){ CAL.n=c.n||2; CAL.mode=c.mode||"k"; CAL.flip=!!c.flip; CAL.rot=+c.rot||0; CAL.pairs=c.pairs||[]; CAL.keepScale=c.keepScale!==false; CAL.anchor=c.anchor||"k1"; CAL.zFix=+c.zFix||0; CAL.part=+c.part||1; CAL.T=c.T||null; CAL.capturing=!!c.capturing; if(c.open && CAL.pairs.length){ $("calPanel").hidden=false; } } }catch(e){}
  try{ calRearm(); }catch(e){}

  devUiFill();
  const devChange = ()=>{
    DEVSET.mode = $("devMode").value; DEVSET.R = Math.max(0, +$("devR").value || 0); DEVSET.tol = Math.max(0, +$("devTol").value || 0);
    DEVSET.style = $("devStyle").value; DEVSET.htk = $("devHtk").value.trim(); DEVSET.lines = $("devLines").checked; DEVSET.chains = $("devChains").checked; DEVSET.ctrlDev = $("devCtrl").checked; DEVSET.strOn = $("devStr").checked; DEVSET.strHl = $("devStrHl").checked; DEVSET.strPerM = Math.max(0, +$("devStrRate").value || 0); DEVSET.strMin = Math.max(0, +$("devStrMin").value || 0); DEVSET.strMax = Math.max(0, +$("devStrMax").value || 0); DEVSET.cloud = $("devCloud").checked; DEVSET.show = $("devShow").checked; DEVSET.dwgShow = $("dwgShowToggle").checked;
    DEVVER++; devSave(); renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]);
  };
  $("devStyle").value = DEVSET.style || "dimpro";
  $("devMaxD").value = DEVSET.maxD || 1;
  const regeo = ()=>{ if(DWG.lastG) devGeometry(DWG.lastG); devLayerUi(); DEVVER++; devSave(); renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); };
  if($("dwgDim")){ $("dwgDim").value = String(dimVal(DEVSET.dwgDim)); $("dwgDim").onchange = ()=>dimSet($("dwgDim").value); }
  $("devSrc").onchange = ()=>{ DEVSET.devSrc = $("devSrc").value; if(DWG.model) rebuildDrawing(); regeo(); };
  $("devRepMono").onchange = ()=>{ DEVSET.repMono = $("devRepMono").checked; devSave(); };
  $("devAutoShrink").onchange = ()=>{ DEVSET.autoShrink = $("devAutoShrink").checked; devSave(); draw(); };
  $("devPerpHide").onchange = ()=>{ DEVSET.perpHide = $("devPerpHide").checked; DEVVER++; devSave(); renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); };
  $("devPerp").onchange = ()=>{ DEVSET.perp = Math.max(0, +$("devPerp").value || 0); DEVVER++; devSave(); renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); };
  $("devMaxD").onchange = ()=>{ DEVSET.maxD = Math.max(0.01, +$("devMaxD").value || 1); DEVVER++; devSave(); renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); };
  $("devLayerList").addEventListener("change", e=>{ const c = e.target.closest("input[data-layer]"); if(!c) return;
    const set = new Set(DEVSET.devLayers || []); c.checked ? set.add(c.dataset.layer) : set.delete(c.dataset.layer); DEVSET.devLayers = [...set]; regeo(); });
  devLayerUi();
  const mkUi = ()=>{ $("mkVal").textContent = markK().toFixed(1); $("nkVal").textContent = numK().toFixed(1); };
  const kClamp = v=>Math.round(Math.min(3, Math.max(0.2, v))*10)/10;
  const mkSet = v=>{ const n = numK(); DEVSET.markK = kClamp(v); if(!(+DEVSET.numK > 0)) DEVSET.numK = n; devSave(); mkUi(); draw(); };   // đổi mũi tên không kéo theo chữ số
  const nkSet = v=>{ DEVSET.numK = kClamp(v); devSave(); mkUi(); draw(); };
  $("mkMinus").onclick = ()=>mkSet(markK() - 0.1); $("mkPlus").onclick = ()=>mkSet(markK() + 0.1); $("mkReset").onclick = ()=>mkSet(1);
  $("nkMinus").onclick = ()=>nkSet(numK() - 0.1); $("nkPlus").onclick = ()=>nkSet(numK() + 0.1); $("nkReset").onclick = ()=>nkSet(1);
  mkUi();
  ["devStyle","devMode","devR","devTol","devHtk","devLines","devChains","devCloud","devCtrl","devStr","devStrHl","devStrRate","devStrMin","devStrMax","devShow","dwgShowToggle"].forEach(id=>$(id).addEventListener("change", devChange));
  // cấu kiện + cảnh báo + K2D/K3D
  const memIds = {memType:"mem", memOd:"od", memBw:"bw", memBh:"bh", memOff:"off", memDir:"dir", devWarn:"warn", kMode:"kmode"};
  Object.entries(memIds).forEach(([id,k])=>{ $(id).value = DEVSET[k]; });
  $("devSound").checked = DEVSET.sound !== false;
  const memChange = ()=>{
    Object.entries(memIds).forEach(([id,k])=>{ const v = $(id).value; DEVSET[k] = ["mem","dir","kmode"].includes(k) ? v : Math.max(0, +v || 0); });
    DEVSET.sound = $("devSound").checked;
    $("memQuick").value = DEVSET.mem; memQuickLabels(); memPanelRefresh();
    DEVVER++; devSave(); renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]);
    if(typeof remotePushInfo === "function") remotePushInfo();
  };
  Object.keys(memIds).forEach(id=>$(id).addEventListener("change", memChange));
  [["shX","shx"],["shY","shy"],["shZ","shz"]].forEach(([id,k])=>{ const e = $(id); if(!e) return; e.value = +DEVSET[k] || 0;
    e.addEventListener("change", ()=>{ DEVSET[k] = +e.value || 0; devSave(); toast(+DEVSET.shx || +DEVSET.shy || +DEVSET.shz ? `Điểm bắn tiếp theo dịch X ${+DEVSET.shx||0} · Y ${+DEVSET.shy||0} · Z ${+DEVSET.shz||0} mm` : "Đã tắt dịch điểm bắn", 2200); }); });
  $("devSound").addEventListener("change", memChange);
  $("memQuick").value = DEVSET.mem; memQuickLabels();
  // các cỡ bấm nhanh
  $("chipPipe").innerHTML = PIPE_OD.map(d=>`<button data-od="${d}">${d}</button>`).join("");
  $("chipBox").innerHTML = BOX_BH.map(([b,h])=>`<button data-b="${b}" data-h="${h}">${b}×${h}</button>`).join("");
  $("chipPipe").onclick = e=>{ const b = e.target.closest("button"); if(!b) return; $("memOd").value = b.dataset.od; $("memType").value = "pipe"; memChange(); };
  $("chipBox").onclick = e=>{ const b = e.target.closest("button"); if(!b) return; $("memBw").value = b.dataset.b; $("memBh").value = b.dataset.h; $("memType").value = "box"; memChange(); };
  $("memSeg").onclick = e=>{ const b = e.target.closest("button"); if(!b) return; $("memType").value = b.dataset.v; memChange(); };
  const openMem = ()=>{ $("memPanel").hidden = false; memPanelRefresh(); closeMenu(); };
  $("btnMemPanel").onclick = openMem;
  memPanelRefresh();
  $("memQuick").addEventListener("change", ()=>{ if($("memQuick").value === "custom"){ $("memQuick").value = DEVSET.mem; openMem(); return; } $("memType").value = $("memQuick").value; memChange(); log("Cấu kiện cho điểm tiếp theo: " + memLabel(memSnapshot() || null)); });
  const applyMem = (list)=>{ const m = DEVSET.mem==="none" ? null : {type:DEVSET.mem, od:+DEVSET.od, bw:+DEVSET.bw, bh:+DEVSET.bh, off:+DEVSET.off};
    list.forEach(p=>{ if(!CAL.pairs.some(k=>k.pid===p.id && k.E===p.E)) p.mem = m; }); DEVVER++; save(); renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); };
  $("btnMemLast").onclick = ()=>{ if(pts.length){ applyMem([pts[pts.length-1]]); log("Đã áp " + memLabel(pts[pts.length-1].mem) + " cho điểm " + pts[pts.length-1].id); } };
  $("btnMemAll").onclick = ()=>{ applyMem(pts); log("Đã áp " + (DEVSET.mem==="none"?"Bắn tâm":memLabel(pts.find(p=>p.mem)?.mem)) + " cho tất cả điểm (trừ điểm K)."); };

  $("btnMenu").onclick = (e)=>{ e.stopPropagation(); $("menu").hidden ? openMenu() : closeMenu(); };
  $("btnDwgOpen").onclick = async ()=>{
    if(bridge && bridge.openCad){ closeMenu(); log("Đang đọc bản vẽ…"); const res = await bridge.openCad(); if(res){ applyCadResult(res, false); renderTable(); if(pts.length) showLast(pts[pts.length-1]); } return; }
    $("dwgFile").click();
  };
  $("dwgFile").onchange = async ()=>{
    const f = $("dwgFile").files[0]; if(!f) return;
    if(/\.dwg$/i.test(f.name)){ log("File DWG chỉ đọc được trong bản .exe."); return; }
    const buf = await f.arrayBuffer();
    let text = new TextDecoder("utf-8").decode(buf);
    if(text.includes("�")){ try{ text = new TextDecoder("windows-1258").decode(buf); }catch(e){} }
    loadDrawingText(f.name, text, false); $("dwgFile").value = ""; closeMenu();
  };
  // đơn vị chọn tay áp cho bản vẽ đang mở (nhớ theo tên file); "Tự nhận" = bỏ nhớ, đoán lại
  $("dwgUnit").onchange = ()=>{ const v = $("dwgUnit").value, m = dwgUnitMap(); DWG.unitMode = "auto"; devSave();
    if(DWG.name){ if(v === "auto") delete m[DWG.name]; else m[DWG.name] = +v; try{ localStorage.setItem("ts16_unitByFile", JSON.stringify(m)); }catch(e){} }
    if(DWG.raw || DWG.model){ rebuildDrawing(); log(`Đơn vị bản vẽ ${DWG.name}: ${DWG.unitName}`); fit(); } };
  $("cadLw").checked = DEVSET.cadLw !== false; $("cadMono").checked = !!DEVSET.cadMono;
  $("cadLw").onchange = ()=>{ DEVSET.cadLw = $("cadLw").checked; devSave(); draw(); };
  $("cadMono").onchange = ()=>{ DEVSET.cadMono = $("cadMono").checked; devSave(); draw(); };
  $("btnDwgClear").onclick = ()=>{ clearDrawing(); log("Đã gỡ bản vẽ."); };
  const calGo = n=>calPartAsk(n, ()=>{ calBar(null); calNew(n); if(dwgOrPl() && !calIsMid4() && CAL.pairs.some(p=>p.X == null)) calPickChain(0); });
  $("btnCal2").onclick = ()=>calGo(2);
  $("btnCal4").onclick = ()=>calGo(4);
  $("btnCalPickAll").onclick = ()=>{ if(!dwgOrPl()){ calMsg("Chưa có bản vẽ / khung lưới để chọn vị trí K.", true); return; } if(calIsMid4()){ calMsg("Kiểu 4 Point tâm không cần chọn vị trí trên bản vẽ.", true); return; }
    CAL.pairs.forEach(p=>{ p.X = null; p.Y = null; }); CAL.T = null; CAL.res = null; DEVVER++; calPickChain(0); };
  $("btnCalClear").onclick = calClear;
  $("btnCalShow").onclick = ()=>{ if(!CAL.pairs.length){ calNew(CAL.n||2); return; } $("calPanel").hidden = false; renderCal(); calSave(); closeMenu(); };
  $("calKeep").onchange = ()=>{ CAL.keepScale = $("calKeep").checked; calSave(); };
  $("calAnchor").onchange = ()=>{ CAL.anchor = $("calAnchor").value; calSave(); if(CAL.pairs.filter(p=>p.X!=null && p.E!=null).length >= 2) calSolveApply(); };
  $("calCapture").onchange = ()=>{ CAL.capturing = $("calCapture").checked; calSave(); const j = calNextField(); calMsg(CAL.capturing ? (j>=0 ? `Đang chờ bắn K${j+1}.` : "Đủ điểm bắn.") : "Đã tắt nhận điểm bắn cho định vị."); };
  $("btnCalSolve").onclick = calSolveApply;
  $("btnUcsK1K2").onclick = calUcsK1K2;
  const modeUi = ()=>{ const m4 = CAL.n === 4 && CAL.mode === "mid4"; $("calMode").value = CAL.mode; $("mid4Row").hidden = !m4; $("calFlip").checked = CAL.flip; $("calRot").value = CAL.rot;
    document.querySelectorAll("#calRows input[data-k]").forEach(i=>i.disabled = m4); $("ucsK12").hidden = true; $("calModeRow").hidden = CAL.n !== 4; };
  calModeUi = modeUi;
  $("calMode").onchange = ()=>{ CAL.mode = $("calMode").value; calSave(); modeUi(); if(CAL.mode==="mid4" && CAL.pairs.every(p=>p.E!=null)) calMid4(); else calMsg(CAL.mode==="mid4" ? "Bắn 4 điểm K1–K4: app tự dựng hệ (0,0,0) từ 2 cạnh ngắn nhất." : "Nhập X/Y UCS cho các điểm K."); };
  const reMid = ()=>{ CAL.flip = $("calFlip").checked; CAL.rot = +$("calRot").value || 0; calSave(); if(CAL.T && CAL.T.mid4) calMid4(); };
  $("calFlip").onchange = reMid; $("calRot").onchange = reMid;
  $("btnRotM").onclick = ()=>{ $("calRot").value = ((+$("calRot").value||0) - 90); reMid(); };
  $("btnRotP").onclick = ()=>{ $("calRot").value = ((+$("calRot").value||0) + 90); reMid(); };
  modeUi();
  // đóng bảng: nếu đã gán đủ K trên bản vẽ và còn chờ bắn thì vẫn tiếp tục nhận điểm K (làm việc bình thường, đủ điểm sẽ hỏi áp dụng)
  const calShut = ()=>{ endPick(); if(calArmed()) calWaitHint(); else CAL.capturing = false; calSave(); if(typeof refreshChips === "function") refreshChips(); };
  $("calPanel").addEventListener("fclose", calShut);
  $("btnCalClose").onclick = ()=>{ $("calPanel").hidden = true; calShut(); };
  document.addEventListener("keydown", e=>{ if(e.key==="Escape"){ if(pickCb){ endPick(); calMsg("Đã huỷ chọn điểm."); if(CAL._chain){ CAL._chain = false; calBar(null); $("calPanel").hidden = false; renderCal(); } } closeMenu(); } });

  if(!$("calPanel").hidden) renderCal();
  if(CAL.T) calMsg(`Đang dùng định vị · RMS ${(CAL.T.rms*1000).toFixed(1)} mm`);
  updateMenu();
  // mở lại bản vẽ lần trước
  if(bridge && bridge.loadDrawing){
    bridge.loadDrawing().then(r=>{ if(r && applyCadResult(r, false)){ renderTable(); if(pts.length) showLast(pts[pts.length-1]); } });
  }
}

/* ---------- Chỉnh nhãn độ lệch bằng tay: kéo con số / vòng ΔZ sang chỗ khác, chạm để ẩn ----------
   Lưu theo từng điểm (p.lab = vị trí so với điểm, đơn vị theo tỉ lệ ký hiệu; p.labHide = thành phần đã ẩn) → màn hình và báo cáo PDF dùng chung. */
const LAB = { on:false, hit:[], drag:null };
function labBar(){
  const nH = pts.filter(p=>p.labHide && Object.keys(p.labHide).length).length, nM = pts.filter(p=>p.lab && Object.keys(p.lab).length).length;
  const sel = LAB.sel ? `Đã chọn <b>${{x:"ΔX", y:"ΔY", z:"ΔZ"}[LAB.sel.k]} điểm ${esc(LAB.sel.p.id)}</b> <span class="labn"><button data-a="nl" aria-label="Trái">◀</button><button data-a="nu" aria-label="Lên">▲</button><button data-a="nd" aria-label="Xuống">▼</button><button data-a="nr" aria-label="Phải">▶</button></span><button data-a="rst">Vị trí tự động</button><button data-a="del" class="danger">Xoá</button> · ` : "";
  calBar(`<b>Chỉnh sửa trên màn đo</b> (số độ lệch, DIM, ghi chú, nét vẽ): ${matchMedia("(pointer:coarse)").matches ? "chạm để chọn, kéo số đã chọn hoặc bấm ◀▲▼▶ để dời" : "kéo con số / vòng ΔZ để dời · chạm để chọn rồi bấm Xoá"}. ${sel}Đã dời ${nM} điểm, ẩn ${nH} điểm. <button data-a="show">Hiện lại tất cả</button><button data-a="auto">Vị trí tự động</button><button data-a="done" class="primary">Xong</button>`, a=>{
    const NG = {nl:[-1,0], nr:[1,0], nu:[0,-1], nd:[0,1]}[a];
    if(NG && LAB.sel){ labNudge(NG[0]*4, NG[1]*4); return; }
    if(a === "rst" && LAB.sel){ const s = LAB.sel; if(s.p.lab){ delete s.p.lab[s.k]; if(!Object.keys(s.p.lab).length) delete s.p.lab; } save(); draw(); labBar(); return; }
    if(a === "del" && LAB.sel){ const s = LAB.sel; s.p.labHide = s.p.labHide || {}; s.p.labHide[s.k] = true; LAB.sel = null; save(); draw(); labBar(); }
    else if(a === "show"){ pts.forEach(p=>{ delete p.labHide; }); save(); draw(); labBar(); }
    else if(a === "auto"){ pts.forEach(p=>{ delete p.lab; }); save(); draw(); labBar(); }
    else labEdit(false); });
}
// dời nhãn đang chọn dx, dy (px màn hình)
function labNudge(dx, dy){
  const s = LAB.sel; if(!s) return; const h = LAB.hit.find(q=>q.p === s.p && q.k === s.k); if(!h) return;
  const p = s.p, cur = p.lab && p.lab[s.k] ? p.lab[s.k] : [(h.pos[0] - h.ax)/h.K, (h.pos[1] - h.ay)/h.K];
  p.lab = p.lab || {}; p.lab[s.k] = [cur[0] + dx/h.K, cur[1] + dy/h.K]; save(); draw();
}
function labEdit(on){
  LAB.on = on; LAB.drag = null; LAB.sel = null; if(typeof OED !== "undefined") OED.sel = OED.drag = OED.tap = null; document.body.classList.toggle("labEdit", on);
  if(on){ try{ if(!$("home").hidden) homeClose(); if(!$("fpan").hidden) fpanClose(false); }catch(e){} labBar(); } else calBar(null);
  draw();
}
function labInit(){
  const at = e=>{ const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e=>{
    if(!LAB.on || pickCb) return;
    const [px, py] = at(e), m = e.pointerType === "mouse" ? 4 : 12;
    let h = null; for(let i = LAB.hit.length - 1; i >= 0; i--){ const b = LAB.hit[i].b; if(px >= b.x - m && px <= b.x + b.w + m && py >= b.y - m && py <= b.y + b.h + m){ h = LAB.hit[i]; break; } }
    if(!h){ LAB.tap = null; return; }
    // máy tính bảng: chạm số chưa chọn = chọn (ngón tay kéo đi thì vẫn là cuộn bản vẽ); chỉ kéo được số ĐÃ chọn
    if(e.pointerType !== "mouse" && !(LAB.sel && LAB.sel.p === h.p && LAB.sel.k === h.k)){ LAB.tap = {h, px, py, id:e.pointerId}; return; }
    e.stopImmediatePropagation(); e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(err){}
    LAB.drag = {h, px, py, moved:false, o:[h.pos[0] - h.ax, h.pos[1] - h.ay], th: e.pointerType === "mouse" ? 5 : 9};
  }, true);
  cv.addEventListener("pointermove", e=>{
    if(LAB.tap && LAB.tap.id === e.pointerId){ const [qx, qy] = at(e); if(Math.hypot(qx - LAB.tap.px, qy - LAB.tap.py) > 10) LAB.tap = null; }
    const g = LAB.drag; if(!g) return; e.stopImmediatePropagation();
    const [px, py] = at(e), dx = px - g.px, dy = py - g.py; if(!g.moved && Math.hypot(dx, dy) < g.th) return;
    g.moved = true; const p = g.h.p; p.lab = p.lab || {}; p.lab[g.h.k] = [(g.o[0] + dx)/g.h.K, (g.o[1] + dy)/g.h.K]; draw();
  }, true);
  const end = (e, cancel)=>{
    if(LAB.tap && LAB.tap.id === e.pointerId){ const t = LAB.tap; LAB.tap = null; if(!cancel){ LAB.sel = {p:t.h.p, k:t.h.k}; draw(); labBar(); } return; }
    const g = LAB.drag; if(!g) return; e.stopImmediatePropagation(); LAB.drag = null;
    const p = g.h.p, nm = {x:"ΔX", y:"ΔY", z:"ΔZ"}[g.h.k];
    if(!g.moved && !cancel){ LAB.sel = {p, k: g.h.k}; }          // chạm = chọn; xoá bằng nút Xoá trên thanh
    save(); draw(); labBar();
  };
  cv.addEventListener("pointerup", e=>end(e, false), true);
  cv.addEventListener("pointercancel", e=>end(e, true), true);
}

/* ---------- Fix cao độ: dời cao độ chuẩn (Z = 0) lên / xuống 1 mm mỗi lần bấm ---------- */
function zFixUi(){
  const on = !!(CAL.T && CAL.T.z0 != null), f = +CAL.zFix || 0;
  document.querySelectorAll(".zfixVal").forEach(e=>{ e.textContent = on ? `H chuẩn ${Math.round(zBase()*1000)} mm · ${CAL.T.zRef || "K"}${f ? ` ${f > 0 ? "+" : ""}${f} mm` : ""}` : "Chưa có cao độ chuẩn (định vị K trước)"; });
  document.querySelectorAll(".zfixBtn").forEach(b=>b.disabled = !on);
}
function zFixSet(v){
  if(!(CAL.T && CAL.T.z0 != null)){ toast("Chưa có cao độ chuẩn – định vị 2P / 4 Point có cao độ trước"); return; }
  CAL.zFix = Math.round(Math.max(-500, Math.min(500, v))); calSave(); DEVVER++; if(typeof undoMark === "function") undoMark();
  renderTable(); draw(); if(pts.length) showLast(pts[pts.length-1]); zFixUi();
  log(`Fix cao độ: H chuẩn = ${zBase().toFixed(3)} m (${CAL.zFix > 0 ? "+" : ""}${CAL.zFix} mm so với ${CAL.T.zRef || "mốc K"})`);
}

/* Mở khoá âm thanh ngay lần chạm/bấm đầu tiên: điểm từ máy đo (không có thao tác chuột) vẫn kêu */
(function(){ const un = ()=>{ try{ const a = beep.ctx || (beep.ctx = new (window.AudioContext || window.webkitAudioContext)()); if(a.state === "suspended") a.resume(); }catch(e){} };
  ["pointerdown","keydown","touchstart"].forEach(ev=>document.addEventListener(ev, un, {capture:true, passive:true}));
  setTimeout(un, 500); })();

/* ---------- 1.63.0: ĐỊNH VỊ NHIỀU PHẦN (bản vẽ dài – mỗi lần đặt máy một hệ riêng rồi ghép) ----------
   Chọn Reference Line / 4 Point khi ĐÃ có điểm đo theo hệ hiện tại → hỏi:
   · "Phần mới – hệ riêng": chốt các điểm đã đo vào phần hiện tại (mỗi điểm giữ hệ p.pT + cao độ chuẩn p.pZ của phần đó),
     xoá mốc K để chọn K mới; điểm bắn sau thuộc phần mới. Mọi phần cùng nằm trên bản vẽ → kích thước, đường chéo, báo cáo ghép chung.
   · "Định vị lại cả job": như cũ – hệ mới áp cho tất cả điểm (bỏ hệ riêng của các phần cũ). */
function calPartAsk(n, go){
  const un = pts.filter(p=>!p.pT);
  if(!CAL.T || !un.length){ go(); return; }
  const k = +CAL.part || 1, nOld = pts.length - un.length;
  mpick({title: `${calModeName(n)} – đã có ${un.length} điểm đo theo hệ hiện tại`, value: "new", items: [
    {val: "new", label: `Phần mới – hệ riêng (phần ${k + 1})`, sub: `Giữ ${un.length} điểm đã đo theo hệ hiện tại (phần ${k}). Chọn mốc K mới cho đoạn tiếp theo của bản vẽ – các phần tự ghép trên bản vẽ và báo cáo.`},
    {val: "all", label: "Định vị lại cả job", sub: `Hệ mới áp cho TẤT CẢ ${pts.length} điểm${nOld ? ` (bỏ hệ riêng của ${nOld} điểm phần cũ)` : ""}.`}],
    onPick: v=>{ if(v === "new") calPartNew(); else if(v === "all") calPartClear(); else return; go(); }});
}
function calPartNew(){
  const k = +CAL.part || 1, T = JSON.parse(JSON.stringify(CAL.T)), z = zBase(); let n = 0;
  pts.forEach(p=>{ if(p.pT) return; const ki = CAL.pairs.findIndex(q=>q.pid === p.id && q.E === p.E);
    p.pT = T; p.pZ = z; p.part = k; if(ki >= 0) p.kOld = ki + 1; n++; });
  CAL.part = k + 1; CAL.pairs = []; CAL.res = null;
  save(); calSave(); DEVVER++;
  try{ renderTable(); draw(); }catch(e){}
  log(`Định vị nhiều phần: chốt ${n} điểm vào phần ${k}; bắt đầu phần ${k + 1} – chọn mốc K mới.`);
  toast(`Đã chốt phần ${k} (${n} điểm) – định vị phần ${k + 1}`, 2600);
}
function calPartClear(){
  let n = 0; pts.forEach(p=>{ if(p.pT || p.part || p.kOld){ delete p.pT; delete p.pZ; delete p.part; delete p.kOld; n++; } });
  CAL.part = 1; save(); calSave(); DEVVER++;
  if(n) log(`Định vị lại cả job: bỏ hệ riêng của ${n} điểm phần cũ.`);
}
// nhãn phần trong cột "So với" (chỉ khi job có từ 2 phần)
function devPartTag(p){ const k = p.pT ? +p.part || 0 : (+CAL.part > 1 ? +CAL.part : 0); return k ? ` · phần ${k}` : ""; }

// 1.64.1: màu theo PHẦN trên màn hình đo – 2 phần liền kề luôn khác màu (xanh dương · cam · xanh lá · tím, lặp lại)
const PART_COLS = ["#2563eb", "#ea580c", "#16a34a", "#9333ea", "#0891b2", "#db2777"];
function ptPart(p){ return p.pT ? (+p.part || 1) : (+CAL.part || 1); }
function partsOn(){ return +CAL.part > 1 || pts.some(p=>p.pT); }
function partCol(k){ return PART_COLS[((+k || 1) - 1) % PART_COLS.length]; }
// khung nét đứt bao các điểm của từng phần + nhãn "Phần k" (vẽ dưới điểm và mũi tên)
function partsDraw2D(){
  if(!partsOn()) return; const B = {};
  pts.forEach(p=>{ const q = disp(p), [x, y] = toPx(q.x, q.y); if(!isFinite(x) || !isFinite(y)) return; const k = ptPart(p);
    const b = B[k] = B[k] || {x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, n: 0}; b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y); b.x1 = Math.max(b.x1, x); b.y1 = Math.max(b.y1, y); b.n++; });
  ctx.save(); ctx.setLineDash([7, 5]); ctx.lineWidth = 1.6; ctx.font = "bold 12px " + css("--sans");
  Object.keys(B).sort((a, b)=>a - b).forEach(k=>{ const b = B[k], c = partCol(k), pd = 22;
    ctx.strokeStyle = c; ctx.fillStyle = c + "12"; const x = b.x0 - pd, y = b.y0 - pd, w = b.x1 - b.x0 + 2*pd, h = b.y1 - b.y0 + 2*pd;
    ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
    const t = `Phần ${k} · ${b.n} điểm`, tw = ctx.measureText(t).width + 10; ctx.setLineDash([]); ctx.fillStyle = c; ctx.fillRect(x, y - 17, tw, 17);
    ctx.fillStyle = "#fff"; ctx.fillText(t, x + 5, y - 4); ctx.setLineDash([7, 5]); });
  ctx.restore();
}
