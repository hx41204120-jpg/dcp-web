"use strict";
/* =====================================================================
   Lệnh Trim cắt đường trục (giống TRIM trong CAD)
   - Chạm vào đoạn trục thừa → cắt đoạn đó tới 2 giao điểm gần nhất
   - Lưu theo tên bản vẽ trong DEVSET.trims (mỗi lần cắt = 1 bước hoàn tác)
   - Đoạn đã cắt bị bỏ khỏi hình vẽ, bắt điểm và tính độ lệch
   ===================================================================== */
const TR = {on:false, busy:false, snap0:true};

function trimList(){ const t = DEVSET.trims || {}; return (DWG.name && t[DWG.name]) || []; }

/* cắt các polyline của bản vẽ theo danh sách đoạn đã trim (gọi khi dựng bản vẽ) */
function trimApply(g){
  const L = trimList(); if(!L.length || !g) return;
  const eps = 1e-6, tolD = 2e-3;
  const cut = P=>{
    const out = []; let cur = [P[0]];
    const flush = ()=>{ if(cur.length >= 2) out.push(cur); cur = []; };
    for(let i=1;i<P.length;i++){
      const a = P[i-1], b = P[i], dx = b[0]-a[0], dy = b[1]-a[1], ll = dx*dx + dy*dy;
      const lerp = t=>[a[0] + t*dx, a[1] + t*dy];
      const I = [];
      if(ll > 1e-12){
        const len = Math.sqrt(ll);
        for(const s of L){
          const d1 = Math.abs((s.x1-a[0])*dy - (s.y1-a[1])*dx)/len, d2 = Math.abs((s.x2-a[0])*dy - (s.y2-a[1])*dx)/len;
          if(d1 > tolD || d2 > tolD) continue;
          const t1 = ((s.x1-a[0])*dx + (s.y1-a[1])*dy)/ll, t2 = ((s.x2-a[0])*dx + (s.y2-a[1])*dy)/ll;
          const lo = Math.max(0, Math.min(t1,t2)), hi = Math.min(1, Math.max(t1,t2));
          if(hi - lo > eps) I.push([lo, hi]);
        }
      }
      if(!I.length){ if(!cur.length) cur = [a]; cur.push(b); continue; }
      I.sort((p,q)=>p[0]-q[0]);
      let pos = 0;
      for(const [lo,hi] of I){
        if(hi <= pos) continue;
        if(lo > pos + eps){ if(!cur.length) cur = [lerp(pos)]; cur.push(lerp(lo)); }
        flush(); pos = Math.max(pos, hi);
      }
      if(pos < 1 - eps){ if(!cur.length) cur = [lerp(pos)]; cur.push(b); }
      else cur = [];
    }
    flush();
    return out;
  };
  if(g.prims){
    const np = [];
    for(const p of g.prims){
      if(p.fill || !p.pts || p.pts.length < 2){ np.push(p); continue; }
      for(const piece of cut(p.pts)){ const q = Object.assign({}, p, {pts:piece}); np.push(q); }
    }
    g.prims = np;
    g.polys = np.filter(p=>!p.fill).map(p=>{ p.pts.col = p.col; return p.pts; });
  } else if(g.polys){
    const np = [];
    for(const P of g.polys) for(const piece of cut(P)){ piece.col = P.col; np.push(piece); }
    g.polys = np;
  }
}

/* đoạn sẽ bị cắt khi chạm tại (x,y): trả về {x1,y1,x2,y2} hoặc null */
function trimCandidate(x, y, touch){
  const S = DWG.dvSegs || DWG.segs; if(!S || !S.length) return null;
  const R = (touch ? 40 : 22)/view.s;
  let bi = -1, bd = R, bt = 0;
  for(let i=0;i<S.length;i+=4){
    const x1=S[i], y1=S[i+1], dx=S[i+2]-x1, dy=S[i+3]-y1, ll=dx*dx+dy*dy; if(ll < 1e-10) continue;
    let t = ((x-x1)*dx + (y-y1)*dy)/ll; if(t < 0 || t > 1) continue;
    const d = Math.abs((x-x1)*dy - (y-y1)*dx)/Math.sqrt(ll);
    if(d < bd){ bd = d; bi = i; bt = t; }
  }
  if(bi < 0) return null;
  const x1=S[bi], y1=S[bi+1], x2=S[bi+2], y2=S[bi+3], dx=x2-x1, dy=y2-y1;
  const ts = [];
  for(let j=0;j<S.length;j+=4){
    if(j === bi) continue;
    const x3=S[j], y3=S[j+1], x4=S[j+2], y4=S[j+3];
    if(Math.hypot(x4-x3, y4-y3) < 0.3) continue;
    const den = (x1-x2)*(y3-y4) - (y1-y2)*(x3-x4); if(Math.abs(den) < 1e-9) continue;
    const t = ((x1-x3)*(y3-y4) - (y1-y3)*(x3-x4))/den, u = -((x1-x2)*(y1-y3) - (y1-y2)*(x1-x3))/den;
    if(u < -1e-6 || u > 1+1e-6 || t <= 1e-6 || t >= 1-1e-6) continue;
    ts.push(t);
  }
  let ta = 0, tb = 1;
  ts.forEach(t=>{ if(t < bt && t > ta) ta = t; if(t > bt && t < tb) tb = t; });
  return {x1:x1+ta*dx, y1:y1+ta*dy, x2:x1+tb*dx, y2:y1+tb*dy, whole: ta === 0 && tb === 1};
}

