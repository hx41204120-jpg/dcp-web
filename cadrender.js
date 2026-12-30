"use strict";
/* =====================================================================
   Vẽ bản vẽ CAD giữ nguyên hiển thị gốc: màu (ACI/truecolor, ByLayer/ByBlock),
   kiểu nét (LTYPE × LTSCALE × CELTSCALE), độ dày nét, phông chữ theo STYLE,
   chữ TEXT/MTEXT căn lề, block lồng nhau, dimension, hatch đặc và hatch mẫu.
   ===================================================================== */
const ACI = [0,16711680,16776960,65280,65535,255,16711935,16777215,8421504,12632256,16711680,16744319,13369344,13395558,10027008,10046540,8323072,8339263,4980736,4990502,16727808,16752511,13382400,13401958,10036736,10051404,8331008,8343359,4985600,4992806,16744192,16760703,13395456,13408614,10046464,10056268,8339200,8347455,4990464,4995366,16760576,16768895,13408512,13415014,10056192,10061132,8347392,8351551,4995328,4997670,16776960,16777087,13421568,13421670,10000384,10000460,8355584,8355647,5000192,5000230,12582656,14679935,10079232,11717734,7510016,8755276,6258432,7307071,3755008,4344870,8388352,12582783,6736896,10079334,5019648,7510092,4161280,6258495,2509824,3755046,4194048,10485631,3394560,8375398,2529280,6264908,2064128,5209919,1264640,3099686,65280,8388479,52224,6736998,38912,5019724,32512,4161343,19456,2509862,65343,8388511,52275,6737023,38950,5019743,32543,4161359,19475,2509871,65407,8388543,52326,6737049,38988,5019762,32575,4161375,19494,2509881,65471,8388575,52377,6737074,39026,5019781,32607,4161391,19513,2509890,65535,8388607,52428,6737100,39064,5019800,32639,4161407,19532,2509900,49151,8380415,39372,6730444,29336,5014936,24447,4157311,14668,2507340,32767,8372223,26316,6724044,19608,5010072,16255,4153215,9804,2505036,16383,8364031,13260,6717388,9880,5005208,8063,4149119,4940,2502476,255,8355839,204,6710988,152,5000344,127,4145023,76,2500172,4129023,10452991,3342540,8349388,2490520,6245528,2031743,5193599,1245260,3089996,8323327,12550143,6684876,10053324,4980888,7490712,4128895,6242175,2490444,3745356,12517631,14647295,10027212,11691724,7471256,8735896,6226047,7290751,3735628,4335180,16711935,16744447,13369548,13395660,9961624,9981080,8323199,8339327,4980812,4990540,16711871,16744415,13369497,13395634,9961586,9981061,8323167,8339311,4980793,4990530,16711807,16744383,13369446,13395609,9961548,9981042,8323135,8339295,4980774,4990521,16711743,16744351,13369395,13395583,9961510,9981023,8323103,8339279,4980755,4990511,3355443,5987163,8684676,11382189,14079702,16777215];
const SHX_FALLBACK = "'Arial Narrow','Liberation Sans Narrow','Segoe UI',Arial,sans-serif";
const TTF_NAME = {arial:"Arial", arialbd:"Arial", arialn:"Arial Narrow", times:"Times New Roman", timesbd:"Times New Roman", cour:"Courier New",
  calibri:"Calibri", cambria:"Cambria", tahoma:"Tahoma", verdana:"Verdana", segoeui:"Segoe UI", consola:"Consolas", simsun:"SimSun",
  isocpeur:"ISOCPEUR", isocteur:"ISOCTEUR", gothic:"MS Gothic", msgothic:"MS Gothic", txt:null, romans:null, simplex:null};
