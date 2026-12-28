"use strict";
/* =====================================================================
   1.70.0: GHI CHÚ TRÊN PDF KIỂU QLEADER – chạm chỗ cần chỉ, kéo ra, thả, gõ chữ ngay trên trang.
   n.t = "ql": x, y = đầu mũi tên · x2, y2 = chỗ đặt chữ (toạ độ bản vẽ, m) · w = bề rộng khung chữ (mm) · kl = đoạn ngang trước chữ (mm)
   n.t = "txt": x, y = chữ. Không có nút tròn: kéo thẳng vào mũi tên, chỗ gãy, mép khung hoặc chữ.
   ===================================================================== */
const PN_F = [["bi", "Bút bi"], ["may", "Bút máy"], ["hand", "Viết tay tròn"], ["std", "Chữ in (Arial)"]];
const PN_FF = {bi: "'DCP But Bi','DCP But Bi V'", may: "'DCP But May','DCP But May V'", hand: "'DCP Hand','Patrick Hand'", std: "Arial"};
const PN_FC = {bi: ()=>PEN_BI_CSS, may: ()=>PEN_MAY_CSS, hand: ()=>HAND_FONT_CSS};
const pnFK = n=>PN_FF[n.f] ? n.f : "hand", pnBase = k=>k ? k.replace(/^g:[abkw](?=\d)/, "g:n") : k;
let PN_ROT = null; const pnRot = ()=>PN_ROT != null ? PN_ROT : RPROT;        // mặt bằng xoay 90° trên giấy
const pnLoc = (x, y)=>pnRot() ? [y, -x] : [x, y];                            // khung bản vẽ → khung đọc xuôi
/* ---- nạp chữ vào trang app để đo bề rộng (ngắt dòng giống nhau khi xem và khi in) ---- */
const PN_LD = {};
function pnLoad(){ const S = new Set((REP.notes || []).map(pnFK).concat([(REP.pnLast || {}).f || "bi"])); S.forEach(k=>{ if(!PN_FC[k] || PN_LD[k]) return; PN_LD[k] = 1; const st = document.createElement("style"); st.textContent = PN_FC[k](); document.head.appendChild(st);
  Promise.all(PN_FF[k].split(",").map(f=>document.fonts.load("20px " + f, "aĐằ"))).then(()=>{ PN_LD[k] = 2; if((REP.notes || []).length && !$("pv").hidden && !PNI.on) pvRender(true); }).catch(()=>{}); }); }
