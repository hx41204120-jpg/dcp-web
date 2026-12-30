"use strict";
/* ============================================================
   mmin.js (1.82.0) – MỌI ô nhập chiều dài / toạ độ / cao độ trong app là mm (anh Tuấn 30/12/2026)
   Ô có thuộc tính data-mm: người dùng thấy và gõ mm; trong mã, el.value vẫn đọc / ghi bằng MÉT như trước
   → chỗ tính toán, job cũ, cài đặt đã lưu không phải đổi. value="…" viết sẵn trong HTML cũng ghi mét.
   Thêm ô nhập mới có đơn vị mét trong mã: chỉ cần thêm data-mm và ghi nhãn (mm).
   ============================================================ */
{ const D = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), rd = (v, n)=>String(+v.toFixed(n));
  const wrap = el=>{ if(el._mm) return; el._mm = true; const v0 = D.get.call(el);
    Object.defineProperty(el, "value", {configurable: true, get(){ const s = D.get.call(this); return s === "" || !isFinite(+s) ? s : rd(+s/1000, 7); }, set(v){ D.set.call(this, v == null || v === "" || !isFinite(+v) ? "" : rd(v*1000, 2)); }});
    if(v0 !== "") el.value = v0; };
  const all = r=>{ if(r.nodeType !== 1) return; if(r.matches("input[data-mm]")) wrap(r); r.querySelectorAll("input[data-mm]").forEach(wrap); };
  all(document.documentElement);
  // hộp thoại dựng sau: đổi ngay khi ô xuất hiện, trước khi vẽ lên màn hình
  new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(all))).observe(document.documentElement, {childList: true, subtree: true}); }
