// Việc một lần (ADR-0007): xoá widget Turnstile `tsu2015` và secret `TURNSTILE_SECRET` của Worker `tsu2015`. Bucket R2 chỉ kiểm, không xoá.
// Mặc định chỉ đọc; XOA=true mới xoá, và chỉ khi mọi điều kiện an toàn đạt. Nhật ký công khai: không in tên tài nguyên khác hay thân phản hồi.
const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: tk, XOA } = process.env;
const WORKER = 'tsu2015';
const MIEN = '2015.tsumind.com';
const BUCKET = 'tsu2015-anh';
const BI_MAT = 'TURNSTILE_SECRET';

async function goi(duong, method = 'GET') {
  const tl = await fetch(`https://api.cloudflare.com/client/v4/accounts/${tk}${duong}`, {
    method,
    headers: { authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(20_000),
  });
  const kq = await tl.json().catch(() => undefined);
  if (!tl.ok || !kq?.success) throw new Error(`HTTP ${tl.status}, mã ${(kq?.errors ?? []).map((e) => e.code).join(', ')}`);
  return kq.result;
}
// Bước chỉ để biết thêm: lỗi thì in ra rồi đi tiếp.
const thu = (ten, viec) => viec().catch((e) => console.log(`${ten}: không đọc được (${e.message})`));

const workers = await goi('/workers/scripts');
if (!workers.some((w) => w.id === WORKER)) throw new Error('Không thấy Worker tsu2015: sai tài khoản?');
const rangBuoc = new Map();
for (const { id } of workers) rangBuoc.set(id, (await goi(`/workers/scripts/${id}/settings`)).bindings ?? []);
const cuaMinh = rangBuoc.get(WORKER);
const khac = Array.from(rangBuoc).filter(([id]) => id !== WORKER);
console.log(`Worker khác đã đối chiếu: ${khac.length}`);
console.log(`Ràng buộc của ${WORKER}: ${cuaMinh.map((b) => `${b.type}:${b.name}`).join(', ')}`);

const widget = (await goi('/challenges/widgets?per_page=1000')).filter((w) => w.name === WORKER);
const dungWidget = widget.length === 1 && widget[0].domains.length === 1 && widget[0].domains[0] === MIEN;
const muonWidget = widget.length ? khac.filter(([, ds]) => ds.some((b) => String(b.text ?? '').includes(widget[0].sitekey))).length : 0;
console.log(`Widget tên ${WORKER}: ${widget.length}; chỉ gắn ${MIEN}: ${dungWidget}; Worker khác dùng sitekey: ${muonWidget}`);

const muonBucket = Array.from(rangBuoc.values()).filter((ds) => ds.some((b) => b.type === 'r2_bucket' && b.bucket_name === BUCKET)).length;
console.log(`Bucket ${BUCKET}: số Worker đang gắn: ${muonBucket}`);
await thu('Số tệp trong bucket', async () => console.log(`Bucket ${BUCKET}: số tệp ở trang đầu: ${(await goi(`/r2/buckets/${BUCKET}/objects`)).length}`));
await thu('Tên miền riêng của bucket', async () => console.log(`Bucket ${BUCKET}: tên miền riêng: ${(await goi(`/r2/buckets/${BUCKET}/domains/custom`)).domains.length}`));
await thu('Địa chỉ r2.dev của bucket', async () => console.log(`Bucket ${BUCKET}: mở công khai qua r2.dev: ${(await goi(`/r2/buckets/${BUCKET}/domains/managed`)).enabled}`));

if (XOA !== 'true') {
  console.log('Chỉ kiểm, chưa xoá gì.');
} else {
  if (widget.length > 0) {
    if (!dungWidget || muonWidget > 0) throw new Error('Widget không đạt điều kiện an toàn, dừng');
    await goi(`/challenges/widgets/${widget[0].sitekey}`, 'DELETE');
  }
  if (cuaMinh.some((b) => b.type === 'secret_text' && b.name === BI_MAT)) await goi(`/workers/scripts/${WORKER}/secrets/${BI_MAT}`, 'DELETE');
  const conWidget = (await goi('/challenges/widgets?per_page=1000')).filter((w) => w.name === WORKER).length;
  const conBiMat = (await goi(`/workers/scripts/${WORKER}/settings`)).bindings.some((b) => b.name === BI_MAT);
  console.log(`Sau khi xoá: widget còn ${conWidget}, ${BI_MAT} còn: ${conBiMat}`);
  if (conWidget || conBiMat) process.exit(1);
}
