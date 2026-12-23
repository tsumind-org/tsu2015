/** Dựng giao diện quản trị vào `dist-quan-tri/`, tách hẳn `dist/` công khai, rồi kiểm không có mã quản trị lọt sang bên kia. */
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';
import { kiemNoiTuyen } from './sinh-headers.ts';

const NGUON = 'src/quan-tri/giao-dien';
const RA = 'dist-quan-tri';

rmSync(RA, { recursive: true, force: true });
await build({
  entryPoints: [`${NGUON}/app.ts`],
  outdir: RA,
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  logLevel: 'warning',
});
cpSync(`${NGUON}/index.html`, `${RA}/index.html`);
writeFileSync(`${RA}/app.css`, readFileSync('src/styles/tokens.css', 'utf8') + readFileSync(`${NGUON}/app.css`, 'utf8'));

const loi = kiemNoiTuyen(readFileSync(`${RA}/index.html`, 'utf8'));
if (existsSync('dist')) {
  for (const t of readdirSync('dist', { recursive: true, encoding: 'utf8' })) {
    if (/\.(js|html)$/.test(t) && /x-tsu2015-admin|api\/sensitive/.test(readFileSync(join('dist', t), 'utf8'))) {
      loi.push(`mã quản trị lọt vào dist/${t}`);
    }
  }
}
if (loi.length) {
  console.error(`dung-quan-tri: ${loi.join('; ')}`);
  process.exit(1);
}
console.log(`dung-quan-tri: đã ghi ${RA}/, không mã nội tuyến, không lẫn vào dist/`);