function fontFor(model, styleName){
  const st = model.styles[(styleName || "STANDARD").toUpperCase()] || model.styles.STANDARD || {font:""};
  let f = String(st.font || "").trim(); const low = f.toLowerCase();
  let fam = null, bold = /bd\.ttf$|bold/i.test(low), mono = /^monotxt|^mono/i.test(low);
  if(/\.shx$/i.test(low) || /^(txt|romans|romand|romant|simplex|isocp|isoct|iso3098|complex|italic|gothic[eg]|scripts|monotxt)$/i.test(low)) fam = null;
  else if(f){ const base = low.replace(/\.(ttf|ttc|otf)$/,""); fam = TTF_NAME[base] !== undefined ? TTF_NAME[base] : f.replace(/\.(ttf|ttc|otf)$/i,""); }
  const family = (fam ? `'${fam.replace(/'/g,"")}',` : "") + (mono ? "Consolas,'Courier New',monospace" : SHX_FALLBACK);
  return {family, bold, wf: st.wf || 1, obl: st.obl || 0, shx: !fam};
}
function rgbHex(n){ return "#" + (n & 0xffffff).toString(16).padStart(6,"0"); }
function mtextLines(s){
  s = String(s || "");
  s = s.replace(/\\\\/g, "\u0001").replace(/\\[Pp]/g, "\n").replace(/\\~/g, " ")
       .replace(/\\S([^;]*?)[\^\/#]([^;]*?);/g, "$1/$2")
       .replace(/\\[ACcFfHhQqTtWwpi][^;\\{}]*;/g, "").replace(/\\[LlOoKkNX]/g, "")
       .replace(/[{}]/g, "").replace(/\u0001/g, "\\");
  return cadSym(s).split("\n");
}
function cadSym(s){ return String(s).replace(/%%[cC]/g,"Ø").replace(/%%[dD]/g,"°").replace(/%%[pP]/g,"±").replace(/%%[uUoO]/g,"").replace(/%%%/g,"%"); }

/* ---------- Dựng hình từ model đã chuẩn hoá ---------- */
function buildCad(model, unitF){
  const out = {polys:[], verts:[], cents:[], texts:[], prims:[], stexts:[], hatches:[]};
  const mul = (m,n)=>[m[0]*n[0]+m[2]*n[1], m[1]*n[0]+m[3]*n[1], m[0]*n[2]+m[2]*n[3], m[1]*n[2]+m[3]*n[3], m[0]*n[4]+m[2]*n[5]+m[4], m[1]*n[4]+m[3]*n[5]+m[5]];
  const ap = (m,x,y)=>[m[0]*x+m[2]*y+m[4], m[1]*x+m[3]*y+m[5]];
  const rot = a=>[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0], tr = (x,y)=>[1,0,0,1,x,y], sc = (x,y)=>[x,0,0,y,0,0];
  const lays = model.layers, LT = model.ltypes, lts0 = model.ltscale || 1;
  const layerOf = n => lays[n] || {ci:7, tc:null, lt:"Continuous", lw:-3, off:false};

  function style(n, inh){
    const effLayer = (n.layer === "0" && inh) ? inh.layer : n.layer, L = layerOf(effLayer);
    let col;
    if(n.tc != null) col = n.tc;
    else if(n.ci === 256 || n.ci == null) col = L.tc != null ? L.tc : ACI[L.ci] ?? 0xffffff;
    else if(n.ci === 0) col = inh ? inh.col : 0xffffff;
    else col = ACI[n.ci] ?? 0xffffff;
    let lt = n.lt || "BYLAYER"; const ltu = lt.toUpperCase();
    if(ltu === "BYLAYER") lt = L.lt || "Continuous"; else if(ltu === "BYBLOCK") lt = inh ? inh.lt : "Continuous";
    let lw = n.lw; if(lw === -1 || lw == null) lw = L.lw; if(lw === -2) lw = inh ? inh.lw : -3; if(lw == null || lw < 0) lw = 25;
    return {layer:effLayer, col, lt, lw, lts:(n.lts || 1) * (inh ? inh.lts : 1), off: L.off || (layerOf(n.layer).off && n.layer !== "0")};
  }
  function addPrim(m, pts, st, closed, fill, ww){
    if(pts.length < 2) return;
    const P = pts.map(([x,y])=>ap(m,x,y));
    if(closed && !fill) P.push(P[0]);
    const k = Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]));
    out.prims.push({pts:P, col:st.col, lw:st.lw, lt:st.lt, lts:st.lts, k, fill:!!fill, ww: ww ? ww*k : 0, layer:st.layer});
    if(!fill){ P.col = st.col; out.polys.push(P); }
  }
  function arcPts(cx,cy,r,a0,a1){ let sw = a1-a0; while(sw <= 0) sw += 2*Math.PI; const n = Math.max(8, Math.ceil(sw/(Math.PI/48))), o = [];
    for(let i=0;i<=n;i++){ const a = a0 + sw*i/n; o.push([cx + r*Math.cos(a), cy + r*Math.sin(a)]); } return o; }
  function bulge(out2, x1,y1,x2,y2,b){ const th = 4*Math.atan(b), dx=x2-x1, dy=y2-y1, c=Math.hypot(dx,dy); if(!c) return;
    const r = c/(2*Math.sin(th/2)), h = r*Math.cos(th/2), cx = (x1+x2)/2 - dy/c*h, cy = (y1+y2)/2 + dx/c*h, a1 = Math.atan2(y1-cy,x1-cx), R = Math.abs(r);
    const n = Math.max(2, Math.ceil(Math.abs(th)/(Math.PI/48))); for(let k=1;k<n;k++){ const a = a1 + th*k/n; out2.push([cx+R*Math.cos(a), cy+R*Math.sin(a)]); } }
  function textAt(m, n, st, kind){
    const det = m[0]*m[3]-m[1]*m[2], k = Math.sqrt(Math.abs(det)), mr = Math.atan2(m[1], m[0]);
    const f = fontFor(model, n.style);
    let p = n.p, r = n.rot || 0, fitW = 0;
    if(kind === "T"){
      const ha = n.ha|0, va = n.va|0;
      if((ha === 3 || ha === 5) && n.p2 && (n.p2[0] || n.p2[1])){ fitW = Math.hypot(n.p2[0]-p[0], n.p2[1]-p[1]); r = Math.atan2(n.p2[1]-p[1], n.p2[0]-p[0]); }
      else if((ha || va) && n.p2 && (n.p2[0] || n.p2[1])) p = n.p2;
    }
    if(!p) return;
    const [x,y] = ap(m, p[0], p[1]);
    const t = {kind, x, y, h:n.h*k, rot:r + mr, col:st.col, font:f.family, bold:f.bold, wf:(n.wf || f.wf || 1), obl:(n.obl || f.obl || 0), mir: det < 0,
      ha:n.ha|0, va:n.va|0, att:n.att || 1, w:(n.w || 0)*k, ls:n.ls || 1, fitW: fitW*k};
    t.lines = kind === "M" ? mtextLines(n.s) : [cadSym(n.s)];
    out.stexts.push(t);
    out.texts.push({x, y, h:t.h, r:t.rot, s:t.lines.join(" "), col:st.col});
  }
  function hatch(m, n, st){
    const loops = n.loops.map(L => L.map(([x,y])=>ap(m,x,y)));
    const hc = {loops, col:st.col, solid:n.solid, segs:null, dashed:false, tint:false};
    if(!n.solid && n.lines && n.lines.length){
      let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
      n.loops.forEach(L=>L.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}));
      const segs = []; let over = false;
      for(const d of n.lines){
        const ux = Math.cos(d.ang), uy = Math.sin(d.ang), nx = -uy, ny = ux, bx = d.base ? d.base[0] : 0, by = d.base ? d.base[1] : 0;
        const ox = d.off ? d.off[0] : 0, oy = d.off ? d.off[1] : 0, sp = ox*nx + oy*ny; if(Math.abs(sp) < 1e-9) continue;
        const cs = [[x0,y0],[x1,y0],[x0,y1],[x1,y1]];
        const sn = cs.map(([x,y])=>(x-bx)*nx + (y-by)*ny), st2 = cs.map(([x,y])=>(x-bx)*ux + (y-by)*uy);
        let k0 = Math.floor(Math.min(...sn)/sp), k1 = Math.ceil(Math.max(...sn)/sp); if(k0 > k1){ const q = k0; k0 = k1; k1 = q; }
        if(k1 - k0 > 4000){ over = true; break; }
        const tmin = Math.min(...st2), tmax = Math.max(...st2);
        const dash = d.dash.filter(v=>isFinite(v)), per = dash.reduce((a,b)=>a+Math.abs(b),0);
        for(let kk=k0; kk<=k1; kk++){
          const px = bx + kk*ox, py = by + kk*oy, shift = (kk*ox)*ux + (kk*oy)*uy;   // dịch dọc đường do offset
          const t0 = tmin - ((px-bx)*ux + (py-by)*uy) , t1 = tmax - ((px-bx)*ux + (py-by)*uy);
          if(!dash.length || per < 1e-9){ segs.push(px + ux*t0, py + uy*t0, px + ux*t1, py + uy*t1); }
          else {
            let t = Math.floor(t0/per)*per;
            for(; t < t1 && !over; t += per){
              let u = t;
              for(const v of dash){ const L = Math.abs(v);
                if(v >= 0){ const a = Math.max(u, t0), b = Math.min(u + (L || per*0.002), t1); if(b > a) segs.push(px+ux*a, py+uy*a, px+ux*b, py+uy*b); }
                u += L; }
              if(segs.length > 400000){ over = true; }
            }
          }
          if(over) break;
        }
        if(over) break;
      }
      if(over) hc.tint = true;
      else { const S = new Float64Array(segs.length); for(let i=0;i<segs.length;i+=2){ const [a,b] = ap(m, segs[i], segs[i+1]); S[i]=a; S[i+1]=b; } hc.segs = S; }
    } else if(!n.solid) hc.tint = true;
    out.hatches.push(hc);
  }
  function walk(list, m, depth, inh){
    if(!list || depth > 12) return;
    for(const n of list){
      const st = style(n, inh); if(st.off) continue;
      const mm = n.ez < 0 ? mul(m, [-1,0,0,1,0,0]) : m;
      try{
        switch(n.k){
          case "L": if(n.a && n.b){ addPrim(mm, [n.a, n.b], st); out.verts.push(ap(mm,...n.a), ap(mm,...n.b)); } break;
          case "P": {
            const V = n.v, N = V.length, pts = [], last = n.closed ? N : N-1;
            pts.push([V[0][0], V[0][1]]);
            for(let i=0;i<last;i++){ const a = V[i], b = V[(i+1)%N]; if(a[2]) bulge(pts, a[0],a[1],b[0],b[1],a[2]); pts.push([b[0], b[1]]); }
            addPrim(mm, pts, st, false, false, n.w);
            V.forEach(v=>out.verts.push(ap(mm, v[0], v[1])));
            break;
          }
          case "C": addPrim(mm, arcPts(n.c[0], n.c[1], n.r, 0, 2*Math.PI), st); { const c = ap(mm, n.c[0], n.c[1]); out.verts.push(c); if(!(inh && inh.dim)) out.cents.push([c[0], c[1], st.layer, n.r*Math.sqrt(Math.abs(mm[0]*mm[3]-mm[1]*mm[2]))]); } break;
          case "A": { const pts = arcPts(n.c[0], n.c[1], n.r, n.a0, n.a1); addPrim(mm, pts, st); out.verts.push(ap(mm,...pts[0]), ap(mm,...pts.at(-1)), ap(mm, n.c[0], n.c[1])); break; }
          case "E": {
            let t0 = n.a0, t1 = n.a1; if(t1 <= t0) t1 += 2*Math.PI;
            const cnt = Math.max(16, Math.ceil((t1-t0)/(Math.PI/48))), pts = [];
            for(let i=0;i<=cnt;i++){ const t = t0 + (t1-t0)*i/cnt; pts.push([n.c[0] + n.m[0]*Math.cos(t) - n.ratio*n.m[1]*Math.sin(t), n.c[1] + n.m[1]*Math.cos(t) + n.ratio*n.m[0]*Math.sin(t)]); }
            addPrim(mm, pts, st); out.verts.push(ap(mm, n.c[0], n.c[1])); break;
          }
          case "PT": if(n.p){ const p = ap(mm, n.p[0], n.p[1]); out.verts.push(p); if(!(inh && inh.dim)) out.cents.push([p[0], p[1], st.layer]); } break;
          case "F": addPrim(mm, n.p, st, true, true); break;
          case "T": case "M": textAt(mm, n, st, n.k); break;
          case "H": hatch(mm, n, st); break;
          case "I": {
            const b = model.blocks[n.name]; if(!b) break;
            const base = b.b || [0,0], child = {layer:st.layer, col:st.col, lt:st.lt, lw:st.lw, lts:st.lts, dim: !!n.dim || !!(inh && inh.dim)};
            for(let i=0;i<Math.max(1,n.cols);i++) for(let j=0;j<Math.max(1,n.rows);j++){
              let M2 = mul(mm, tr(n.p[0], n.p[1]));
              M2 = mul(M2, rot(n.rot || 0));
              M2 = mul(M2, tr(i*(n.cs||0), j*(n.rs||0)));
              M2 = mul(M2, sc(n.sx || 1, n.sy || 1));
              M2 = mul(M2, tr(-base[0], -base[1]));
              walk(b.e, M2, depth+1, child);
              if(!n.dim && !(inh && inh.dim)){ const ip = ap(mm, n.p[0] + i*(n.cs||0), n.p[1] + j*(n.rs||0)); out.verts.push(ip); out.cents.push([ip[0], ip[1], st.layer]); }
            }
            break;
          }
        }
      }catch(err){ /* bỏ qua đối tượng lỗi */ }
    }
  }
  walk(model.entities, [unitF,0,0,unitF,0,0], 0, null);
  out.unitF = unitF; out.ltscale = lts0;
  return out;
}

