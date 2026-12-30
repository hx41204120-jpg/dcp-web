"use strict";
/* =====================================================================
   Trạm máy trên mặt bằng: hình máy toàn đạc trên chân (may.png, mũi chân giữa = toạ độ) tại toạ độ trạm,
   tên trạm, tia ngắm mảnh tới điểm vừa bắn.
   Nguồn toạ độ trạm (ưu tiên từ trên xuống):
   - dòng GSI có 84/85/86 (máy gửi / file GSI)
   - dòng điểm có cả toạ độ 81/82 lẫn góc-cạnh 21 + 31/32 → tính ngược trạm
   - chế độ góc-cạnh: trạm nhập trong app (stE/stN/stH)
   ===================================================================== */
const STN = {E:null, N:null, H:null, id:"", src:""};
try{ Object.assign(STN, JSON.parse(localStorage.getItem("ts16_stn") || "{}")); }catch(e){}
const STN_IMG = new Image(); STN_IMG.src = "may.png"; STN_IMG.onload = ()=>{ if(typeof draw === "function") draw(); };

function stnSave(){ try{ localStorage.setItem("ts16_stn", JSON.stringify(STN)); }catch(e){} }
function stnSet(E, N, H, id, src){
  if(!isFinite(E) || !isFinite(N)) return;
  STN.E = E; STN.N = N; STN.H = H != null && isFinite(H) ? H : STN.H; if(id) STN.id = String(id); STN.src = src || "";
  stnSave();
}
function stnClear(){ STN.E = STN.N = STN.H = null; STN.id = ""; STN.src = ""; stnSave(); }

/* trạm đang dùng (null nếu chưa biết) */
function stnCurrent(){
  if($("mode") && $("mode").value !== "coord"){
    const E = +$("stE").value, N = +$("stN").value;
    if(isFinite(E) && isFinite(N) && (E || N)) return {E, N, H:+$("stH").value || 0, id:STN.id || "Trạm", src:"app"};
  }
  if(STN.E != null && STN.N != null) return {E:STN.E, N:STN.N, H:STN.H, id:STN.id || "Trạm", src:STN.src};
  const E = +$("stE").value, N = +$("stN").value;
  if(isFinite(E) && isFinite(N) && (E || N)) return {E, N, H:+$("stH").value || 0, id:"Trạm", src:"app"};
  return null;
}

/* gọi từ handleLine với mỗi dòng GSI đã parse */
function stnFromGsi(r){
  if(!r) return;
  if(r["84"] !== undefined && r["85"] !== undefined){ stnSet(r["84"], r["85"], r["86"], r.id && r["81"] === undefined ? r.id : STN.id, "gsi"); return; }
  if(r["81"] !== undefined && r["82"] !== undefined && r["21"] !== undefined && (r["31"] !== undefined || r["32"] !== undefined)){
    const V = r["22"] ?? Math.PI/2, HD = r["32"] ?? r["31"]*Math.sin(V);
    if(!(HD > 0.05)) return;
    const dH = r["33"] ?? (r["31"] !== undefined ? r["31"]*Math.cos(V) : 0);
    const hi = r["88"] ?? (+$("hi").value || 0), ht = r["87"] ?? 0;
    const H = r["83"] !== undefined ? r["83"] - dH + ht - hi : null;
    stnSet(r["81"] - HD*Math.sin(r["21"]), r["82"] - HD*Math.cos(r["21"]), H, STN.id, "auto");
  }
}

function stnDraw(){
  const on = k => typeof featOn !== "function" || featOn(k);
  if(!on("station")) return;
  const s = stnCurrent(); if(!s) return;
  const q = disp({E:s.E, N:s.N, H:s.H}), [x, y] = toPx(q.x, q.y);
  const K = typeof markK === "function" ? markK() : 1;
  // tia ngắm tới điểm vừa bắn
  if(on("sight") && pts.length){
    const lp = pts[pts.length-1], lq = disp(lp), [a, b] = toPx(lq.x, lq.y);
    ctx.save(); ctx.strokeStyle = css("--ok"); ctx.globalAlpha = .75; ctx.lineWidth = 1.3; ctx.setLineDash([7,5]);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(a, b); ctx.stroke(); ctx.restore();
  }
  const w = W(), h = H();
  if(x < -60 || y < -60 || x > w + 60 || y > h + 70) return;
  // dấu chữ thập tâm trạm
  ctx.save(); ctx.strokeStyle = css("--k2d"); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x - 16*K, y); ctx.lineTo(x + 16*K, y); ctx.moveTo(x, y - 16*K); ctx.lineTo(x, y + 16*K); ctx.stroke(); ctx.restore();
  const sz = 46*K; let hitH = 0, lx = x + sz*0.42, ly = y - sz*0.18;
  if(STN_IMG.complete && STN_IMG.naturalWidth){
    const r = STN_IMG.naturalWidth / STN_IMG.naturalHeight, ih = 64*K, iw = ih*r; hitH = ih; lx = x + iw*0.62; ly = y - 3*K;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 6; ctx.drawImage(STN_IMG, x - iw/2, y - ih*0.995, iw, ih); ctx.restore();
  } else {
    ctx.save(); ctx.fillStyle = css("--accent"); ctx.beginPath(); ctx.moveTo(x, y - 14*K); ctx.lineTo(x - 11*K, y + 9*K); ctx.lineTo(x + 11*K, y + 9*K); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.save(); ctx.font = `bold ${Math.round(14*K)}px ` + css("--sans"); ctx.fillStyle = css("--fg");
  ctx.strokeStyle = css("--bg"); ctx.lineWidth = 3; ctx.lineJoin = "round";
  const t = s.id || "Trạm"; ctx.strokeText(t, lx, ly); ctx.fillText(t, lx, ly); ctx.restore();
  STN._px = {x, y: y - hitH/2, r: Math.max(sz, hitH)*0.5};
}

/* chạm vào hình trạm → xem toạ độ */
function stnHit(px, py){
  if(!STN._px) return false;
  const d = Math.hypot(px - STN._px.x, py - STN._px.y);
  if(d > STN._px.r) return false;
  const s = stnCurrent(); if(!s) return false;
  const srcN = {gsi:"dòng trạm GSI (84/85/86)", auto:"tính ngược từ điểm bắn", app:"trạm nhập trong app"}[s.src] || "";
  toast(`Trạm${s.id && s.id !== "Trạm" ? " " + s.id : ""}: E ${s.E.toFixed(3)} · N ${s.N.toFixed(3)}${s.H != null ? " · H " + (+s.H).toFixed(3) : ""} · cao máy ${(+$("hi").value || 0).toFixed(3)}${srcN ? " – " + srcN : ""}`, 4500);
  return true;
}

/* chạm 1 lần trên mặt bằng (không ở chế độ chọn điểm) */
function canvasTap(px, py){
  if(stnHit(px, py)) return;
  if(typeof photoHit === "function" && photoHit(px, py)) return;
  if(typeof gridAxisHit === "function" && gridAxisHit(px, py)) return;
}
