"use strict";
/* =====================================================================
   1.75.0: ĐIỂM NỘI SUY TÂM TRÊN BÁO CÁO PDF (để kiểm tra)
   Khi xuất tâm, các điểm bắn quanh vòng tròn bị thay bằng 1 điểm tâm; toạ độ gốc còn trong p.ctr.raw.
   Báo cáo: mặt bằng có chấm từng điểm + vòng tròn khớp; thêm trang "Kiểm tra nội suy tâm": hình phóng to + bảng sai số từng điểm.
   Chỉ để đối chiếu: không tính vào số điểm Đạt / Vượt. Tắt bằng Báo cáo PDF › Điểm nội suy tâm (REP.ctrPts).
   ===================================================================== */
const ctrRepList = ()=>REP.ctrPts === false ? [] : pts.filter(p=>p.ctr && p.ctr.raw && p.ctr.raw.length && !p.noRep);
const CRB = "#1f5fbf", ctrRaw = (p, q)=>disp({E: q.E, N: q.N, pT: p.pT});
function ctrPlanSVG(X, Y, k){ let s = "";
  ctrRepList().forEach(p=>{ const c = disp(p), r = p.ctr.r*k; s += `<circle cx="${X(c.x)}" cy="${Y(c.y)}" r="${r.toFixed(2)}" fill="none" stroke="${CRB}" stroke-width="0.2" stroke-dasharray="1.2 0.7"/>`;
    p.ctr.raw.forEach(q=>{ const a = ctrRaw(p, q); s += `<circle cx="${X(a.x)}" cy="${Y(a.y)}" r="0.55" fill="${CRB}" stroke="#fff" stroke-width="0.12"/>`; }); });
  return s ? `<g data-ctrraw="1">${s}</g>` : ""; }