/* ---------- Gom nét theo kiểu để vẽ nhanh ---------- */
function batchCad(model, g, ox, oy){
  const map = new Map(), u = g.unitF;
  for(const p of g.prims){
    const pat = !p.fill && model.ltypes[String(p.lt || "").toUpperCase()];
    const dash = pat ? pat.map(v => Math.abs(v) < 1e-12 ? 0.0001 : Math.abs(v) * u * g.ltscale * (p.lts || 1) * (p.k / u)) : null;
    const ax = !p.fill && !p.noAx && typeof AXIS_LT !== "undefined" && (AXIS_LT.test(p.lt || "") || AXIS_LAYER.test(p.layer || ""));      // đường tâm (center line)
    const key = (p.fill ? "F" : "S") + p.col + "|" + p.lw + "|" + (dash ? dash.map(v=>v.toPrecision(5)).join(",") : "") + "|" + (p.ww ? p.ww.toPrecision(4) : "") + (ax ? "|A" : "");
    let b = map.get(key);
    if(!b){ b = {ax, col:p.col, lw:p.lw, fill:p.fill, ww:p.ww, dash: dash && dash[0] < 0 ? [0, ...dash] : dash, path:new Path2D(), total: dash ? dash.reduce((a,c)=>a+c,0) : 0}; map.set(key, b); }
    const P = p.pts; b.path.moveTo(P[0][0]-ox, P[0][1]-oy); for(let i=1;i<P.length;i++) b.path.lineTo(P[i][0]-ox, P[i][1]-oy);
    if(p.fill) b.path.closePath();
  }
  const hs = g.hatches.map(h=>{
    const lp = new Path2D(); h.loops.forEach(L=>{ lp.moveTo(L[0][0]-ox, L[0][1]-oy); for(let i=1;i<L.length;i++) lp.lineTo(L[i][0]-ox, L[i][1]-oy); lp.closePath(); });
    let sp = null; if(h.segs){ sp = new Path2D(); const S = h.segs; for(let i=0;i<S.length;i+=4){ sp.moveTo(S[i]-ox, S[i+1]-oy); sp.lineTo(S[i+2]-ox, S[i+3]-oy); } }
    return {col:h.col, solid:h.solid, tint:h.tint, lp, sp};
  });
  return {batches:[...map.values()].sort((a,b)=>(b.fill?1:0)-(a.fill?1:0)), hatches:hs};
}

