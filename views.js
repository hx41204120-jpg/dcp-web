"use strict";
/* =====================================================================
   Trang chủ (ô icon lớn, 4 nhóm) + các màn hình xem toàn màn hình.
   Bấm ô → mở bảng chức năng sẵn có, hoặc mở một màn hình lớn phủ lên trên;
   bấm × (hoặc Esc) là về lại giao diện chính.
   Icon: nét đen xám + điểm nhấn cam (thay được sau: chỉ cần sửa ICONS).
   ===================================================================== */
const IC = (body)=>`<svg viewBox="0 0 92 92" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const VK = "#2f3439", O = "#f07d1a", G = "#9aa1a8", R = "#e1442f", F = "#fdebd9";
const ICONS = {
  // Nội suy tâm (mẫu C): vòng thiết kế xám + vòng nội suy xanh qua 6 điểm đo cam, dấu + tâm nội suy
  ctr: IC(`<circle cx="40" cy="44" r="26" stroke="${VK}" stroke-width="2"/><circle cx="46" cy="46" r="28" stroke="#1e9e3e" stroke-width="3.2"/><g fill="${O}"><circle cx="46" cy="18" r="5.5"/><circle cx="70" cy="32" r="5.5"/><circle cx="71" cy="60" r="5.5"/><circle cx="46" cy="74" r="5.5"/><circle cx="21" cy="60" r="5.5"/><circle cx="21" cy="32" r="5.5"/></g><path d="M36 44h8M40 40v8" stroke="${VK}" stroke-width="2.4"/><path d="M41 46h10M46 41v10" stroke="#1e9e3e" stroke-width="3.4"/>`),
  // Nội suy tâm ống (mẫu B): ống nghiêng, tâm các mặt cắt quanh đường tâm xanh, đồ thị lệch đỏ bên dưới
  pipeAx: IC(`<g transform="rotate(-20 46 46)"><path d="M14 32h64M14 60h64" stroke="${VK}" stroke-width="3"/><ellipse cx="14" cy="46" rx="6" ry="14" fill="#fff" stroke="${VK}" stroke-width="3"/><ellipse cx="78" cy="46" rx="6" ry="14" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M14 46h64" stroke="#1e9e3e" stroke-width="2.4" stroke-dasharray="7 4"/><g fill="${O}"><circle cx="32" cy="44" r="4"/><circle cx="50" cy="50" r="4"/><circle cx="66" cy="45" r="4"/></g></g><path d="M20 82h52" stroke="${VK}" stroke-width="2"/><path d="M24 78l8-4 10 6 10-8 10 5 8-3" stroke="${R}" stroke-width="2.6"/>`),
  // Vẽ đường thẳng: 2 điểm + đường offset song song
  pline: IC(`<path d="M16 72L76 20" stroke="${VK}" stroke-width="3.4"/><path d="M26 80L86 28" stroke="${O}" stroke-width="2.4" stroke-dasharray="6 4"/><circle cx="16" cy="72" r="7" fill="${O}"/><circle cx="76" cy="20" r="7" fill="${O}"/>`),
  // Vẽ ống: 3 đoạn khác Ø nối lại trên đường tâm
  // Bắn ống không vẽ: đường tâm đỏ + điểm đỉnh / hông
  // Độ thẳng cột: cột đứng + dây dọi
  colv: IC(`<rect x="30" y="14" width="22" height="70" rx="3" fill="${F}" stroke="${O}" stroke-width="3"/><path d="M41 8V90" stroke="${R}" stroke-width="2.5" stroke-dasharray="10 3 2 3"/><path d="M66 12V70" stroke="${VK}" stroke-width="2"/><path d="M60 70h12l-6 12z" fill="${VK}"/><path d="M14 84h66" stroke="${VK}" stroke-width="3"/>`),
  // Nhận file từ máy: máy toàn đạc → mũi tên → tập file
  // Offset điểm: điểm + mũi tên dời 100
  doff: IC(`<path d="M10 62H86" stroke="${R}" stroke-width="3" stroke-dasharray="12 4 3 4"/><circle cx="30" cy="62" r="6" fill="${VK}"/><circle cx="66" cy="62" r="6" fill="${VK}"/><path d="M48 58V24" stroke="${O}" stroke-width="4"/><path d="M40 32l8-12 8 12z" fill="${O}"/><path d="M14 22H82" stroke="${VK}" stroke-width="2" stroke-dasharray="5 4"/>`),
  rxf: IC(`<path d="M14 70h26l-13-24z" fill="${VK}"/><path d="M27 46V30" stroke="${VK}" stroke-width="3"/><path d="M42 52h18" stroke="${O}" stroke-width="4"/><path d="M56 44l10 8-10 8z" fill="${O}"/><rect x="66" y="26" width="22" height="30" rx="2" fill="${F}" stroke="${VK}" stroke-width="3"/><rect x="60" y="34" width="22" height="30" rx="2" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M65 44h12M65 50h12M65 56h8" stroke="${VK}" stroke-width="2"/>`),
  pfree: IC(`<path d="M6 48H90" stroke="${R}" stroke-width="3" stroke-dasharray="14 4 3 4"/><circle cx="26" cy="48" r="6" fill="${VK}"/><circle cx="54" cy="48" r="6" fill="${VK}"/><circle cx="76" cy="48" r="6" fill="${VK}"/><path d="M54 44V18M48 28l6-12 6 12z" fill="${VK}" stroke="${VK}" stroke-width="2"/><circle cx="26" cy="68" r="9" fill="#fff" stroke="${O}" stroke-width="3"/>`),
  pdraw: IC(`<path d="M8 32h26v28H8z" fill="#dbe8f7" stroke="${VK}" stroke-width="2.6"/><path d="M34 37h28v18H34z" fill="${F}" stroke="${VK}" stroke-width="2.6"/><path d="M62 40h24v12H62z" fill="#eadff5" stroke="${VK}" stroke-width="2.6"/><path d="M3 46h86" stroke="${O}" stroke-width="2" stroke-dasharray="8 3 2 3"/><path d="M34 66v8M62 66v8" stroke="${VK}" stroke-width="2"/>`),
  // Hình thang đều: đáy lớn, các cạnh ngang tuỳ chỉnh, trục đối xứng, kích thước khoảng cách
  ptrap: IC(`<path d="M10 76h72L62 16H30z" fill="#dbe8f7" stroke="${VK}" stroke-width="3"/><path d="M17 56h58M23 36h46" stroke="#0f9d8a" stroke-width="2.6"/><path d="M46 8v76" stroke="${R}" stroke-width="2" stroke-dasharray="7 3 2 3"/><path d="M86 76v-20M86 56v-20M86 36v-20M83 76h6M83 56h6M83 36h6M83 16h6" stroke="${O}" stroke-width="2"/>`),
  // Chọn & xoá: con trỏ chạm vào đối tượng + thùng rác
  // Điểm thiết kế: dấu × trong vòng quét
  dpt: IC(`<circle cx="48" cy="48" r="34" fill="${F}" stroke="${O}" stroke-width="3" stroke-dasharray="7 5"/><path d="M30 30L66 66M30 66L66 30" stroke="${VK}" stroke-width="5" stroke-linecap="round"/><rect x="41" y="41" width="14" height="14" fill="#fff" stroke="${R}" stroke-width="3"/>`),
  // Công cụ vẽ: thước + bút trên đường tâm
  ctool: IC(`<path d="M8 50H84" stroke="${R}" stroke-width="3" stroke-dasharray="12 4 3 4"/><path d="M58 12l18 18-36 36-22 6 6-22z" fill="#fff" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/><path d="M52 18l18 18" stroke="${VK}" stroke-width="3"/><path d="M14 80h28M14 74v12M42 74v12" stroke="#7a3fd1" stroke-width="2.6"/>`),
  // Đo thẳng: 2 điểm + kích thước ngang theo X
  mlin: IC(`<path d="M18 70L74 30" stroke="#9aa4ae" stroke-width="2" stroke-dasharray="5 4"/><circle cx="18" cy="70" r="5" fill="${R}"/><circle cx="74" cy="30" r="5" fill="${R}"/><path d="M18 70V20M74 30V20" stroke="#7a3fd1" stroke-width="2"/><path d="M18 20H74" stroke="#7a3fd1" stroke-width="3"/><path d="M18 20l9-5v10zM74 20l-9-5v10z" fill="#7a3fd1"/>`),
  // Đo xiên: kích thước song song đoạn nối 2 điểm
  mali: IC(`<circle cx="18" cy="72" r="5" fill="${R}"/><circle cx="76" cy="28" r="5" fill="${R}"/><path d="M18 72l-7-10M76 28l-7-10" stroke="#7a3fd1" stroke-width="2"/><path d="M11 62L69 18" stroke="#7a3fd1" stroke-width="3"/><path d="M11 62l3-10 6 8zM69 18l-3 10-6-8z" fill="#7a3fd1"/>`),
  pdel: IC(`<path d="M16 14l26 44 6-16 16-4z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M52 56h26M56 56l3 24h12l3-24M60 50h10" stroke="${R}" stroke-width="3"/><path d="M62 62v12M68 62v12" stroke="${R}" stroke-width="2.4"/>`),
  // Đường chéo: hình chữ nhật + 2 đường dim chéo có mũi tên và số
  diag: IC(`<rect x="12" y="20" width="68" height="52" stroke="${VK}" stroke-width="3"/><path d="M16 68L76 24" stroke="${O}" stroke-width="2.6"/><path d="M16 24L76 68" stroke="${O}" stroke-width="2.6" stroke-dasharray="6 4"/><path d="M16 68l9-2-4-5zM76 24l-9 2 4 5z" fill="${O}"/><rect x="34" y="37" width="24" height="12" rx="2" fill="#fff" stroke="${O}" stroke-width="1.6"/><path d="M38 43h16" stroke="${VK}" stroke-width="2.4"/>`),
  jobNew: IC(`<path d="M24 14h32l14 14v50H24z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M56 14v14h14" stroke="${VK}" stroke-width="3"/><path d="M33 40h22M33 49h16" stroke="${G}" stroke-width="3"/><circle cx="62" cy="64" r="15" fill="${O}"/><path d="M62 56v16M54 64h16" stroke="#fff" stroke-width="3.4"/>`),
  // 1.60.0: Quản lý dự án = thư mục job + bánh răng cài đặt
  projset: IC(`<path d="M8 26h22l6 7h34v35H8z" fill="#c9ccd0" stroke="${VK}" stroke-width="3"/><path d="M8 40h62l-7 28H8z" fill="#e8e9eb" stroke="${VK}" stroke-width="3"/><path d="M22 52h22M22 59h16" stroke="${VK}" stroke-width="3"/>`
    + `<g transform="translate(68 66)"><circle r="15" fill="${O}" stroke="${VK}" stroke-width="2.5"/>` + [0,45,90,135,180,225,270,315].map(a=>`<rect x="-3" y="-19" width="6" height="7" rx="1.5" fill="${O}" stroke="${VK}" stroke-width="2" transform="rotate(${a})"/>`).join("") + `<circle r="11.5" fill="${O}"/><circle r="5.5" fill="#fff" stroke="${VK}" stroke-width="2.5"/></g>`),
  // 1.60.0: Tỉ lệ bản vẽ – thước + tờ bản vẽ
  // 1.62.0: Sao lưu Google Drive – đám mây + mũi tên lên
  // 1.62.6: Quản lý dự án – Tạo job mới (tờ giấy + dấu cộng), Job đã lưu (chồng thư mục)
  jobnew: IC(`<path d="M24 14h30l14 14v50H24z" fill="#fff" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/><path d="M54 14v14h14" fill="${F}" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/><path d="M33 40h20M33 49h14" stroke="${G}" stroke-width="3" stroke-linecap="round"/><circle cx="64" cy="66" r="15" fill="${O}"/><path d="M64 58v16M56 66h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  jobs: IC(`<path d="M18 30h18l6 6h32v8H18z" fill="${F}" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/><path d="M14 40h20l6 6h38v32H14z" fill="#fff" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/><path d="M14 52h64v26H14z" fill="${O}" opacity=".9"/><path d="M28 64h36" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  // 1.62.7: Điện thoại (QR) – mã QR + điện thoại (khác biểu tượng "Giao diện điện thoại / máy tính")
  qrphone: IC(`<rect x="30" y="10" width="34" height="62" rx="6" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M42 64h10" stroke="${VK}" stroke-width="3" stroke-linecap="round"/><g fill="${VK}"><rect x="36" y="18" width="9" height="9"/><rect x="49" y="18" width="9" height="9"/><rect x="36" y="31" width="9" height="9"/></g><g fill="${O}"><rect x="49" y="31" width="4" height="4"/><rect x="54" y="36" width="4" height="4"/><rect x="36" y="44" width="4" height="4"/><rect x="44" y="44" width="4" height="4"/><rect x="52" y="44" width="6" height="6"/></g><circle cx="70" cy="66" r="12" fill="${O}"/><path d="M64 66h12M70 60v12" stroke="#fff" stroke-width="0"/><path d="M65 61a7 7 0 0 1 10 0M67 64a4 4 0 0 1 6 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><circle cx="70" cy="68" r="2" fill="#fff"/>`),
  cloud: IC(`<path d="M24 66h40a14 14 0 0 0 2-27.9A20 20 0 0 0 27 34a16 16 0 0 0-3 32z" fill="#fff" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/><path d="M46 60V42m-8 8l8-8 8 8" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
  dwgscale: IC(`<path d="M14 14h48l16 16v48H14z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M62 14v16h16" stroke="${VK}" stroke-width="3"/><path d="M26 34h20M26 44h30" stroke="${G}" stroke-width="3"/><rect x="20" y="56" width="52" height="14" rx="2" fill="${O}" stroke="${VK}" stroke-width="2.5"/><path d="M28 56v6M36 56v4M44 56v6M52 56v4M60 56v6" stroke="${VK}" stroke-width="2"/>`),
  // 1.60.0: Công cụ vẽ – thước eke + bút chì
  cadtool: IC(`<path d="M14 78V24l54 54z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M24 68V48l20 20z" fill="${F}" stroke="${VK}" stroke-width="2.5"/><path d="M50 18l24 24-26 26-10 2 2-10z" fill="${O}" stroke="${VK}" stroke-width="3"/><path d="M44 24l24 24" stroke="${VK}" stroke-width="3"/>`),
  jobOpen: IC(`<path d="M12 30h24l6 7h38v37H12z" fill="#c9ccd0" stroke="${VK}" stroke-width="3"/><path d="M30 18h26l10 10v22H30z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M12 44h68l-8 30H12z" fill="#e8e9eb" stroke="${VK}" stroke-width="3"/><path d="M30 56h24M30 63h24" stroke="${O}" stroke-width="3.4"/>`),
  gsi: IC(`<path d="M20 10h34l16 16v56H20z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M54 10v16h16" stroke="${VK}" stroke-width="3"/><rect x="12" y="34" width="46" height="20" rx="4" fill="${VK}"/><text x="35" y="49" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#fff">GSI</text><circle cx="64" cy="66" r="15" fill="${O}"/><path d="M64 57v15M57 66l7 7 7-7" stroke="#fff" stroke-width="3.4"/>`),
  trim: IC(`<path d="M14 30h64M14 62h64M30 14v64M62 14v64" stroke="${VK}" stroke-width="3" stroke-dasharray="9 5"/><path d="M62 30v32" stroke="${R}" stroke-width="6"/><circle cx="62" cy="30" r="5" fill="${O}"/><circle cx="62" cy="62" r="5" fill="${O}"/><g transform="translate(70 46) rotate(-30)"><circle cx="-6" cy="-10" r="6" fill="none" stroke="${R}" stroke-width="3"/><circle cx="6" cy="-10" r="6" fill="none" stroke="${R}" stroke-width="3"/><path d="M-3 -5L8 14M3 -5L-8 14" stroke="${R}" stroke-width="3"/></g>`),
  photo: IC(`<path d="M30 30h-10" stroke="${O}" stroke-width="4"/><path d="M20 30c0-6 4-8 8-8h6" stroke="${O}" stroke-width="4" fill="none"/><path d="M42 10h26l10 10v40H42z" fill="#fff" stroke="${VK}" stroke-width="3.2"/><path d="M68 10v10h10" stroke="${VK}" stroke-width="3"/><rect x="48" y="28" width="22" height="16" rx="3" fill="#8a96a3"/><circle cx="59" cy="36" r="5.2" fill="#fff"/><circle cx="59" cy="36" r="3" fill="${O}"/><rect x="51" y="25" width="7" height="4" rx="1" fill="#8a96a3"/><path d="M10 40h24l5 6h31v34H10z" fill="#c9ced4" stroke="${VK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M28 58h22M28 64h22M28 70h22" stroke="${O}" stroke-width="3.4"/>`),
  feat: IC(`<rect x="12" y="18" width="44" height="20" rx="10" fill="${O}"/><circle cx="46" cy="28" r="7" fill="#fff"/><rect x="36" y="54" width="44" height="20" rx="10" fill="#c9ced4" stroke="${VK}" stroke-width="2"/><circle cx="46" cy="64" r="7" fill="#fff" stroke="${VK}" stroke-width="2"/><path d="M62 28h18M12 64h18" stroke="${VK}" stroke-width="3" stroke-linecap="round"/>`),
  tiles: IC(`<rect x="12" y="12" width="28" height="28" rx="5" stroke="${VK}" stroke-width="3.2"/><rect x="52" y="12" width="28" height="28" rx="5" stroke="${VK}" stroke-width="3.2" stroke-dasharray="5 4"/><rect x="12" y="52" width="28" height="28" rx="5" stroke="${VK}" stroke-width="3.2"/><circle cx="66" cy="66" r="15" fill="${O}"/><path d="M59 66l5 5 9-10" stroke="#fff" stroke-width="3.6" fill="none"/>`),
  xlsx: IC(`<path d="M24 10h34l14 14v58H24z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M58 10v14h14" stroke="${VK}" stroke-width="3"/><rect x="10" y="34" width="38" height="30" rx="4" fill="${G}"/><path d="M20 42l18 14M38 42L20 56" stroke="#fff" stroke-width="4"/><path d="M54 40h12M54 50h12M54 60h12M54 70h12" stroke="${G}" stroke-width="3"/>`),
  dwg: IC(`<path d="M12 22l22-8 24 8 22-8v56l-22 8-24-8-22 8z" fill="#e3e4e6" stroke="${VK}" stroke-width="3"/><path d="M34 14v56M58 22v56" stroke="${VK}" stroke-width="2"/><path d="M18 50l14-12 14 10 16-16 12 8" stroke="${O}" stroke-width="3.4"/>`),
  grid: IC(`<path d="M26 18v66M46 18v66M66 18v66M10 34h72M10 54h72M10 74h72" stroke="${R}" stroke-width="2.4" stroke-dasharray="10 3 2 3"/><circle cx="26" cy="11" r="7" fill="#fff" stroke="${VK}" stroke-width="2.4"/><circle cx="46" cy="11" r="7" fill="#fff" stroke="${VK}" stroke-width="2.4"/><circle cx="66" cy="11" r="7" fill="#fff" stroke="${VK}" stroke-width="2.4"/><circle cx="46" cy="54" r="6" fill="${O}"/>`),
  data: IC(`<path d="M18 12h46l10 10v58H18z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M28 30h10M28 44h10M28 58h10" stroke="${O}" stroke-width="4"/><path d="M44 30h20M44 44h20M44 58h20" stroke="${VK}" stroke-width="3"/><path d="M28 70h36" stroke="${G}" stroke-width="3"/>`),
  csv: IC(`<path d="M12 30h24l6 7h38v37H12z" fill="#c9ccd0" stroke="${VK}" stroke-width="3"/><path d="M26 16h26l10 10v22H26z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M12 44h68l-8 30H12z" fill="#e8e9eb" stroke="${VK}" stroke-width="3"/><path d="M42 58h34M66 48l10 10-10 10" stroke="${O}" stroke-width="4"/>`),
  pdf: IC(`<path d="M20 12h40l12 12v58H20z" fill="#fff" stroke="${VK}" stroke-width="3"/><rect x="28" y="24" width="34" height="22" fill="${F}" stroke="${O}" stroke-width="2.4"/><path d="M32 40l8-8 6 5 10-9" stroke="${O}" stroke-width="2.6"/><path d="M28 56h34M28 64h22" stroke="${VK}" stroke-width="3"/><rect x="50" y="62" width="26" height="16" rx="3" fill="${R}"/><text x="63" y="74" text-anchor="middle" font-family="Segoe UI,Arial" font-size="10" font-weight="700" fill="#fff">PDF</text>`),
  folder: IC(`<path d="M12 24h26l7 8h35v44H12z" fill="#f6c08d" stroke="${VK}" stroke-width="3"/><path d="M12 38h68v38H12z" fill="${O}" stroke="${VK}" stroke-width="3"/><path d="M30 56h32" stroke="#fff" stroke-width="3.4"/>`),
  conn: IC(`<path d="M28 82l18-30 18 30M46 52v30" stroke="${VK}" stroke-width="3"/><rect x="30" y="18" width="32" height="32" rx="4" fill="#e3e4e6" stroke="${VK}" stroke-width="3"/><circle cx="46" cy="34" r="8" fill="#fff" stroke="${VK}" stroke-width="2.6"/><circle cx="46" cy="34" r="3" fill="${O}"/><path d="M68 18a14 14 0 0 1 0 20M74 12a22 22 0 0 1 0 32" stroke="${O}" stroke-width="3"/>`),
  atr: IC(`<circle cx="46" cy="46" r="15" fill="${F}" stroke="${VK}" stroke-width="3"/><path d="M46 31v30M33 53.5l26-15M33 38.5l26 15" stroke="${VK}" stroke-width="2"/><circle cx="46" cy="46" r="3.5" fill="${O}"/><path d="M14 30V14h16M62 14h16v16M78 62v16H62M30 78H14V62" stroke="${O}" stroke-width="4"/>`),
  meas: IC(`<circle cx="46" cy="46" r="24" fill="#fff" stroke="${VK}" stroke-width="3"/><circle cx="46" cy="46" r="12" fill="${F}" stroke="${O}" stroke-width="3"/><circle cx="46" cy="46" r="4" fill="${O}"/><path d="M46 8v16M46 68v16M8 46h16M68 46h16" stroke="${VK}" stroke-width="3"/>`),
  // 1.59.3: Dữ liệu điểm – chồng đĩa dữ liệu (xám) + 3 ghim vị trí vàng (theo ảnh mẫu người dùng)
  pdata: IC(`<path d="M16 40c0-5 13.4-9 30-9s30 4 30 9v8c0 5-13.4 9-30 9s-30-4-30-9z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M16 40c0 5 13.4 9 30 9s30-4 30-9" stroke="${VK}" stroke-width="3"/><path d="M16 50v9c0 5 13.4 9 30 9s30-4 30-9v-9" stroke="${VK}" stroke-width="3"/><path d="M16 61v9c0 5 13.4 9 30 9s30-4 30-9v-9" stroke="${VK}" stroke-width="3"/>`
    + [[30,26],[62,22],[46,36]].map(([x,y])=>`<path d="M${x} ${y+10}c-5-6-8-9.5-8-13a8 8 0 0 1 16 0c0 3.5-3 7-8 13z" fill="#f5b800" stroke="#d99a00" stroke-width="1.6"/><circle cx="${x}" cy="${y-3}" r="3.4" fill="#fff" stroke="none"/>`).join("")),
  // 1.59.3: Kết nối thiết bị – máy toàn đạc vẽ nét (chân máy, đế, thân có màn hình, 2 càng + ống kính) + sóng Bluetooth cam
  tsconn: IC(`<path d="M30 86l14-22M62 86L48 64M46 64v22" stroke="${VK}" stroke-width="3"/><rect x="30" y="57" width="32" height="7" rx="2" fill="#c9ccd0" stroke="${VK}" stroke-width="2.6"/><rect x="28" y="41" width="36" height="16" rx="3" fill="#e3e4e6" stroke="${VK}" stroke-width="2.6"/><rect x="34" y="45" width="14" height="8" rx="1" fill="#fff" stroke="${VK}" stroke-width="2"/><path d="M52 47h6M52 51h6" stroke="${G}" stroke-width="2"/><path d="M31 41V20h7v21M61 41V20h-7v21" fill="#e3e4e6" stroke="${VK}" stroke-width="2.6"/><path d="M34 14h24M36 14v6M56 14v6" stroke="${VK}" stroke-width="2.6"/><circle cx="46" cy="29" r="8" fill="#fff" stroke="${VK}" stroke-width="2.8"/><circle cx="46" cy="29" r="3.4" fill="${O}" stroke="none"/><path d="M70 22a10 10 0 0 1 0 14M76 17a17 17 0 0 1 0 24" stroke="${O}" stroke-width="3"/>`),
  station: IC(`<path d="M24 82l22-36 22 36" stroke="${VK}" stroke-width="3"/><rect x="34" y="20" width="24" height="26" rx="3" fill="#e3e4e6" stroke="${VK}" stroke-width="3"/><path d="M46 46v36" stroke="${VK}" stroke-width="2"/><path d="M14 20v52M10 72h8M10 20h8" stroke="${O}" stroke-width="3"/><text x="64" y="30" font-family="Segoe UI,Arial" font-size="13" font-weight="700" fill="${O}">E,N</text>`),
  prism: IC(`<circle cx="40" cy="44" r="22" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M40 26l15 27H25z" fill="${F}" stroke="${O}" stroke-width="2.6"/><path d="M40 66v16" stroke="${VK}" stroke-width="3"/><path d="M62 44h20M76 38l6 6-6 6" stroke="${VK}" stroke-width="3"/><text x="62" y="34" font-family="Segoe UI,Arial" font-size="12" font-weight="700" fill="${O}">85</text>`),
  phone: IC(`<rect x="30" y="10" width="34" height="68" rx="6" fill="#fff" stroke="${VK}" stroke-width="3"/><rect x="36" y="20" width="22" height="22" fill="${VK}"/><rect x="40" y="24" width="6" height="6" fill="#fff"/><rect x="48" y="32" width="6" height="6" fill="#fff"/><path d="M14 30a22 22 0 0 1 0 28M20 36a12 12 0 0 1 0 16" stroke="${O}" stroke-width="3"/><path d="M38 52h18M38 60h12" stroke="${O}" stroke-width="3"/>`),
  sim: IC(`<rect x="12" y="18" width="68" height="46" rx="4" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M38 30l18 11-18 11z" fill="${O}"/><path d="M30 76h32M46 64v12" stroke="${VK}" stroke-width="3"/>`),
  sound: IC(`<path d="M18 38h14l18-14v44L32 54H18z" fill="#e3e4e6" stroke="${VK}" stroke-width="3"/><path d="M60 34a16 16 0 0 1 0 24M68 26a28 28 0 0 1 0 40" stroke="${O}" stroke-width="3.4"/>`),
  soundOff: IC(`<path d="M18 38h14l18-14v44L32 54H18z" fill="#e3e4e6" stroke="${VK}" stroke-width="3"/><path d="M58 32l24 28M82 32L58 60" stroke="#d01c1c" stroke-width="6" stroke-linecap="round"/>`),
  outk: IC(`<circle cx="30" cy="30" r="12" fill="${F}" stroke="${O}" stroke-width="3"/><path d="M30 10v6M30 44v6M10 30h6M44 30h6M16 16l4 4M40 40l4 4M16 44l4-4M40 20l4-4" stroke="${O}" stroke-width="3"/><path d="M50 58h32" stroke="${VK}" stroke-width="2"/><path d="M50 68h32" stroke="${VK}" stroke-width="4"/><path d="M50 80h32" stroke="${VK}" stroke-width="7"/><text x="12" y="82" font-family="Segoe UI,Arial" font-size="22" font-weight="800" fill="${VK}">A</text>`),
  plan: IC(`<path d="M20 10v72M46 10v72M72 10v72M10 26h72M10 66h72" stroke="${R}" stroke-width="2" stroke-dasharray="9 3 2 3"/><path d="M46 66h20M46 66V44" stroke="#1e9e3e" stroke-width="3.4"/><path d="M68 66l-7-4v8zM46 42l-4 7h8z" fill="#1e9e3e"/><circle cx="30" cy="78" r="9" fill="#fff" stroke="${R}" stroke-width="2.4"/><text x="30" y="82" text-anchor="middle" font-family="Segoe UI,Arial" font-size="10" font-weight="700" fill="${R}">+4</text><path d="M58 30a6 6 0 0 1 5-8a6 6 0 0 1 9 0a6 6 0 0 1 5 8a6 6 0 0 1-5 6a6 6 0 0 1-9 0a6 6 0 0 1-5-6z" stroke="${R}" stroke-width="2"/>`),
  refline: IC(`<path d="M18 70L74 22" stroke="${VK}" stroke-width="3.4"/><circle cx="18" cy="70" r="9" fill="${O}"/><circle cx="74" cy="22" r="9" fill="#fff" stroke="${O}" stroke-width="3.4"/><path d="M50 50l14-2-4 13" stroke="${VK}" stroke-width="3"/><text x="10" y="50" font-family="Segoe UI,Arial" font-size="13" font-weight="700" fill="${VK}">K1</text><text x="62" y="50" font-family="Segoe UI,Arial" font-size="13" font-weight="700" fill="${VK}">K2</text>`),
  cal4: IC(`<rect x="18" y="20" width="56" height="52" stroke="${VK}" stroke-width="3"/><path d="M18 20l56 52M74 20L18 72" stroke="${G}" stroke-width="2" stroke-dasharray="4 3"/><path d="M18 11l8 14H10zM74 11l8 14H66zM74 63l8 14H66zM18 63l8 14H10z" fill="#fff" stroke="${O}" stroke-width="2.6"/>`),
  mid4: IC(`<circle cx="20" cy="24" r="6" fill="${VK}"/><circle cx="72" cy="20" r="6" fill="${VK}"/><circle cx="74" cy="70" r="6" fill="${VK}"/><circle cx="18" cy="68" r="6" fill="${VK}"/><path d="M20 24L18 68M72 20L74 70" stroke="${G}" stroke-width="2"/><path d="M19 46h55" stroke="${O}" stroke-width="3" stroke-dasharray="5 3"/><circle cx="46" cy="46" r="8" fill="${O}"/><path d="M46 46h22M62 40l6 6-6 6" stroke="${VK}" stroke-width="3"/>`),
  ucs: IC(`<path d="M22 74V16M22 74h56" stroke="${G}" stroke-width="2.4"/><g transform="rotate(-25 22 74)"><path d="M22 74V22M22 74h52" stroke="${VK}" stroke-width="3.4"/><path d="M16 28l6-8 6 8M68 68l8 6-8 6" stroke="${VK}" stroke-width="3.4"/></g><path d="M58 70a36 36 0 0 0-6-22" stroke="${O}" stroke-width="3.4"/><path d="M46 50l6-4 3 7" stroke="${O}" stroke-width="3.4"/><circle cx="22" cy="74" r="6" fill="${O}"/>`),
  resect: IC(`<path d="M46 76l-10-16h20z" fill="#e3e4e6" stroke="${VK}" stroke-width="3"/><path d="M46 60L18 22M46 60V14M46 60l28-34" stroke="${O}" stroke-width="2.6" stroke-dasharray="6 4"/><path d="M18 14l7 12H11zM46 6l7 12H39zM74 18l7 12H67z" fill="#fff" stroke="${VK}" stroke-width="2.6"/>`),
  coords: IC(`<path d="M14 78V30M14 78h48" stroke="${G}" stroke-width="3"/><path d="M14 30l-5 7M14 30l5 7" stroke="${G}" stroke-width="3"/><g transform="rotate(-28 40 62)"><path d="M40 62V18M40 62h42" stroke="${VK}" stroke-width="3.4"/><path d="M34 24l6-8 6 8M76 56l8 6-8 6" stroke="${VK}" stroke-width="3.4"/></g><path d="M22 22c10-12 26-12 34 0" stroke="${O}" stroke-width="3.4"/><path d="M52 14l4 8-9 2" stroke="${O}" stroke-width="3.4"/><text x="18" y="88" font-family="Segoe UI,Arial" font-size="10" font-weight="700" fill="${G}">E,N</text><text x="62" y="38" font-family="Segoe UI,Arial" font-size="10" font-weight="700" fill="${VK}">X,Y</text>`),
  straight: IC(`<path d="M8 62h76" stroke="${G}" stroke-width="2" stroke-dasharray="5 4"/><path d="M32 52l20-20" stroke="${R}" stroke-width="10" stroke-opacity=".3"/><path d="M12 62l20-10 20-20 28 28" stroke="${VK}" stroke-width="3.4"/><circle cx="12" cy="62" r="4" fill="${VK}"/><circle cx="32" cy="52" r="4" fill="${VK}"/><circle cx="52" cy="32" r="4" fill="${VK}"/><circle cx="80" cy="60" r="4" fill="${VK}"/><text x="46" y="84" text-anchor="middle" font-family="Segoe UI,Arial" font-size="12" font-weight="700" fill="${O}">1 mm/m</text>`),
  pipe: IC(`<path d="M29.28 35.0H63.6V57.0H29.28Z" fill="#e6e8ea" stroke="none"/><path d="M29.28 35.0H63.6M29.28 57.0H63.6" stroke="${VK}" stroke-width="2.6"/><ellipse cx="29.28" cy="46" rx="4.84" ry="11.0" fill="#fff" stroke="${VK}" stroke-width="2.2"/><ellipse cx="40.72" cy="46" rx="4.84" ry="11.0" fill="none" stroke="${G}" stroke-width="1.8"/><ellipse cx="52.16" cy="46" rx="4.84" ry="11.0" fill="none" stroke="${G}" stroke-width="1.8"/><path d="M63.6 35.0A4.84 11.0 0 0 1 63.6 57.0" fill="none" stroke="${VK}" stroke-width="2.6"/><circle cx="33.5" cy="51.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="29.3" cy="57.0" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="25.1" cy="51.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="25.1" cy="40.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="29.3" cy="35.0" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="33.5" cy="40.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="29.28" cy="46" r="1.9" fill="${VK}"/><circle cx="44.9" cy="51.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="40.7" cy="57.0" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="36.5" cy="51.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="36.5" cy="40.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="40.7" cy="35.0" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="44.9" cy="40.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="40.72" cy="46" r="1.9" fill="${VK}"/><circle cx="56.4" cy="51.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="52.2" cy="57.0" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="48.0" cy="51.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="48.0" cy="40.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="52.2" cy="35.0" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="56.4" cy="40.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="52.16" cy="46" r="1.9" fill="${VK}"/><circle cx="67.8" cy="51.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="63.6" cy="57.0" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="59.4" cy="51.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="59.4" cy="40.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="63.6" cy="35.0" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="67.8" cy="40.5" r="1.45" fill="${VK}" stroke="#fff" stroke-width="0.8"/><circle cx="63.6" cy="46" r="1.9" fill="${VK}"/><circle cx="13" cy="19" r="2.25" fill="${O}" stroke="#fff" stroke-width="0.8"/><circle cx="13" cy="73" r="2.25" fill="${O}" stroke="#fff" stroke-width="0.8"/><circle cx="79" cy="19" r="2.25" fill="${O}" stroke="#fff" stroke-width="0.8"/><circle cx="79" cy="73" r="2.25" fill="${O}" stroke="#fff" stroke-width="0.8"/><circle cx="46" cy="10" r="2.25" fill="${O}" stroke="#fff" stroke-width="0.8"/><circle cx="46" cy="82" r="2.25" fill="${O}" stroke="#fff" stroke-width="0.8"/><circle cx="11" cy="46" r="2.25" fill="${O}" stroke="#fff" stroke-width="0.8"/><circle cx="81" cy="46" r="2.25" fill="${O}" stroke="#fff" stroke-width="0.8"/>`),
  pipeSend: IC(`<rect x="8" y="40" width="44" height="26" rx="4" fill="#e3e4e6" stroke="${VK}" stroke-width="3"/><ellipse cx="52" cy="53" rx="6" ry="13" fill="#fff" stroke="${VK}" stroke-width="3"/><circle cx="22" cy="22" r="4" fill="${VK}"/><circle cx="38" cy="16" r="4" fill="${VK}"/><path d="M58 22h24M74 14l8 8-8 8" stroke="${O}" stroke-width="3.4"/>`),
  member: IC(`<circle cx="40" cy="46" r="24" fill="#e3e4e6" stroke="${VK}" stroke-width="3"/><circle cx="40" cy="46" r="16" fill="#fff" stroke="${VK}" stroke-width="2"/><rect x="62" y="56" width="22" height="22" fill="${F}" stroke="${O}" stroke-width="3"/><path d="M40 46H8M14 40l-6 6 6 6" stroke="${O}" stroke-width="3"/>`),
  frame: IC(`<path d="M18 76V30l28-16 28 16v46" stroke="${R}" stroke-width="3" stroke-dasharray="9 3 2 3"/><path d="M18 52h56M46 14v62" stroke="${R}" stroke-width="2.4" stroke-dasharray="9 3 2 3"/><path d="M12 76h68" stroke="${VK}" stroke-width="3"/><text x="24" y="44" font-family="Segoe UI,Arial" font-size="12" font-weight="700" fill="${VK}">K3D</text>`),
  tol: IC(`<circle cx="46" cy="46" r="30" fill="#fff" stroke="${VK}" stroke-width="3"/><circle cx="46" cy="46" r="14" stroke="${O}" stroke-width="3.4"/><path d="M46 10v12M46 70v12M10 46h12M70 46h12" stroke="${VK}" stroke-width="3"/><text x="46" y="51" text-anchor="middle" font-family="Segoe UI,Arial" font-size="13" font-weight="700" fill="${O}">13</text>`),
  devShow: IC(`<path d="M40 52h34M40 52V18" stroke="#1e9e3e" stroke-width="3.4"/><path d="M76 52l-8-5v10zM40 16l-5 8h10z" fill="#1e9e3e"/><circle cx="24" cy="68" r="13" fill="#fff" stroke="${R}" stroke-width="3"/><text x="24" y="73" text-anchor="middle" font-family="Segoe UI,Arial" font-size="12" font-weight="700" fill="${R}">+4</text><circle cx="40" cy="52" r="4" fill="${VK}"/>`),
  theme: IC(`<rect x="12" y="18" width="68" height="46" rx="4" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M12 18h34v46H12z" fill="${VK}"/><circle cx="62" cy="41" r="9" fill="${O}"/><path d="M62 25v4M62 53v4M46 41h4M74 41h4" stroke="${O}" stroke-width="2.6"/><path d="M30 76h32" stroke="${VK}" stroke-width="3"/>`),
  names: IC(`<path d="M16 28V18h50v10M30 72h22M41 18v54" stroke="${VK}" stroke-width="3.4"/><path d="M60 52c8-8 18-8 26 0-8 8-18 8-26 0z" fill="#fff" stroke="${O}" stroke-width="3"/><path d="M58 64l30-24" stroke="${O}" stroke-width="3"/>`),
  snap: IC(`<path d="M14 46h64M46 14v64" stroke="${R}" stroke-width="2.4" stroke-dasharray="9 3 2 3"/><circle cx="46" cy="46" r="12" stroke="${O}" stroke-width="3.4"/><path d="M38 38l16 16M54 38L38 54" stroke="${O}" stroke-width="3.4"/><path d="M64 64l12 16 4-8 8-2z" fill="${VK}"/>`),
  menu: IC(`<rect x="16" y="16" width="24" height="24" stroke="${VK}" stroke-width="3.4"/><rect x="52" y="16" width="24" height="24" stroke="${VK}" stroke-width="3.4"/><rect x="16" y="52" width="24" height="24" stroke="${VK}" stroke-width="3.4"/><path d="M64 52v24M52 64h24" stroke="${O}" stroke-width="4"/>`),
  guide: IC(`<path d="M14 22c12-6 22-6 32 2 10-8 20-8 32-2v52c-12-6-22-6-32 2-10-8-20-8-32-2z" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M46 24v52" stroke="${VK}" stroke-width="2"/><path d="M22 36h16M22 46h16M54 36h16" stroke="${O}" stroke-width="3"/>`),
  lastCard: IC(`<rect x="14" y="14" width="64" height="64" rx="8" fill="#fff" stroke="${VK}" stroke-width="3"/><path d="M14 30h64" stroke="${VK}" stroke-width="3"/><rect x="22" y="40" width="14" height="14" rx="3" fill="${F}" stroke="${O}" stroke-width="2.4"/><rect x="39" y="40" width="14" height="14" rx="3" fill="${F}" stroke="${O}" stroke-width="2.4"/><rect x="56" y="40" width="14" height="14" rx="3" fill="#fff" stroke="${R}" stroke-width="2.4"/><path d="M22 64h48" stroke="${G}" stroke-width="3"/><circle cx="22" cy="22" r="3" fill="${O}"/>`),
  chipsBar: IC(`<rect x="26" y="8" width="40" height="76" rx="7" fill="#fff" stroke="${VK}" stroke-width="3"/><rect x="31" y="17" width="30" height="9" rx="3" fill="${O}"/><path d="M33 44h26M33 54h26M33 64h18" stroke="${G}" stroke-width="2.6"/><path d="M74 36l8-8 8 8M82 28v22" stroke="${VK}" stroke-width="3"/>`),
  shotBar: IC(`<rect x="26" y="8" width="40" height="76" rx="7" fill="#fff" stroke="${VK}" stroke-width="3"/><rect x="31" y="64" width="30" height="11" rx="3" fill="${O}"/><path d="M33 24h26M33 34h26M33 44h18" stroke="${G}" stroke-width="2.6"/><path d="M74 58l8 8 8-8M82 66V44" stroke="${VK}" stroke-width="3"/>`),
  // 1.69.0
  cloudf: IC(`<path d="M24 50h40a13 13 0 0 0 2-25.9A19 19 0 0 0 28 20a15 15 0 0 0-4 30z" fill="#fff" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/><path d="M22 62h48M22 72h48M22 82h30" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`),
  bgm: IC(`<rect x="12" y="16" width="68" height="60" rx="6" fill="#dff0fb" stroke="${VK}" stroke-width="3.4"/><circle cx="62" cy="34" r="7" fill="#f4b6c8" stroke="${O}" stroke-width="2.4"/><path d="M15 70l20-26 14 17 9-10 19 19" fill="#fff" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/>`),
  colc: IC(`<rect x="34" y="16" width="44" height="40" fill="#fff" stroke="${VK}" stroke-width="3.4"/><circle cx="56" cy="36" r="5" fill="${O}"/><path d="M14 36h36M56 82V44" stroke="${O}" stroke-width="3"/><circle cx="12" cy="36" r="6" fill="#fff" stroke="${R}" stroke-width="3"/><circle cx="56" cy="82" r="6" fill="#fff" stroke="${R}" stroke-width="3"/>`),
  trys: IC(`<circle cx="46" cy="46" r="26" stroke="${VK}" stroke-width="3" stroke-dasharray="7 6"/><circle cx="46" cy="46" r="6" fill="${O}"/><path d="M46 8v14M46 70v14M8 46h14M70 46h14" stroke="${VK}" stroke-width="3"/><path d="M66 66l16 16M82 66L66 82" stroke="${R}" stroke-width="4"/>`),
  stk: IC(`<circle cx="46" cy="40" r="28" fill="#fff" stroke="${VK}" stroke-width="3"/><circle cx="46" cy="40" r="15" stroke="${O}" stroke-width="3"/><circle cx="46" cy="40" r="4" fill="${O}"/><path d="M46 40V86M38 78l8 9 8-9" stroke="${R}" stroke-width="3"/>`),
  area: IC(`<path d="M16 68L26 22l46-6 6 44-34 20z" fill="${F}" stroke="${O}" stroke-width="3"/><g fill="${VK}"><circle cx="16" cy="68" r="5"/><circle cx="26" cy="22" r="5"/><circle cx="72" cy="16" r="5"/><circle cx="78" cy="60" r="5"/><circle cx="44" cy="80" r="5"/></g><text x="47" y="55" text-anchor="middle" font-family="Segoe UI,Arial" font-size="18" font-weight="700" fill="${VK}">m²</text>`),
  gmap: IC(`<path d="M10 24l24-10 24 10 24-10v54l-24 10-24-10-24 10z" fill="#d9e8d4" stroke="${VK}" stroke-width="3"/><path d="M34 14v54M58 24v54" stroke="${VK}" stroke-width="2"/><path d="M46 62c-10-12-15-18-15-26a15 15 0 0 1 30 0c0 8-5 14-15 26z" fill="${O}" stroke="${VK}" stroke-width="2.6"/><circle cx="46" cy="36" r="5" fill="#fff"/>`),
  adm: IC(`<path d="M46 8l30 11v22c0 20-12 34-30 43-18-9-30-23-30-43V19z" fill="#fff" stroke="${VK}" stroke-width="3"/><rect x="32" y="42" width="28" height="22" rx="3" fill="${O}"/><path d="M37 42v-7a9 9 0 0 1 18 0v7" stroke="${VK}" stroke-width="3.4"/>`),
  home: IC(`<rect x="12" y="12" width="28" height="28" rx="5" stroke="${VK}" stroke-width="3.4"/><rect x="52" y="12" width="28" height="28" rx="5" fill="${O}" stroke="${O}" stroke-width="3.4"/><rect x="12" y="52" width="28" height="28" rx="5" stroke="${VK}" stroke-width="3.4"/><rect x="52" y="52" width="28" height="28" rx="5" stroke="${VK}" stroke-width="3.4"/>`),
};
const click = id => ()=>{ const b = $(id); if(b) b.click(); };
const H_ = t=>["#", t];   // dòng tiêu đề nhóm trong tab (không bấm được)
const HOME_TABS = [
  {id:"in", name:"① Nhập dữ liệu", icon:"jobOpen", tiles:[
    ["jobNew","Job mới", click("railJob")], ["jobOpen","Mở job", click("railJobOpen")],
    H_("Từ máy toàn đạc"),
    ["meas","Đo & Ghi (F9)", ()=>fpMeasure()], ["station","Trạm máy", ()=>fpStation()],
    ["prism","Gương & offset", click("btnMemPanel")], ["qrphone","Điện thoại (QR)", ()=>fpQr()],
    H_("Màn hình đo"),
    ["lastCard","Điểm mới nhất", ()=>mobLastOpen(), false, "phone"], ["chipsBar","Hàng thông tin trên", ()=>mobToggle("chipsOff"), false, "phone"], ["shotBar","Thanh bắn điểm", ()=>mobToggle("barOff"), false, "phone"],
    H_("Từ file & bản vẽ"),
    ["dwg","Bản vẽ DXF / DWG", click("btnDwgOpen")], ["gsi","Nhập dữ liệu", ()=>gsiImportOpen()], ["rxf","Nhận file từ máy", ()=>rxfPage()], ["doff","Dời điểm đo (offset)", ()=>doffDlg()],
    ["grid","Khung lưới trục", ()=>fpGrid()], ["pfree","Bắn ống không vẽ", ()=>ppStart("free","top")], ["colv","Độ thẳng cột", ()=>colPick()], ["colv","Cột 3D (đáy, đỉnh)", ()=>cotOpen()], ["pdraw","Vẽ ống", ()=>plNew("pipe")], ["ptrap","Vẽ hình thang", ()=>plNew("trap")], ["pdel","Chọn đối tượng", ()=>pickDelete()], ["ctool","Công cụ vẽ", ()=>ctOpen()], ["dpt","Điểm thiết kế", ()=>dpPage()], ["trys","Đo thử (không lưu)", ()=>{ homeClose(); tryMeasure(); }], ["stk","Bố trí điểm", ()=>stkPage()], ["mlin","Đo thẳng", ()=>meNew("lin")], ["mali","Đo xiên", ()=>meNew("ali")], ["trim","Cắt trục (Trim)", ()=>trimStart()], ["photo","Dữ liệu ảnh", ()=>photoPanel()]]},
  {id:"cal", name:"② Chọn chế độ", icon:"refline", tiles:[
    ["refline","Reference Line", click("btnCal2")], ["cal4","4 Point", click("btnCal4")], ["ctr","Nội suy tâm", ()=>ctrPage()], ["pipeAx","Nội suy tâm ống", ()=>pipeOpen()], ["resect","Giao hội nghịch", click("btnResPanel")],
    ["member","Cấu kiện hộp", click("btnMemPanel")]]},
  {id:"out", name:"③ Kết quả", icon:"plan", tiles:[
    ["plan","Mặt bằng sai số", ()=>fsvOpen("plan"), true], ["data","Số liệu điểm đo", ()=>fsvOpen("data")], ["coords","Toạ độ trước / sau xét trục", ()=>fsvOpen("coords")],
    ["straight","Độ thẳng trục", ()=>fsvOpen("straight")], ["area","Đo diện tích", ()=>fsvOpen("area")], ["gmap","Bản đồ vệ tinh", ()=>fsvOpen("map")], ["frame","Kích thước & đường chéo", ()=>fpDims()], ["colc","Nội suy tâm cột", ()=>colcDlg()], ["meas","Bắn 2 lần cho 1 điểm", ()=>twoPage()]]},
  {id:"rep", name:"④ Báo cáo & Xuất", icon:"pdf", tiles:[
    H_("Báo cáo"),
    ["devShow","Chỉnh sửa trên màn đo", ()=>labEdit(true)],
    ["tol","Thông tin báo cáo", ()=>fpRep()], ["data","Chọn điểm đưa vào báo cáo", ()=>{ dataFilter = "all"; fsvOpen("data"); }],
    ["photo","Trang ảnh hiện trường", ()=>photoPanel()],
    H_("Xuất file"),
    ["pdf","Báo cáo PDF", click("btnPdf"), true],
    ["csv","Xuất DXF hoàn công", click("btnDxfOut"), false, "pc"], ["gsi","Xuất GSI", click("btnGsiOut"), false, "pc"], ["xlsx","Xuất Excel", ()=>exportXlsx(), false, "pc"], ["csv","Xuất CSV", click("btnCsv"), false, "pc"],
    ["folder","Thư mục dữ liệu", click("btnFolder"), false, "pc"]]},
  {id:"set", name:"⑤ Cài đặt", icon:"menu", tiles:[
    ["tol","Dung sai & độ thẳng", ()=>fpTol()], ["devShow","Hiển thị độ lệch", ()=>fpDev()], ["theme","Sáng / Ngoài trời / Tối", click("railTheme")], ["phone","Giao diện điện thoại / máy tính", ()=>uiPick()], ["outk","Độ dày nét & cỡ chữ ngoài trời", ()=>fpOutdoor()],
    ["names","Ẩn / hiện tên điểm", click("railNames")], ["sound","Âm báo bật / tắt", "sound"], ["snap","Bắt điểm & kính lúp", ()=>fpSnap()], ["feat","Bật / tắt tính năng", ()=>featPanel()], ["tiles","Tuỳ chỉnh Trang chủ", ()=>tilePanel()], ["menu","Tuỳ chỉnh đầy đủ", ()=>openMenu()],
    ["sim","Giả lập bắn", click("btnSimPanel")], ["adm","Admin & bảo mật", ()=>admPage()], ["cloud","Sao lưu Google Drive", ()=>cloudPage()], ["cloudf","File trên Google Drive", ()=>cloudFiles()],
    ["guide","Hướng dẫn sử dụng", ()=>guideView()]]},
];
/* Ngoài trời: chỉnh độ dày nét và cỡ chữ trên màn hình đo (lưu lại, chỉ áp dụng ở giao diện Ngoài trời) */
function fpOutdoor(){
  if(themeNow() !== "outdoor"){ document.documentElement.dataset.theme = "outdoor"; try{ localStorage.setItem("ts16_theme", "outdoor"); }catch(e){} applyTheme(); draw(); }
  const top = `<div class="outk">
    <label>Độ dày nét <b id="okLwV"></b><input type="range" id="okLw" min="1" max="4" step="0.1"></label>
    <label>Cỡ chữ <b id="okFsV"></b><input type="range" id="okFs" min="1" max="2" step="0.05"></label>
    <div class="gsiact"><button id="okReset">Mặc định</button></div>
    <p class="fpnote">Áp dụng cho giao diện Ngoài trời: nét bản vẽ, trục, mũi tên độ lệch, khung và chữ trên màn hình đo. Báo cáo PDF không đổi.</p></div>`;
  fpanOpen("Độ dày nét & cỡ chữ ngoài trời", "outk", [], {top});
  const ui = ()=>{ $("okLw").value = OUTK.lw; $("okFs").value = OUTK.fs; $("okLwV").textContent = "×" + (+OUTK.lw).toFixed(1); $("okFsV").textContent = "×" + (+OUTK.fs).toFixed(2); };
  const set = ()=>{ OUTK.lw = +$("okLw").value; OUTK.fs = +$("okFs").value; outkSave(); applyTheme(); draw(); ui(); };
  $("okLw").oninput = set; $("okFs").oninput = set;
  $("okReset").onclick = ()=>{ OUTK.lw = 1.8; OUTK.fs = 1.2; outkSave(); applyTheme(); draw(); ui(); };
  ui();
}
function fpRep(){ fpanOpen("Thông tin báo cáo", "tol", ["repProj","repItem","repUser","repCheck","repInst","repSys","repScale","repTxt"].map(rowOf)); }
function fpDims(){ fpanOpen("Kích thước & đường chéo", "frame", ["devChains"].map(rowOf));   // 1.63.0: gộp ô "Đường chéo (K / tuỳ chọn)" vào đây
  $("fpBody").insertAdjacentHTML("beforeend", `<div class="row"><button type="button" class="btn" id="fpDiag">Đường chéo: tự động K / lưới, thêm đường chéo tuỳ chọn…</button></div>`);
  $("fpDiag").onclick = ()=>{ fpanClose(); diagPage(); }; }
// tab mở đầu theo tình huống: chưa có điểm → Nhập dữ liệu; đã định vị → Kết quả; có điểm chưa định vị → Thiết lập toạ độ
function homeAutoTab(){ return !pts.length && !(typeof DWG !== "undefined" && DWG.loaded) ? "in" : (CAL && CAL.T ? "out" : (pts.length ? "cal" : "in")); }
let homeTab = "in", homeFirst = true;
function homeOpen(){ if(homeFirst){ homeFirst = false; try{ homeTab = homeAutoTab(); }catch(e){} }
  try{ homeRender(); }catch(e){ console.error(e); try{ log("⚠ Trang chủ: " + (e && e.message || e)); }catch(_){} } $("home").hidden = false; document.body.classList.add("ovl-open"); }
function homeClose(){ $("home").hidden = true; document.body.classList.remove("ovl-open"); }
function homeRender(){
  const tab = HOME_TABS.find(t=>t.id === homeTab) || HOME_TABS[0];
  const nPts = pts.length, hasCal = !!(CAL && CAL.T), dvs = pts.map(p=>deviation(p)).filter(Boolean), nBad = dvs.filter(d=>!d.ok).length, nOk = dvs.length - nBad;
  const badge = {in: (nPts || (DWG && DWG.loaded)) ? `<em class="hbd hb-ok">✓ ${nPts} điểm</em>` : "",
    cal: hasCal ? `<em class="hbd hb-ok">✓ RMS ${(CAL.T.rms*1000).toFixed(1)} mm</em>` : `<em class="hbd hb-mut">chưa định vị</em>`,
    out: nBad ? `<em class="hbd hb-bad">${nBad} vượt</em>` : (nOk ? `<em class="hbd hb-ok">đạt</em>` : "")};
  $("homeTabs").innerHTML = HOME_TABS.map(t=>`<button class="htab${t.id===tab.id?" on":""}" data-t="${t.id}">${ICONS[t.icon]}<span>${t.name}${badge[t.id] || ""}</span></button>`).join("");
  const vis = tab.tiles.map((t,i)=>[t,i]).filter(([t])=>{ const ph = typeof isPhoneUI === "function" && isPhoneUI(); return t[4] === "phone" ? ph : t[4] === "pc" ? !ph : true; }).filter(([t])=>t[0] === "#" || t[0] === "tiles" || t[0] === "feat" || typeof TILE_HIDE === "undefined" || !TILE_HIDE.has(tileKey(tab.id, t[1])));
  // bỏ tiêu đề nhóm nếu cả nhóm bị ẩn hết
  const shown = vis.filter(([t], k)=>{ if(t[0] !== "#") return true; const nx = vis[k+1]; return nx && nx[0][0] !== "#"; });
  $("homeGrid").innerHTML = shown.map(([[ic,lab,,hot],i])=> ic === "#" ? `<div class="hhd">${esc(lab)}</div>` : (ic === "sound" ? `<button class="htile${DEVSET.sound === false ? " off" : ""}" data-i="${i}">${ICONS[DEVSET.sound === false ? "soundOff" : "sound"]}<span>${DEVSET.sound === false ? "Âm báo: TẮT" : "Âm báo: BẬT"}</span></button>`
      : (ic === "chipsBar" || ic === "shotBar") ? (o=>`<button class="htile${o ? " off" : ""}" data-i="${i}">${ICONS[ic]}<span>${esc(lab)}: ${o ? "ĐANG ẨN" : "đang hiện"}</span></button>`)(ic === "chipsBar" ? MOB.chipsOff : MOB.barOff)
      : `<button class="htile${hot?" hot":""}" data-i="${i}">${ICONS[ic]}<span>${esc(lab)}</span></button>`)).join("");
  $("homeTabs").querySelectorAll(".htab").forEach(b=>b.onclick = ()=>{ homeTab = b.dataset.t; homeRender(); });
  $("homeGrid").querySelectorAll(".htile").forEach(b=>b.onclick = ()=>{ const fn = tab.tiles[+b.dataset.i][2];
    const ic0 = tab.tiles[+b.dataset.i][0];
    if(ic0 === "chipsBar" || ic0 === "shotBar"){ fn(); homeRender(); return; }   // ẩn / hiện tại chỗ
    if(fn === "sound"){ const s = $("devSound"); if(s){ s.checked = !s.checked; s.dispatchEvent(new Event("change")); } homeRender(); return; }   // bật/tắt tại chỗ, icon có dấu X khi tắt
    homeClose(); setTimeout(fn, 0); });
  // trạng thái
  $("homeConn").textContent = $("stText").textContent;
  const dc = $("dot").classList; $("homeDot").className = "hdot" + (dc.contains("on") ? " on" : dc.contains("retry") ? " err" : "");
  $("homeStat").innerHTML = `<span>${CAL.T ? `RMS <b>${(CAL.T.rms*1000).toFixed(1)}</b> mm` : "Chưa định vị"}</span><span><b>${pts.length}</b> điểm</span>`
    + `<span class="mut">${CAL.T ? esc($("chipCal").textContent.split(" · ")[0]) : "—"}</span><span class="mut">±${+DEVSET.tol||0} mm${nBad ? ` · <b class="bad">${nBad} vượt</b>` : nOk ? " · tất cả đạt" : ""}</span>`;
  $("homeSub").textContent = `Bản vẽ: ${DWG.loaded ? DWG.name : "chưa mở"}`;
}

/* ---------- Màn hình lớn ---------- */
let FSV = null;
function fsvOpen(kind){
  if(kind === "plan"){ planFull(true); return; }
  FSV = kind;
  const meta = {data:["data","Số liệu điểm đo"], coords:["coords","Toạ độ trước / sau xét trục"], straight:["straight","Độ thẳng trục"], area:["area","Đo diện tích"], map:["gmap","Bản đồ vệ tinh"]}[kind];
  $("fsvIco").innerHTML = ICONS[meta[0]]; $("fsvTitle").textContent = meta[1];
  $("fsv").hidden = false; document.body.classList.add("ovl-open");
  fsvRender();
}
function fsvClose(){ $("fsv").hidden = true; FSV = null; document.body.classList.remove("ovl-open"); }
function fsvRender(){
  if(!FSV) return;
  const B = $("fsvBody"), T = $("fsvTools");
  if(FSV === "data") return viewData(B, T);
  if(FSV === "coords") return viewCoords(B, T);
  if(FSV === "straight") return viewStraight(B, T);
  if(FSV === "area") return viewArea(B, T);
  if(FSV === "map") return viewMap(B, T);
}
const vf3 = v => v == null || !isFinite(v) ? "—" : v.toFixed(3);
const mmS = v => v == null ? "—" : (Math.round(v*1000) > 0 ? "+" : Math.round(v*1000) < 0 ? "−" : "") + Math.abs(Math.round(v*1000));
let dataFilter = "all";
function viewData(B, T){
  T.innerHTML = ["all:Tất cả","bad:Chỉ điểm vượt","k:Mốc K","out:Ngoài báo cáo"].map(s=>{ const [k,l] = s.split(":"); return `<button class="seg1${dataFilter===k?" on":""}" data-f="${k}">${l}</button>`; }).join("");
  T.querySelectorAll("button").forEach(b=>b.onclick = ()=>{ dataFilter = b.dataset.f; viewData(B, T); });
  const ax = CAL.T ? ["X","Y"] : ["E","N"];
  let rows = pts.map((p,i)=>({p, i, dv: deviation(p), q: ofsPos(p), k: typeof isK === "function" && isK(p)}));
  if(dataFilter === "bad") rows = rows.filter(r=>r.dv && !r.dv.ok);
  if(dataFilter === "k") rows = rows.filter(r=>r.k);
  if(dataFilter === "out") rows = rows.filter(r=>r.p.noRep);
  const far = new Set(farPoints());
  const farIn = featOn("farHint") ? pts.filter(p=>far.has(p) && !p.noRep) : [], nOut = pts.filter(p=>p.noRep).length;
  const nOk = rows.filter(r=>r.dv && r.dv.ok).length, nBad = rows.filter(r=>r.dv && !r.dv.ok).length;
  B.innerHTML = `<div class="fsum"><div><span>Số điểm</span><b>${rows.length}</b></div><div><span>Đạt</span><b class="ok">${nOk}</b></div><div><span>Vượt</span><b class="bad">${nBad}</b></div><div><span>Dung sai</span><b>±${+DEVSET.tol||0} mm</b></div><div><span>Ngoài báo cáo</span><b>${nOut}</b></div></div>
  ${farIn.length ? `<div class="farhint">⚠ ${farIn.length} điểm nằm xa khung trục (${farIn.slice(0,8).map(p=>esc(p.id)).join(", ")}${farIn.length > 8 ? "…" : ""}) – sẽ làm báo cáo bị thu nhỏ. <button id="btnFarOut">Không đưa ${farIn.length} điểm này vào báo cáo</button></div>` : ""}
  <div class="fscroll"><table class="big"><thead><tr><th>#</th><th>Điểm</th><th>Gán vào</th><th>${ax[0]} (m)</th><th>${ax[1]} (m)</th><th>${CAL.T&&CAL.T.z0!=null?"Z":"H"} (m)</th><th>Δ${ax[0]}</th><th>Δ${ax[1]}</th><th>ΔZ</th><th>Offset</th><th>Kết quả</th><th title="Đưa điểm vào báo cáo PDF / DXF">Báo cáo</th><th>Sửa</th></tr></thead><tbody>${
    rows.slice().reverse().map(r=>{ const d = r.dv, z = zU(r.p), oc = v => v ? ' class="bad"' : "";
      return `<tr data-i="${r.i}"${r.p.noRep ? ' class="norep"' : ""}><td>${r.i+1}</td><td><b>${esc(r.p.id)}</b>${r.k?' <span class="ktag">K</span>':""}${far.has(r.p)?' <span class="fartag">xa khung</span>':""}</td><td>${d?esc(d.type):"—"}</td><td>${vf3(rX(r.q.x))}</td><td>${vf3(rY(r.q.y))}</td><td>${z==null?"—":z.toFixed(3)}</td>`
        + `<td${oc(d&&d.ox)}>${d&&!/x/.test(d.na||"")?mmS(d.dx):"—"}</td><td${oc(d&&d.oy)}>${d&&!/y/.test(d.na||"")?mmS(d.dy):"—"}</td><td${oc(d&&d.oz)}>${d&&d.dh!=null?mmS(d.dh):"—"}</td><td class="repc">${ofsCell(r.p)}</td><td>${d?`<span class="badge ${d.ok?"ok":"bad"}">${d.ok?"Đạt":"Vượt"}</span>`:"—"}</td><td class="repc"><input type="checkbox" data-rep="${r.i}"${r.p.noRep ? "" : " checked"} aria-label="Đưa ${esc(r.p.id)} vào báo cáo"></td><td class="repc"><button class="edb" data-ed="${r.i}" aria-label="Sửa điểm ${esc(r.p.id)}">✎</button></td></tr>`; }).join("")
  }</tbody></table></div><p class="fhint">Chạm vào một dòng để đóng màn hình này và phóng tới điểm đó trên bản vẽ.</p>`;
  B.querySelectorAll("input[data-rep]").forEach(c=>{ c.onclick = e=>e.stopPropagation(); c.onchange = ()=>{ const p = pts[+c.dataset.rep]; if(c.checked) delete p.noRep; else p.noRep = true; save(); viewData(B, T); }; });
  B.querySelectorAll("td.repc").forEach(td=>td.onclick = e=>e.stopPropagation());
  B.querySelectorAll("button[data-ed]").forEach(b=>b.onclick = e=>{ e.stopPropagation(); pointEdit(+b.dataset.ed); });
  B.querySelectorAll("[data-of]").forEach(b=>b.onclick = e=>{ e.stopPropagation(); ofsDlg(+b.dataset.of, ()=>viewData(B, T)); });
  if($("btnFarOut")) $("btnFarOut").onclick = ()=>{ farIn.forEach(p=>{ p.noRep = true; }); save(); toast(`Đã bỏ ${farIn.length} điểm xa khung khỏi báo cáo`); viewData(B, T); };
  B.querySelectorAll("tr[data-i]").forEach(tr=>tr.onclick = ()=>{ const p = pts[+tr.dataset.i]; fsvClose(); const q = disp(p); view.cx = q.x; view.cy = q.y; if(view.s < 40) view.s = 40; draw(); showLast(p); });
}
/* điểm nằm xa khung trục (ngoài vùng bản vẽ nới 15% cạnh dài) – thường là mốc / trạm máy */
function farPoints(){
  const ex = typeof dwgExtents === "function" ? dwgExtents() : null; if(!ex) return [];
  const m = Math.max(ex.x1 - ex.x0, ex.y1 - ex.y0, 1)*0.15;
  return pts.filter(p=>{ const q = disp(p); return q.x < ex.x0 - m || q.x > ex.x1 + m || q.y < ex.y0 - m || q.y > ex.y1 + m; });
}
function viewCoords(B, T){
  T.innerHTML = "";
  const t = CAL.T;
  if(!t){ B.innerHTML = `<div class="fempty">${ICONS.coords}<p>Chưa xét trục. Dùng <b>Reference Line</b> hoặc <b>Định vị 4 Point</b> để đưa toạ độ máy về hệ bản vẽ.</p><div class="btns"><button class="primary" id="fvRef">Reference Line</button><button id="fv4">Định vị 4 Point</button></div></div>`;
    $("fvRef").onclick = ()=>{ fsvClose(); $("btnCal2").click(); }; $("fv4").onclick = ()=>{ fsvClose(); $("btnCal4").click(); }; return; }
  const ready = CAL.pairs.filter(p=>p.X!=null && p.E!=null), mode = t.resect ? "Giao hội" : t.mid4 ? "4 Point tâm" : calModeName(ready.length);
  const tf = (E,N)=>[t.a*E - t.b*N + t.c, t.b*E + t.a*N + t.d];
  const kRows = ready.map((p,i)=>{ const [x,y] = tf(p.E,p.N), dx = x - p.X, dy = y - p.Y;
    return `<tr><td><b>K${CAL.pairs.indexOf(p)+1}</b></td><td>${esc(p.pid||"")}</td><td>${vf3(p.E)}</td><td>${vf3(p.N)}</td><td>${vf3(p.H)}</td><td class="arr">→</td><td>${vf3(p.X)}</td><td>${vf3(p.Y)}</td><td>${mmS(dx)}</td><td>${mmS(dy)}</td><td><b>${(Math.hypot(dx,dy)*1000).toFixed(1)}</b></td></tr>`; }).join("");
  const th = t.th, deg = th*180/Math.PI;
  // sơ đồ: hệ máy (xám) và hệ bản vẽ (đen) xoay θ
  const small = Math.abs(th) < 0.087, thv = small ? (th < 0 ? -0.26 : 0.26) : th;   // góc nhỏ: vẽ phóng đại cho dễ thấy
  const L = 110, cx = 150, cy = 170, ca = Math.cos(-thv), sa = Math.sin(-thv);
  const rot = (x,y)=>[cx + x*ca - (-y)*sa, cy + x*sa + (-y)*ca];
  const [xx,xy] = rot(L,0), [yx,yy] = rot(0,L);
  const svg = `<svg viewBox="0 0 300 240" class="csvg"><defs><marker id="fa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
    <g color="#9aa1a8" stroke="#9aa1a8" stroke-width="2"><line x1="${cx}" y1="${cy}" x2="${cx+L}" y2="${cy}" marker-end="url(#fa)"/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-L}" marker-end="url(#fa)"/></g>
    <text x="${cx+L+6}" y="${cy+4}" fill="#9aa1a8" font-size="13">E</text><text x="${cx-4}" y="${cy-L-8}" fill="#9aa1a8" font-size="13">N</text>
    <g color="${O}" stroke="${O}" stroke-width="3"><line x1="${cx}" y1="${cy}" x2="${xx}" y2="${xy}" marker-end="url(#fa)"/><line x1="${cx}" y1="${cy}" x2="${yx}" y2="${yy}" marker-end="url(#fa)"/></g>
    <text x="${xx+6}" y="${xy+4}" fill="${O}" font-weight="700" font-size="14">X</text><text x="${yx-14}" y="${yy-4}" fill="${O}" font-weight="700" font-size="14">Y</text>
    <circle cx="${cx}" cy="${cy}" r="5" fill="${O}"/><text x="12" y="228" fill="currentColor" font-size="13">Hệ máy (xám) → hệ bản vẽ (cam) · xoay ${dms(th)}${small ? " (hình phóng đại)" : ""}</text></svg>`;
  B.innerHTML = `<div class="cgrid"><div class="card">${svg}</div>
    <div class="card"><h3>Tham số xét trục</h3><dl class="kv2">
      <dt>Phương pháp</dt><dd><b>${esc(mode)}</b></dd><dt>Góc xoay θ</dt><dd>${dms(th)} (${deg.toFixed(5)}°)</dd>
      <dt>Tỉ lệ k</dt><dd>${t.k.toFixed(6)}${CAL.keepScale ? " (giữ 1:1)" : ""}</dd><dt>Dời c / d</dt><dd>${vf3(t.c)} / ${vf3(t.d)} m</dd>
      <dt>Sai số RMS</dt><dd><b class="${t.rms*1000 <= 3 ? "ok" : t.rms*1000 <= 5 ? "" : "bad"}">${(t.rms*1000).toFixed(1)} mm</b></dd>
      <dt>Cao độ chuẩn</dt><dd>${t.z0 != null ? `Z = 0 tại ${esc(t.zRef || "K")} (H ${zBase().toFixed(3)}${+CAL.zFix ? `, fix ${CAL.zFix > 0 ? "+" : ""}${CAL.zFix} mm` : ""})` : "—"}</dd></dl>
      <div class="zfix"><b>Fix cao độ</b><span class="zfixVal"></span><button class="zfixBtn" data-zf="-1">−1 mm</button><button class="zfixBtn" data-zf="1">+1 mm</button><button class="zfixBtn" data-zf="0">Về mốc</button></div>
      <p class="fhint">X = a·E − b·N + c · Y = b·E + a·N + d · Z = H − Z<sub>0</sub></p></div></div>
    <h3 class="fh3">Điểm mốc K: toạ độ máy → toạ độ bản vẽ và sai số dư</h3>
    <div class="fscroll s1"><table class="big"><thead><tr><th>K</th><th>Điểm bắn</th><th>E</th><th>N</th><th>H</th><th></th><th>X bản vẽ</th><th>Y bản vẽ</th><th>dx mm</th><th>dy mm</th><th>Dư mm</th></tr></thead><tbody>${kRows || `<tr><td colspan="11">—</td></tr>`}</tbody></table></div>
    <h3 class="fh3">Tất cả điểm: trước (máy) và sau xét trục (bản vẽ)</h3>
    <div class="fscroll"><table class="big"><thead><tr><th>Điểm</th><th>E</th><th>N</th><th>H</th><th></th><th>X</th><th>Y</th><th>Z</th></tr></thead><tbody>${
      pts.slice().reverse().map(p=>{ const q = disp(p), z = zU(p); return `<tr><td><b>${esc(p.id)}</b></td><td>${vf3(p.E)}</td><td>${vf3(p.N)}</td><td>${vf3(p.H)}</td><td class="arr">→</td><td>${vf3(rX(q.x))}</td><td>${vf3(rY(q.y))}</td><td>${z==null?"—":z.toFixed(3)}</td></tr>`; }).join("")}</tbody></table></div>`;
}
function viewStraight(B, T){
  T.innerHTML = `<button class="seg1" id="fvHl">${DEVSET.strHl !== false ? "Ẩn" : "Hiện"} tô gãy trên bản vẽ</button>`;
  $("fvHl").onclick = ()=>{ DEVSET.strHl = DEVSET.strHl === false; devSave(); DEVVER++; devUiFill(); draw(); viewStraight(B, T); };
  const ab = (DWG.loaded && DEVSET.show) ? asBuilt() : null, list = abStraight(ab);
  if(!list.length){ B.innerHTML = `<div class="fempty">${ICONS.straight}<p>Chưa có tuyến trục nào đủ 3 điểm đã gán vào giao trục.</p></div>`; return; }
  const nBad = list.filter(s=>!s.ok).length;
  B.innerHTML = `<div class="fsum"><div><span>Tuyến</span><b>${list.length}</b></div><div><span>Đạt</span><b class="ok">${list.length-nBad}</b></div><div><span>Vượt</span><b class="bad">${nBad}</b></div><div><span>Cho phép</span><b>${strRuleTxt()}</b></div></div>
    <div class="sgrid">${list.map(st=>{
      const W0 = 520, H0 = 170, padL = 40, padR = 16, T0 = st.list.map(dv=>st.dir==="h" ? dv.tx : dv.ty), t0 = Math.min(...T0), t1 = Math.max(...T0);
      const em = Math.max(st.capT*1.25, ...st.E.map(e=>Math.abs(e)), 4), X = t => padL + (t - t0)/((t1 - t0) || 1)*(W0 - padL - padR), Y = e => H0/2 - e/em*(H0/2 - 18);
      let s = `<rect x="${padL}" y="${Y(st.capT)}" width="${W0-padL-padR}" height="${Y(-st.capT)-Y(st.capT)}" fill="#1e7a35" fill-opacity=".08"/>`
        + `<line x1="${padL}" y1="${Y(0)}" x2="${W0-padR}" y2="${Y(0)}" stroke="${G}" stroke-dasharray="5 4"/>`
        + `<text x="4" y="${Y(st.capT)+4}" font-size="11" fill="#1e7a35">+${Math.round(st.capT)}</text><text x="4" y="${Y(-st.capT)+4}" font-size="11" fill="#1e7a35">−${Math.round(st.capT)}</text>`;
      st.kinks.forEach(k=>{ const x1 = X(T0[k.i0]), x2 = X(T0[k.i1]), y1 = Y(st.E[k.i0]), y2 = Y(st.E[k.i1]);
        if(k.bad) s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${R}" stroke-width="12" stroke-opacity=".25" stroke-linecap="round"/>`;
        s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${k.bad ? R : "#1d2125"}" stroke-width="2.6"/>`;
        s += `<text x="${(x1+x2)/2}" y="${Math.min(y1,y2)-8}" text-anchor="middle" font-size="11" fill="${k.bad ? R : "#56616c"}">gãy ${Math.round(k.k)}/${Math.round(k.al)}</text>`; });
      st.list.forEach((dv,i)=>{ const x = X(T0[i]), y = Y(st.E[i]), ref = st.ref.includes(i);
        s += `<circle cx="${x}" cy="${y}" r="${ref ? 6 : 5}" fill="${ref ? O : "#1d2125"}"/><text x="${x}" y="${y + (st.E[i] >= 0 ? 20 : -10)}" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2125">${Math.round(st.E[i])}</text>`
          + `<text x="${x}" y="${H0-4}" text-anchor="middle" font-size="10" fill="#56616c">${esc(dv.pid||"")}</text>`; });
      return `<div class="card scard ${st.ok ? "" : "nok"}"><div class="shd"><b>${esc(strName(st, ab))}</b><span>${st.dir==="h" ? "ngang · xét ΔY" : "dọc · xét ΔX"} · ${st.L.toFixed(2)} m · chuẩn ${esc(st.refName)}</span><span class="badge ${st.ok?"ok":"bad"}">${esc(strTxt(st))}</span></div>
        <svg viewBox="0 0 ${W0} ${H0}" class="ssvg" font-family="Segoe UI,Arial">${s}</svg></div>`; }).join("")}</div>
    <p class="fhint">Số trên mỗi điểm = lệch vuông góc khỏi đường chuẩn (mm, phóng đại theo phương đứng). Điểm cam = 2 điểm làm đường chuẩn. Dải xanh = giới hạn toàn tuyến.</p>`;
}

/* ---------- Bảng nổi: mỗi ô chỉ mở đúng phần nội dung của nó, nổi trên mọi giao diện ----------
   Lấy tạm các khối giao diện sẵn có (giữ nguyên chức năng) đặt vào bảng nổi; đóng thì trả về chỗ cũ. */
const FP = {moved:[], onClose:null};
function fpanOpen(title, icon, nodes, opt){
  opt = opt || {}; fpanClose(true);
  $("fpTitle").textContent = title; $("fpIco").innerHTML = ICONS[icon] || "";
  const body = $("fpBody"); body.innerHTML = "";
  if(opt.top) body.insertAdjacentHTML("beforeend", opt.top);
  nodes.filter(Boolean).forEach(n=>{ const ph = document.createComment("fp"); n.parentNode.insertBefore(ph, n); FP.moved.push([n, ph]); body.appendChild(n); });
  const P = $("fpan"); P.className = "fpan" + (opt.cls ? " " + opt.cls : ""); P.style.left = P.style.top = ""; P.hidden = false;
  FP.onClose = opt.onClose || null;
}
function fpanClose(silent){
  FP.moved.forEach(([n, ph])=>{ if(ph.parentNode){ ph.parentNode.insertBefore(n, ph); ph.remove(); } }); FP.moved = [];
  $("fpan").hidden = true; const f = FP.onClose; FP.onClose = null; if(f && !silent) f();
}
const rowOf = id => { const e = $(id); return e ? e.closest(".row") : null; };
function fpQr(){
  if(!bridge || !bridge.phoneStart){ qrWebPage(); return; }      // 1.79.0: bản web không phát được kết quả qua Wi-Fi
  const on = $("phOn");
  if(!on.checked){ on.checked = true; on.dispatchEvent(new Event("change")); }
  fpanOpen("Điện thoại – quét mã QR", "phone", [$("phBox")], {cls:"qr", top: bridge && bridge.phoneViewOnly ? `<p class="fpnote">Điện thoại khác mở camera quét mã để <b>xem</b> kết quả bắn (chỉ xem). Hai máy cùng một mạng Wi-Fi hoặc điểm phát.</p>` : `<p class="fpnote">Mở camera điện thoại quét mã. Điện thoại và máy tính cùng một mạng Wi-Fi.</p>`});
  setTimeout(()=>{ if($("phBox").hidden) $("phBox").hidden = false; }, 600);
}
function fpMeasure(){
  planFull(true);
  fpanOpen("Đo & Ghi", "meas", [$("last"), document.querySelector("aside .act")], {cls:"dock", onClose:()=>planFull(false)});
  $("last").hidden = false;
}
function fpStation(){ const d = [...document.querySelectorAll("aside details")].find(x=>/Cài đặt toạ độ/.test(x.querySelector("summary").textContent)); if(d) d.open = true; fpanOpen("Trạm máy & nguồn toạ độ", "station", [d]); }
function fpTol(){ fpanOpen("Dung sai & độ thẳng", "tol", ["devTol","devStr","devStrHl","devStrRate","devCloud"].map(rowOf)); }
function fpDev(){ const sec = $("devStyle") ? $("devStyle").closest("section") : null; fpanOpen("Hiển thị độ lệch", "devShow", [sec]); }
function fpSnap(){ fpanOpen("Bắt điểm & kính lúp", "snap", [document.querySelector(".snaprow")], {top:`<p class="fpnote">Khi chọn điểm K, giao điểm đường trục luôn được ưu tiên. Rê ngón tay để hiện kính lúp góc trên trái, nhấc tay để chốt.</p>`}); }
function fpGrid(){
  const h = [...document.querySelectorAll("#memPanel h4")].find(x=>/Khung lưới trục/.test(x.textContent));
  const nodes = [h]; let n = h ? h.nextElementSibling : null;
  while(n && !(n.querySelector && n.querySelector("#btnGridMake"))){ nodes.push(n); n = n.nextElementSibling; }
  if(n) nodes.push(n);
  fpanOpen("Khung lưới trục", "grid", nodes);
}
/* Âm báo: kêu khác nhau khi bật / tắt để biết trạng thái */
function soundCue(on){
  try{
    const a = beep.ctx || (beep.ctx = new (window.AudioContext || window.webkitAudioContext)());
    const seq = on ? [[660,0.09],[990,0.14]] : [[520,0.1],[300,0.18]];
    let t = a.currentTime + 0.02;
    seq.forEach(([f,d])=>{ const o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02); t += d + 0.04; });
  }catch(e){}
}
function toast(msg, ms){ const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.tm); toast.tm = setTimeout(()=>{ t.hidden = true; }, ms || Math.max(1800, msg.length*55)); }

/* ---------- Mặt bằng sai số toàn màn hình (ẩn thanh, rail, cột phải; vừa khung) ---------- */
function planFull(on){
  if(!on && FP.onClose && $("fpan").classList.contains("dock")){ FP.onClose = null; fpanClose(true); }
  document.body.classList.toggle("fsplan", on);
  $("fsPlanBar").hidden = !on;
  if(on) planStat();
  setTimeout(()=>{ resize(); fit(); }, 30);
}
function planStat(){
  const n = pts.map(p=>deviation(p)).filter(d=>d), bad = n.filter(d=>!d.ok).length, mx = n.reduce((a,d)=>Math.max(a, d.na==='x'?0:Math.abs(d.dx), d.na==='y'?0:Math.abs(d.dy)), 0);
  $("fsPlanStat").innerHTML = `<span><b>${n.length}</b> điểm có độ lệch</span><span class="ok"><b>${n.length-bad}</b> đạt</span><span class="bad"><b>${bad}</b> vượt</span><span>lệch lớn nhất <b>${Math.round(mx*1000)}</b> mm</span>${CAL.T?`<span>RMS <b>${(CAL.T.rms*1000).toFixed(1)}</b> mm</span>`:""}`;
}

function viewsInit(){
  $("railHome").onclick = ()=>{ if($("home").hidden) homeOpen(); else homeClose(); };
  try{ labInit(); }catch(e){ console.error(e); }
  try{ pvInit(); }catch(e){ console.error(e); }
  document.addEventListener("click", e=>{ const b = e.target.closest && e.target.closest(".zfixBtn"); if(!b) return; const k = +b.dataset.zf; zFixSet(k === 0 ? 0 : (+CAL.zFix || 0) + k); });
  $("railPlan").onclick = ()=>planFull(!document.body.classList.contains("fsplan"));
  $("fpClose").onclick = ()=>fpanClose(false);
  // kéo bảng nổi bằng thanh tiêu đề
  { const P = $("fpan"), hd = P.querySelector(".fphd"); let d0 = null;
    hd.addEventListener("pointerdown", e=>{ if(e.target.closest("button")) return; const r = P.getBoundingClientRect(); d0 = {x:e.clientX - r.left, y:e.clientY - r.top}; try{ hd.setPointerCapture(e.pointerId); }catch(err){} });
    hd.addEventListener("pointermove", e=>{ if(!d0) return; P.style.left = Math.max(0, Math.min(innerWidth-80, e.clientX - d0.x)) + "px"; P.style.top = Math.max(0, Math.min(innerHeight-60, e.clientY - d0.y)) + "px"; P.style.right = "auto"; });
    hd.addEventListener("pointerup", ()=>{ d0 = null; }); }
  $("devSound").addEventListener("change", ()=>{ const on = $("devSound").checked; soundCue(on); toast(on ? "Âm báo: BẬT" : "Âm báo: TẮT"); log("Âm báo: " + (on ? "BẬT" : "TẮT")); });
  $("homeClose").onclick = homeClose; $("fsvClose").onclick = fsvClose; $("fsPlanClose").onclick = ()=>planFull(false);
  $("homeMeas").onclick = ()=>{ homeClose(); planFull(false); };
  document.addEventListener("keydown", e=>{ if(e.key !== "Escape") return;
    if(!$("fpan").hidden) fpanClose(false); else if(!$("fsv").hidden) fsvClose(); else if(!$("home").hidden) homeClose(); else if(document.body.classList.contains("fsplan")) planFull(false); });
  // màn hình lớn tự cập nhật khi có điểm mới
  const r0 = renderTable;
  renderTable = function(){ r0.apply(this, arguments); if(FSV) fsvRender(); if(document.body.classList.contains("fsplan")) planStat(); };
}