function ctrRepPageCount(){ return Math.ceil(ctrRepList().length/2);      /* báo cáo tách sàn: pts đã lọc theo sàn */ }
function ctrRepBlock(p){
  const m = p.ctr, c = disp(p), S = 150, R = 48, g = R/m.r, f3 = v=>v == null ? "" : v.toFixed(3).replace(/^-(0\.0+)$/, "$1"), sg = v=>v == null ? "" : (v > 0.0499 ? "+" : v < -0.0499 ? "−" : "") + Math.abs(v).toFixed(1), kn = (/K\d+/.exec(typeof kOf === "function" && kOf(p) || "") || [""])[0];
  const Q = m.raw.map(q=>{ const a = ctrRaw(p, q), d = Math.hypot(q.E - p.E, q.N - p.N); return {q, a, d, e: (d - m.r)*1000, h: q.H != null && p.H != null ? (q.H - p.H)*1000 : null}; });
  // hình: vòng tròn khớp, từng điểm (sai số bán kính phóng đại 5 lần), tên + sai số
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}mm" height="${S}mm" viewBox="${-S/2} ${-S/2} ${S} ${S}" font-family="Arial"><circle r="${R}" fill="#f7faff" stroke="${CRB}" stroke-width="0.5"/>`
    + `<path d="M${-R-6} 0H${R+6}M0 ${-R-6}V${R+6}" stroke="#d81b1b" stroke-width="0.25" stroke-dasharray="8 1.5 1.5 1.5"/><circle r="1" fill="#d4570f"/><text x="2.5" y="-2.5" font-size="5" font-weight="bold" fill="#17201c">${esc(p.id)}</text><text x="2.5" y="6.5" font-size="4" fill="#33424d">Ø ${(m.r*2000).toFixed(1)} mm</text>`;
  Q.forEach(o=>{ const ux = (o.a.x - c.x)/o.d, uy = -(o.a.y - c.y)/o.d, r = R + Math.max(-12, Math.min(12, o.e*g/1000*5)), t = R + 13, an = ux > 0.3 ? "start" : ux < -0.3 ? "end" : "middle", x = ux*t, y = uy*t + (uy > 0.3 ? 2 : uy < -0.3 ? -2 : 0);
    s += `<path d="M0 0L${(ux*r).toFixed(2)} ${(uy*r).toFixed(2)}" stroke="#b8c4d2" stroke-width="0.18"/><circle cx="${(ux*r).toFixed(2)}" cy="${(uy*r).toFixed(2)}" r="1.3" fill="${CRB}"/><text x="${x.toFixed(2)}" y="${y.toFixed(2)}" text-anchor="${an}" font-size="4.6" font-weight="bold" fill="#17201c">${esc(o.q.id)}</text><text x="${x.toFixed(2)}" y="${(y + 4.4).toFixed(2)}" text-anchor="${an}" font-size="3.6" fill="#33424d">${sg(o.e)}</text>`; });
  s += "</svg>";
  const T = CAL.T, xy = q=>{ const O = (typeof repOrigin === "function" && repOrigin()) || [0, 0]; return [q.x - O[0], q.y - O[1]]; }, z = q=>q.H == null ? null : zU({H: q.H, pZ: p.pZ}), fs = Q.length > 20 ? 6.6 : 8.2, C = xy(c), hs = Q.map(o=>o.h).filter(h=>h != null);
  const row = o=>{ const v = xy(o.a); return `<tr><td class="c">${esc(o.q.id)}</td><td>${f3(o.q.E)}</td><td>${f3(o.q.N)}</td><td>${f3(o.q.H)}</td>${T ? `<td>${f3(v[0])}</td><td>${f3(v[1])}</td><td>${f3(z(o.q))}</td>` : ""}<td>${(o.d*1000).toFixed(1)}</td><td>${sg(o.e)}</td><td>${sg(o.h)}</td></tr>`; };
  return `<div class="crb"><h2>${esc(p.id)}${kn ? " · mốc " + kn : ""}</h2>${s}
    <div class="crk">${Q.length} điểm · Ø đo <b>${(m.r*2000).toFixed(1)} mm</b> · sai số khớp <b>${(m.rms*1000).toFixed(1)} mm</b> · lớn nhất <b>${Math.max(...Q.map(o=>Math.abs(o.e))).toFixed(1)} mm</b>${hs.length ? ` · chênh cao trong vòng <b>${(Math.max(...hs) - Math.min(...hs)).toFixed(1)} mm</b>` : ""}</div>
    <table style="font-size:${fs}pt"><thead><tr><th rowspan="2">Điểm</th><th colspan="3">Máy bắn (m)</th>${T ? '<th colspan="3">Sau set trục (m)</th>' : ""}<th rowspan="2">Bán kính<br>(mm)</th><th rowspan="2">Sai số R<br>(mm)</th><th rowspan="2">ΔH so tâm<br>(mm)</th></tr><tr><th>E</th><th>N</th><th>H</th>${T ? "<th>X</th><th>Y</th><th>Z</th>" : ""}</tr></thead>
    <tbody>${Q.map(row).join("")}<tr class="crt"><td class="c">${esc(p.id)}</td><td>${f3(p.E)}</td><td>${f3(p.N)}</td><td>${f3(p.H)}</td>${T ? `<td>${f3(C[0])}</td><td>${f3(C[1])}</td><td>${f3(zU(p))}</td>` : ""}<td>${(m.r*1000).toFixed(1)}</td><td></td><td></td></tr></tbody></table></div>`; }
function ctrRepPages(head, from, total){ const L = ctrRepList(); let h = "";
  for(let i = 0; i < L.length; i += 2) h += `<section class="page">${head(from + i/2, total)}<style>.crw{display:grid;grid-template-columns:1fr 1fr;gap:8mm}.crb{text-align:center}.crb h2{text-align:left}.crb svg{display:block;margin:-6mm auto -5mm}.crk{font-size:9pt;margin:0 0 2.5mm;color:#33424d}.crb td{padding:.7mm 1.2mm;font-family:Arial,sans-serif}.crb td.c{text-align:center;font-weight:bold}.crb tr.crt td{background:#fff3e6;font-weight:bold}.crn{font-size:8pt;color:#5a6670;margin-top:3mm}</style>
    <h2>Kiểm tra nội suy tâm</h2><div class="crw">${L.slice(i, i + 2).map(ctrRepBlock).join("")}</div><div class="crn">Dòng cuối mỗi bảng = tâm nội suy. Sai số R = bán kính đo − bán kính khớp; trên hình phóng đại 5 lần. Cao độ tâm = trung bình cao độ các điểm. Các điểm này chỉ để đối chiếu, không tính vào số điểm Đạt / Vượt.</div></section>`;
  return h; }