function trimAt(x, y, touch){
  if(!DWG.loaded){ toast("Chưa có bản vẽ"); return; }
  const c = trimCandidate(x, y, touch);
  if(!c){ toast("Không có đường trục nào gần chỗ chạm"); return; }
  DEVSET.trims = DEVSET.trims || {};
  const L = DEVSET.trims[DWG.name] = (DEVSET.trims[DWG.name] || []).concat([{x1:c.x1, y1:c.y1, x2:c.x2, y2:c.y2}]);
  devSave();
  rebuildDrawing(); DEVVER++; renderTable(); draw();
  if(pts.length) showLast(pts[pts.length-1]);
  const len = Math.hypot(c.x2-c.x1, c.y2-c.y1);
  log(`✂ Cắt trục: bỏ đoạn dài ${len.toFixed(3)} m (${L.length} đoạn đã cắt trên ${DWG.name})`);
  $("trimInfo").textContent = `Đã cắt ${L.length} đoạn`;
}
function trimReset(){
  if(!trimList().length){ toast("Bản vẽ chưa có đoạn trục nào bị cắt"); return; }
  delete DEVSET.trims[DWG.name]; devSave();
  rebuildDrawing(); DEVVER++; renderTable(); draw();
  log("Đã khôi phục toàn bộ đường trục đã cắt");
  if($("trimInfo")) $("trimInfo").textContent = "Đã khôi phục";
}

function trimArm(){
  startPick((x,y)=>{
    TR.busy = true; endPick(); TR.busy = false;
    trimAt(x, y, !!TR.lastTouch);
    if(TR.on) trimArm();
  }, "", true);
}
function trimStart(){
  if(!DWG.loaded){ alertBox("Chưa mở bản vẽ hoặc tạo khung lưới – không có đường trục để cắt."); return; }
  if(typeof homeClose === "function") homeClose();
  if(typeof fpanClose === "function" && !$("fpan").hidden) fpanClose();
  TR.on = true; TR.snap0 = SNAP.on; SNAP.on = false;
  $("trimBar").hidden = false; document.body.classList.add("trimming");
  $("trimInfo").textContent = trimList().length ? `Đã cắt ${trimList().length} đoạn` : "";
  trimArm();
  log("✂ Cắt trục: chạm vào đoạn trục thừa – cắt tới giao điểm gần nhất. Esc hoặc Xong để thoát.");
}
function trimStop(){
  if(!TR.on) return;
  TR.on = false; SNAP.on = TR.snap0;
  $("trimBar").hidden = true; document.body.classList.remove("trimming");
  if(pickCb){ TR.busy = true; endPick(); TR.busy = false; }
}
/* vẽ đoạn sắp bị cắt (đỏ) khi rê / chạm giữ */
function trimDrawHover(){
  if(!TR.on || !pickHover) return;
  const c = trimCandidate(pickHover.x, pickHover.y, !!TR.lastTouch); if(!c) return;
  const [a,b] = toPx(c.x1, c.y1), [p,q] = toPx(c.x2, c.y2);
  ctx.save(); ctx.strokeStyle = "#ff3b30"; ctx.lineWidth = 6; ctx.globalAlpha = .75; ctx.setLineDash([10,6]);
  ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(p,q); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle = "#ff3b30"; ctx.font = "bold 13px " + css("--sans");
  ctx.fillText(`✂ ${Math.hypot(c.x2-c.x1, c.y2-c.y1).toFixed(3)} m`, (a+p)/2 + 8, (b+q)/2 - 8); ctx.restore();
}

function trimInit(){
  $("btnTrim").onclick = trimStart;
  $("btnTrimDone").onclick = trimStop;
  $("btnTrimReset").onclick = trimReset;
  $("btnTrimUndo").onclick = ()=>undo();
  cv.addEventListener("pointerdown", e=>{ TR.lastTouch = e.pointerType === "touch" || e.pointerType === "pen"; }, true);
  document.addEventListener("keydown", e=>{ if(e.key === "Escape" && TR.on){ trimStop(); } });
}
trimInit();
