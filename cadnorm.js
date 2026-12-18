"use strict";
/* =====================================================================
   Chuẩn hoá bản vẽ DWG (libredwg-web) và DXF (dxf-json) về một dạng chung
   cho phần vẽ: hình học (đơn vị bản vẽ, góc radian) + thuộc tính hiển thị
   (màu ACI/truecolor, layer, kiểu nét, độ dày nét, kiểu chữ).
   ===================================================================== */
const D2R = Math.PI / 180;
// DWG lưu độ dày nét theo chỉ số 0..23 (29=ByLayer, 30=ByBlock, 31=Default)
const LW_IDX = [0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211];
const lwDwg = v => (v == null ? -1 : v >= 0 && v <= 23 ? LW_IDX[v] : v === 29 ? -1 : v === 30 ? -2 : v === 31 ? -3 : v > 31 ? v : -1);
const P = (p) => p ? [ +p.x || 0, +p.y || 0 ] : null;
const uDec = s => String(s || "").replace(/\\U\+([0-9A-Fa-f]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));

/* ---------- NURBS / B-spline ---------- */
function splinePts(e){
  const cp = e.controlPoints || [], kn = e.knots || e.knotValues || [], deg = e.degree || 3;
  const fit = e.fitPoints || [];
  if(cp.length >= 2 && kn.length === cp.length + deg + 1){
    const w = cp.map(p => p.weight ?? p.w ?? 1), n = Math.max(24, cp.length * 10), out = [];
    const t0 = kn[deg], t1 = kn[kn.length - deg - 1];
    for(let i=0;i<=n;i++){
      const t = t0 + (t1 - t0) * i / n;
      let k = deg; while(k < kn.length - deg - 2 && t >= kn[k+1]) k++;
      const d = []; for(let j=0;j<=deg;j++){ const c = cp[k-deg+j], ww = w[k-deg+j]; d.push([c.x*ww, c.y*ww, ww]); }
      for(let r=1;r<=deg;r++) for(let j=deg;j>=r;j--){
        const ii = k - deg + j, den = kn[ii+deg-r+1] - kn[ii], a = den ? (t - kn[ii]) / den : 0;
        d[j] = [ (1-a)*d[j-1][0] + a*d[j][0], (1-a)*d[j-1][1] + a*d[j][1], (1-a)*d[j-1][2] + a*d[j][2] ];
      }
      out.push([ d[deg][0]/d[deg][2], d[deg][1]/d[deg][2] ]);
    }
    return out;
  }
  if(fit.length >= 2) return fit.map(P);
  if(cp.length >= 2) return cp.map(P);
  return null;
}

