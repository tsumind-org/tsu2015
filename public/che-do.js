// Đặt chế độ Sáng/Tối đã chọn trước khi trang vẽ, để không nháy màu. Phần còn lại ở src/giao-dien/che-do.ts.
(function () {
  try {
    var c = localStorage.getItem('tsu2015-che-do');
    if (c === 'sang' || c === 'toi') document.documentElement.setAttribute('data-che-do', c);
  } catch (e) {
    // Trình duyệt chặn bộ nhớ: theo hệ thống.
  }
})();
