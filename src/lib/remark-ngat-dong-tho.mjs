/**
 * Plugin remark: trong khối trích dẫn (thơ, ca dao), xuống dòng mềm của Markdown thành <br> - giữ từng câu thơ trên
 * một dòng như bản 2015. Ngoài blockquote giữ hành vi Markdown chuẩn.
 */
/** @param {any} node @param {boolean} trongTrich */
function xuLy(node, trongTrich) {
  if (!Array.isArray(node.children)) return;
  const laTrich = trongTrich || node.type === 'blockquote';
  /** @type {any[]} */
  const moi = [];
  for (const con of node.children) {
    if (laTrich && con.type === 'text' && con.value.includes('\n')) {
      con.value.split('\n').forEach((/** @type {string} */ doan, /** @type {number} */ i) => {
        if (i > 0) moi.push({ type: 'break' });
        if (doan) moi.push({ type: 'text', value: doan });
      });
    } else {
      xuLy(con, laTrich);
      moi.push(con);
    }
  }
  node.children = moi;
}

export default function remarkNgatDongTho() {
  /** @param {any} cay */
  return (cay) => xuLy(cay, false);
}