let PN_CX = null;
function pnMeas(s, h, k){ if(k !== "std" && PN_LD[k] !== 2){ pnLoad(); return String(s).length*h*0.54; } PN_CX = PN_CX || document.createElement("canvas").getContext("2d"); PN_CX.font = `100px ${PN_FF[k]},Arial`; return PN_CX.measureText(s).width*h/100; }
function pnWrap(n){ const h = n.h || 4.2, k = pnFK(n), out = []; String(n.s || "").normalize("NFC").split("\n").forEach(P=>{ if(!n.w){ out.push(P); return; } let l = ""; P.split(" ").forEach(w=>{ const t = l ? l + " " + w : w; if(l && pnMeas(t, h, k) > n.w - 1.5){ out.push(l); l = w; } else l = t; }); out.push(l); }); return out; }
const pnSide = (n, T)=>{ if(n.t !== "ql") return 1; const a = pnAt(n, T), b = pnAt(n, T, true); return pnLoc(a[0] - b[0], a[1] - b[1])[0] > 0 ? -1 : 1; };
// vẽ 1 ghi chú (chữ hoặc QLeader), gốc cục bộ = chỗ đặt chữ, luôn đọc xuôi
function pnOne(n, T){
  const ql = n.t === "ql", A = pnAt(n, T, ql), h = n.h || 4.2, c = n.c || "#1565c0", sd = pnSide(n, T), L = pnWrap(n), lh = h*1.35, k = pnFK(n), f2 = v=>(+v).toFixed(2), W = n.w || Math.max(8, ...L.map(t=>pnMeas(t, h, k))) + 2;
  const b0 = ql ? h*0.33 : 0, x0 = sd*(ql ? 1.2 : 0), top = b0 - h*1.05, H = lh*L.length + h*0.35, hit = (key, x, y, w, hh)=>`<g data-lab="g:${key}${n.id}" data-rel="0,0" class="pnh" style="display:none"><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(hh)}" fill="#fff" fill-opacity="0"/></g>`;
  let ld = "", hs = "";
  if(ql){ const a = pnAt(n, T), p = pnLoc(a[0] - A[0], a[1] - A[1]), kx = -sd*(n.kl == null ? 5 : n.kl), an = Math.atan2(-p[1], kx - p[0]), q = 3.4*Math.max(0.8, Math.min(1.5, h/4.2));
    const ld1 = `M${f2(p[0] + q*0.7*Math.cos(an))} ${f2(p[1] + q*0.7*Math.sin(an))}L${f2(kx)} 0L0 0`;
    ld = `<path d="${ld1}" fill="none" stroke="${c}" stroke-width="0.45" stroke-linejoin="round"/><path d="M${f2(p[0])} ${f2(p[1])}L${f2(p[0] + q*Math.cos(an - 0.22))} ${f2(p[1] + q*Math.sin(an - 0.22))}L${f2(p[0] + q*Math.cos(an + 0.22))} ${f2(p[1] + q*Math.sin(an + 0.22))}Z" fill="${c}"/>`;
    hs = hit("k", kx - 3.5, -3.5, 7, 7) + hit("a", p[0] - 4, p[1] - 4, 8, 8); }
  const tx = L.some(Boolean) ? `<text x="${f2(x0)}" y="${f2(b0)}" font-family="${PN_FF[k]},Arial" font-size="${h}" fill="${c}" stroke="#fff" stroke-width="0.7" paint-order="stroke" stroke-linejoin="round" text-anchor="${sd < 0 ? "end" : "start"}">${L.map((t, i)=>`<tspan x="${f2(x0)}" dy="${i ? f2(lh) : 0}">${esc(t) || " "}</tspan>`).join("")}</text>` : "";
  const fr = [sd > 0 ? (ql ? 0 : -1) : -W, top, W, H];
  return `<g data-note="${n.id}" transform="translate(${f2(A[0])} ${f2(A[1])})${pnRot() ? " rotate(90)" : ""}">${ld}<g data-lab="g:n${n.id}" data-rel="0,0"><rect x="${f2(fr[0])}" y="${f2(fr[1])}" width="${f2(fr[2])}" height="${f2(fr[3])}" fill="#fff" fill-opacity="0"/>${tx}</g><rect class="pnf" style="display:none" x="${f2(fr[0])}" y="${f2(fr[1])}" width="${f2(fr[2])}" height="${f2(fr[3])}" fill="none" stroke="#c2570c" stroke-width="0.35" stroke-dasharray="1.6 1.1" pointer-events="none"/>${hit("w", (sd > 0 ? fr[0] + W : fr[0]) - 2.5, top, 5, H)}${hs}</g>`;
}
// kéo 1 phần của QLeader / chữ (dx, dy: mm trong khung bản vẽ)
function pnDrag(n, k, dx, dy, T){ PN_ROT = RPROT_LAST ? 1 : 0; try{
    const mv = (two, x, y)=>{ const p = pnAt(n, T, two), X = T.a + (p[0] + x)/T.k, Y = T.d - (p[1] + y)/T.k; if(two){ n.x2 = X; n.y2 = Y; } else { n.x = X; n.y = Y; } }, l = pnLoc(dx, dy), sd = pnSide(n, T);
    if(k === "a") mv(false, dx, dy); else if(k === "n") mv(n.t === "ql", dx, dy);
    else if(k === "w") n.w = +Math.max(12, Math.min(T.W - 4, (n.w || Math.max(...pnWrap(n).map(t=>pnMeas(t, n.h || 4.2, pnFK(n)))) + 2) + sd*l[0])).toFixed(1);
    else if(k === "k"){ n.kl = +Math.max(0, Math.min(60, (n.kl == null ? 5 : n.kl) - sd*l[0])).toFixed(1); const v = pnRot() ? [-l[1], 0] : [0, l[1]]; mv(true, v[0], v[1]); }     // chỗ gãy: ngang = đổi đoạn nối, dọc = nâng / hạ cả dòng chữ
  } finally { PN_ROT = null; } }
