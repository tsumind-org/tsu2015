import { chayKhiThay, mau, moKhungVe } from './nen';
import { CHU_KY_TAO_MS, SO_SAO, dinhSao, roi, taoSao, type Sao } from './sao';

const BAN_KINH = 24;

function duongSao(): Path2D {
  const d = new Path2D();
  dinhSao(BAN_KINH).forEach(([x, y], i) => (i === 0 ? d.moveTo(x, y) : d.lineTo(x, y)));
  d.closePath();
  return d;
}

/** `data-so` giới hạn số sao cho ô nhỏ (ô nổi góc phải); mặc định đúng 100 sao như bản gốc. */
export function gan(canvas: HTMLCanvasElement): void {
  const mauSao = mau(['--nc-sao-1', '--nh-hoa-2', '--nh-hoa-1', '--mau-chu-trang']);
  const toiDa = Number(canvas.dataset['so'] ?? SO_SAO);
  const hinh = duongSao();
  const sao: Sao[] = [];
  let choTao = 0;

  const veHet = (): void => {
    if (!ve) return;
    ve.but.clearRect(0, 0, ve.rong, ve.cao);
    for (const s of sao) {
      ve.but.save();
      ve.but.translate(s.x, s.y);
      ve.but.scale(s.tiLe, s.tiLe);
      ve.but.fillStyle = mauSao[s.mau]!;
      ve.but.fill(hinh);
      ve.but.restore();
    }
  };
  const ve = moKhungVe(canvas, veHet);
  if (!ve) return;

  chayKhiThay(canvas, {
    khung(dt) {
      choTao += dt * 1000;
      while (choTao >= CHU_KY_TAO_MS) {
        choTao -= CHU_KY_TAO_MS;
        if (sao.length < toiDa) sao.push(taoSao(ve.rong, mauSao.length));
      }
      for (const s of sao) roi(s, dt, ve.rong, ve.cao);
      veHet();
    },
    tinh() {
      while (sao.length < toiDa) {
        const s = taoSao(ve.rong, mauSao.length);
        s.y = Math.random() * ve.cao;
        sao.push(s);
      }
      veHet();
    },
  });
}