/* ---------- Đường biên hatch ---------- */
function hatchLoops(paths, deg){
  const loops = [];
  (paths || []).forEach(bp => {
    const pts = [];
    if(bp.vertices && bp.vertices.length){
      const V = bp.vertices, N = V.length, closed = true;
      for(let i=0;i<N;i++){
        const a = V[i], b = V[(i+1)%N]; pts.push([a.x, a.y]);
        if(a.bulge && (closed || i < N-1)) bulgeInto(pts, a.x, a.y, b.x, b.y, a.bulge);
      }
    } else (bp.edges || []).forEach(ed => {
      const t = ed.type;
      if(t === 1){ pts.push([ed.start.x, ed.start.y], [ed.end.x, ed.end.y]); }
      else if(t === 2){
        let a0 = ed.startAngle * (deg ? D2R : 1), a1 = ed.endAngle * (deg ? D2R : 1);
        const ccw = ed.isCCW !== false && ed.isCCW !== 0;
        if(!ccw){ a0 = -a0; a1 = -a1; }
        let sw = a1 - a0; if(ccw){ while(sw <= 0) sw += 2*Math.PI; } else { while(sw >= 0) sw -= 2*Math.PI; }
        const n = Math.max(6, Math.ceil(Math.abs(sw) / (Math.PI/36)));
        for(let k=0;k<=n;k++){ const a = a0 + sw*k/n; pts.push([ed.center.x + ed.radius*Math.cos(a), ed.center.y + ed.radius*Math.sin(a)]); }
      } else if(t === 3){
        const c = ed.center, M = ed.end || ed.majorAxisEndPoint, Lm = Math.hypot(M.x, M.y), r = Lm ? (ed.lengthOfMinorAxis || ed.minorAxisRatio || 1) : 1;
        const ratio = r > 1.0001 ? r / Lm : r;
        let a0 = ed.startAngle * (deg ? D2R : 1), a1 = ed.endAngle * (deg ? D2R : 1);
        const ccw = ed.isCCW !== false && ed.isCCW !== 0; if(!ccw){ a0 = -a0; a1 = -a1; }
        let sw = a1 - a0; if(ccw){ while(sw <= 0) sw += 2*Math.PI; } else { while(sw >= 0) sw -= 2*Math.PI; }
        const n = Math.max(8, Math.ceil(Math.abs(sw) / (Math.PI/36)));
        for(let k=0;k<=n;k++){ const a = a0 + sw*k/n; pts.push([c.x + M.x*Math.cos(a) - ratio*M.y*Math.sin(a), c.y + M.y*Math.cos(a) + ratio*M.x*Math.sin(a)]); }
      } else if(t === 4){
        const s = splinePts({controlPoints: ed.controlPoints, knots: ed.knots, degree: ed.degree, fitPoints: ed.fitDatum || ed.fitPoints});
        if(s) pts.push(...s);
      }
    });
    if(pts.length > 2) loops.push(pts);
  });
  return loops;
}
function bulgeInto(out, x1, y1, x2, y2, b){
  const th = 4*Math.atan(b), dx = x2-x1, dy = y2-y1, c = Math.hypot(dx,dy); if(!c) return;
  const r = c/(2*Math.sin(th/2)), h = r*Math.cos(th/2);
  const cx = (x1+x2)/2 - dy/c*h, cy = (y1+y2)/2 + dx/c*h, a1 = Math.atan2(y1-cy, x1-cx), R = Math.abs(r);
  const n = Math.max(2, Math.ceil(Math.abs(th)/(Math.PI/36)));
  for(let k=1;k<n;k++){ const a = a1 + th*k/n; out.push([cx + R*Math.cos(a), cy + R*Math.sin(a)]); }
}