const pnG = (d, n)=>d.querySelector(`[data-notes="${n.fl == null ? "0" : "f" + n.fl}"]`);
// vẽ lại đúng 1 ghi chú khi đang kéo / đang gõ (không dựng lại cả báo cáo)
function pnLive(d, n){ const g = pnG(d, n), T = RTF[n.fl == null ? "0" : "f" + n.fl]; if(!g || !T) return; let e = g.querySelector(`[data-note="${n.id}"]`); PN_ROT = RPROT_LAST ? 1 : 0; let s; try{ s = pnBit(n, T); } finally { PN_ROT = null; }
  const t = d.createElementNS("http://www.w3.org/2000/svg", "g"); t.innerHTML = s; const x = t.firstElementChild; if(e) e.replaceWith(x); else g.appendChild(x); pnMarkSel(d); }
function pnLiveDrag(d, key, dx, dy){ const o = pnFind(key); if(!o || !o.n) return false; const c = Object.assign({}, o.n), T = RTF[c.fl == null ? "0" : "f" + c.fl]; if(!T) return false; gMoveN(c, o.k, dx, dy, T); pnLive(d, c); return true; }
function pnMarkSel(d){ const id = (/^g:n(\d+)$/.exec(pnBase(PV.sel) || "") || [])[1]; d.querySelectorAll(".pnh,.pnf").forEach(e=>{ const g = e.closest("[data-note]"); e.classList.toggle("on", !!id && !!g && g.dataset.note === id); }); }