/* ---------- Vẽ ---------- */
function cadColor(n, fg, lightBg){
  if(DEVSET.cadMono) return css("--dwg");
  const r = (n>>16)&255, g = (n>>8)&255, b = n&255;
  if((r>240 && g>240 && b>240) || (r<16 && g<16 && b<16)) return fg;        // màu 7 trắng/đen theo nền
  const L = (0.299*r + 0.587*g + 0.114*b)/255;
  if(lightBg && L > 0.72){ const k = 0.62; return `rgb(${r*k|0},${g*k|0},${b*k|0})`; }   // tối bớt màu quá sáng trên nền trắng
  if(!lightBg && L < 0.22){ const k = 2.4; return `rgb(${Math.min(255,r*k+40)|0},${Math.min(255,g*k+40)|0},${Math.min(255,b*k+40)|0})`; }
  return rgbHex(n);
}
function drawCad(){
  const B = DWG.cad, d = devicePixelRatio || 1, s = view.s, fg = css("--fg");
  const bgc = css("--bg").replace("#",""), lightBg = bgc.length >= 6 ? (0.299*parseInt(bgc.slice(0,2),16) + 0.587*parseInt(bgc.slice(2,4),16) + 0.114*parseInt(bgc.slice(4,6),16)) > 128 : true;
  const showLw = DEVSET.cadLw !== false;
  ctx.save();
  ctx.setTransform(d*s, 0, 0, -d*s, d*(W()/2 + (DWG.ox-view.cx)*s), d*(H()/2 - (DWG.oy-view.cy)*s));
  ctx.lineJoin = "round"; ctx.lineCap = "butt";
  const A = dimVal(DEVSET.dwgDim); ctx.globalAlpha = A;
  // hatch
  for(const h of B.hatches){
    const c = cadColor(h.col, fg, lightBg);
    if(h.solid){ ctx.fillStyle = c; ctx.globalAlpha = 0.85*A; ctx.fill(h.lp, "evenodd"); ctx.globalAlpha = A; }
    else if(h.sp){ ctx.save(); ctx.clip(h.lp, "evenodd"); ctx.strokeStyle = c; ctx.lineWidth = 1/s; ctx.setLineDash([]); ctx.stroke(h.sp); ctx.restore(); }
    else if(h.tint){ ctx.fillStyle = c; ctx.globalAlpha = 0.18*A; ctx.fill(h.lp, "evenodd"); ctx.globalAlpha = A; }
  }
  const clc = DEVSET.clCol || "";            // 1.55.1: màu đường tâm chọn trong Cài đặt hiển thị
  for(const b of B.batches){
    const c = b.ax && clc ? clc : cadColor(b.col, fg, lightBg);
    if(b.fill){ ctx.fillStyle = c; ctx.fill(b.path); continue; }
    const px = showLw ? (b.lw <= 25 ? 1 : Math.min(5, b.lw/25)) : 1;
    ctx.strokeStyle = c;
    ctx.lineWidth = b.ww && b.ww*s > px ? b.ww : px/s;
    ctx.setLineDash(b.dash && b.total*s > 4 ? b.dash : []);
    ctx.stroke(b.path);
  }
  ctx.setLineDash([]);
  ctx.restore();
  // chữ
  const w = W(), h = H();
  for(const t of DWG.stexts){
    const fs = t.h*s; if(fs < 3.5 || fs > 2000) continue;
    const [x,y] = toPx(t.x, t.y), reach = fs*Math.max(8, (t.w*s)/fs || 0, t.lines.length*2);
    if(x < -reach || y < -reach || x > w+reach || y > h+reach) continue;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(-t.rot);
    if(t.mir) ctx.scale(-1, 1);
    if(t.obl) ctx.transform(1, 0, -Math.tan(t.obl), 1, 0, 0);
    ctx.fillStyle = cadColor(t.col, fg, lightBg);
    ctx.font = `${t.bold?"bold ":""}${fs.toFixed(2)}px ${t.font}`;
    let wf = t.wf || 1;
    if(t.kind === "T"){
      const line = t.lines[0];
      if(t.fitW){ const mw = ctx.measureText(line).width; if(mw > 0) wf = (t.fitW*s)/mw; ctx.scale(wf,1); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillText(line, 0, 0); }
      else {
        ctx.scale(wf, 1);
        ctx.textAlign = t.ha === 1 || t.ha === 4 ? "center" : t.ha === 2 ? "right" : "left";
        ctx.textBaseline = t.ha === 4 || t.va === 2 ? "middle" : t.va === 3 ? "top" : t.va === 1 ? "bottom" : "alphabetic";
        ctx.fillText(line, 0, 0);
      }
    } else {
      // MTEXT: ngắt dòng theo bề rộng khung, căn theo điểm đặt 1..9
      if(!t.wrapped){
        const lines = []; ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.font = `${t.bold?"bold ":""}100px ${t.font}`;
        const maxW = t.w > 0 ? t.w/t.h*100/wf : Infinity;
        for(const raw of t.lines){
          if(!isFinite(maxW) || ctx.measureText(raw).width <= maxW*1.02){ lines.push(raw); continue; }
          let cur = ""; for(const word of raw.split(/(\s+)/)){ const tryS = cur + word; if(cur && ctx.measureText(tryS).width > maxW){ lines.push(cur.trimEnd()); cur = word.trimStart(); } else cur = tryS; }
          if(cur) lines.push(cur);
        }
        ctx.restore(); t.wrapped = lines;
      }
      const L = t.wrapped, lh = fs*1.6667*(t.ls || 1), row = Math.floor((t.att-1)/3), col = (t.att-1)%3;
      ctx.scale(wf, 1);
      ctx.textAlign = col === 1 ? "center" : col === 2 ? "right" : "left";
      ctx.textBaseline = "alphabetic";
      const total = (L.length-1)*lh;
      let y0 = row === 0 ? fs : row === 1 ? fs/2 - total/2 : -total;
      L.forEach((ln, i)=>ctx.fillText(ln, 0, y0 + i*lh));
    }
    ctx.restore();
  }
}