/* ---------- Chuẩn hoá một đối tượng ---------- */
function normEntity(e, src){
  const dxf = src === "dxf", deg = dxf;
  const t = e.type;
  const c = {
    layer: e.layer || "0",
    ci: e.colorIndex ?? (dxf ? 256 : 256),
    tc: e.color != null && e.color !== "" && typeof e.color === "number" && (dxf || (e.colorIndex !== 256 && e.colorIndex !== 0)) ? e.color : null,
    lt: e.lineType || e.lineTypeName || "",
    lw: dxf ? (e.lineweight ?? -1) : lwDwg(e.lineweight),
    lts: e.lineTypeScale ?? 1,
    ez: (e.extrusionDirection && e.extrusionDirection.z < 0) ? -1 : 1
  };
  if(e.isVisible === false) return null;
  const o = (k, extra) => Object.assign({k}, c, extra);
  switch(t){
    case "LINE": return o("L", {a:P(e.startPoint || (e.vertices && e.vertices[0])), b:P(e.endPoint || (e.vertices && e.vertices[1]))});
    case "LWPOLYLINE": case "POLYLINE": case "POLYLINE2D": case "POLYLINE3D": {
      if(e.flag & (16|64)) return null;                       // lưới đa giác / polyface: bỏ qua
      const V = (e.vertices || []).filter(v => !(v.flag & 128) && !(v.flag & 16));
      if(V.length < 2) return null;
      return o("P", {v: V.map(v => [v.x, v.y, v.bulge || 0]), closed: !!(e.flag & 1) || !!e.shape, w: +e.constantWidth || 0});
    }
    case "CIRCLE": return o("C", {c:P(e.center), r:e.radius});
    case "ARC": return o("A", {c:P(e.center), r:e.radius, a0:e.startAngle*(deg?D2R:1), a1:e.endAngle*(deg?D2R:1)});
    case "ELLIPSE": return o("E", {c:P(e.center), m:P(e.majorAxisEndPoint), ratio:e.axisRatio || 1, a0:e.startAngle || 0, a1:e.endAngle ?? 2*Math.PI});
    case "SPLINE": { const s = splinePts(e); return s ? o("P", {v: s.map(p=>[p[0],p[1],0]), closed: false, w:0}) : null; }
    case "POINT": return o("PT", {p:P(e.position || e.point)});
    case "SOLID": case "TRACE": {
      const q = e.points || [e.corner1, e.corner2, e.corner3, e.corner4].filter(Boolean);
      if(q.length < 3) return null;
      const pp = q.map(P); return o("F", {p: pp.length === 4 ? [pp[0],pp[1],pp[3],pp[2]] : pp});
    }
    case "3DFACE": {
      const q = e.vertices || [e.corner1, e.corner2, e.corner3, e.corner4].filter(Boolean);
      return q.length >= 3 ? o("P", {v: q.map(p=>[p.x,p.y,0]), closed:true, w:0}) : null;
    }
    case "TEXT": case "ATTRIB": {
      const x = (t === "ATTRIB" && e.text && typeof e.text === "object") ? Object.assign({}, e, e.text) : e;
      if(x.attributeFlag & 1) return null;                    // thuộc tính ẩn
      const s = uDec(typeof x.text === "string" ? x.text : "");
      if(!s.trim()) return null;
      return o("T", {p:P(x.startPoint || x.insertionPoint), p2:P(x.endPoint || x.alignmentPoint), h:x.textHeight || x.height || 2.5,
        rot:(x.rotation || 0)*(deg?D2R:1), wf:x.xScale || x.scale || 0, obl:(x.obliqueAngle||0)*(deg?D2R:1), s,
        style:(x.styleName || x.textStyle || "STANDARD"), ha:x.halign ?? x.horizontalJustification ?? 0, va:x.valign ?? x.verticalJustification ?? 0,
        mir:(x.generationFlag || x.textGenerationFlag || 0)});
    }
    case "MTEXT": {
      const dir = e.xAxisDirection || e.direction;
      const rot = dir && (dir.x || dir.y) ? Math.atan2(dir.y, dir.x) : (e.rotation || 0);
      return o("M", {p:P(e.insertionPoint || e.position), h:e.textHeight || e.height || 2.5, rot, w:e.rectWidth || e.width || 0,
        s:uDec(e.text || ""), style:(e.styleName || e.textStyle || "STANDARD"), att:e.attachmentPoint || 1, ls:e.lineSpacing || e.lineSpacingFactor || 1});
    }
    case "INSERT": return o("I", {name:e.name, p:P(e.insertionPoint || e.position), sx:e.xScale ?? 1, sy:e.yScale ?? 1,
      rot:(e.rotation || 0)*(deg?D2R:1), cols:e.columnCount || 1, rows:e.rowCount || 1, cs:e.columnSpacing || 0, rs:e.rowSpacing || 0});
    case "DIMENSION": case "ARC_DIMENSION": case "LARGE_RADIAL_DIMENSION":
      return (e.name || e.block) ? o("I", {name:e.name || e.block, p:[0,0], sx:1, sy:1, rot:0, cols:1, rows:1, cs:0, rs:0, dim:true}) : null;
    case "ACAD_TABLE": return o("I", {name:e.name || e.blockName || null, brh:e.blockRecordHandle || null, p:[0,0], sx:1, sy:1, rot:0, cols:1, rows:1, cs:0, rs:0});
    case "LEADER": { const V = e.vertices || []; return V.length >= 2 ? o("P", {v: V.map(v=>[v.x,v.y,0]), closed:false, w:0}) : null; }
    case "HATCH": {
      const loops = hatchLoops(e.boundaryPaths, deg); if(!loops.length) return null;
      const lines = (e.definitionLines || []).map(d => ({ang:(d.angle||0)*(deg?D2R:1), base:P(d.base), off:P(d.offset), dash:(d.dashLengths || d.dashes || []).map(Number)}));
      return o("H", {loops, solid: !!e.solidFill, lines, name: e.patternName || ""});
    }
    default: return null;
  }
}