/* ---- kéo để tạo ---- */
const PNA = {k: null, d: null};
function pnArm(k){ PNA.k = k; PNA.d = null; const b = $("pvNote"); if(b) b.setAttribute("aria-pressed", String(!!k)); if(k) toast({ql: "Chạm chỗ cần chỉ, kéo ra rồi thả", txt: "Chạm chỗ cần viết chữ", arr: "Chạm gốc mũi tên, kéo tới chỗ cần chỉ"}[k], 3500); }
function pnPt(g, x, y){ const m = g.getScreenCTM(), p = g.ownerSVGElement.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(m.inverse()); return [q.x, q.y]; }
function pnDown(doc, e){ const g = [...doc.querySelectorAll("[data-notes]")].find(q=>{ const r = q.ownerSVGElement.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
  if(!g){ toast("Chạm vào trang mặt bằng", 1500); return; } const key = g.dataset.notes, T = RTF[key]; if(!T) return; const [x, y] = pnPt(g, e.clientX, e.clientY), at = (u, v)=>({x: T.a + u/T.k, y: T.d - v/T.k}), a = at(x, y), L = REP.pnLast || {};
  const n = {id: pnId(), t: PNA.k, x: a.x, y: a.y, x2: a.x, y2: a.y, s: "", c: L.c || "#1565c0", f: L.f || "bi", h: PNA.k === "arr" ? 0.5 : L.h || 4.2, fl: key === "0" ? null : +key.slice(1)}; if(PNA.k !== "arr") n.w = L.w || 45;
  PNA.d = {n, g, T, at, p0: [e.clientX, e.clientY], q0: [x, y], mv: false}; }
function pnMoveTo(doc, e){ const D = PNA.d; if(!D) return; if(!D.mv && Math.hypot(e.clientX - D.p0[0], e.clientY - D.p0[1]) < 8) return; D.mv = true; const [x, y] = pnPt(D.g, e.clientX, e.clientY), a = D.at(x, y), n = D.n; if(n.t === "txt"){ n.x = a.x; n.y = a.y; } else { n.x2 = a.x; n.y2 = a.y; } pnLive(doc, n); }
function pnDrop(doc, cancel){ const D = PNA.d; PNA.d = null; if(!D) return; const n = D.n, e0 = doc.querySelector(`[data-note="${n.id}"]`); if(cancel){ if(e0) e0.remove(); return; }
  if(!D.mv && n.t !== "txt"){ PN_ROT = RPROT_LAST ? 1 : 0; const W = pnRot() ? D.T.H : D.T.W, u = pnRot() ? D.q0[1] : D.q0[0], sg = u > W*0.6 ? -1 : 1, l = [sg*20, -13], c = pnRot() ? [-l[1], l[0]] : l; PN_ROT = null; const a = D.at(D.q0[0] + c[0], D.q0[1] + c[1]); n.x2 = a.x; n.y2 = a.y; if(n.t === "arr"){ [n.x, n.x2] = [n.x2, n.x]; [n.y, n.y2] = [n.y2, n.y]; } }
  pnArm(null); if(n.t === "arr"){ pvSnap(); REP.notes = (REP.notes || []).concat([n]); pvSaveRep(); pvRender(true); pvSelect("g:n" + n.id); return; }
  pnLive(doc, n); pnInline(n, true); }

/* ---- gõ chữ ngay trên trang ---- */
const PNI = {on: false};
function pnInline(n, fresh){
  pnCommit(); const f = $("pvFrame"), doc = f.contentDocument, win = f.contentWindow, g = pnG(doc, n), T = RTF[n.fl == null ? "0" : "f" + n.fl]; if(!g || !T) return;
  const e = Object.assign({}, n), box = doc.createElement("div"); box.className = "pnbox"; box.innerHTML = `<textarea rows="1" spellcheck="false" maxlength="400" placeholder="Gõ chữ"></textarea><i class="pngrip"></i><div class="pntb">${["#1565c0", "#d32f2f", "#111111", "#1d7f3f"].map(c=>`<button type="button" data-c="${c}" aria-label="Màu"><i style="background:${c}"></i></button>`).join("")}<button type="button" data-a="-">A−</button><button type="button" data-a="+">A+</button><button type="button" data-a="f"></button><button type="button" data-a="d" class="x" aria-label="Xoá">✕</button><button type="button" data-a="ok" class="ok">Xong</button></div>`;
  doc.body.appendChild(box); const ta = box.querySelector("textarea"), tb = box.querySelector(".pntb"); ta.value = n.s || ""; if(!doc.getElementById("pnpen")){ const st = doc.createElement("style"); st.id = "pnpen"; st.textContent = PEN_BI_CSS + PEN_MAY_CSS + HAND_FONT_CSS; doc.head.appendChild(st); }
  Object.assign(PNI, {on: true, n, e, fresh, box, doc, ta}); document.body.classList.add("pnEd");
  const lay = ()=>{ pnLive(doc, Object.assign({}, e, {s: ""})); const m = g.getScreenCTM(), A = pnAt(e, T, e.t === "ql"), z = Math.hypot(m.a, m.b), p = g.ownerSVGElement.createSVGPoint(); p.x = A[0]; p.y = A[1]; const q = p.matrixTransform(m); PN_ROT = RPROT_LAST ? 1 : 0; const sd = pnSide(e, T); PN_ROT = null;
    const px = e.h*z, fz = Math.max(16, px), W = (e.w || 45)*z*fz/px, vw = win.innerWidth; let x = q.x + win.scrollX - (sd < 0 ? W : 0), y = q.y + win.scrollY - fz*(e.t === "ql" ? 0.95 : 1.25); x = Math.max(win.scrollX + 4, Math.min(x, win.scrollX + vw - Math.min(W, vw - 8) - 4));
    PNI.zz = z*fz/px; PNI.sd = sd; box.classList.toggle("l", sd < 0); Object.assign(box.style, {left: x + "px", top: y + "px", width: Math.min(W, vw - 8) + "px"}); Object.assign(ta.style, {fontFamily: PN_FF[pnFK(e)] + ",Arial", fontSize: fz + "px", color: e.c, textAlign: sd < 0 ? "right" : "left"}); ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px";
    tb.style.left = "0px"; const r = tb.getBoundingClientRect(); tb.style.left = Math.max(4 - r.left, Math.min(0, vw - 4 - r.right)) + "px"; tb.querySelectorAll("[data-c]").forEach(b=>b.classList.toggle("on", b.dataset.c === e.c)); tb.querySelector('[data-a="f"]').textContent = (PN_F.find(v=>v[0] === pnFK(e)) || PN_F[0])[1]; };
  PNI.lay = lay; ta.addEventListener("input", ()=>{ ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; }); ta.addEventListener("keydown", ev=>{ ev.stopPropagation(); if(ev.key === "Escape") pnCancel(); });
  tb.addEventListener("pointerdown", ev=>ev.preventDefault());
  tb.onclick = ev=>{ const b = ev.target.closest("button"); if(!b) return; const a = b.dataset.a; if(b.dataset.c){ e.c = b.dataset.c; lay(); } else if(a === "-" || a === "+"){ e.h = +Math.max(2, Math.min(15, e.h + (a === "+" ? 0.4 : -0.4))).toFixed(1); lay(); }
    else if(a === "f") mpick({title: "Kiểu chữ", value: pnFK(e), items: PN_F.map(([v, l])=>({val: v, label: l})), onPick: v=>{ e.f = v; lay(); ta.focus(); }}); else if(a === "d"){ if(fresh) pnCancel(); else { pnCancel(); pvSnap(); gDel("g:n" + n.id); PV.sel = null; pvRender(true); toast("Đã xoá ghi chú (↶ Quay lại để lấy lại)", 2000); } } else if(a === "ok") pnCommit(); };
  const gr = box.querySelector(".pngrip"); let gd = null; gr.addEventListener("pointerdown", ev=>{ ev.preventDefault(); gd = {x: ev.clientX, w: e.w || 45}; gr.setPointerCapture(ev.pointerId); }); gr.addEventListener("pointermove", ev=>{ if(!gd) return; e.w = +Math.max(12, Math.min(T.W - 4, gd.w + PNI.sd*(ev.clientX - gd.x)/PNI.zz)).toFixed(1); lay(); }); ["pointerup", "pointercancel"].forEach(t=>gr.addEventListener(t, ()=>{ gd = null; }));
  lay(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); const r = box.getBoundingClientRect(); if(r.top < 40 || r.bottom > win.innerHeight*0.55) win.scrollBy(0, r.top - win.innerHeight*0.25); setTimeout(lay, 250); }
function pnCancel(){ if(!PNI.on) return; PNI.on = false; document.body.classList.remove("pnEd"); PNI.box.remove(); pvRender(true); }
function pnCommit(){ if(!PNI.on) return; const {n, e, fresh, box, ta} = PNI, s = ta.value.normalize("NFC").replace(/\s+$/, "").slice(0, 400); PNI.on = false; document.body.classList.remove("pnEd"); box.remove();
  if(!s.trim()){ if(!fresh) toast("Chữ trống – giữ ghi chú cũ", 1800); pvRender(true); return; }
  e.s = s; pvSnap(); REP.notes = REP.notes || []; REP.pnLast = {c: e.c, f: pnFK(e), h: e.h, w: e.w}; if(fresh) REP.notes.push(e); else Object.assign(n, e); REP.notesOff = false; pvSaveRep(); pnLoad(); pvRender(true); pvSelect("g:n" + e.id); }
// bấm nút khác của app khi đang gõ → lưu chữ trước
document.addEventListener("pointerdown", e=>{ if(PNI.on && !(e.target.closest && e.target.closest("#mpick"))) pnCommit(); }, true);
window.addEventListener("load", ()=>{ if((REP.notes || []).length) pnLoad(); });