/* ---------- Toàn bộ bản vẽ ---------- */
function normalize(db, src){
  const dxf = src === "dxf";
  // 1 đối tượng lỗi không được làm hỏng cả bản vẽ (trước đây ném lỗi → rơi về bộ đọc cũ: mất màu, tên trục "\L3")
  let bad = 0; const NE = x => { try{ return normEntity(x, src); }catch(e){ bad++; return null; } };
  const H = db.header || {}, hv = k => H[k] ?? H["$" + k];
  const T = db.tables || {}, entries = k => (T[k] && T[k].entries) || [];
  const model = { src, ins: hv("INSUNITS") ?? 0, ltscale: hv("LTSCALE") || 1, layers:{}, ltypes:{}, styles:{}, blocks:{}, entities:[] };
  entries("LAYER").forEach(L => { if(!L || !L.name) return;
    model.layers[L.name] = { ci: Math.abs(L.colorIndex ?? 7) || 7, tc: (dxf && typeof L.color === "number" && L.trueColor) ? L.color : null,
      lt: L.lineType || L.lineTypeName || "Continuous", lw: dxf ? (L.lineweight ?? -3) : lwDwg(L.lineweight),
      off: !!L.off || (L.colorIndex != null && L.colorIndex < 0) || !!L.frozen || !!((L.standardFlag || 0) & 1) };
  });
  entries("LTYPE").forEach(L => { if(!L || !L.name) return; const pat = (L.pattern || []).map(p => +p.elementLength || 0); if(pat.length) model.ltypes[L.name.toUpperCase()] = pat; });
  entries("STYLE").forEach(S => { if(S.name) model.styles[S.name.toUpperCase()] = { font: S.font || S.primaryFontFile || "", big: S.bigFont || "", wf: S.widthFactor || 1, obl:(S.obliqueAngle || 0)*(dxf?D2R:1), fh: S.fixedTextHeight || 0 }; });
  // blocks
  const brs = entries("BLOCK_RECORD");
  const msHandle = (brs.find(b => /^\*model_space$/i.test(b.name)) || {}).handle;
  const brByHandle = {};
  if(dxf){
    Object.entries(db.blocks || {}).forEach(([name, b]) => {
      if(/^\*(model|paper)_space/i.test(name)) return;
      model.blocks[name] = { b: P(b.position || b.basePoint) || [0,0], e: (b.entities || []).map(NE).filter(Boolean) };
    });
    brs.forEach(b => { brByHandle[b.handle] = b.name; });
  } else {
    brs.forEach(b => {
      brByHandle[b.handle] = b.name;
      if(/^\*(model|paper)_space/i.test(b.name)) return;
      model.blocks[b.name] = { b: P(b.basePoint) || [0,0], e: (b.entities || []).map(NE).filter(Boolean) };
    });
  }
  (db.entities || []).forEach(x => {
    if(msHandle && x.ownerBlockRecordSoftId && x.ownerBlockRecordSoftId !== msHandle) return;   // bỏ paper space
    if(x.inPaperSpace || x.paperSpace) return;
    const n = NE(x); if(!n) return;
    if(n.k === "I" && !n.name && n.brh) n.name = brByHandle[n.brh];
    model.entities.push(n);
  });
  Object.values(model.blocks).forEach(b => b.e.forEach(n => { if(n.k === "I" && !n.name && n.brh) n.name = brByHandle[n.brh]; }));
  model.badEnts = bad;
  return model;
}

/* ---------- Đọc file ---------- */
let LIBDIR = null;
async function parseDWG(buf, libDir){
  const { pathToFileURL } = require("url");
  const m = await import(pathToFileURL(require("path").join(libDir, "dist", "libredwg-web.js")).href);
  const lib = await m.LibreDwg.create(require("path").join(libDir, "wasm") + require("path").sep);   // instance mới mỗi lần đọc
  const dwg = lib.dwg_read_data(new Uint8Array(buf), m.Dwg_File_Type.DWG);
  if(!dwg) throw new Error("libredwg không đọc được file");
  const db = lib.convert(dwg);
  try{ lib.dwg_free(dwg); }catch(e){}
  return normalize(db, "dwg");
}
function decodeDxf(buf){
  const head = buf.slice(0, 20000).toString("latin1");
  const ver = (head.match(/\$ACADVER\s*\r?\n\s*1\s*\r?\n\s*(AC\d+)/) || [])[1] || "";
  const cp = (head.match(/\$DWGCODEPAGE\s*\r?\n\s*3\s*\r?\n\s*(\S+)/) || [])[1] || "";
  if(ver >= "AC1021") return buf.toString("utf8");                 // AutoCAD 2007+ : UTF-8
  const m = cp.match(/ANSI_(\d+)/i);
  try{ return new TextDecoder("windows-" + (m ? m[1] : "1252")).decode(buf); }catch(e){ return buf.toString("latin1"); }
}
function parseDXF(text){
  const { DxfParser } = require("dxf-json");
  // 1.65.2: ảnh thumbnail để dạng hex – mặc định base64 dùng Buffer (chỉ có ở Node) → trên web / APK file có THUMBNAILIMAGE bị lỗi, rơi về bộ đọc đơn giản một màu
  return normalize(new DxfParser({thumbnailImageFormat: "hex"}).parseSync(text), "dxf");
}
module.exports = { parseDWG, parseDXF, decodeDxf, normalize };
